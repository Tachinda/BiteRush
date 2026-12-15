import { authorize } from '../middleware/roleMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import express from 'express';
import {
  registerUser,
  loginUser,
  updateCustomerProfile
} from '../controllers/authController.js';

const router = express.Router();

// Register a new user   
router.post('/register', registerUser);
router.post('/login', loginUser);
// Get logged-in user's information
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    message: 'User information retrieved successfully',
    user: req.user
  });
});
// Update logged-in customer's profile
router.put('/me', protect, updateCustomerProfile);
// Customer-only route
router.get('/customer-only', protect, authorize('customer'), (req, res) => {
  res.status(200).json({
    message: 'Welcome to the customer area!',
    user: req.user.name
  });
});
router.get('/restaurant-only', protect, authorize('restaurant'), (req, res) => {
  res.status(200).json({
    message: 'Welcome to the restaurant area!',
    user: req.user.name
  });
});
router.get('/driver-only', protect, authorize('driver'), (req, res) => {
  res.status(200).json({
    message: 'Welcome to the driver area!',
    user: req.user.name
  });
});
router.get('/admin-only', protect, authorize('admin'), (req, res) => {
  res.status(200).json({
    message: 'Welcome to the admin area!',
    user: req.user.name
  });
});
export default router;
