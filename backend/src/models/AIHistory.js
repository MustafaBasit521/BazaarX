import mongoose from 'mongoose';

const aiHistorySchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: ['description', 'caption', 'hashtags', 'reply', 'insight'],
      required: true
    },
    input: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    output: {
      type: String,
      required: true
    },
    creditsUsed: {
      type: Number,
      default: 1
    },
    provider: {
      type: String,
      default: 'mock'
    }
  },
  { timestamps: true }
);

export const AIHistory = mongoose.model('AIHistory', aiHistorySchema);
