import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import {
  addMenuItem,
  getMenuItems,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuAvailability,
  getRestaurantMenu,
  getPopularMeals,
   getMealsByCategory
} from '../controllers/menuController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();
// Get available meals for a selected restaurant (customers)
router.get('/restaurant/:restaurantId', getRestaurantMenu);
router.get('/popular', getPopularMeals);

router.post('/', protect, authorize('restaurant'), upload.single('image'), addMenuItem);

router.get('/', protect, authorize('restaurant'), getMenuItems);

router.put('/:id', protect, authorize('restaurant'), upload.single('image'), updateMenuItem);

router.delete('/:id', protect, authorize('restaurant'), deleteMenuItem);

router.patch('/:id/availability', protect, authorize('restaurant'), toggleMenuAvailability);

router.get('/category/:category', getMealsByCategory);
export default router;