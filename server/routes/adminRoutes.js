import express from 'express';

import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getAdminDashboardStats,
  getAllCustomers,
  getAllRestaurants,
  getAllOrders,
  getAdminAnalytics,
  toggleCustomerStatus,
  toggleRestaurantStatus
} from '../controllers/adminController.js';

const router = express.Router();

// Get admin dashboard statistics
router.get(
  '/dashboard-stats',
  protect,
  authorize('admin'),
  getAdminDashboardStats
);
// Get all customers
router.get(
  '/customers',
  protect,
  authorize('admin'),
  getAllCustomers
);

// Get all restaurants
router.get(
  '/restaurants',
  protect,
  authorize('admin'),
  getAllRestaurants
);

// Get all orders
router.get(
  '/orders',
  protect,
  authorize('admin'),
  getAllOrders
);

// Get admin analytics
router.get(
  '/analytics',
  protect,
  authorize('admin'),
  getAdminAnalytics
);

router.patch('/customers/:id/status', protect, authorize('admin'), toggleCustomerStatus);
router.patch('/restaurants/:id/status', protect, authorize('admin'), toggleRestaurantStatus);
export default router;