import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import {
  createRestaurantProfile,
  getRestaurantProfile,
  updateRestaurantProfile,
  getAllRestaurants
} from '../controllers/restaurantController.js';

import { protect } from '../middleware/authMiddleware.js';

import { authorize } from '../middleware/roleMiddleware.js';



const router = express.Router();

// Create Restaurant Profile
router.post(
  '/profile',
  protect,
  authorize('restaurant'),
  upload.single('logo'),
  createRestaurantProfile
);
// Get Restaurant Profile
router.get(
  '/profile',
  protect,
  authorize('restaurant'),
  getRestaurantProfile
);
// Update Restaurant Profile
router.put(
  '/profile',
  protect,
  authorize('restaurant'),
  upload.single('logo'),
  updateRestaurantProfile
);
// Get all restaurants for customers
router.get('/', getAllRestaurants);
export default router;