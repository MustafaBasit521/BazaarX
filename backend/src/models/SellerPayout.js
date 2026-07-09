import mongoose from 'mongoose';

const sellerPayoutSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    method: {
      type: String,
      enum: ['bank_transfer', 'jazzcash', 'easypaisa', 'manual'],
      required: true
    },
    accountTitle: {
      type: String,
      required: true,
      trim: true
    },
    accountNumber: {
      type: String,
      required: true,
      trim: true
    },
    bankName: String,
    status: {
      type: String,
      enum: ['requested', 'processing', 'paid', 'rejected', 'failed'],
      default: 'requested',
      index: true
    },
    requestedAt: {
      type: Date,
      default: Date.now
    },
    processedAt: Date,
    paidAt: Date,
    payoutReference: String,
    adminNote: String
  },
  { timestamps: true }
);

sellerPayoutSchema.index({ seller: 1, createdAt: -1 });

export const SellerPayout = mongoose.model('SellerPayout', sellerPayoutSchema);
