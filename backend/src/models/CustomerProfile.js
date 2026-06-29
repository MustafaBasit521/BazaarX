import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    label: String,
    fullName: String,
    phone: String,
    street: String,
    city: String,
    province: String,
    postalCode: String,
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const customerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    phone: String,
    addresses: [addressSchema],
    preferences: {
      categories: [String],
      priceMin: Number,
      priceMax: Number
    }
  },
  { timestamps: true }
);

export const CustomerProfile = mongoose.model('CustomerProfile', customerProfileSchema);
