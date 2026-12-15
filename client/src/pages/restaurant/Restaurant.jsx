import { useState, useEffect } from 'react';
import { useToast } from '../../Components/ToastContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
function Restaurant() {
  const showToast = useToast();
  console.log('Toast value:', showToast);
console.log('Toast type:', typeof showToast);
  const [showMealForm, setShowMealForm] = useState(false);
  const [editingMealId, setEditingMealId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
const [mealToDelete, setMealToDelete] = useState(null);
  const [mealData, setMealData] = useState({
  name: '',
  description: '',
  price: '',
  category: ''
});
  const [formData, setFormData] = useState({
  name: '',
  description: '',
  address: '',
  phone: '',
  cuisine: '',
  logo: ''
});
const [selectedLogo, setSelectedLogo] = useState(null);
const [profileExists, setProfileExists] = useState(false);
const [selectedMealImage, setSelectedMealImage] = useState(null);
const [activeSection, setActiveSection] = useState('Dashboard');
const [meals, setMeals] = useState([]);
const [orders, setOrders] = useState([]);
const [dashboardStats, setDashboardStats] = useState({
  todayOrders: 0,
  pendingOrders: 0,
  completedOrders: 0,
  todayRevenue: 0,
  popularMeals: []
});
const [analytics, setAnalytics] = useState({
  totalRevenue: 0,
  totalOrders: 0,
  averageOrderValue: 0,
  bestSellingMeals: [],
  dailySales: [],
  monthlySales: []
});
useEffect(() => {
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/restaurants/profile',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setFormData({
          name: data.restaurant.name,
          description: data.restaurant.description || '',
          address: data.restaurant.address,
          phone: data.restaurant.phone,
          cuisine: data.restaurant.cuisine,
          logo: data.restaurant.logo || ''
        });
        setProfileExists(true);
      }

    } catch (error) {
      console.log('Error fetching profile:', error);
    }
  };

  fetchProfile();
}, []);
const fetchAnalytics = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      'https://bite-rush-one.vercel.app/api/orders/analytics',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      setAnalytics(data);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching analytics:', error);
  }
};
const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};
const handleMealChange = (e) => {
  setMealData({
    ...mealData,
    [e.target.name]: e.target.value
  });
};
const handleEditMeal = (meal) => {
  setEditingMealId(meal._id);

  setMealData({
    name: meal.name,
    description: meal.description,
    price: meal.price,
    category: meal.category
  });

  setShowMealForm(true);
};
 const handleDeleteMeal = (id) => {
  setMealToDelete(id);
  setShowDeleteConfirm(true);
};
const confirmDeleteMeal = async () => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/menu/${mealToDelete}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      showToast('Meal deleted successfully!', 'success');
      await fetchMeals();
    } else {
      showToast(data.message || 'Failed to delete meal', 'error');
    }

  } catch (error) {
    console.error(error);
    showToast('Something went wrong', 'error');
  } finally {
    setShowDeleteConfirm(false);
    setMealToDelete(null);
  }
};
 
const handleToggleAvailability = async (id) => {
  try {
    const response = await fetch(`https://bite-rush-one.vercel.app/api/menu/${id}/availability`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      await fetchMeals();
    } else {
      showToast(data.message || 'Failed to update availability', 'error');
    }

  } catch (error) {
    console.error(error);
    showToast('Something went wrong', 'error');
  }
};
const handleAddMeal = async (e) => {
  e.preventDefault();

  try {
    const url = editingMealId
      ? `https://bite-rush-one.vercel.app/api/menu/${editingMealId}`
      : 'https://bite-rush-one.vercel.app/api/menu';

    // Create FormData
    const formData = new FormData();

    // Add the meal details
    formData.append('name', mealData.name);
    formData.append('description', mealData.description);
    formData.append('price', mealData.price);
    formData.append('category', mealData.category);

    // Add the image if one was selected
    if (selectedMealImage) {
      formData.append('image', selectedMealImage);
    }

    // Send the meal to the backend
    const response = await fetch(url, {
      method: editingMealId ? 'PUT' : 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    });

    const data = await response.json();

    if (response.ok) {
      showToast(
  editingMealId ? 'Meal updated successfully!' : 'Meal added successfully!',
  'success'
);

      setMealData({
        name: '',
        description: '',
        price: '',
        category: ''
      });

      setSelectedMealImage(null);
      setEditingMealId(null);

      await fetchMeals();
      setShowMealForm(false);

    } else {
      showToast(data.message || 'Failed to add meal', 'error');
    }

  } catch (error) {
    console.error(error);
    showToast('Something went wrong', 'error');
  }
};
const fetchMeals = async () => {
  try {
    const response = await fetch('https://bite-rush-one.vercel.app/api/menu', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    const data = await response.json();

    console.log('Menu response:', data);

    if (response.ok) {
      console.log('Number of meals:', data.menuItems.length);
      setMeals(data.menuItems);
    } else {
      console.log('Error:', data.message);
    }

  } catch (error) {
    console.error('Error fetching meals:', error);
  }
};
const fetchOrders = async () => {
  try {
    const response = await fetch('https://bite-rush-one.vercel.app/api/orders', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      setOrders(data.orders);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching orders:', error);
  }
};
const fetchDashboardStats = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      'https://bite-rush-one.vercel.app/api/orders/dashboard-stats',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      setDashboardStats(data);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching dashboard statistics:', error);
  }
};
useEffect(() => {
  fetchDashboardStats();
}, []);
const updateOrderStatus = async (orderId, status) => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/orders/${orderId}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      }
    );

    const data = await response.json();

    if (response.ok) {
      showToast(
  data.message,
  response.ok ? 'success' : 'error'
);
      fetchOrders();
    } else {
      showToast(
  data.message,
  response.ok ? 'success' : 'error'
);
    }

  } catch (error) {
    console.error('Error updating order:', error);
  }
};
const handleClearRestaurantOrder = async (orderId) => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/orders/${orderId}/clear`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      showToast('Order cleared successfully!', 'success');
      fetchOrders();
    } else {
      showToast(data.message, 'error');
    }

  } catch (error) {
    console.error('Error clearing order:', error);
  }
};
const handleLogoChange = (e) => {
  setSelectedLogo(e.target.files[0]);
};
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem('token');

 const formDataToSend = new FormData();

Object.keys(formData).forEach((key) => {
  if (key !== 'logo') {
    formDataToSend.append(key, formData[key]);
  }
});

if (selectedLogo) {
  formDataToSend.append('logo', selectedLogo);
}

const response = await fetch(
  'https://bite-rush-one.vercel.app/api/restaurants/profile',
  {
    method: profileExists ? 'PUT' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formDataToSend
  }
);

    const data = await response.json();

   if (response.ok) {
  showToast(data.message, 'success');
  setProfileExists(true);
  console.log(data);
} else {
  showToast(data.message, 'error');
}

  } catch (error) {
    console.log(error);
    showToast('Something went wrong. Please try again.', 'error');
  }
};
  return (
    <div className="restaurant-dashboard">

      {/* Header */}
      <header className="restaurant-header">
        <h2>BiteRush</h2>
        <p>Welcome to BiteRush!</p>
      </header>

      {/* Dashboard Body */}
      <div className="restaurant-body">

      <aside className="restaurant-sidebar">
  <h3>Menu</h3>

  <ul>
   <li
  className={activeSection === 'Dashboard' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Dashboard');
    fetchDashboardStats();
  }}
>
  Dashboard
</li>

   <li
  className={activeSection === 'Food Menu' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Food Menu');
    console.log('Food Menu clicked');
    fetchMeals();
  }}
>
  Food Menu
</li>

   <li
  className={activeSection === 'Orders' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Orders');
    fetchOrders();
  }}
>
  Orders
</li>

<li
  className={activeSection === 'Analytics' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Analytics');
    fetchAnalytics();
  }}
>
  Analytics
</li>
<li
  className={activeSection === 'My Profile' ? 'active' : ''}
  onClick={() => setActiveSection('My Profile')}
>
  My Profile
</li>

   
  </ul>
</aside>

     {/* Main Content */}
<main className="restaurant-main">

 {activeSection === 'Dashboard' && (
  <div>
    <h1>Dashboard</h1>
    <p>Welcome to your restaurant dashboard.</p>

    <div className="dashboard-cards">

      <div className="dashboard-card">
        <h3>Today's Orders</h3>
        <h2>{dashboardStats.todayOrders}</h2>
        <p>Orders received today</p>
      </div>

      <div className="dashboard-card">
        <h3>Pending Orders</h3>
       <h2>{dashboardStats.pendingOrders}</h2>
        <p>Orders awaiting action</p>
      </div>

      <div className="dashboard-card">
        <h3>Completed Orders</h3>
       <h2>{dashboardStats.completedOrders}</h2>
        <p>Successfully completed</p>
      </div>

      <div className="dashboard-card">
        <h3>Today's Revenue</h3>
       <h2>{dashboardStats.todayRevenue.toLocaleString()} FCFA</h2>
        <p>Revenue generated today</p>
      </div>

    </div>
    <div className="dashboard-bottom">

  {/* Popular Meals */}
 <div className="dashboard-section">
  <h3>Popular Meals</h3>
  <p>Your most ordered meals will appear here.</p>

  {dashboardStats.popularMeals.length > 0 ? (
    <div>
      {dashboardStats.popularMeals.map((meal, index) => (
        <div key={index}>
          <strong>{meal.name}</strong>
          <p>Ordered {meal.totalQuantity} times</p>
        </div>
      ))}
    </div>
  ) : (
    <div className="empty-state">
      No meal orders available yet.
    </div>
  )}
</div>

  {/* Customer Ratings */}
  <div className="dashboard-section">
    <h3>Customer Ratings</h3>
    <h2>-- / 5</h2>
    <p> Customer rating</p>

    <div className="empty-state">
      No customer ratings yet.
    </div>
  </div>

</div>
  </div>
)}

  {activeSection === 'My Profile' && (
    <div>
      <h1>Restaurant Profile</h1>
      <p>Manage your restaurant information.</p>

      <form className="restaurant-profile-form"   onSubmit={handleSubmit}>

    <div className="profile-field">
      <label>Restaurant Name</label>
      <input type="text"    name="name"
  value={formData.name}
  onChange={handleChange}  placeholder="Enter restaurant name" />
    </div>

    <div className="profile-field">
      <label>Restaurant Description</label>
      <textarea      name="description"
  value={formData.description}
  onChange={handleChange}     placeholder="Describe your restaurant"></textarea>
    </div>

    <div className="profile-field">
      <label>Restaurant Address</label>
      <input type="text"     name="address"
  value={formData.address}
  onChange={handleChange}    placeholder="Enter restaurant address" />
    </div>

    <div className="profile-field">
      <label>Phone Number</label>
      <input type="tel"   name="phone"
  value={formData.phone}   onChange={handleChange} placeholder="Enter phone number" />
    </div>

    <div className="profile-field">
      <label>Cuisine Type</label>
     <select
  name="cuisine"
  value={formData.cuisine}
  onChange={handleChange}
>
  <option value="">Select cuisine</option>
  <option value="African">African</option>
  <option value="Fast Food">Fast Food</option>
  <option value="Italian">Italian</option>
  <option value="Chinese">Chinese</option>
  <option value="Other">Other</option>
</select>
    </div>

    <div className="profile-field">
      <label>Restaurant Logo</label>
      <input
  type="file"
  accept="image/*"
  onChange={handleLogoChange}/>
  {selectedLogo ? (
  <img
    src={URL.createObjectURL(selectedLogo)}
    alt="Restaurant Logo Preview"
    width="120"
    height="120"
    style={{ objectFit: 'cover', borderRadius: '10px' }}
  />
) : formData.logo ? (
  <img
   src={
  formData.logo?.startsWith('http')
    ? formData.logo
    : `https://bite-rush-one.vercel.app${formData.logo}`
}
    alt="Restaurant Logo"
    width="120"
    height="120"
    style={{ objectFit: 'cover', borderRadius: '10px' }}
  />
) : null}
    </div>

    <button type="submit">Save Profile</button>

  </form>
    </div>
  )}
{activeSection === 'Food Menu' && (
  <div>
    <h1>Food Menu</h1>
    <p>Manage your restaurant meals here.</p>

    <button
  className="add-meal-btn"
 onClick={() => {
  setEditingMealId(null);
  setMealData({
    name: '',
    description: '',
    price: '',
    category: ''
  });
  setSelectedMealImage(null);
  setShowMealForm(true);
}}
>
  + Add New Meal
</button>
  {showMealForm && (
  <div className="meal-form">
  <h2>{editingMealId ? 'Edit Meal' : 'Add New Meal'}</h2>

   <input
  type="text"
  name="name"
  placeholder="Meal Name"
  value={mealData.name}
  onChange={handleMealChange}
/>

<textarea
  name="description"
  placeholder="Meal Description"
  value={mealData.description}
  onChange={handleMealChange}
></textarea>

<input
  type="number"
  name="price"
  placeholder="Price (FCFA)"
  value={mealData.price}
  onChange={handleMealChange}
/>

<input
  type="text"
  name="category"
  placeholder="Category"
  value={mealData.category}
  onChange={handleMealChange}
/>

   <label>Meal Image</label>
<input
  type="file"
  accept="image/*"
  onChange={(e) => setSelectedMealImage(e.target.files[0])}
/>

    <button onClick={handleAddMeal}>
  {editingMealId ? 'Update Meal' : 'Save Meal'}
</button>

    <button onClick={() => setShowMealForm(false)}>
      Cancel
    </button>
  </div>

)}
<div className="meal-list">
  <h2>Your Meals</h2>

  {meals.length === 0 ? (
    <p>No meals added yet.</p>
  ) : (
    <div className="meal-grid">
      {meals.map((meal) => (
        <div className="meal-card" key={meal._id}>

        <div className="meal-image">
  {meal.image ? (
    <img
     src={
  meal.image?.startsWith('http')
    ? meal.image
    : `https://bite-rush-one.vercel.app${meal.image}`
}
      alt={meal.name}
    />
  ) : (
    <span>Meal Image</span>
  )}
</div>

          <div className="meal-info">
            <h3>{meal.name}</h3>

            <p>{meal.description || 'No description available'}</p>

            <h4>{meal.price} FCFA</h4>

            <span className="meal-category">
              {meal.category}
            </span>
            <div className="meal-actions">
  
  <button
    className="edit-btn"
    onClick={() => handleEditMeal(meal)}
  >
    Edit
  </button>

  <button
    className="delete-btn"
    onClick={() => handleDeleteMeal(meal._id)}
  >
    Delete
  </button>

  <button
    className="availability-btn"
    onClick={() => handleToggleAvailability(meal._id)}
  >
    {meal.available ? 'Make Unavailable' : 'Make Available'}
  </button>
</div>

          </div>

        </div>
      ))}
    </div>
  )}
</div>
  </div>
)}


 {activeSection === 'Orders' && (
  <div className="orders-section">
    <h1>Orders Management</h1>
    <p>Manage your restaurant orders here.</p>

    {orders.length === 0 ? (
      <p>No orders received yet.</p>
    ) : (
      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order._id}>
            <h3>Order #{order._id}</h3>
<p>Customer: {order.customer?.name || 'Customer'}</p>

<h4>Ordered Items:</h4>

{order.items.map((item, index) => (
  <p key={index}>
    {item.name} × {item.quantity} — {item.price} FCFA
  </p>
))}
            <p>Status: {order.status}</p>
            {order.status === 'Pending' && (
  <>
    <button  className="accept-btn" onClick={() => updateOrderStatus(order._id, 'Accepted')}>
      Accept Order
    </button>

    <button    className="reject-btn"  onClick={() => updateOrderStatus(order._id, 'Rejected')}>
      Reject Order
    </button>
   

  </>
)}
{order.status === 'Accepted' && (
  <button    className="prepare-btn"   onClick={() => updateOrderStatus(order._id, 'Preparing')}>
    Start Preparing
  </button>
)}

{order.status === 'Preparing' && (
  <button  className="ready-btn"  onClick={() => updateOrderStatus(order._id, 'Ready')}>
    Mark as Ready
  </button>
)}
{order.status === 'Ready' && (
  <button
    className="ready-btn"
    onClick={() => updateOrderStatus(order._id, 'Out for Delivery')}
  >
    Send Out for Delivery
  </button>
)}

{order.status === 'Out for Delivery' && (
  <button
    className="complete-btn"
    onClick={() => updateOrderStatus(order._id, 'Delivered')}
  >
    Confirm Delivered
  </button>
)}
 
            <p>Total: {order.totalPrice} FCFA</p>
            <p>Delivery Address: {order.deliveryAddress}</p>
            {['Delivered', 'Rejected'].includes(order.status) && (
  <button
    className="restaurant-clear-order-btn"
    onClick={() => handleClearRestaurantOrder(order._id)}
  >
    Clear Order
  </button>
           )}
          </div>
        ))}
      </div>
    )}
  </div>
)}

  {activeSection === 'Analytics' && (
  <div className="analytics-section">
    <h1>Analytics</h1>
    <p>View your restaurant sales and performance here.</p>

    <div className="analytics-cards">

      <div className="analytics-card">
        <h3>Total Revenue</h3>
        <h2>{analytics.totalRevenue.toLocaleString()} FCFA</h2>
        <p>Revenue from completed orders</p>
      </div>

      <div className="analytics-card">
        <h3>Total Orders</h3>
        <h2>{analytics.totalOrders}</h2>
        <p>Successfully completed orders</p>
      </div>

      <div className="analytics-card">
        <h3>Average Order Value</h3>
        <h2>{Math.round(analytics.averageOrderValue).toLocaleString()} FCFA</h2>
        <p>Average revenue per completed order</p>
      </div>

    </div>

    <div className="analytics-best-selling">
      <h3>Best-Selling Meals</h3>

      {analytics.bestSellingMeals.length > 0 ? (
        analytics.bestSellingMeals.map((meal, index) => (
          <div key={index}>
            <strong>{meal.name}</strong>
            <p>
  Sold {meal.totalQuantity} {meal.totalQuantity === 1 ? 'time' : 'times'}
</p>
          </div>
        ))
      ) : (
        <p>No completed meal orders available yet.</p>
      )}
    </div>
   <div className="analytics-chart">
  <h3>Daily Sales</h3>
<p>Chart test: {analytics.dailySales.length} records found</p>
  {analytics.dailySales.length > 0 ? (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={analytics.dailySales}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="_id" />
        <YAxis />
        <Tooltip
          formatter={(value) => [
            `${Number(value).toLocaleString()} FCFA`,
            'Revenue'
          ]}
        />
        <Bar
  dataKey="revenue"
  fill="#ff2d2d"
  barSize={50}
  minPointSize={5}
/>
      </BarChart>
    </ResponsiveContainer>
  ) : (
    <p>No daily sales data available yet.</p>
  )}
</div>
<div className="analytics-chart">
  <h3>Monthly Sales (Last 12 Months)</h3>

  {analytics.monthlySales.length > 0 ? (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={analytics.monthlySales}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="_id" />
        <YAxis />
        <Tooltip
          formatter={(value) => [
            `${Number(value).toLocaleString()} FCFA`,
            'Revenue'
          ]}
        />
      <Bar
  dataKey="revenue"
  fill="#ff2d2d"
  barSize={50}
  minPointSize={5}
/> 
      </BarChart>
    </ResponsiveContainer>
  ) : (
    <p>No monthly sales data available yet.</p>
  )}
</div>
  </div>
  
)}

</main>

      </div>

   {showDeleteConfirm && (
  <div className="delete-confirm-overlay">
    <div className="delete-confirm-box">
      <h2>Delete Meal?</h2>

      <p>
        Are you sure you want to delete this meal?
        This action cannot be undone.
      </p>

      <div className="delete-confirm-actions">
        <button
          className="cancel-delete-btn"
          onClick={() => {
            setShowDeleteConfirm(false);
            setMealToDelete(null);
          }}
        >
          Cancel
        </button>

        <button
          className="confirm-delete-btn"
          onClick={confirmDeleteMeal}
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
</div>
  );
}

export default Restaurant;