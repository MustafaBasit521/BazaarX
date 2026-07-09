import { Commission } from '../models/Commission.js';
import { Payment } from '../models/Payment.js';
import { SellerPayout } from '../models/SellerPayout.js';
import {
  attachManualPaymentProof,
  createPaymentForOrder,
  markPaymentFailed,
  markPaymentPaid
} from '../services/payment/paymentService.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// createPayment: creates a payment record for a customer's existing order.
export const createPayment = asyncHandler(async (req, res) => {
  const payment = await createPaymentForOrder(req.body.orderId, req.user._id, req.body.paymentMethod);
  res.status(201).json({ message: 'Payment created', payment });
});

// listMyPayments: returns payments owned by the logged-in customer.
export const listMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ customer: req.user._id }).populate('order').sort('-createdAt');
  res.json({ payments });
});

// submitManualProof: attaches a manual payment proof image to a pending payment.
export const submitManualProof = asyncHandler(async (req, res) => {
  const payment = await attachManualPaymentProof(req.params.id, req.user._id, req.body.proofImageUrl);
  res.json({ message: 'Payment proof submitted', payment });
});

// simulatePaymentSuccess: marks a development simulated payment as paid.
export const simulatePaymentSuccess = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ _id: req.params.id, customer: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment not found');
  const updatedPayment = await markPaymentPaid(
    payment._id,
    payment.providerTransactionId || `SIM-${Date.now()}`,
    { simulated: true, result: 'success' }
  );
  res.json({ message: 'Payment simulated as paid', payment: updatedPayment });
});

// simulatePaymentFailure: marks a development simulated payment as failed.
export const simulatePaymentFailure = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ _id: req.params.id, customer: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment not found');
  const updatedPayment = await markPaymentFailed(payment._id, 'Simulated payment failure');
  res.json({ message: 'Payment simulated as failed', payment: updatedPayment });
});

// listAdminPayments: returns all platform payments for admins.
export const listAdminPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find().populate('customer', 'name email').populate('seller', 'name email').populate('order').sort('-createdAt').limit(200);
  res.json({ payments });
});

// listAdminCommissions: returns all calculated platform commissions.
export const listAdminCommissions = asyncHandler(async (req, res) => {
  const commissions = await Commission.find().populate('seller', 'name email').populate('order').populate('payment').sort('-createdAt').limit(200);
  res.json({ commissions });
});

// listAdminPayouts: returns seller payout requests for admins.
export const listAdminPayouts = asyncHandler(async (req, res) => {
  const payouts = await SellerPayout.find().populate('seller', 'name email').sort('-createdAt').limit(200);
  res.json({ payouts });
});

// verifyManualPayment: lets admin verify manual payment proof and mark payment paid.
export const verifyManualPayment = asyncHandler(async (req, res) => {
  const payment = await markPaymentPaid(req.params.id, `MANUAL-${Date.now()}`, { verifiedBy: req.user._id, note: 'Manual payment verified' });
  res.json({ message: 'Manual payment verified', payment });
});

// rejectManualPayment: lets admin reject manual payment proof.
export const rejectManualPayment = asyncHandler(async (req, res) => {
  const payment = await markPaymentFailed(req.params.id, 'Manual payment rejected by admin');
  res.json({ message: 'Manual payment rejected', payment });
});
