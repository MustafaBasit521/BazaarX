import { CustomerProfile } from '../models/CustomerProfile.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';
import { slugify } from '../utils/slugify.js';
import { sendWelcomeEmail } from '../services/email.service.js';

// publicUser: returns only safe user fields for API responses.
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status
});

// register: creates a customer or seller account and related profile.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, shopName, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  if (role === 'seller' && !shopName) {
    throw new ApiError(422, 'Shop name is required for seller registration');
  }

  const user = await User.create({ name, email, password, role });

  if (role === 'seller') {
    const baseSlug = slugify(shopName);
    await SellerProfile.create({
      user: user._id,
      shopName,
      slug: `${baseSlug}-${user._id.toString().slice(-6)}`,
      phone
    });
  } else {
    await CustomerProfile.create({
      user: user._id,
      phone
    });
  }

  const token = signToken(user);
  sendWelcomeEmail(user);

  res.status(201).json({
    message: 'Account created successfully',
    token,
    user: publicUser(user)
  });
});

// login: verifies credentials, checks account status, and returns a JWT session.
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, `Account is ${user.status}`);
  }

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    message: 'Logged in successfully',
    token: signToken(user),
    user: publicUser(user)
  });
});

// getMe: returns the currently authenticated user's public profile.
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
