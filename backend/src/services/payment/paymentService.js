import { Order } from '../../models/Order.js';
import { Payment } from '../../models/Payment.js';
import { ApiError } from '../../utils/apiError.js';
import { calculateCommissionForPayment } from './commissionService.js';
import { updateSellerWalletAfterPayment } from './walletService.js';
import { simulatedProvider } from './providers/simulatedProvider.js';

const providerByMethod = {
  cod: 'none',
  manual_bank: 'bank_transfer',
  manual_jazzcash: 'jazzcash',
  manual_easypaisa: 'easypaisa',
  simulated_online: 'simulated',
  gateway: 'simulated'
};

export const createPaymentForOrder = async (orderId, customerId, method = 'cod') => {
  const order = await Order.findOne({ _id: orderId, customer: customerId });
  if (!order) throw new ApiError(404, 'Order not found');

  const provider = providerByMethod[method];
  if (!provider) throw new ApiError(422, 'Unsupported payment method');

  const existingPayment = await Payment.findOne({ order: order._id });
  if (existingPayment) return existingPayment;

  const sellerIds = [...new Set(order.items.map((item) => item.seller.toString()))];
  const payment = await Payment.create({
    order: order._id,
    customer: customerId,
    seller: sellerIds.length === 1 ? sellerIds[0] : undefined,
    amount: order.totalAmount,
    currency: 'PKR',
    paymentMethod: method,
    provider,
    status: method === 'cod' ? 'pending' : 'pending'
  });

  if (method === 'simulated_online') {
    const providerPayment = await simulatedProvider.createPayment(payment);
    payment.providerTransactionId = providerPayment.providerTransactionId;
    payment.providerResponse = providerPayment.providerResponse;
    await payment.save();
  }

  order.paymentMethod = method;
  order.paymentStatus = method === 'cod' ? 'pending' : 'pending';
  await order.save();

  return payment;
};

export const markPaymentPaid = async (paymentId, providerTransactionId, providerResponse) => {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ApiError(404, 'Payment not found');
  if (payment.status === 'paid') return payment;

  const order = await Order.findById(payment.order);
  if (!order) throw new ApiError(404, 'Order not found');

  payment.status = 'paid';
  payment.providerTransactionId = providerTransactionId || payment.providerTransactionId;
  payment.providerResponse = providerResponse || payment.providerResponse;
  payment.paidAt = new Date();
  await payment.save();

  order.paymentStatus = 'paid';
  order.status = order.status === 'pending' ? 'confirmed' : order.status;
  await order.save();

  const commissions = await calculateCommissionForPayment(payment, order);
  await updateSellerWalletAfterPayment(commissions);

  return payment;
};

export const markPaymentFailed = async (paymentId, reason) => {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ApiError(404, 'Payment not found');

  payment.status = 'failed';
  payment.providerResponse = { reason };
  await payment.save();

  await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'failed' });
  return payment;
};

export const attachManualPaymentProof = async (paymentId, customerId, proofImageUrl) => {
  const payment = await Payment.findOne({ _id: paymentId, customer: customerId });
  if (!payment) throw new ApiError(404, 'Payment not found');
  if (!payment.paymentMethod.startsWith('manual_')) throw new ApiError(422, 'Payment is not a manual payment');

  payment.proofImageUrl = proofImageUrl;
  payment.providerResponse = { proofSubmittedAt: new Date() };
  await payment.save();
  return payment;
};
