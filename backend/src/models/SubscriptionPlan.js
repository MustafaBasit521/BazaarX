import mongoose from 'mongoose';

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      enum: ['free', 'starter', 'growth']
    },
    priceMonthly: {
      type: Number,
      default: 0
    },
    productLimit: {
      type: Number,
      required: true
    },
    aiCreditsMonthly: {
      type: Number,
      required: true
    },
    features: [String],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export const SubscriptionPlan = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
