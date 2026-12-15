import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Order from '../models/Order.js';

export const getAdminDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({
      role: 'customer'
    });

    const totalRestaurants = await Restaurant.countDocuments();

    const totalDrivers = await User.countDocuments({
      role: 'driver'
    });

    const totalOrders = await Order.countDocuments();

console.log('Delivered orders:', await Order.countDocuments({
  status: 'Delivered'
}));
    res.status(200).json({
      totalCustomers,
      totalRestaurants,
      totalDrivers,
      totalOrders
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch admin dashboard statistics',
      error: error.message
    });
  }
};
// Get all customers
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({ customers });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch customers',
      error: error.message
    });
  }
};
// Get all restaurants
export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find()
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ restaurants });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch restaurants',
      error: error.message
    });
  }
};
// Get all orders
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};
// Get admin analytics
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();

   const completedOrders = await Order.countDocuments({
  status: { $in: ['Completed', 'Delivered'] }
});

    const pendingOrders = await Order.countDocuments({
      status: 'Pending'
    });

    const rejectedOrders = await Order.countDocuments({
      status: 'Rejected'
    });

   const totalRevenue = await Order.aggregate([
  { $match: { status: { $in: ['Completed', 'Delivered'] } } },
  { $group: { _id: null, total: { $sum: '$totalPrice' } } }
]);
    const dailySales = await Order.aggregate([
    { $match: { status: { $in: ['Completed', 'Delivered'] } } },
  {
    $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m-%d',
          date: '$createdAt'
        }
      },
      sales: { $sum: '$totalPrice' }
    }
  },
  { $sort: { _id: 1 } }
]);
const monthlySales = await Order.aggregate([
   { $match: { status: { $in: ['Completed', 'Delivered'] } } },
  {
    $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m',
          date: '$createdAt'
        }
      },
      sales: { $sum: '$totalPrice' }
    }
  },
  { $sort: { _id: 1 } }
]);
const popularMeals = await Order.aggregate([
   { $match: { status: { $in: ['Completed', 'Delivered'] } } },
  { $unwind: '$items' },
  {
    $group: {
      _id: '$items.name',
      totalQuantity: { $sum: '$items.quantity' }
    }
  },
  { $sort: { totalQuantity: -1 } },
  { $limit: 5 }
]);
const restaurantPerformance = await Order.aggregate([
    { $match: { status: { $in: ['Completed', 'Delivered'] } } },
  {
    $group: {
      _id: '$restaurant',
      totalOrders: { $sum: 1 },
      totalRevenue: { $sum: '$totalPrice' }
    }
  },
  {
    $lookup: {
      from: 'restaurants',
      localField: '_id',
      foreignField: '_id',
      as: 'restaurant'
    }
  },
  { $unwind: '$restaurant' },
  {
    $project: {
      restaurantName: '$restaurant.name',
      totalOrders: 1,
      totalRevenue: 1
    }
  },
  { $sort: { totalRevenue: -1 } }
]);
   res.status(200).json({
  totalOrders,
  completedOrders,
  pendingOrders,
  rejectedOrders,
  totalRevenue: totalRevenue[0]?.total || 0,
  dailySales,
monthlySales,
popularMeals,
restaurantPerformance
});

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch admin analytics',
      error: error.message
    });
  }
};
// Activate or deactivate customer accounts
export const toggleCustomerStatus = async (req, res) => {
  try {
    const customer = await User.findOne({
      _id: req.params.id,
      role: 'customer'
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

  customer.isActive = customer.isActive === false ? true : false;
    await customer.save();

    res.status(200).json({
      message: 'Customer account status updated',
      isActive: customer.isActive
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to update customer status',
      error: error.message
    });
  }
};
// Activate or deactivate restaurant accounts
export const toggleRestaurantStatus = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

  restaurant.isActive = restaurant.isActive === false ? true : false;
    await restaurant.save();

    res.status(200).json({
      message: 'Restaurant account status updated',
      isActive: restaurant.isActive
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to update restaurant status',
      error: error.message
    });
  }
};