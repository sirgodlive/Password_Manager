const mongoose = require('mongoose');

const PlatformSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: null,
    },
    maxSlots: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      enum: ['streaming', 'music', 'gaming', 'productivity', 'other'],
      default: 'streaming',
    },
    features: {
      familyPlan: {
        type: Boolean,
        default: true,
      },
      supportsProfiles: {
        type: Boolean,
        default: true,
      },
      locationRestriction: {
        type: Boolean,
        default: false,
      },
    },
    settings: {
      type: Map,
      of: String,
    },
    popularity: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Platform', PlatformSchema);