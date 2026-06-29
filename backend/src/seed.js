import { connectDb } from './config/db.js';
import { SubscriptionPlan } from './models/SubscriptionPlan.js';
import { User } from './models/User.js';

const seed = async () => {
  await connectDb();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@bazaarx.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin12345';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'BazaarX Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
      status: 'active'
    });
  }

  const plans = [
    {
      name: 'Free',
      code: 'free',
      priceMonthly: 0,
      productLimit: 10,
      aiCreditsMonthly: 10,
      features: ['Basic shop', '10 products', '10 AI credits']
    },
    {
      name: 'Starter',
      code: 'starter',
      priceMonthly: 999,
      productLimit: 100,
      aiCreditsMonthly: 100,
      features: ['More products', 'More AI credits', 'Basic analytics']
    },
    {
      name: 'Growth',
      code: 'growth',
      priceMonthly: 2499,
      productLimit: 500,
      aiCreditsMonthly: 500,
      features: ['Featured visibility', 'Advanced analytics', 'Priority seller tools']
    }
  ];

  await Promise.all(
    plans.map((plan) =>
      SubscriptionPlan.findOneAndUpdate({ code: plan.code }, plan, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      })
    )
  );

  console.log(`Seed complete. Admin: ${adminEmail}`);
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
