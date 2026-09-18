const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Offer title is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    badgeText: {
      type: String,
      trim: true,
      default: 'SPECIAL OFFER'
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Discount type is required (percentage or fixed)'],
      default: 'percentage'
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value cannot be negative']
    },
    minPurchaseAmount: {
      type: Number,
      default: 0,
      min: [0, 'Minimum purchase amount cannot be negative']
    },
    maxDiscountAmount: {
      type: Number,
      default: 0, // 0 or null means no cap
      min: [0, 'Maximum discount cap cannot be negative']
    },
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    },
    targetType: {
      type: String,
      enum: ['all_products', 'category', 'specific_products'],
      default: 'all_products'
    },
    targetCategories: {
      type: [String],
      default: []
    },
    targetProducts: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Product',
      default: []
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    },
    priority: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true
  }
);

// Index for active queries
offerSchema.index({ status: 1, startDate: 1, endDate: 1 });

const Offer = mongoose.model('Offer', offerSchema);

module.exports = Offer;
