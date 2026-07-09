import { z } from 'zod';

const addressSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().min(5).max(30),
  street: z.string().min(3).max(200),
  city: z.string().min(2).max(80),
  province: z.string().min(2).max(80),
  postalCode: z.string().max(20).optional()
});

export const createOrderSchema = z.object({
  body: z.object({
    items: z.array(
      z.object({
        product: z.string().min(1),
        quantity: z.number().int().positive()
      })
    ).min(1),
    paymentMethod: z.enum(['cod', 'manual_bank', 'manual_jazzcash', 'manual_easypaisa', 'simulated_online', 'gateway']).default('cod'),
    shippingAddress: addressSchema
  })
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
  })
});
