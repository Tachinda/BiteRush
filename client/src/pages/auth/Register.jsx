import { useState } from 'react';
import { useToast } from '../../Components/ToastContext';
import { Link, useNavigate } from 'react-router-dom';
function Register() {
  const showToast = useToast();
const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer'
  });
  const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};
const handleSubmit = async (e) => {
  e.preventDefault();
  console.log(formData);

  try {
    const response = await fetch('https://bite-rush-one.vercel.app/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

  if (response.ok) {
  showToast('Account created successfully!', 'success');
  navigate('/login');
} else {
  showToast(data.message || 'Registration failed.', 'error');
}

  } catch (error) {
    console.log('Registration error:', error);
   showToast('Something went wrong. Please try again.', 'error');
  }
};

  return (
    <div className="body">
    <div className="auth-container">

      <h1>Welcome to BiteRush</h1>
      <p>Create an account</p>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
           name="name"
           value={formData.name}
          placeholder="Full Name"
           onChange={handleChange}
        />

        <input
          type="email"
           name="email"
  value={formData.email}
          placeholder="Email Address"
           onChange={handleChange}
        />

        <input
          type="password"
          name="password"
  value={formData.password}
          placeholder="Password"
           onChange={handleChange}
        />

        <input
          
          type="tel"
          name="phone"
  value={formData.phone}
          placeholder="Phone Number"
           onChange={handleChange}
        />

        <select   
         name="role"
  value={formData.role}
        onChange={handleChange}>
          <option value="customer">Customer</option>
          <option value="restaurant">Restaurant</option>
          
        </select>

        <button type="submit">
          Register
        </button>

      </form>
      <p>
  Already have an account? <Link to="/login">Login here</Link>
</p>
</div>
  </div>
  );
}

export default Register;