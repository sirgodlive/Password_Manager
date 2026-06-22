const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const Transaction = require('../models/Transaction.model');
const Group = require('../models/Group.model');
const User = require('../models/User.model');

// @desc    Create payment intent for joining a group
// @route   POST /api/payments/create-intent
// @access  Private
const createPaymentIntent = async (req, res) => {
  try {
    const { groupId } = req.body;
    
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is already a member
    const isMember = group.members.some(
      (member) => member.user.toString() === req.user._id.toString()
    );
    if (isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group',
      });
    }

    // Create Stripe Customer if not exists
    let customerId = req.user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        name: req.user.username,
        metadata: {
          userId: req.user._id.toString(),
        },
      });
      customerId = customer.id;
      
      // Save customer ID to user
      await User.findByIdAndUpdate(req.user._id, {
        stripeCustomerId: customerId,
      });
    }

    // Calculate amount
    const amount = group.pricePerSlot * 100; // Convert to cents

    // Create Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: group.currency.toLowerCase(),
      customer: customerId,
      metadata: {
        groupId: group._id.toString(),
        userId: req.user._id.toString(),
        type: 'membership_fee',
      },
      description: `Membership for ${group.name}`,
    });

    // Create transaction record
    const transaction = await Transaction.create({
      user: req.user._id,
      group: group._id,
      amount: group.pricePerSlot,
      currency: group.currency,
      type: 'payment',
      status: 'pending',
      stripePaymentIntentId: paymentIntent.id,
      description: `Payment for ${group.name} membership`,
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      transactionId: transaction._id,
      amount: group.pricePerSlot,
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
    });
  }
};

// @desc    Confirm payment and activate membership
// @route   POST /api/payments/confirm
// @access  Private
const confirmPayment = async (req, res) => {
  try {
    const { transactionId, paymentIntentId } = req.body;

    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    // Verify payment intent status
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not completed',
      });
    }

    // Update transaction
    transaction.status = 'completed';
    transaction.completedAt = new Date();
    await transaction.save();

    // Add user to group members
    const group = await Group.findById(transaction.group);
    if (group) {
      // Check if user is in waiting list
      const waitingIndex = group.waitingList.findIndex(
        (w) => w.user.toString() === req.user._id.toString()
      );
      if (waitingIndex !== -1) {
        group.waitingList.splice(waitingIndex, 1);
      }

      // Add to members
      const memberExists = group.members.some(
        (m) => m.user.toString() === req.user._id.toString()
      );
      if (!memberExists) {
        group.members.push({
          user: req.user._id,
          paymentStatus: 'active',
          isActive: true,
          lastPaymentDate: new Date(),
          nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        group.filledSlots += 1;
        await group.save();

        // Add to user's active circles
        await User.findByIdAndUpdate(req.user._id, {
          $push: {
            activeCircles: {
              groupId: group._id,
              role: 'member',
            },
          },
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment confirmed and membership activated',
      group,
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
    });
  }
};

// @desc    Get payment history for user
// @route   GET /api/payments/history
// @access  Private
const getPaymentHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    })
      .populate('group', 'name platform')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history',
    });
  }
};

// @desc    Handle Stripe webhook
// @route   POST /api/payments/webhook
// @access  Public (Stripe webhook)
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        await handlePaymentSuccess(paymentIntent);
        break;
      
      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        await handlePaymentFailed(failedPayment);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
    });
  }
};

// Helper functions for webhook events
const handlePaymentSuccess = async (paymentIntent) => {
  const transaction = await Transaction.findOne({
    stripePaymentIntentId: paymentIntent.id,
  });
  
  if (transaction && transaction.status === 'pending') {
    transaction.status = 'completed';
    transaction.completedAt = new Date();
    await transaction.save();
  }
};

const handlePaymentFailed = async (paymentIntent) => {
  const transaction = await Transaction.findOne({
    stripePaymentIntentId: paymentIntent.id,
  });
  
  if (transaction) {
    transaction.status = 'failed';
    await transaction.save();
  }
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  handleWebhook,
};