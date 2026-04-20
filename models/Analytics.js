import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  brandId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  mentions: {
    total: {
      type: Number,
      default: 0
    },
    positive: {
      type: Number,
      default: 0
    },
    negative: {
      type: Number,
      default: 0
    },
    neutral: {
      type: Number,
      default: 0
    }
  },
  sentiment: {
    score: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    },
    label: {
      type: String,
      enum: ['positive', 'negative', 'neutral'],
      default: 'neutral'
    }
  },
  reach: {
    type: Number,
    default: 0
  },
  engagement: {
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  sources: {
    twitter: {
      type: Number,
      default: 0
    },
    facebook: {
      type: Number,
      default: 0
    },
    instagram: {
      type: Number,
      default: 0
    },
    news: {
      type: Number,
      default: 0
    },
    other: {
      type: Number,
      default: 0
    }
  },
  topMentions: [{
    source: String,
    content: String,
    url: String,
    date: Date,
    sentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral']
    }
  }]
}, {
  timestamps: true
});

analyticsSchema.index({ brandId: 1, date: -1 });

export default mongoose.model('Analytics', analyticsSchema);