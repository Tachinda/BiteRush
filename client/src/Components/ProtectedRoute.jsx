import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRole }) {

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const checkAccount = async () => {
      try {
        const response = await fetch(
        'https://bite-rush-one.vercel.app/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setStatus('blocked');
          return;
        }

        if (!response.ok) {
          setStatus('error');
          return;
        }

        setStatus('allowed');

      } catch (error) {
        console.error('Account verification failed:', error);
        setStatus('error');
      }
    };

    if (token && user) {
      checkAccount();
    }

  }, [token]);

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/" />;
  }

  if (status === 'checking') {
    return <p>Checking account...</p>;
  }

  if (status === 'blocked') {
    return <Navigate to="/login" replace />;
  }

  if (status === 'error') {
    return <p>Unable to verify your account. Please try again.</p>;
  }

  return children;
}

export default ProtectedRoute;