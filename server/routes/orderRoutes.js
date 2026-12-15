import express from 'express';

import {
  getRestaurantOrders,
  updateOrderStatus,
  createOrder,
  getCustomerOrders,
  clearCustomerOrder,
  clearRestaurantOrder,
  getRestaurantDashboardStats,
  getRestaurantAnalytics
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();
// Customer places an order
router.post(
  '/',
  protect,
  authorize('customer'),
  createOrder
);
// Get customer orders
router.get(
  '/my-orders',
  protect,
  authorize('customer'),
  getCustomerOrders
);
// Customer clears an order
router.patch(
  '/my-orders/:id/clear',
  protect,
  authorize('customer'),
  clearCustomerOrder
);
// Get restaurant dashboard statistics
router.get(
  '/dashboard-stats',
  protect,
  authorize('restaurant'),
  getRestaurantDashboardStats
);
// Get restaurant analytics
router.get(
  '/analytics',
  protect,
  authorize('restaurant'),
  getRestaurantAnalytics
);
// Get restaurant orders
router.get(
  '/',
  protect,
  authorize('restaurant'),
  getRestaurantOrders
);
// Restaurant clears an order
router.patch(
  '/:id/clear',
  protect,
  authorize('restaurant'),
  clearRestaurantOrder
);
// Update order status
router.patch(
  '/:id/status',
  protect,
  authorize('restaurant'),
  updateOrderStatus
);

export default router;