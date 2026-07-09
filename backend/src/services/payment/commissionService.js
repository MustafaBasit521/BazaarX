import { Commission } from '../../models/Commission.js';
import { env } from '../../config/env.js';

export const calculateCommissionForPayment = async (payment, order) => {
  const totalsBySeller = new Map();

  order.items.forEach((item) => {
    const sellerId = item.seller.toString();
    totalsBySeller.set(sellerId, (totalsBySeller.get(sellerId) || 0) + Number(item.lineTotal || 0));
  });

  const commissions = [];
  for (const [sellerId, orderAmount] of totalsBySeller.entries()) {
    const commissionRate = Number.isFinite(env.commissionRate) ? env.commissionRate : 10;
    const commissionAmount = Number(((orderAmount * commissionRate) / 100).toFixed(2));
    const sellerAmount = Number((orderAmount - commissionAmount).toFixed(2));

    const commission = await Commission.findOneAndUpdate(
      { payment: payment._id, seller: sellerId },
      {
        order: order._id,
        payment: payment._id,
        seller: sellerId,
        orderAmount,
        commissionRate,
        commissionAmount,
        sellerAmount,
        status: 'calculated'
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    commissions.push(commission);
  }

  return commissions;
};
