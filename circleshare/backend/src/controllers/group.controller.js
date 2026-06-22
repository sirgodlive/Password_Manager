const Group = require('../models/Group.model');
const User = require('../models/User.model');
const Transaction = require('../models/Transaction.model');
const { encryptCredentials, decryptCredentials } = require('../utils/encryption');

// @desc    Create a new group
// @route   POST /api/groups/create
// @access  Private
const createGroup = async (req, res) => {
  try {
    const {
      name,
      description,
      platform,
      customPlatformName,
      totalSlots,
      basePrice,
      currency,
      rules,
      requireLocationMatch,
      countryRestriction,
    } = req.body;

    // Validate platform
    if (platform === 'other' && !customPlatformName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a custom platform name',
      });
    }

    // Calculate price per slot (with a small buffer for fees)
    const pricePerSlot = Math.ceil((basePrice / totalSlots) * 1.05);

    // Create group
    const group = await Group.create({
      name,
      description,
      host: req.user._id,
      platform,
      customPlatformName: platform === 'other' ? customPlatformName : undefined,
      totalSlots,
      basePrice,
      pricePerSlot,
      currency,
      rules,
      requireLocationMatch,
      countryRestriction,
      members: [
        {
          user: req.user._id,
          paymentStatus: 'active',
          isActive: true,
        },
      ],
      filledSlots: 1,
    });

    // Add to user's active circles
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        activeCircles: {
          groupId: group._id,
          role: 'host',
        },
      },
    });

    res.status(201).json({
      success: true,
      group,
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating group',
    });
  }
};

// @desc    Get all groups (with filters)
// @route   GET /api/groups
// @access  Public
const getAllGroups = async (req, res) => {
  try {
    const {
      platform,
      minPrice,
      maxPrice,
      slots,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const query = { status: 'open' };

    if (platform && platform !== 'all') {
      query.platform = platform;
    }

    if (minPrice || maxPrice) {
      query.pricePerSlot = {};
      if (minPrice) query.pricePerSlot.$gte = Number(minPrice);
      if (maxPrice) query.pricePerSlot.$lte = Number(maxPrice);
    }

    if (slots) {
      query.filledSlots = { $lt: Number(slots) };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const groups = await Group.find(query)
      .populate('host', 'username trustScore profileImage')
      .populate('members.user', 'username trustScore')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Group.countDocuments(query);

    res.status(200).json({
      success: true,
      groups,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        limit: Number(limit),
      },
    });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching groups',
    });
  }
};

// @desc    Get single group by ID
// @route   GET /api/groups/:groupId
// @access  Public
const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('host', 'username trustScore profileImage location')
      .populate('members.user', 'username trustScore profileImage')
      .populate('waitingList.user', 'username trustScore');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    res.status(200).json({
      success: true,
      group,
    });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching group',
    });
  }
};

// @desc    Join a group (request to join)
// @route   POST /api/groups/:groupId/join
// @access  Private
const joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if group is full
    if (group.filledSlots >= group.totalSlots) {
      return res.status(400).json({
        success: false,
        message: 'Group is full',
      });
    }

    // Check if user is already a member
    const existingMember = group.members.find(
      (member) => member.user.toString() === req.user._id.toString()
    );
    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group',
      });
    }

    // Check if user is already in waiting list
    const existingWaiting = group.waitingList.find(
      (w) => w.user.toString() === req.user._id.toString()
    );
    if (existingWaiting) {
      return res.status(400).json({
        success: false,
        message: 'You are already in the waiting list for this group',
      });
    }

    // Add to waiting list
    group.waitingList.push({
      user: req.user._id,
    });
    await group.save();

    res.status(200).json({
      success: true,
      message: 'Join request sent successfully',
      group,
    });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error joining group',
    });
  }
};

// @desc    Approve member (Host only)
// @route   PUT /api/groups/:groupId/approve/:userId
// @access  Private (Host only)
const approveMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is host
    if (group.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can approve members',
      });
    }

    // Check if group is full
    if (group.filledSlots >= group.totalSlots) {
      return res.status(400).json({
        success: false,
        message: 'Group is full',
      });
    }

    const userId = req.params.userId;
    const waitingIndex = group.waitingList.findIndex(
      (w) => w.user.toString() === userId
    );

    if (waitingIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'User not found in waiting list',
      });
    }

    // Remove from waiting list
    group.waitingList.splice(waitingIndex, 1);

    // Add to members
    group.members.push({
      user: userId,
      paymentStatus: 'pending',
      isActive: false,
    });

    group.filledSlots += 1;
    await group.save();

    // Add to user's active circles
    await User.findByIdAndUpdate(userId, {
      $push: {
        activeCircles: {
          groupId: group._id,
          role: 'member',
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Member approved successfully',
      group,
    });
  } catch (error) {
    console.error('Approve member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error approving member',
    });
  }
};

// @desc    Update group credentials (Host only)
// @route   PUT /api/groups/:groupId/credentials
// @access  Private (Host only)
const updateCredentials = async (req, res) => {
  try {
    const { username, password } = req.body;
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is host
    if (group.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can update credentials',
      });
    }

    // Encrypt credentials
    const encrypted = encryptCredentials({ username, password });

    group.credentials = {
      username: encrypted.username,
      password: encrypted.password,
      lastUpdated: new Date(),
    };
    group.credentialsEncrypted = true;

    await group.save();

    res.status(200).json({
      success: true,
      message: 'Credentials updated successfully',
    });
  } catch (error) {
    console.error('Update credentials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating credentials',
    });
  }
};

// @desc    Get credentials (Members only)
// @route   GET /api/groups/:groupId/credentials
// @access  Private (Members only)
const getCredentials = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId).select('+credentials');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is a member or host
    const isMember = group.members.some(
      (member) => member.user.toString() === req.user._id.toString()
    );
    const isHost = group.host.toString() === req.user._id.toString();

    if (!isMember && !isHost) {
      return res.status(403).json({
        success: false,
        message: 'You must be a member to view credentials',
      });
    }

    // Check if user has paid
    if (!isHost) {
      const member = group.members.find(
        (m) => m.user.toString() === req.user._id.toString()
      );
      if (!member || member.paymentStatus !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Please complete payment to view credentials',
        });
      }
    }

    // Decrypt credentials
    const decrypted = decryptCredentials({
      username: group.credentials.username,
      password: group.credentials.password,
    });

    res.status(200).json({
      success: true,
      credentials: decrypted,
      lastUpdated: group.credentials.lastUpdated,
    });
  } catch (error) {
    console.error('Get credentials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error retrieving credentials',
    });
  }
};

// @desc    Leave group
// @route   POST /api/groups/:groupId/leave
// @access  Private
const leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is host
    if (group.host.toString() === req.user._id.toString()) {
      // Host cannot leave, must transfer ownership or delete group
      return res.status(400).json({
        success: false,
        message: 'Host cannot leave. Transfer ownership or delete the group.',
      });
    }

    // Remove user from members
    const memberIndex = group.members.findIndex(
      (member) => member.user.toString() === req.user._id.toString()
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'You are not a member of this group',
      });
    }

    group.members.splice(memberIndex, 1);
    group.filledSlots -= 1;
    await group.save();

    // Remove from user's active circles
    await User.findByIdAndUpdate(req.user._id, {
      $pull: {
        activeCircles: {
          groupId: group._id,
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'You have left the group successfully',
    });
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error leaving group',
    });
  }
};

module.exports = {
  createGroup,
  getAllGroups,
  getGroupById,
  joinGroup,
  approveMember,
  updateCredentials,
  getCredentials,
  leaveGroup,
};