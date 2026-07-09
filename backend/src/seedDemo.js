import { connectDb } from './config/db.js';
import { AIHistory } from './models/AIHistory.js';
import { Cart } from './models/Cart.js';
import { Category } from './models/Category.js';
import { Commission } from './models/Commission.js';
import { CustomerProfile } from './models/CustomerProfile.js';
import { Notification } from './models/Notification.js';
import { Order } from './models/Order.js';
import { Payment } from './models/Payment.js';
import { Product } from './models/Product.js';
import { RecommendationEvent } from './models/RecommendationEvent.js';
import { Report } from './models/Report.js';
import { Review } from './models/Review.js';
import { SellerPayout } from './models/SellerPayout.js';
import { SellerProfile } from './models/SellerProfile.js';
import { SellerWallet } from './models/SellerWallet.js';
import { Subscription } from './models/Subscription.js';
import { SubscriptionPlan } from './models/SubscriptionPlan.js';
import { User } from './models/User.js';
import { slugify } from './utils/slugify.js';

const demoPassword = 'Demo12345';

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

const sellers = [
  {
    name: 'Sarah Malik',
    email: 'seller.velvet@bazaarx.test',
    shopName: 'Velvet & Co.',
    category: 'Beauty',
    plan: 'growth',
    aiCredits: 500,
    phone: '+92 300 1234567',
    address: 'Lahore, Pakistan',
    description: 'Fragrance and skincare products for everyday self-care.'
  },
  {
    name: 'Ali Raza',
    email: 'seller.earthfire@bazaarx.test',
    shopName: 'Earth & Fire',
    category: 'Home',
    plan: 'starter',
    aiCredits: 100,
    phone: '+92 321 7654321',
    address: 'Karachi, Pakistan',
    description: 'Handmade home, decor, and lifestyle pieces.'
  }
];

const customers = [
  {
    name: 'Aisha Khan',
    email: 'customer.aisha@bazaarx.test',
    phone: '+92 300 1112233'
  },
  {
    name: 'Zain Ali',
    email: 'customer.zain@bazaarx.test',
    phone: '+92 321 4445566'
  }
];

const resetDemoData = async () => {
  await Promise.all([
    AIHistory.deleteMany({}),
    Cart.deleteMany({}),
    Category.deleteMany({}),
    Commission.deleteMany({}),
    CustomerProfile.deleteMany({}),
    Notification.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    Product.deleteMany({}),
    RecommendationEvent.deleteMany({}),
    Report.deleteMany({}),
    Review.deleteMany({}),
    SellerPayout.deleteMany({}),
    SellerProfile.deleteMany({}),
    SellerWallet.deleteMany({}),
    Subscription.deleteMany({})
  ]);

  await User.deleteMany({ role: { $in: ['seller', 'customer'] } });
};

const ensureAdminAndPlans = async () => {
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

  await Promise.all(
    plans.map((plan) =>
      SubscriptionPlan.findOneAndUpdate({ code: plan.code }, plan, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      })
    )
  );
};

const createSeller = async (seller) => {
  const user = await User.create({
    name: seller.name,
    email: seller.email,
    password: demoPassword,
    role: 'seller',
    status: 'active'
  });

  const profile = await SellerProfile.create({
    user: user._id,
    shopName: seller.shopName,
    slug: `${slugify(seller.shopName)}-${user._id.toString().slice(-6)}`,
    description: seller.description,
    category: seller.category,
    phone: seller.phone,
    address: seller.address,
    plan: seller.plan,
    aiCredits: seller.aiCredits,
    activityStatus: 'active'
  });

  const plan = await SubscriptionPlan.findOne({ code: seller.plan });
  if (plan) {
    await Subscription.create({
      seller: user._id,
      plan: plan._id,
      status: 'active',
      startsAt: new Date()
    });
  }

  await SellerWallet.create({ seller: user._id });

  return { user, profile };
};

const createCustomer = async (customer) => {
  const user = await User.create({
    name: customer.name,
    email: customer.email,
    password: demoPassword,
    role: 'customer',
    status: 'active'
  });

  await CustomerProfile.create({
    user: user._id,
    phone: customer.phone,
    addresses: [
      {
        label: 'Home',
        fullName: customer.name,
        phone: customer.phone,
        street: 'Main Road',
        city: 'Lahore',
        province: 'Punjab',
        postalCode: '54000',
        isDefault: true
      }
    ]
  });

  return user;
};

const seedDemo = async () => {
  await connectDb();
  await resetDemoData();
  await ensureAdminAndPlans();

  await Promise.all(sellers.map(createSeller));
  await Promise.all(customers.map(createCustomer));

  console.log('Clean demo seed complete.');
  console.log('Admin: admin@bazaarx.local / Admin12345');
  console.log(`Seller: ${sellers[0].email} / ${demoPassword}`);
  console.log(`Seller: ${sellers[1].email} / ${demoPassword}`);
  console.log(`Customer: ${customers[0].email} / ${demoPassword}`);
  console.log(`Customer: ${customers[1].email} / ${demoPassword}`);
  console.log('Products, orders, carts, payments, reports, reviews, and old demo users were removed.');
  process.exit(0);
};

seedDemo().catch((error) => {
  console.error(error);
  process.exit(1);
});
