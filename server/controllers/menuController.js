import Menu from '../models/Menu.js';
import Restaurant from '../models/Restaurant.js';

// Add a meal
export const addMenuItem = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
console.log('Received body:', req.body);
console.log('Received file:', req.file);
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const menuItem = await Menu.create({
      restaurant: restaurant._id,
      name,
      description,
      price,
      category,
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });

    res.status(201).json({
      message: 'Meal added successfully',
      menuItem
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get all meals belonging to the logged-in restaurant
export const getMenuItems = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const menuItems = await Menu.find({
      restaurant: restaurant._id
    });

    res.status(200).json({ menuItems });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Update a meal
export const updateMenuItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const menuItem = await Menu.findOne({
      _id: req.params.id,
      restaurant: restaurant._id
    });

    if (!menuItem) {
      return res.status(404).json({
        message: 'Meal not found'
      });
    }

    const { name, description, price, category } = req.body;
    

    menuItem.name = name ?? menuItem.name;
    menuItem.description = description ?? menuItem.description;
    menuItem.price = price ?? menuItem.price;
    menuItem.category = category ?? menuItem.category;
menuItem.image = req.file ? `/uploads/${req.file.filename}` : menuItem.image;
    await menuItem.save();

    res.status(200).json({
      message: 'Meal updated successfully',
      menuItem
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Delete a meal
export const deleteMenuItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const menuItem = await Menu.findOneAndDelete({
      _id: req.params.id,
      restaurant: restaurant._id
    });

    if (!menuItem) {
      return res.status(404).json({
        message: 'Meal not found'
      });
    }

    res.status(200).json({
      message: 'Meal deleted successfully'
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Change meal availability
export const toggleMenuAvailability = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const menuItem = await Menu.findOne({
      _id: req.params.id,
      restaurant: restaurant._id
    });

    if (!menuItem) {
      return res.status(404).json({
        message: 'Meal not found'
      });
    }

    menuItem.available = !menuItem.available;

    await menuItem.save();

    res.status(200).json({
      message: 'Meal availability updated',
      menuItem
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Get meals belonging to a selected restaurant (for customers)
export const getRestaurantMenu = async (req, res) => {
  try {
    const menuItems = await Menu.find({
      restaurant: req.params.restaurantId,
      available: true
    });

    res.status(200).json({
      menuItems
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Get popular meals from all restaurants (for customers)
export const getPopularMeals = async (req, res) => {
  try {
    const popularMeals = await Menu.find({
      available: true
    })
      .populate('restaurant', 'name')
      .limit(8);

    res.status(200).json({
      popularMeals
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Get available meals by category
export const getMealsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const meals = await Menu.find({
      available: true,
      category: {
        $regex: `^${category}$`,
        $options: 'i'
      }
    }).populate('restaurant', 'name');

    res.status(200).json({
      meals
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};