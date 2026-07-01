import { connectDb } from './config/db.js';
import { CustomerProfile } from './models/CustomerProfile.js';
import { Order } from './models/Order.js';
import { Product } from './models/Product.js';
import { SellerProfile } from './models/SellerProfile.js';
import { SubscriptionPlan } from './models/SubscriptionPlan.js';
import { User } from './models/User.js';
import { slugify } from './utils/slugify.js';

const password = 'Demo12345';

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

const products = [
  {
    sellerEmail: 'seller.velvet@bazaarx.test',
    name: 'Midnight Bloom Perfume',
    description: 'A soft floral evening perfume with warm amber notes.',
    price: 45,
    compareAtPrice: 55,
    stock: 18,
    category: 'Beauty',
    images: ['https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80']
  },
  {
    sellerEmail: 'seller.velvet@bazaarx.test',
    name: 'Organic Rose Water',
    description: 'Refreshing rose water toner for daily skincare routines.',
    price: 22,
    stock: 7,
    category: 'Beauty',
    images: ['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80']
  },
  {
    sellerEmail: 'seller.earthfire@bazaarx.test',
    name: 'Handwoven Storage Basket',
    description: 'Natural fiber basket for organizing shelves and living spaces.',
    price: 34,
    stock: 11,
    category: 'Home',
    images: ['https://images.unsplash.com/photo-1616627561950-9f746e330187?auto=format&fit=crop&w=900&q=80']
  },
  {
    sellerEmail: 'seller.earthfire@bazaarx.test',
    name: 'Minimal Ceramic Mug',
    description: 'Durable ceramic mug with a clean matte finish.',
    price: 16,
    stock: 28,
    category: 'Home',
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80']
  }
];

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

const ensureSeller = async (seller) => {
  let user = await User.findOne({ email: seller.email });
  if (!user) {
    user = await User.create({
      name: seller.name,
      email: seller.email,
      password,
      role: 'seller',
      status: 'active'
    });
  }

  await SellerProfile.findOneAndUpdate(
    { user: user._id },
    {
      user: user._id,
      shopName: seller.shopName,
      slug: `${slugify(seller.shopName)}-${user._id.toString().slice(-6)}`,
      description: seller.description,
      category: seller.category,
      phone: seller.phone,
      address: seller.address,
      plan: seller.plan,
      aiCredits: seller.plan === 'growth' ? 500 : 100,
      activityStatus: 'active'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return user;
};

const ensureCustomer = async (customer) => {
  let user = await User.findOne({ email: customer.email });
  if (!user) {
    user = await User.create({
      name: customer.name,
      email: customer.email,
      password,
      role: 'customer',
      status: 'active'
    });
  }

  await CustomerProfile.findOneAndUpdate(
    { user: user._id },
    {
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
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return user;
};

const ensureProduct = async (product, sellerUser) => {
  const sellerProfile = await SellerProfile.findOne({ user: sellerUser._id });
  const slug = slugify(product.name);

  return Product.findOneAndUpdate(
    { seller: sellerUser._id, slug },
    {
      ...product,
      seller: sellerUser._id,
      sellerProfile: sellerProfile._id,
      slug,
      status: 'active'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

const ensureOrders = async (customerUsers, seededProducts) => {
  const existing = await Order.countDocuments({ customer: { $in: customerUsers.map((user) => user._id) } });
  if (existing > 0) return;

  const orderSpecs = [
    {
      customer: customerUsers[0],
      status: 'confirmed',
      items: [
        { product: seededProducts[0], quantity: 1 },
        { product: seededProducts[1], quantity: 2 }
      ]
    },
    {
      customer: customerUsers[1],
      status: 'shipped',
      items: [
        { product: seededProducts[2], quantity: 1 },
        { product: seededProducts[3], quantity: 2 }
      ]
    }
  ];

  await Promise.all(
    orderSpecs.map((spec) => {
      const items = spec.items.map(({ product, quantity }) => ({
        product: product._id,
        seller: product.seller,
        name: product.name,
        price: product.price,
        quantity,
        lineTotal: product.price * quantity
      }));

      return Order.create({
        customer: spec.customer._id,
        items,
        shippingAddress: {
          fullName: spec.customer.name,
          phone: '+92 300 0000000',
          street: 'Main Road',
          city: 'Lahore',
          province: 'Punjab',
          postalCode: '54000'
        },
        totalAmount: items.reduce((sum, item) => sum + item.lineTotal, 0),
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        status: spec.status
      });
    })
  );
};

const seedDemo = async () => {
  await connectDb();
  await ensureAdminAndPlans();

  const sellerUsers = new Map();
  for (const seller of sellers) {
    sellerUsers.set(seller.email, await ensureSeller(seller));
  }

  const customerUsers = [];
  for (const customer of customers) {
    customerUsers.push(await ensureCustomer(customer));
  }

  const seededProducts = [];
  for (const product of products) {
    seededProducts.push(await ensureProduct(product, sellerUsers.get(product.sellerEmail)));
  }

  await ensureOrders(customerUsers, seededProducts);

  console.log('Demo seed complete.');
  console.log('Admin: admin@bazaarx.local / Admin12345');
  console.log('Seller: seller.velvet@bazaarx.test / Demo12345');
  console.log('Seller: seller.earthfire@bazaarx.test / Demo12345');
  console.log('Customer: customer.aisha@bazaarx.test / Demo12345');
  console.log('Customer: customer.zain@bazaarx.test / Demo12345');
  process.exit(0);
};

seedDemo().catch((error) => {
  console.error(error);
  process.exit(1);
});
