const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: '' },
  storeDomain: { type: String, default: '' },
  supportEmail: { type: String, default: '' },
  supportPhone: { type: String, default: '' },
  officeAddress: { type: String, default: '' },
  workingHours: { type: String, default: '' },
  currency: { type: String, default: 'INR (₹)' },
  announcements: {
    type: [String],
    default: []
  },
  gateways: {
    upi: { enabled: { type: Boolean, default: false }, merchantId: { type: String, default: '' }, provider: { type: String, default: '' } },
    cards: { enabled: { type: Boolean, default: false }, apiKey: { type: String, default: '' }, provider: { type: String, default: '' } },
    cod: { enabled: { type: Boolean, default: true }, fee: { type: Number, default: 0 } }
  },
  shippingRules: [
    {
      region: { type: String, default: '' },
      standard: { type: String, default: '' },
      express: { type: String, default: '' },
      minFreeLimit: { type: String, default: '' }
    }
  ],
  shippingPolicy: [
    {
      number: { type: String },
      title: { type: String },
      description: { type: String },
      icon: { type: String }
    }
  ],
  privacyPolicy: [
    {
      number: { type: String },
      title: { type: String },
      description: { type: String },
      icon: { type: String }
    }
  ],
  termsConditions: [
    {
      number: { type: String },
      title: { type: String },
      description: { type: String },
      icon: { type: String }
    }
  ],
  returnPolicy: [
    {
      number: { type: String },
      title: { type: String },
      description: { type: String },
      icon: { type: String }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
