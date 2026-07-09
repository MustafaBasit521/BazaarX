import { z } from 'zod';

export const createPaymentSchema = z.object({
  body: z.object({
    orderId: z.string().min(1),
    paymentMethod: z.enum(['cod', 'manual_bank', 'manual_jazzcash', 'manual_easypaisa', 'simulated_online', 'gateway'])
  })
});

export const paymentIdSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});

export const manualProofSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    proofImageUrl: z.string().url()
  })
});

export const payoutRequestSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    method: z.enum(['bank_transfer', 'jazzcash', 'easypaisa', 'manual']),
    accountTitle: z.string().min(2).max(120),
    accountNumber: z.string().min(4).max(80),
    bankName: z.string().max(120).optional()
  })
});

export const payoutStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    status: z.enum(['requested', 'processing', 'paid', 'rejected', 'failed']),
    adminNote: z.string().max(1000).optional(),
    payoutReference: z.string().max(120).optional()
  })
});
