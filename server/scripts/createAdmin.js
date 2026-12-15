import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';


dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully!');

    const existingAdmin = await User.findOne({
      email: 'admin@biterush.com'
    });

    if (existingAdmin) {
      console.log('Admin account already exists.');
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin@12345', 10);

    await User.create({
      name: 'BiteRush Admin',
      email: 'admin@biterush.com',
      password: hashedPassword,
      phone: '0000000000',
      role: 'admin'
    });

    console.log('Admin account created successfully!');
    console.log('Email: admin@biterush.com');
    console.log('Password: Admin@12345');

  } catch (error) {
    console.log('Error creating admin:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();