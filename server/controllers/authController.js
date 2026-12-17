
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Restaurant from '../models/Restaurant.js';
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check if all fields are provided
    if (!name || !email || !password || !phone || !role) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      });
    }

    // Check whether the role is valid
    if (!['customer', 'restaurant', 'driver'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid user role'
      });
    }

    // Check if the email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: 'Email already registered'
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role
    });

    res.status(201).json({
      message: 'Account created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Registration failed',
      error: error.message
    });
  }
};
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if fields are provided
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

// Check if customer or user account is deactivated
if (user.isActive === false) {
  return res.status(403).json({
    message: 'Your account has been deactivated. Please contact the administrator.'
  });
}

// Check if restaurant account is deactivated
if (user.role === 'restaurant') {
  const restaurant = await Restaurant.findOne({ owner: user._id });

  if (restaurant && restaurant.isActive === false) {
    return res.status(403).json({
      message: 'Your restaurant account has been deactivated. Please contact the administrator.'
    });
  }
}


    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Login failed',
      error: error.message
    });
  }
};
// Update customer profile
export const updateCustomerProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
      
    }
    // Check if account is deactivated
if (user.isActive === false) {
  return res.status(403).json({
    message: 'Your account has been deactivated. Please contact the administrator.'
  });
}
// Check if restaurant account is deactivated
if (user.role === 'restaurant') {
  const restaurant = await Restaurant.findOne({ owner: user._id });

  if (restaurant && restaurant.isActive === false) {
    return res.status(403).json({
      message: 'Your restaurant account has been deactivated. Please contact the administrator.'
    });
  }
}

    if (user.role !== 'customer') {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    user.name = name;
    user.phone = phone;
    user.address = address;

    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error updating profile',
      error: error.message
    });
  }
};
