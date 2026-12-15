import { useState, useEffect } from 'react';
import { useToast } from '../../Components/ToastContext';
import './Admin.css';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
function Admin() {
  const showToast = useToast();
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [stats, setStats] = useState({
  totalCustomers: 0,
  totalRestaurants: 0,
  totalDrivers: 0,
  totalOrders: 0
});
const [customers, setCustomers] = useState([]);
const [restaurants, setRestaurants] = useState([]);
const [orders, setOrders] = useState([]);
const [analytics, setAnalytics] = useState(null);
const toggleCustomerStatus = async (customerId) => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/admin/customers/${customerId}/status`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showToast(data.message || 'Failed to update customer status', 'error');
      return;
    }

    setCustomers((prevCustomers) =>  
      prevCustomers.map((customer) =>
        customer._id === customerId
          ? { ...customer, isActive: data.isActive }
          : customer
      )
    );

    showToast(data.message, 'success');

  } catch (error) {
    console.error('Error updating customer status:', error);
    showToast('Server error. Please try again.', 'error');
  }
};
const toggleRestaurantStatus = async (restaurantId) => {
  try {
    const response = await fetch(
     `https://bite-rush-one.vercel.app/api/admin/restaurants/${restaurantId}/status`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showToast(data.message || 'Failed to update restaurant status', 'error');
      return;
    }

    setRestaurants((prevRestaurants) =>
      prevRestaurants.map((restaurant) =>
        restaurant._id === restaurantId
          ? { ...restaurant, isActive: data.isActive }
          : restaurant
      )
    );

    showToast(data.message, 'success');

  } catch (error) {
    console.error('Error updating restaurant status:', error);
    showToast('Server error. Please try again.', 'error');
  }
};
useEffect(() => {
  const fetchAdminStats = async () => {
    try {
      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/admin/dashboard-stats',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStats(data);
      } else {
        console.log(data.message);
      }
    } catch (error) {
      console.log('Error fetching admin statistics:', error);
    }
  };

  fetchAdminStats();
}, []);
useEffect(() => {
  const fetchCustomers = async () => {
    try {
      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/admin/customers',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const data = await response.json();
if (response.ok) {
  setCustomers(data.customers);
} else {
  showToast(data.message || 'Failed to load customers.', 'error');
}
    } catch (error) {
      console.log('Error fetching customers:', error);
      showToast('Unable to load customers. Please try again.', 'error');
    }
  };

  if (activeSection === 'Customers') {
    fetchCustomers();
  }
}, [activeSection]);
useEffect(() => {
  const fetchRestaurants = async () => {
    try {
      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/admin/restaurants',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const data = await response.json();

     if (response.ok) {
  setRestaurants(data.restaurants);
} else {
  showToast(data.message || 'Failed to load restaurants.', 'error');
}
    } catch (error) {
      console.log('Error fetching restaurants:', error);
      showToast('Unable to load restaurants. Please try again.', 'error');
    }
  };

  if (activeSection === 'Restaurants') {
    fetchRestaurants();
  }
}, [activeSection]);
useEffect(() => {
  const fetchOrders = async () => {
    try {
      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/admin/orders',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
  setOrders(data.orders);
} else {
  showToast(data.message || 'Failed to load orders.', 'error');
}
    } catch (error) {
      console.log('Error fetching orders:', error);
      showToast('Unable to load orders. Please try again.', 'error');
    }
  };

  if (activeSection === 'Orders') {
    fetchOrders();
  }
}, [activeSection]);
useEffect(() => {
  const fetchAnalytics = async () => {
    try {
      const response = await fetch(
        'https://bite-rush-one.vercel.app/api/admin/analytics',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const data = await response.json();

     if (response.ok) {
  console.log('Analytics data:', data);
  setAnalytics(data);
} else {
  showToast(data.message || 'Failed to load analytics.', 'error');
}
    } catch (error) {
      console.log('Error fetching analytics:', error);
      showToast('Unable to load analytics. Please try again.', 'error');
    }
  };

  if (activeSection === 'Analytics') {
    fetchAnalytics();
  }
}, [activeSection]);
  return (
    <div className="admin-container">

      <aside className="admin-sidebar">
        <h2>BiteRush</h2>
        <p>Admin Panel</p>

        <ul>
          <li
            className={activeSection === 'Dashboard' ? 'active' : ''}
            onClick={() => setActiveSection('Dashboard')}
          >
            Dashboard
          </li>

          <li
            className={activeSection === 'Customers' ? 'active' : ''}
            onClick={() => setActiveSection('Customers')}
          >
            Manage Customers
          </li>

          <li
            className={activeSection === 'Restaurants' ? 'active' : ''}
            onClick={() => setActiveSection('Restaurants')}
          >
            Manage Restaurants
          </li>

         

          <li
            className={activeSection === 'Orders' ? 'active' : ''}
            onClick={() => setActiveSection('Orders')}
          >
            Manage Orders
          </li>

          <li
            className={activeSection === 'Analytics' ? 'active' : ''}
            onClick={() => setActiveSection('Analytics')}
          >
            Analytics
          </li>
        </ul>
      </aside>

      <main className="admin-main">
        <h1>{activeSection}</h1>
{activeSection === 'Dashboard' && (
  <>
    <p>Welcome to your BiteRush administration dashboard.</p>

    <div className="admin-stats">

      <div className="admin-stat-card">
        <h3>Total Customers</h3>
       <h2>{stats.totalCustomers}</h2>
      </div>

      <div className="admin-stat-card">
        <h3>Total Restaurants</h3>
       <h2>{stats.totalRestaurants}</h2>
      </div>

      

      <div className="admin-stat-card">
        <h3>Total Orders</h3>
      <h2>{stats.totalOrders}</h2>
      </div>

    </div>
  </>
)}

        {activeSection === 'Customers' && (
  <div className="admin-customers">

  <h2>All Customers ({customers.length})</h2>

  {customers.length === 0 ? (
    <p>No customers found.</p>
  ) : (
    <div className="admin-table-container">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Date Registered</th>
            <th>Account Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {customers.map((customer) => (
            <tr key={customer._id}>
              <td>{customer.name}</td>
              <td>{customer.email}</td>
              <td>{customer.phone}</td>
              <td>
                {new Date(customer.createdAt).toLocaleDateString()}
              </td>

              <td>
                {customer.isActive === false ? 'Inactive' : 'Active'}
              </td>

              <td>
                <button
                  onClick={() => toggleCustomerStatus(customer._id)}
                >
                  {customer.isActive === false ? 'Activate' : 'Deactivate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}

</div>
)}
{activeSection === 'Restaurants' && (
  <div className="admin-customers">

    <h2>All Restaurants ({restaurants.length})</h2>

    {restaurants.length === 0 ? (
      <p>No restaurants found.</p>
    ) : (
      <div className="admin-table-container">
  <table className="admin-table">
    <thead>
      <tr>
        <th>Restaurant Name</th>
        <th>Owner</th>
        <th>Email</th>
        <th>Phone</th>
        <th>Address</th>
        <th>Cuisine</th>
        <th>Account Status</th>
        <th>Action</th>
      </tr>
    </thead>

    <tbody>
      {restaurants.map((restaurant) => (
        <tr key={restaurant._id}>
          <td>{restaurant.name}</td>
          <td>{restaurant.owner?.name || 'N/A'}</td>
          <td>{restaurant.owner?.email || 'N/A'}</td>
          <td>{restaurant.phone}</td>
          <td>{restaurant.address}</td>
          <td>{restaurant.cuisine}</td>

          <td>
            {restaurant.isActive === false ? 'Inactive' : 'Active'}
          </td>

          <td>
            <button
              onClick={() => toggleRestaurantStatus(restaurant._id)}
            >
              {restaurant.isActive === false ? 'Activate' : 'Deactivate'}
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    )}

  </div>
)}
{activeSection === 'Orders' && (
  <div className="admin-customers">
    <h2>All Orders ({orders.length})</h2>

    {orders.length === 0 ? (
      <p>No orders found.</p>
    ) : (
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
           
  <tr>
    <th>Customer</th>
    <th>Restaurant</th>
    <th>Delivery Address</th>
    <th>Order Date</th>
    <th>Items</th>
    <th>Total Price</th>
    <th>Payment Method</th>
    <th>Payment Status</th>
    <th>Order Status</th>
  </tr>
</thead>
          

          
          <tbody>
  {orders.map((order) => (
    <tr key={order._id}>
      <td>{order.customer?.name || 'N/A'}</td>
      <td>{order.restaurant?.name || 'N/A'}</td>
      <td>{order.deliveryAddress}</td>
      <td>{new Date(order.createdAt).toLocaleDateString()}</td>

      <td>
        {order.items.map((item, index) => (
          <div key={index}>
            {item.name} × {item.quantity}
          </div>
        ))}
      </td>

      <td>{order.totalPrice.toLocaleString()} FCFA</td>
      <td>{order.paymentMethod}</td>
      <td>{order.paymentStatus}</td>
      <td>{order.status}</td>
    </tr>
  ))}

          </tbody>
        </table>
      </div>
    )}
  </div>
)}
{activeSection === 'Analytics' && (
  <div className="admin-analytics">
    <h2>Platform Analytics</h2>

    {analytics ? (
       <>
      <div className="admin-stats">

        <div className="admin-stat-card">
          <h3>Total Orders</h3>
          <p>{analytics.totalOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Completed Orders</h3>
          <p>{analytics.completedOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Pending Orders</h3>
          <p>{analytics.pendingOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Rejected Orders</h3>
          <p>{analytics.rejectedOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Revenue</h3>
          <p>{analytics.totalRevenue.toLocaleString()} FCFA</p>
        </div>

      </div>
      <div className="admin-chart-container">
  <h3>Daily Sales</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={analytics.dailySales}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="_id" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="sales" fill="#ff2d2d" />
    </BarChart>
  </ResponsiveContainer>
</div>
<div className="admin-chart-container">
  <h3>Monthly Sales</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={analytics.monthlySales}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="_id" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="sales" fill="#ff2d2d" />
    </BarChart>
  </ResponsiveContainer>
</div>
<div className="admin-chart-container">
  <h3>Most Popular Meals (Top 5)</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={analytics.popularMeals} layout="vertical">
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis type="number" />
      <YAxis type="category" dataKey="_id" width={120} />
      <Tooltip />
      <Bar dataKey="totalQuantity" fill="#ff2d2d" />
    </BarChart>
  </ResponsiveContainer>
</div>
<div className="admin-chart-container">
  <h3>Restaurant Performance</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={analytics.restaurantPerformance}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="restaurantName" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="totalRevenue" fill="#ff2d2d" />
    </BarChart>
  </ResponsiveContainer>
</div>
</>
    ) : (
      <p>Loading analytics...</p>
    )}
  </div>
)}
      </main>

    </div>
  );
}

export default Admin;