import Restaurant from '../models/Restaurant.js';

// Create Restaurant Profile
export const createRestaurantProfile = async (req, res) => {
  try {

  const { name, description, address, phone, cuisine } = req.body;

const logo = req.file ? `/uploads/${req.file.filename}` : '';

    // Check required fields
    if (!name || !address || !phone || !cuisine) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      });
    }

    // Check if this owner already has a restaurant profile
    const existingRestaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (existingRestaurant) {
      return res.status(400).json({
        message: 'You already have a restaurant profile'
      });
    }

    // Create restaurant profile
    const restaurant = await Restaurant.create({
      owner: req.user._id,
      name,
      description,
      address,
      phone,
      cuisine,
      logo
    });

    res.status(201).json({
      message: 'Restaurant profile created successfully',
      restaurant
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to create restaurant profile',
      error: error.message
    });
  }
};
// Get Restaurant Profile
export const getRestaurantProfile = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    res.status(200).json({
      restaurant
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve restaurant profile',
      error: error.message
    });
  }
};
// Update Restaurant Profile
export const updateRestaurantProfile = async (req, res) => {
  try {
    const { name, description, address, phone, cuisine } = req.body;

const logo = req.file
  ? `/uploads/${req.file.filename}`
  : undefined;

    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    restaurant.name = name || restaurant.name;
    restaurant.description = description ?? restaurant.description;
    restaurant.address = address || restaurant.address;
    restaurant.phone = phone || restaurant.phone;
    restaurant.cuisine = cuisine || restaurant.cuisine;
    restaurant.logo = logo || restaurant.logo;

    await restaurant.save();

    res.status(200).json({
      message: 'Restaurant profile updated successfully',
      restaurant
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to update restaurant profile',
      error: error.message
    });
  }
};
// Get all restaurants for customers
export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find()
      .select('name description address cuisine logo');

    res.status(200).json({
      restaurants
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve restaurants',
      error: error.message
    });
  }
};