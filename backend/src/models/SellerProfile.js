import mongoose from 'mongoose';

const sellerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    shopName: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: String,
    category: String,
    phone: String,
    logoUrl: String,
    bannerUrl: String,
    address: String,
    plan: {
      type: String,
      enum: ['free', 'starter', 'growth'],
      default: 'free'
    },
    aiCredits: {
      type: Number,
      default: 10
    },
    activityStatus: {
      type: String,
      enum: ['active', 'at_risk', 'suspended'],
      default: 'active',
      index: true
    },
    warnedAt: Date,
    suspendedAt: Date
  },
  { timestamps: true }
);

export const SellerProfile = mongoose.model('SellerProfile', sellerProfileSchema);
