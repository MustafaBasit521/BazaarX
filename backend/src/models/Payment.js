import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'PKR',
      uppercase: true
    },
    paymentMethod: {
      type: String,
      enum: ['cod', 'manual_bank', 'manual_jazzcash', 'manual_easypaisa', 'simulated_online', 'gateway'],
      required: true
    },
    provider: {
      type: String,
      enum: ['none', 'jazzcash', 'easypaisa', 'payfast', 'safepay', 'bank_transfer', 'simulated'],
      default: 'none'
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled', 'refunded'],
      default: 'pending',
      index: true
    },
    providerTransactionId: {
      type: String,
      index: true,
      sparse: true
    },
    providerResponse: mongoose.Schema.Types.Mixed,
    proofImageUrl: String,
    paidAt: Date
  },
  { timestamps: true }
);

paymentSchema.index({ customer: 1, createdAt: -1 });
paymentSchema.index({ seller: 1, createdAt: -1 });

export const Payment = mongoose.model('Payment', paymentSchema);
