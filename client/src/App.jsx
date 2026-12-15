
import './App.css'
import { ToastProvider } from './Components/ToastContext';
import Register from './pages/auth/Register';
import ProtectedRoute from './Components/ProtectedRoute';
import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Customer from './pages/customer/Customer';
import Restaurant from './pages/restaurant/Restaurant';
import Driver from './pages/driver/Driver';
import Admin from './pages/admin/Admin';
import Login from './pages/auth/Login';
function App() {
 return (
  <ToastProvider>
    <Routes>

      <Route path="/" element={<Login />} />

      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRole="customer">
            <Customer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/restaurant"
        element={
          <ProtectedRoute allowedRole="restaurant">
            <Restaurant />
          </ProtectedRoute>
        }
      />

      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRole="driver">
            <Driver />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <Admin />
          </ProtectedRoute>
        }
      />

      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

    </Routes>
  </ToastProvider>
);
}
export default App;