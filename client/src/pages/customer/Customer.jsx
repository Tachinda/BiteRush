import { useState, useEffect } from 'react';
import { useToast } from '../../Components/ToastContext';
function Customer() {
    const showToast = useToast();
  const [restaurants, setRestaurants] = useState([]);
  const [activeSection, setActiveSection] = useState('Home');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [popularMeals, setPopularMeals] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
const [categoryMeals, setCategoryMeals] = useState([]);
  const [restaurantMeals, setRestaurantMeals] = useState([]);
  const [homeSearch, setHomeSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [cartMessage, setCartMessage] = useState('');
  const [customerOrders, setCustomerOrders] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
const [customerPhone, setCustomerPhone] = useState('');
const [customerProfile, setCustomerProfile] = useState({
  name: '',
  email: '',
  phone: '',
  address: ''
});
const filteredRestaurants = restaurants.filter((restaurant) =>
  restaurant.name.toLowerCase().includes(homeSearch.toLowerCase()) ||
  (restaurant.cuisine || '').toLowerCase().includes(homeSearch.toLowerCase())
);
const [isEditingProfile, setIsEditingProfile] = useState(false);
const fetchCustomerProfile = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      'https://bite-rush-one.vercel.app/api/auth/me',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      setCustomerProfile({
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
        address: data.user.address || ''
      });
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching customer profile:', error);
  }
};
const handleUpdateProfile = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch('https://bite-rush-one.vercel.app/api/auth/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: customerProfile.name,
        phone: customerProfile.phone,
        address: customerProfile.address
      })
    });

    const data = await response.json();

    if (response.ok) {
      setCustomerProfile(data.user);
      setIsEditingProfile(false);
      showToast('Profile updated successfully!', 'success');
    } else {
      showToast(data.message || 'Failed to update profile', 'error');
    }

  } catch (error) {
    console.error('Error updating profile:', error);
    showToast('Something went wrong. Please try again.', 'error');
  }
};
  useEffect(() => {
  const fetchRestaurants = async () => {
    try {
      const response = await fetch('https://bite-rush-one.vercel.app/api/restaurants');

      const data = await response.json();

      if (response.ok) {
        setRestaurants(data.restaurants);
      } else {
        console.log(data.message);
      }

    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  fetchRestaurants();
  fetchPopularMeals();
} 
, []);
const handleClearCustomerOrder = async (orderId) => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/orders/my-orders/${orderId}/clear`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

   if (!response.ok) {
  showToast(data.message || 'Failed to clear order', 'error');
  return;
}

showToast('Order cleared successfully!', 'success');
fetchCustomerOrders();

  } catch (error) {
    console.error('Error clearing order:', error);
    showToast('Something went wrong. Please try again.', 'error');
  }
};
useEffect(() => {
  if (activeSection !== 'My Orders') {
    return;
  }

  const interval = setInterval(() => {
    fetchCustomerOrders();
  }, 5000);

  return () => clearInterval(interval);
}, [activeSection]);
const fetchCustomerOrders = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      'https://bite-rush-one.vercel.app/api/orders/my-orders',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      setCustomerOrders(data.orders);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching customer orders:', error);
  }
};

const addToCart = (meal) => {
  console.log('Meal clicked:', meal);

  setCart((previousCart) => {
    const existingMeal = previousCart.find(
      (item) => item._id === meal._id
    );

    if (existingMeal) {
      return previousCart.map((item) =>
        item._id === meal._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...previousCart, { ...meal, quantity: 1 }];
  });

  setCartMessage(`${meal.name} successfully added to your cart!`);

  setTimeout(() => {
    setCartMessage('');
  }, 3000);
};
const updateQuantity = (mealId, change) => {
  setCart((previousCart) =>
    previousCart
      .map((item) =>
        item._id === mealId
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
};
const removeFromCart = (mealId) => {
  setCart((previousCart) =>
    previousCart.filter((item) => item._id !== mealId)
  );
};
const handlePlaceOrder = async () => {
  if (cart.length === 0 || !deliveryAddress.trim() || !customerPhone.trim()) {
    showToast('Please provide meals, delivery address and phone number.', 'error');
    return;
  }
  try {
    const token = localStorage.getItem('token');

    const response = await fetch('https://bite-rush-one.vercel.app/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        items: cart.map((item) => ({
          meal: item._id,
          quantity: item.quantity
        })),
        deliveryAddress,
        customerPhone
      })
    });

    const data = await response.json();

    if (!response.ok) {
      showToast(data.message || 'Failed to place order', 'error');
      return;
    }

    showToast('Your order has been placed successfully!', 'success');

    setCart([]);
    setDeliveryAddress('');
    setCustomerPhone('');
    setActiveSection('Home');

  } catch (error) {
    console.error('Error placing order:', error);
    showToast('Something went wrong. Please try again.', 'error');
  }
};
const fetchRestaurantMeals = async (restaurantId) => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/menu/restaurant/${restaurantId}`
    );

    const data = await response.json();

    if (response.ok) {
      setRestaurantMeals(data.menuItems);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching restaurant meals:', error);
  }
};
const fetchPopularMeals = async () => {
  try {
    const response = await fetch(
      'https://bite-rush-one.vercel.app/api/menu/popular'
    );

    const data = await response.json();

    if (response.ok) {
      setPopularMeals(data.popularMeals);
    } else {
      console.log(data.message);
    }

  } catch (error) {
    console.error('Error fetching popular meals:', error);
  }
};
const fetchCategoryMeals = async (category) => {
  try {
    const response = await fetch(
      `https://bite-rush-one.vercel.app/api/menu/category/${encodeURIComponent(category)}`
    );

    const data = await response.json();

    if (response.ok) {
      setCategoryMeals(data.meals);
      setSelectedCategory(category);
    } else {
      console.log(data.message);
    }
  } catch (error) {
    console.error('Error fetching category meals:', error);
  }
};
  return (
    <div className="customer-dashboard">

      {/* Header */}
      <header className="customer-header">
        <h2>BiteRush</h2>
        <p>Welcome to BiteRush!</p>
      </header>
 
      {/* Dashboard Body */}
      <div className="customer-body">

        {/* Sidebar */}
        <aside className="customer-sidebar">
          <h3>Menu</h3>

          <ul>
 <li
  className={activeSection === 'Home' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Home');
    setSelectedRestaurant(null);
    setRestaurantMeals([]);
  }}
>
  Home
</li>

 <li
  className={activeSection === 'Explore Restaurants' ? 'active' : ''}
  onClick={() => {
    setActiveSection('Explore Restaurants');
    setSelectedRestaurant(null);
    setRestaurantMeals([]);
  }}
>
  Explore Restaurants
</li>

 <li
  className={activeSection === 'My Orders' ? 'active' : ''}
  onClick={() => {
    setActiveSection('My Orders');
    setSelectedRestaurant(null);
    setRestaurantMeals([]);
    fetchCustomerOrders();
  }}
>
  My Orders
</li>
<li
  className={activeSection === 'My Cart' ? 'active' : ''}
  onClick={() => setActiveSection('My Cart')}
>
  My Cart
</li>

 <li
  className={activeSection === 'My Profile' ? 'active' : ''}
  onClick={() => {
    setActiveSection('My Profile');
    setSelectedRestaurant(null);
    setRestaurantMeals([]);
    fetchCustomerProfile();
  }}
>
  My Profile
</li>
</ul>
        </aside>

        {/* Main Content */}
        <main className="customer-main">
          {activeSection === 'Home' && (
             <>
<h1>Welcome to BiteRush!</h1>
          <p>Discover delicious meals from your favourite restaurants.</p>

              <div className="customer-home-search">
         <input
    type="text"
    placeholder="Search for restaurants..."
    value={homeSearch}
    onChange={(e) => setHomeSearch(e.target.value)}
  />
      </div>

      <div className="customer-home-search-results">
         {homeSearch && (
    filteredRestaurants.length > 0 ? (
      filteredRestaurants.map((restaurant) => (
  <div
    className="customer-home-search-result"
    key={restaurant._id}
    onClick={() => {
      setSelectedRestaurant(restaurant);
      fetchRestaurantMeals(restaurant._id);
      setActiveSection('Explore Restaurants');
      setHomeSearch('');
    }}
  >
    {restaurant.logo && (
      <img
        src={
  restaurant.logo?.startsWith('http')
    ? restaurant.logo
    : `https://bite-rush-one.vercel.app${restaurant.logo}`
}
        alt={restaurant.name}
      />
    )}

    <div>
      <h3>{restaurant.name}</h3>
      <p>{restaurant.cuisine}</p>
      <p>{restaurant.address}</p>
    </div>
  </div>
))
    ) : (
      <p>No restaurants found.</p>
    )
  )}
      </div>

          
          {/* Food Categories */}
         <section className="customer-home-categories">
            <h2>Explore Categories</h2>

        <div className="customer-home-category-list">

  <div
    className="customer-home-category"
    onClick={() => fetchCategoryMeals('Main Course')}
  >
    <img src="/images/Eru-with-Water-Fufu-and-Smoked-Fish.jpg" alt="Eru" />
    <span>Main course</span>
  </div>

  <div
    className="customer-home-category"
    onClick={() => fetchCategoryMeals('Fast Food')}
  >
    <img src="/images/fast food.jpg" alt="fast food" />
    <span>Fast food</span>
  </div>

  <div
    className="customer-home-category"
    onClick={() => fetchCategoryMeals('Dessert')}
  >
    <img src="/images/dessert.jpg" alt="dessert" />
    <span>Dessert</span>
  </div>

  <div
    className="customer-home-category"
    onClick={() => fetchCategoryMeals('Drinks')}
  >
    <img src="/images/drinks.jpg" alt="Drinks" />
    <span>Drinks</span>
  </div>

</div>
          </section>
          {selectedCategory && (
  <section className="customer-home-category-results">


   <div className="customer-home-category-heading">
   <h2>{selectedCategory} Meals</h2>

    <button onClick={() => {
      setSelectedCategory('');
       setCategoryMeals([]);
     }}>
    Back to Categories
  </button>
</div> 

    {categoryMeals.length === 0 ? (
      <p>No meals available in this category yet.</p>
    ) : (
      <div className="customer-home-popular-list">
        {categoryMeals.map((meal) => (
          <div className="customer-home-popular-card" key={meal._id}>

            {meal.image && (
              <img
              src={
  meal.image?.startsWith('http')
    ? meal.image
    : `https://bite-rush-one.vercel.app${meal.image}`
}
                alt={meal.name}
              />
            )}

            <h3>{meal.name}</h3>
            <p>{meal.price} FCFA</p>
            <p>{meal.restaurant?.name}</p>

            <button onClick={() => addToCart(meal)}>
              Add to Cart
            </button>

          </div>
        ))}
      </div>
    )}

  </section>
)}
          {/* Popular Meals */}
<section className="customer-home-popular">
  <h2>Popular Meals</h2>

  <div className="customer-home-popular-list">
    {popularMeals.length === 0 ? (
      <p>No meals available yet.</p>
    ) : (
      popularMeals.map((meal) => (
        <div className="customer-home-popular-card" key={meal._id}>
          {meal.image && (
            <img
            src={
  meal.image?.startsWith('http')
    ? meal.image
    : `https://bite-rush-one.vercel.app${meal.image}`
            }
             
              alt={meal.name}
            />
          )}

          <h3>{meal.name}</h3>
          <p>{meal.price} FCFA</p>
          <p>{meal.restaurant?.name}</p>

          <button onClick={() => addToCart(meal)}>
            Add to Cart
          </button>
        </div>
      ))
    )}
  </div>
</section>
          </>
          )}
         
{/* Explore Restaurants */}
{activeSection === 'Explore Restaurants' && !selectedRestaurant && (
<section className="restaurants-section">
  <h2>Explore Restaurants</h2>

  <div className="restaurant-list">
    {restaurants.length === 0 ? (
      <p>No restaurants available yet.</p>
    ) : (
      restaurants.map((restaurant) => (
        <div
  className="restaurant-card"
  key={restaurant._id}
 onClick={() => {
  setSelectedRestaurant(restaurant);
  fetchRestaurantMeals(restaurant._id);
}}
>

          {restaurant.logo && (
            <img
            src={
  restaurant.logo?.startsWith('http')
    ? restaurant.logo
    : `https://bite-rush-one.vercel.app${restaurant.logo}`
}
              alt={restaurant.name}
            />
          )}

          <h3>{restaurant.name}</h3>
          <p>{restaurant.cuisine}</p>
          <p>{restaurant.address}</p>

        </div>
      ))
    )}
  </div>
</section>
)}
{activeSection === 'Explore Restaurants' && selectedRestaurant && (
  <section className="restaurant-menu">
    <h2>{selectedRestaurant.name} Menu</h2>

    {restaurantMeals.length === 0 ? (
      <p>No available meals in this restaurant yet.</p>
    ) : (
      <div className="restaurant-meals">
        {restaurantMeals.map((meal) => (
          <div className="meal-card" key={meal._id}>
            {meal.image && (
              <img src={
  meal.image?.startsWith('http')
    ? meal.image
    : `https://bite-rush-one.vercel.app${meal.image}`
}
                alt={meal.name}
              />
            )}

            <h3>{meal.name}</h3>
            <p>{meal.description}</p>
            <p>{meal.price} FCFA</p>
            <button onClick={() => addToCart(meal)}>
  Add to Cart
</button>
          </div>
        ))}
      </div>
    )}
  </section>
)}
{activeSection === 'My Orders' && (
  <section className="customer-orders">
    <h2>My Orders</h2>

    {customerOrders.length === 0 ? (
      <p>You haven't placed any orders yet.</p>
    ) : (
      <div>
        {customerOrders.map((order) => (
          <div className="customer-order-card" key={order._id}>
            <h3>{order.restaurant?.name || 'Restaurant'}</h3>

            <h4>Ordered Meals:</h4>

            {order.items.map((item, index) => (
              <p key={index}>
                {item.meal?.name || item.name} -
                Quantity: {item.quantity} -
                {item.price * item.quantity} FCFA
              </p>
            ))}

            <h4>Total: {order.totalPrice} FCFA</h4>

            <p>Delivery Address: {order.deliveryAddress}</p>
            <p>Phone: {order.customerPhone}</p>
            <p>Payment: {order.paymentMethod}</p>
            <p>Payment Status: {order.paymentStatus}</p>
            <p>
  Order Status: <span className={`order-status ${order.status.toLowerCase().replaceAll(' ', '-')}`}>
    {order.status}
  </span>
</p>
{['Delivered', 'Rejected'].includes(order.status) && (
  <button
    className="customer-clear-order-btn"
    onClick={() => handleClearCustomerOrder(order._id)}
  >
    Clear Order
  </button>
)}
          </div>
        ))}
      </div>
    )}
  </section>
)}
{activeSection === 'My Profile' && (
  <div className="customer-profile">
    <h2>My Profile</h2>

    {isEditingProfile ? (
      <div className="profile-details">

        <label>Full Name</label>
        <input
          type="text"
          value={customerProfile.name}
          onChange={(e) =>
            setCustomerProfile({
              ...customerProfile,
              name: e.target.value
            })
          }
        />

        <label>Email</label>
        <input
          type="email"
          value={customerProfile.email}
          disabled
        />

        <label>Phone Number</label>
        <input
          type="tel"
          value={customerProfile.phone}
          onChange={(e) =>
            setCustomerProfile({
              ...customerProfile,
              phone: e.target.value
            })
          }
        />

        <label>Delivery Address</label>
        <input
          type="text"
          value={customerProfile.address}
          onChange={(e) =>
            setCustomerProfile({
              ...customerProfile,
              address: e.target.value
            })
          }
        />

        <button onClick={handleUpdateProfile}>
          Save Changes
        </button>

        <button onClick={() => {
          setIsEditingProfile(false);
          fetchCustomerProfile();
        }}>
          Cancel
        </button>

      </div>
    ) : (
      <div className="profile-details">
        <p><strong>Name:</strong> {customerProfile.name}</p>
        <p><strong>Email:</strong> {customerProfile.email}</p>
        <p><strong>Phone:</strong> {customerProfile.phone}</p>
        <p><strong>Address:</strong> {customerProfile.address || 'Not provided'}</p>

        <button onClick={() => setIsEditingProfile(true)}>
          Edit Profile
        </button>
      </div>
    )}
  </div>
)}
{activeSection === 'My Cart' && (
  <section className="cart-section">
    <h2>My Shopping Cart</h2>

    {cart.length === 0 ? (
      <p>Your cart is empty.</p>
    ) : (
      <div>
        {cart.map((item) => (
          <div key={item._id}>
            <h3>{item.name}</h3>
            <p>Price: {item.price} FCFA</p>
            <p>
  Quantity: {item.quantity}
  <button onClick={() => updateQuantity(item._id, -1)}   className="quantity">-</button>
  <button onClick={() => updateQuantity(item._id, 1)} className="quantity">+</button>
</p>
            <p>Subtotal: {item.price * item.quantity} FCFA</p>
            <button
  className="cart-remove-btn"
  onClick={() => removeFromCart(item._id)}
>
  Remove Item
</button>
          </div>
        ))}

        <h3>
          Total: {cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
          )} FCFA
        </h3>
        <button
  className="cart-proceed-btn"
  onClick={() => setActiveSection('Checkout')}
>
  Proceed to Order
</button>
      </div>
    )}
  </section>
)}
 {activeSection === 'Checkout' && (
  <section className="checkout-section">
    <h2>Confirm Your Order</h2>
    <p>Payment Method: Cash on Delivery</p>
    <label>Delivery Address</label>
<input
  type="text"
  placeholder="Enter your delivery address"
  value={deliveryAddress}
  onChange={(e) => setDeliveryAddress(e.target.value)}
/>
<label>Phone Number</label>
<input
  type="tel"
  placeholder="Enter your phone number"
  value={customerPhone}
  onChange={(e) => setCustomerPhone(e.target.value)}
/>
<button onClick={handlePlaceOrder}>
  Place Order
</button>
  </section>
 )}

        </main>
        {cartMessage && (
  <div className="cart-success-message">
    <span>✓</span> {cartMessage}
  </div>
)}

      </div>

    </div>
  );
}

export default Customer;