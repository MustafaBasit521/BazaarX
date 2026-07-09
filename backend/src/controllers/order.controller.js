import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import {
  sendCustomerOrderConfirmedEmail,
  sendCustomerOrderPlacedEmail,
  sendSellerOrderReceivedEmail
} from '../services/email.service.js';
import { createPaymentForOrder, markPaymentPaid } from '../services/payment/paymentService.js';
import { releaseSellerPendingBalanceAfterDelivery } from '../services/payment/walletService.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// createOrder: creates a customer order, safely reduces stock, and notifies customer/sellers.
export const createOrder = asyncHandler(async (req, res) => {
  const quantityByProduct = req.body.items.reduce((map, item) => {
    map.set(item.product, (map.get(item.product) || 0) + item.quantity);
    return map;
  }, new Map());
  const requestedItems = [...quantityByProduct.entries()].map(([product, quantity]) => ({ product, quantity }));
  const productIds = requestedItems.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const items = requestedItems.map((item) => {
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
  const decremented = [];
  for (const item of requestedItems) {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: item.product, status: 'active', stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      await Promise.all(
        decremented.map((previous) =>
          Product.updateOne({ _id: previous.product }, { $inc: { stock: previous.quantity } })
        )
      );
      const product = productMap.get(item.product);
      throw new ApiError(409, `${product?.name || 'Product'} has insufficient stock`);
    }

    decremented.push(item);
  }

  let order;
  try {
    order = await Order.create({
      customer: req.user._id,
      items,
      shippingAddress: req.body.shippingAddress,
      totalAmount,
      paymentMethod: req.body.paymentMethod || 'cod',
      paymentStatus: req.body.paymentMethod === 'cod' || !req.body.paymentMethod ? 'cod_pending' : 'pending'
    });
  } catch (error) {
    await Promise.all(
      decremented.map((previous) =>
        Product.updateOne({ _id: previous.product }, { $inc: { stock: previous.quantity } })
      )
    );
    throw error;
  }

  const payment = await createPaymentForOrder(order._id, req.user._id, req.body.paymentMethod || 'cod');
  sendCustomerOrderPlacedEmail(req.user, order);
  const sellerIds = [...new Set(order.items.map((item) => item.seller.toString()))];
  const sellers = await User.find({ _id: { $in: sellerIds } });
  sellers.forEach((seller) => {
    const sellerOrder = {
      ...order.toObject(),
      items: order.items.filter((item) => item.seller.toString() === seller._id.toString())
    };
    sendSellerOrderReceivedEmail(seller, sellerOrder);
  });

  res.status(201).json({ message: 'Order placed', order, payment });
});

// listMyOrders: returns seller orders or customer orders depending on the logged-in role.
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

// updateOrderStatus: lets a seller move an order through confirmed/shipped/delivered states.
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const existingOrder = await Order.findOne({
    _id: req.params.id,
    'items.seller': req.user._id
  });

  if (!existingOrder) throw new ApiError(404, 'Order not found');

  const previousStatus = existingOrder.status;
  existingOrder.status = req.body.status;
  const order = await existingOrder.save();

  if (req.body.status === 'delivered' && previousStatus !== 'delivered') {
    const payment = await Payment.findOne({ order: order._id });
    if (payment && payment.paymentMethod === 'cod' && payment.status === 'pending') {
      await markPaymentPaid(payment._id, `COD-${Date.now()}`, { collectedOnDelivery: true });
    }
    await releaseSellerPendingBalanceAfterDelivery(order._id);
  }

  if (req.body.status === 'confirmed' && previousStatus !== 'confirmed') {
    const customer = await User.findById(order.customer);
    if (customer) sendCustomerOrderConfirmedEmail(customer, order);
  }

  res.json({ message: 'Order status updated', order });
});
