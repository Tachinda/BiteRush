import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import Menu from '../models/Menu.js';
// Get all orders belonging to the logged-in restaurant
export const getRestaurantOrders = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const orders = await Order.find({
      restaurant: restaurant._id,
       clearedByRestaurant: false
    })
      .populate('customer', 'name email')
      .populate('items.meal', 'name image');

    res.status(200).json({
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
  'Accepted',
  'Rejected',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered'
];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status'
      });
    }

    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      restaurant: restaurant._id
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    order.status = status;

    await order.save();

    res.status(200).json({
      message: 'Order status updated successfully',
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Create a new customer order
export const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, customerPhone } = req.body;

    // Check that required information is provided
    if (!items || items.length === 0 || !deliveryAddress || !customerPhone) {
      return res.status(400).json({
        message: 'Please provide meals, delivery address and phone number'
      });
    }
    // Get the restaurant ID from the first meal
const firstMeal = await Menu.findById(items[0].meal);

if (!firstMeal) {
  return res.status(404).json({
    message: 'Meal not found'
  });
}

const restaurantId = firstMeal.restaurant;
// Check that all meals belong to the same restaurant
for (const item of items) {
  const meal = await Menu.findById(item.meal);

  if (!meal || meal.restaurant.toString() !== restaurantId.toString()) {
    return res.status(400).json({
      message: 'All meals must belong to the same restaurant'
    });
  }
}
// Prepare order items and calculate total price
let totalPrice = 0;
const orderItems = [];

for (const item of items) {
  const meal = await Menu.findById(item.meal);

  if (!meal || !meal.available) {
    return res.status(400).json({
      message: 'One or more meals are unavailable'
    });
  }

  const quantity = Number(item.quantity);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      message: 'Invalid meal quantity'
    });
  }

  totalPrice += meal.price * quantity;

  orderItems.push({
    meal: meal._id,
    name: meal.name,
    price: meal.price,
    quantity
  });
}
// Save the order in MongoDB
const newOrder = await Order.create({
  customer: req.user._id,
  restaurant: restaurantId,
  items: orderItems,
  totalPrice,
  deliveryAddress,
  customerPhone,
  paymentMethod: 'Cash on Delivery',
  paymentStatus: 'Pending',
  status: 'Pending'
});
res.status(201).json({
  message: 'Order placed successfully',
  order: newOrder
});
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Get all orders belonging to the logged-in customer
export const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user._id,
 clearedByCustomer: false
    })
      .populate('restaurant', 'name')
      .populate('items.meal', 'name image');

    res.status(200).json({
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Customer clears completed or rejected orders
export const clearCustomerOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      customer: req.user._id,
      status: { $in: ['Delivered', 'Rejected'] }
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found or cannot be cleared'
      });
    }

    order.clearedByCustomer = true;
    await order.save();

    res.status(200).json({
      message: 'Order cleared successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// Restaurant clears completed or rejected orders
export const clearRestaurantOrder = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      restaurant: restaurant._id,
      status: { $in: ['Delivered', 'Rejected'] }
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found or cannot be cleared'
      });
    }

    order.clearedByRestaurant = true;
    await order.save();

    res.status(200).json({
      message: 'Order cleared successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Get restaurant dashboard statistics
export const getRestaurantDashboardStats = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    // Get the beginning and end of today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    // Count today's orders
    const todayOrders = await Order.countDocuments({
      restaurant: restaurant._id,
      createdAt: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });

    // Count pending orders
    const pendingOrders = await Order.countDocuments({
      restaurant: restaurant._id,
      status: 'Pending'
    });

    // Count completed orders
    const completedOrders = await Order.countDocuments({
  restaurant: restaurant._id,
  status: { $in: ['Completed', 'Delivered'] }
});

    // Calculate today's revenue from completed orders
    const revenueResult = await Order.aggregate([
      {
        $match: {
          restaurant: restaurant._id,
          status: { $in: ['Completed', 'Delivered'] },
          createdAt: {
            $gte: startOfDay,
            $lt: endOfDay
          }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' }
        }
      }
    ]);

    const todayRevenue = revenueResult.length > 0
      ? revenueResult[0].totalRevenue
      : 0;

    // Find the five most ordered meals
    const popularMeals = await Order.aggregate([
      {
        $match: {
          restaurant: restaurant._id,
          status: { $ne: 'Rejected' }
        }
      },
      {
        $unwind: '$items'
      },
      {
        $group: {
          _id: '$items.name',
          totalQuantity: { $sum: '$items.quantity' }
        }
      },
      {
        $sort: {
          totalQuantity: -1
        }
      },
      {
        $limit: 5
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          totalQuantity: 1
        }
      }
    ]);

    res.status(200).json({
      todayOrders,
      pendingOrders,
      completedOrders,
      todayRevenue,
      popularMeals
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
// Get restaurant analytics
export const getRestaurantAnalytics = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant profile not found'
      });
    }

    // Get all completed orders
   const completedOrders = await Order.find({
  restaurant: restaurant._id,
  status: { $in: ['Completed', 'Delivered'] }
});

    // Calculate total revenue
    const totalRevenue = completedOrders.reduce(
      (total, order) => total + order.totalPrice,
      0
    );

    // Calculate total completed orders
    const totalOrders = completedOrders.length;

    // Calculate average order value
    const averageOrderValue = totalOrders > 0
      ? totalRevenue / totalOrders
      : 0;

    // Find best-selling meals
    const bestSellingMeals = await Order.aggregate([
      {
       $match: {
  restaurant: restaurant._id,
  status: { $in: ['Completed', 'Delivered'] }
}
      },
      {
        $unwind: '$items'
      },
      {
        $group: {
          _id: '$items.name',
          totalQuantity: {
            $sum: '$items.quantity'
          }
        }
      },
      {
        $sort: {
          totalQuantity: -1
        }
      },
      {
        $limit: 5
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          totalQuantity: 1
        }
      }
    ]);

    // Get daily revenue for the last 7 days
const dailySales = await Order.aggregate([
  {
    $match: {
      restaurant: restaurant._id,
      status: { $in: ['Completed', 'Delivered'] },
      createdAt: {
        $gte: new Date(new Date().setDate(new Date().getDate() - 6))
      }
    }
  },
  {
    $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m-%d',
          date: '$createdAt'
        }
      },
      revenue: {
        $sum: '$totalPrice'
      }
    }
  },
  {
    $sort: {
      _id: 1
    }
  }
]);

// Get monthly revenue for the last 12 months
const monthlySales = await Order.aggregate([
  {
    $match: {
      restaurant: restaurant._id,
      status: { $in: ['Completed', 'Delivered'] },
      createdAt: {
        $gte: new Date(
          new Date().getFullYear(),
          new Date().getMonth() - 11,
          1
        )
      }
    }
  },
  {
    $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m',
          date: '$createdAt'
        }
      },
      revenue: {
        $sum: '$totalPrice'
      }
    }
  },
  {
    $sort: {
      _id: 1
    }
  }
]);

res.status(200).json({
  totalRevenue,
  totalOrders,
  averageOrderValue,
  bestSellingMeals,
  dailySales,
  monthlySales
});
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
