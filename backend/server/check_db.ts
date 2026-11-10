import { connectDB } from './config/db';
import { Product } from './models/Product';
import { User } from './models/User';
import { Customer } from './models/Customer';
import { Sale } from './models/Sale';

async function check() {
  try {
    await connectDB();
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const users = await User.countDocuments();
    const customers = await Customer.countDocuments();
    const sales = await Sale.countDocuments();
    console.log(JSON.stringify({ totalProducts, activeProducts, users, customers, sales }, null, 2));

    const sampleProducts = await Product.find().limit(5).select('name sellingPrice currentStock isActive category');
    console.log('Sample Products:', JSON.stringify(sampleProducts, null, 2));
    process.exit(0);
  } catch (e) {
    console.error('Check error:', e);
    process.exit(1);
  }
}

check();

