const Platform = require('../models/Platform.model');
const Group = require('../models/Group.model');
const User = require('../models/User.model');
const Transaction = require('../models/Transaction.model');

// @desc    Add new platform
// @route   POST /api/admin/platforms
// @access  Private (Admin only)
const addPlatform = async (req, res) => {
  try {
    const { name, slug, description, maxSlots, basePrice, currency, category, features } = req.body;

    const platformExists = await Platform.findOne({ $or: [{ name }, { slug }] });
    if (platformExists) {
      return res.status(400).json({
        success: false,
        message: 'Platform already exists',
      });
    }

    const platform = await Platform.create({
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description,
      maxSlots,
      basePrice,
      currency,
      category,
      features,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      platform,
    });
  } catch (error) {
    console.error('Add platform error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add platform',
    });
  }
};

// @desc    Get all platforms
// @route   GET /api/admin/platforms
// @access  Private (Admin only)
const getPlatforms = async (req, res) => {
  try {
    const platforms = await Platform.find().sort({ popularity: -1, createdAt: -1 });
    
    res.status(200).json({
      success: true,
      platforms,
    });
  } catch (error) {
    console.error('Get platforms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch platforms',
    });
  }
};

// @desc    Update platform
// @route   PUT /api/admin/platforms/:id
// @access  Private (Admin only)
const updatePlatform = async (req, res) => {
  try {
    const platform = await Platform.findById(req.params.id);
    if (!platform) {
      return res.status(404).json({
        success: false,
        message: 'Platform not found',
      });
    }

    const updatedPlatform = await Platform.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      platform: updatedPlatform,
    });
  } catch (error) {
    console.error('Update platform error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update platform',
    });
  }
};

// @desc    Delete platform
// @route   DELETE /api/admin/platforms/:id
// @access  Private (Admin only)
const deletePlatform = async (req, res) => {
  try {
    const platform = await Platform.findById(req.params.id);
    if (!platform) {
      return res.status(404).json({
        success: false,
        message: 'Platform not found',
      });
    }

    // Check if platform is being used by any group
    const groupsUsingPlatform = await Group.countDocuments({
      platform: platform.slug,
    });
    if (groupsUsingPlatform > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete platform. ${groupsUsingPlatform} groups are using it.`,
      });
    }

    await platform.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Platform deleted successfully',
    });
  } catch (error) {
    console.error('Delete platform error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete platform',
    });
  }
};

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalGroups,
      activeGroups,
      totalTransactions,
      totalRevenue,
      platformStats,
    ] = await Promise.all([
      User.countDocuments(),
      Group.countDocuments(),
      Group.countDocuments({ status: 'open' }),
      Transaction.countDocuments({ status: 'completed' }),
      Transaction.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Platform.aggregate([
        {
          $lookup: {
            from: 'groups',
            localField: 'slug',
            foreignField: 'platform',
            as: 'groups',
          },
        },
        {
          $project: {
            name: 1,
            groupCount: { $size: '$groups' },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalGroups,
        activeGroups,
        totalTransactions,
        totalRevenue: totalRevenue[0]?.total || 0,
        platformStats,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
    });
  }
};

module.exports = {
  addPlatform,
  getPlatforms,
  updatePlatform,
  deletePlatform,
  getStats,
};