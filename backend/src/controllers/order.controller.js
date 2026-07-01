import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  const productIds = req.body.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const items = req.body.items.map((item) => {
    const product = productMap.get(item.product);
    if (!product) throw new ApiError(404, `Product not found: ${item.product}`);
    if (product.stock < item.quantity) throw new ApiError(409, `${product.name} has insufficient stock`);

    return {
      product: product._id,
      seller: product.seller,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity
    };
  });

  const totalAmount = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const order = await Order.create({
    customer: req.user._id,
    items,
    shippingAddress: req.body.shippingAddress,
    totalAmount
  });

  await Promise.all(
    req.body.items.map((item) =>
      Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } })
    )
  );

  res.status(201).json({ message: 'Order placed', order });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'seller'
      ? { 'items.seller': req.user._id }
      : { customer: req.user._id };

  const orders = await Order.find(filter)
    .populate('customer', 'name email')
    .sort('-createdAt');
  res.json({ orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      'items.seller': req.user._id
    },
    { status: req.body.status },
    { new: true }
  );

  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ message: 'Order status updated', order });
});
