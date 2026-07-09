import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { SubscriptionPlan } from '../models/SubscriptionPlan.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// getDashboardStats: calculates platform totals for the admin overview dashboard.
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [sellers, customers, products, activeProducts, orders, revenue] = await Promise.all([
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }])
  ]);

  res.json({
    stats: {
      sellers,
      customers,
      products,
      activeProducts,
      orders,
      revenue: revenue[0]?.total || 0
    }
  });
});

// listUsers: returns admin-filtered users, optionally by role.
export const listUsers = asyncHandler(async (req, res) => {
  const role = req.query.role;
  const filter = role ? { role } : {};
  const users = await User.find(filter).select('-password').sort('-createdAt').limit(100);

  res.json({ users });
});

// updateUserStatus: lets admin activate, warn, or suspend a non-admin account.
export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'super_admin') throw new ApiError(403, 'Super admin status cannot be changed here');

  user.status = req.body.status;
  await user.save();

  if (user.role === 'seller') {
    await SellerProfile.updateOne(
      { user: user._id },
      {
        activityStatus: req.body.status === 'suspended' ? 'suspended' : req.body.status === 'warned' ? 'at_risk' : 'active',
        warnedAt: req.body.status === 'warned' ? new Date() : undefined,
        suspendedAt: req.body.status === 'suspended' ? new Date() : undefined
      }
    );
  }

  res.json({ message: 'User status updated', user });
});

// listAdminProducts: returns products with seller details for moderation.
export const listAdminProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate('sellerProfile', 'shopName slug')
    .sort('-createdAt')
    .limit(100);

  res.json({ products });
});

// listAdminOrders: returns recent marketplace orders for admin review.
export const listAdminOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('customer', 'name email')
    .sort('-createdAt')
    .limit(100);

  res.json({ orders });
});

// listAdminPlans: returns subscription plans configured in the database.
export const listAdminPlans = asyncHandler(async (req, res) => {
  const plans = await SubscriptionPlan.find().sort('priceMonthly');
  res.json({ plans });
});
