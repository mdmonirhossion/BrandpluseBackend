import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    lowercase: true
  },
  description: String,
  website: String,
  logo: String,
  industry: {
    type: String,
    enum: ['technology', 'fashion', 'food', 'healthcare', 'finance', 'entertainment', 'sports', 'other'],
    default: 'other'
  },
  keywords: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'paused', 'archived'],
    default: 'active'
  },
  alertThreshold: {
    mentions: {
      type: Number,
      default: 100
    },
    sentiment: {
      type: Number,
      default: -0.5
    }
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

brandSchema.index({ userId: 1, name: 1 }, { unique: true });
brandSchema.index({ slug: 1 });

brandSchema.pre('save', function(next) {
  try {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    next();
  } catch (error) {
    next(error);
  }
});

export default mongoose.model('Brand', brandSchema);