import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './db.js';
import User from '../models/User.js';
import FinancialRecord from '../models/FinancialRecord.js';

await connectDB();

const seed = async () => {
  try {
    await User.deleteMany({});
    await FinancialRecord.deleteMany({});

    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@finance.com',
      password: hashedPassword,
      role: 'admin',
      status: 'active',
    });

    const analyst = await User.create({
      name: 'Jane Analyst',
      email: 'analyst@finance.com',
      password: await bcrypt.hash('Analyst@123', 12),
      role: 'analyst',
      status: 'active',
    });

    await User.create({
      name: 'Bob Viewer',
      email: 'viewer@finance.com',
      password: await bcrypt.hash('Viewer@123', 12),
      role: 'viewer',
      status: 'active',
    });

    const records = [
      { amount: 5000, type: 'income',  category: 'Salary',     date: new Date('2024-01-05'), notes: 'January salary',      createdBy: admin._id },
      { amount: 1200, type: 'expense', category: 'Rent',       date: new Date('2024-01-10'), notes: 'Monthly rent',         createdBy: admin._id },
      { amount: 300,  type: 'expense', category: 'Utilities',  date: new Date('2024-01-12'), notes: 'Electricity + water',  createdBy: analyst._id },
      { amount: 800,  type: 'income',  category: 'Freelance',  date: new Date('2024-01-20'), notes: 'Web design project',   createdBy: analyst._id },
      { amount: 150,  type: 'expense', category: 'Food',       date: new Date('2024-01-22'), notes: 'Groceries',            createdBy: admin._id },
      { amount: 5000, type: 'income',  category: 'Salary',     date: new Date('2024-02-05'), notes: 'February salary',     createdBy: admin._id },
      { amount: 1200, type: 'expense', category: 'Rent',       date: new Date('2024-02-10'), notes: 'Monthly rent',         createdBy: admin._id },
      { amount: 600,  type: 'expense', category: 'Travel',     date: new Date('2024-02-14'), notes: 'Business trip',        createdBy: analyst._id },
      { amount: 1500, type: 'income',  category: 'Investment', date: new Date('2024-02-18'), notes: 'Dividend payment',     createdBy: admin._id },
      { amount: 200,  type: 'expense', category: 'Food',       date: new Date('2024-02-25'), notes: 'Restaurant + grocery', createdBy: analyst._id },
    ];

    await FinancialRecord.insertMany(records);

    console.log('Seed data inserted successfully');
    console.log('\n--- Demo Credentials ---');
    console.log('Admin:   admin@finance.com   / Admin@123');
    console.log('Analyst: analyst@finance.com / Analyst@123');
    console.log('Viewer:  viewer@finance.com  / Viewer@123');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
};

seed();
