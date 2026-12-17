import { useState } from 'react';
import { useToast } from '../../Components/ToastContext';
import { Link, useNavigate } from 'react-router-dom';
function Login() {
const showToast = useToast();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
const handleSubmit = async (e) => {
  e.preventDefault();

  
  try {
    setLoading(true);
  
    const response = await fetch('https://bite-rush-one.vercel.app/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();
    console.log('Login response:', data);
if (response.ok) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));

  showToast('Login successful!', 'success');

  if (data.user.role === 'customer') {
    navigate('/customer');

  } else if (data.user.role === 'restaurant') {
    navigate('/restaurant');

  } else if (data.user.role === 'driver') {
    navigate('/driver');

  } else if (data.user.role === 'admin') {
    navigate('/admin');
  }

} else {
  showToast(data.message || 'Login failed.', 'error');
}
 
}

   catch (error) {
    console.log('Login error:', error);
    showToast('Something went wrong. Please try again.', 'error');
  }
  finally {
  setLoading(false);
}
};
  return (
    <div className="body">
    <div className="auth-container">

      <h1>Welcome to BiteRush</h1>
      <p>Login to your account</p>

      <form  onSubmit={handleSubmit}>

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
  {loading ? 'Logging in...' : 'Login'}
</button>
      </form>
<p>
  Don't have an account? <Link to="/register">Create account</Link>
</p>
    </div>
    </div>
  );
}

export default Login;