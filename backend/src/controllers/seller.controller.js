import { SellerProfile } from '../models/SellerProfile.js';
import { SubscriptionPlan } from '../models/SubscriptionPlan.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// getSellerProfile: returns the logged-in seller's business profile.
export const getSellerProfile = asyncHandler(async (req, res) => {
  const profile = await SellerProfile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Seller profile not found');
  res.json({ profile });
});

// updateSellerProfile: updates seller shop details and optionally the owner's account name.
export const updateSellerProfile = asyncHandler(async (req, res) => {
  const allowed = ['shopName', 'description', 'category', 'phone', 'address', 'logoUrl', 'bannerUrl'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const profile = await SellerProfile.findOneAndUpdate(
    { user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!profile) throw new ApiError(404, 'Seller profile not found');

  // Also sync name to User if provided
  if (req.body.ownerName) {
    await User.findByIdAndUpdate(req.user._id, { name: req.body.ownerName });
  }

  res.json({ message: 'Profile updated', profile });
});

// listSellerPlans: returns available subscription plans for sellers.
export const listSellerPlans = asyncHandler(async (req, res) => {
  const plans = await SubscriptionPlan.find({ isActive: true }).sort('priceMonthly');
  res.json({ plans });
});
