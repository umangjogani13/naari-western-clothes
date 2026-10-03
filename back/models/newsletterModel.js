const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Subscribed', 'Unsubscribed'],
    default: 'Subscribed'
  },
  source: {
    type: String,
    default: 'Home Style Club Banner'
  }
}, {
  timestamps: true
});

const settingsSchema = new mongoose.Schema({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  discountBadge: {
    type: String,
    default: ''
  },
  buttonText: {
    type: String,
    default: ''
  },
  modelImage: {
    type: String,
    default: ''
  },
  bgColor: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const NewsletterSubscriber = mongoose.model('NewsletterSubscriber', subscriberSchema);
const NewsletterSettings = mongoose.model('NewsletterSettings', settingsSchema);

module.exports = {
  NewsletterSubscriber,
  NewsletterSettings
};
