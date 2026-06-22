const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a group name'],
      trim: true,
      maxlength: 50,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    platform: {
      type: String,
      required: true,
      enum: ['spotify', 'netflix', 'showmax', 'youtube', 'disney', 'hbo', 'apple', 'amazon', 'other'],
    },
    customPlatformName: {
      type: String,
      required: function () {
        return this.platform === 'other';
      },
    },
    totalSlots: {
      type: Number,
      required: true,
      min: 2,
      max: 10,
    },
    filledSlots: {
      type: Number,
      default: 0,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    pricePerSlot: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
    },
    status: {
      type: String,
      enum: ['open', 'full', 'paused', 'expired'],
      default: 'open',
    },
    credentials: {
      username: {
        type: String,
        select: false,
      },
      password: {
        type: String,
        select: false,
      },
      lastUpdated: Date,
    },
    credentialsEncrypted: {
      type: Boolean,
      default: false,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        profileName: {
          type: String,
          default: null,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        paymentStatus: {
          type: String,
          enum: ['active', 'pending', 'overdue', 'inactive'],
          default: 'pending',
        },
        lastPaymentDate: Date,
        nextPaymentDate: Date,
        autoPay: {
          type: Boolean,
          default: false,
        },
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    waitingList: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        requestedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    rules: {
      type: String,
      maxlength: 1000,
    },
    requireLocationMatch: {
      type: Boolean,
      default: false,
    },
    countryRestriction: {
      type: String,
      default: null,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    chatMessages: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        message: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        isSystem: {
          type: Boolean,
          default: false,
        },
      },
    ],
    lastActivity: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
GroupSchema.index({ platform: 1, status: 1 });
GroupSchema.index({ host: 1 });
GroupSchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Group', GroupSchema);