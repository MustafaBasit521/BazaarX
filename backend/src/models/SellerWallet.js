import mongoose from 'mongoose';

const sellerWalletSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0
    },
    pendingBalance: {
      type: Number,
      default: 0,
      min: 0
    },
    availableBalance: {
      type: Number,
      default: 0,
      min: 0
    },
    paidOutBalance: {
      type: Number,
      default: 0,
      min: 0
    },
    totalCommissionDeducted: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

export const SellerWallet = mongoose.model('SellerWallet', sellerWalletSchema);
