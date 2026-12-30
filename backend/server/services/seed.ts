import { User } from '../models/User';
import { Product } from '../models/Product';
import { Customer } from '../models/Customer';
import { Supplier } from '../models/Supplier';
import { Expense } from '../models/Expense';
import { ShopSettings } from '../models/ShopSettings';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_SUPPLIERS, 
  INITIAL_CUSTOMERS, 
  INITIAL_EXPENSES, 
  INITIAL_SETTINGS 
} from '../data/seedData';

export async function seedDatabase() {
  try {
    // 1. Seed Default Admin Users
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Seed] Seeding default administrative users...');
      const defaultUsers = [
        {
          name: 'Rafiqul Islam (Owner)',
          email: 'owner@auraluxe.com',
          password: 'admin123',
          role: 'super_admin' as const,
          phone: '+880 1819-000001',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        },
        {
          name: 'Tamim Hasan (Manager)',
          email: 'manager@auraluxe.com',
          password: 'manager123',
          role: 'manager' as const,
          phone: '+880 1712-000002',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        },
        {
          name: 'Sumaya Akter (Cashier)',
          email: 'cashier@auraluxe.com',
          password: 'cashier123',
          role: 'cashier' as const,
          phone: '+880 1913-000003',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        },
        {
          name: 'Kabir Hossain (Storekeeper)',
          email: 'store@auraluxe.com',
          password: 'store123',
          role: 'storekeeper' as const,
          phone: '+880 1614-000004',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        },
      ];

      for (const u of defaultUsers) {
        await User.create(u);
      }
      console.log('[Seed] Default admin users created successfully.');
    }

    // 2. Seed Settings
    const settingsCount = await ShopSettings.countDocuments();
    if (settingsCount === 0) {
      console.log('[Seed] Seeding shop settings...');
      await ShopSettings.create(INITIAL_SETTINGS);
      console.log('[Seed] Shop settings initialized.');
    }

    // 3. Seed Products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('[Seed] Seeding initial accessories catalog...');
      const cleanProducts = INITIAL_PRODUCTS.map(p => {
        const { id, ...rest } = p;
        return rest;
      });
      await Product.insertMany(cleanProducts);
      console.log(`[Seed] Seeded ${cleanProducts.length} products.`);
    }

    // 4. Seed Suppliers
    const supplierCount = await Supplier.countDocuments();
    if (supplierCount === 0) {
      console.log('[Seed] Seeding initial suppliers...');
      const cleanSuppliers = INITIAL_SUPPLIERS.map(s => {
        const { id, ...rest } = s;
        return rest;
      });
      await Supplier.insertMany(cleanSuppliers);
      console.log(`[Seed] Seeded ${cleanSuppliers.length} suppliers.`);
    }

    // 5. Seed Customers
    const customerCount = await Customer.countDocuments();
    if (customerCount === 0) {
      console.log('[Seed] Seeding initial customers...');
      const cleanCustomers = INITIAL_CUSTOMERS.map(c => {
        const { id, ...rest } = c;
        return rest;
      });
      await Customer.insertMany(cleanCustomers);
      console.log(`[Seed] Seeded ${cleanCustomers.length} customers.`);
    }

    // Ensure default demo customer exists with valid hashed password for public testing
    const demoCustPhone = '01700000000';
    let demoCustomer = await Customer.findOne({ phone: demoCustPhone });
    if (!demoCustomer) {
      demoCustomer = new Customer({
        name: 'Tanvir Ahmed (Customer)',
        phone: demoCustPhone,
        email: 'customer@auraluxe.com',
        password: 'customer123',
        address: 'House 42, Road 11, Banani, Dhaka-1213',
        totalSpent: 8500,
        currentDue: 0,
        totalOrders: 3,
      });
      await demoCustomer.save();
      console.log('[Seed] Default demo customer created (01700000000 / customer123).');
    } else if (!demoCustomer.password) {
      demoCustomer.password = 'customer123';
      await demoCustomer.save();
      console.log('[Seed] Default demo customer password updated.');
    }

    // 6. Seed Expenses
    const expenseCount = await Expense.countDocuments();
    if (expenseCount === 0) {
      console.log('[Seed] Seeding initial expenses...');
      const cleanExpenses = INITIAL_EXPENSES.map(e => {
        const { id, ...rest } = e;
        return rest;
      });
      await Expense.insertMany(cleanExpenses);
      console.log(`[Seed] Seeded ${cleanExpenses.length} expenses.`);
    }
  } catch (err: any) {
    console.error('[Seed] Error seeding database:', err.message);
  }
}

