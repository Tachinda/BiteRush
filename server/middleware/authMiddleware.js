import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
export const protect = async (req, res, next) => {
  try {
    // Get the token from the request headers
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        message: 'Not authorized. Please log in.'
      });
    }

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user in the database
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User not found'
      });
    }
// Block deactivated customer and admin accounts
if (user.isActive === false) {
  return res.status(403).json({
    message: 'Your account has been deactivated.'
  });
}

// Block deactivated restaurant accounts
if (user.role === 'restaurant') {
  const restaurant = await Restaurant.findOne({ owner: user._id });

  if (restaurant && restaurant.isActive === false) {
    return res.status(403).json({
      message: 'Your restaurant account has been deactivated.'
    });
  }
}
    // Attach user information to the request
    req.user = user;

    next();

  } catch (error) {
    res.status(401).json({
      message: 'Invalid or expired token'
    });
  }
};