import { SellerPayout } from '../models/SellerPayout.js';
import { getOrCreateSellerWallet, processSellerPayout, requestSellerPayout } from '../services/payment/walletService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// getSellerWallet: returns the logged-in seller's current wallet balances.
export const getSellerWallet = asyncHandler(async (req, res) => {
  const wallet = await getOrCreateSellerWallet(req.user._id);
  res.json({ wallet });
});

// listSellerPayouts: returns payout requests owned by the logged-in seller.
export const listSellerPayouts = asyncHandler(async (req, res) => {
  const payouts = await SellerPayout.find({ seller: req.user._id }).sort('-createdAt');
  res.json({ payouts });
});

// requestPayout: creates a payout request if seller has enough available balance.
export const requestPayout = asyncHandler(async (req, res) => {
  const payout = await requestSellerPayout({ seller: req.user._id, ...req.body });
  res.status(201).json({ message: 'Payout requested', payout });
});

// updatePayoutStatus: lets admin process/reject/pay payout requests.
export const updatePayoutStatus = asyncHandler(async (req, res) => {
  const payout = await processSellerPayout(req.params.id, req.body.status, req.body.adminNote, req.body.payoutReference);
  res.json({ message: 'Payout status updated', payout });
});
