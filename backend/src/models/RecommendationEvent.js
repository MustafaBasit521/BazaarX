import mongoose from 'mongoose';

const recommendationEventSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    action: {
      type: String,
      enum: ['view', 'search', 'cart', 'order', 'review'],
      required: true,
      index: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    category: String,
    searchTerm: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

export const RecommendationEvent = mongoose.model('RecommendationEvent', recommendationEventSchema);
