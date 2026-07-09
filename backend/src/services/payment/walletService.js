import { Commission } from '../../models/Commission.js';
import { Order } from '../../models/Order.js';
import { SellerPayout } from '../../models/SellerPayout.js';
import { SellerWallet } from '../../models/SellerWallet.js';
import { ApiError } from '../../utils/apiError.js';

export const getOrCreateSellerWallet = async (sellerId) => {
  return SellerWallet.findOneAndUpdate(
    { seller: sellerId },
    { $setOnInsert: { seller: sellerId } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
};

export const updateSellerWalletAfterPayment = async (commissions) => {
  await Promise.all(
    commissions.map((commission) =>
      SellerWallet.findOneAndUpdate(
        { seller: commission.seller },
        {
          $setOnInsert: { seller: commission.seller },
          $inc: {
            totalEarnings: commission.sellerAmount,
            pendingBalance: commission.sellerAmount,
            totalCommissionDeducted: commission.commissionAmount
          }
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )
    )
  );
};

export const releaseSellerPendingBalanceAfterDelivery = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order || order.status !== 'delivered') return [];

  const commissions = await Commission.find({ order: orderId, status: 'calculated' });
  const updatedWallets = [];

  for (const commission of commissions) {
    const wallet = await SellerWallet.findOneAndUpdate(
      { seller: commission.seller, pendingBalance: { $gte: commission.sellerAmount } },
      {
        $inc: {
          pendingBalance: -commission.sellerAmount,
          availableBalance: commission.sellerAmount
        }
      },
      { new: true }
    );

    if (wallet) updatedWallets.push(wallet);
  }

  return updatedWallets;
};

export const requestSellerPayout = async ({ seller, amount, method, accountTitle, accountNumber, bankName }) => {
  const wallet = await getOrCreateSellerWallet(seller);
  if (wallet.availableBalance < amount) {
    throw new ApiError(409, 'Insufficient available balance for payout');
  }

  return SellerPayout.create({
    seller,
    amount,
    method,
    accountTitle,
    accountNumber,
    bankName
  });
};

export const processSellerPayout = async (payoutId, status, adminNote, payoutReference) => {
  const payout = await SellerPayout.findById(payoutId);
  if (!payout) throw new ApiError(404, 'Payout request not found');
  if (payout.status === 'paid') throw new ApiError(409, 'Paid payout cannot be changed');

  if (status === 'paid') {
    const wallet = await SellerWallet.findOneAndUpdate(
      { seller: payout.seller, availableBalance: { $gte: payout.amount } },
      {
        $inc: {
          availableBalance: -payout.amount,
          paidOutBalance: payout.amount
        }
      },
      { new: true }
    );

    if (!wallet) throw new ApiError(409, 'Insufficient available balance for payout');
    payout.paidAt = new Date();
  }

  payout.status = status;
  payout.adminNote = adminNote;
  payout.payoutReference = payoutReference;
  payout.processedAt = ['processing', 'paid', 'rejected', 'failed'].includes(status) ? new Date() : payout.processedAt;
  await payout.save();

  return payout;
};
