import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

import Home from './pages/home/Home.jsx';
import About from './pages/home/About.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import BrowseRequests from './pages/requests/BrowseRequests.jsx';
import RequestDetails from './pages/requests/RequestDetails.jsx';
import Profile from './pages/user/Profile.jsx';
import CreateRequest from './pages/requests/CreateRequest.jsx';
import EditRequest from './pages/requests/EditRequest.jsx';
import MyRequests from './pages/requests/MyRequests.jsx';
import MyDonations from './pages/requests/MyDonations.jsx';
import DonationReceipt from './pages/requests/DonationReceipt.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminVerifications from './pages/admin/AdminVerifications.jsx';
import AdminDisputes from './pages/admin/AdminDisputes.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/requests" element={<BrowseRequests />} />
          <Route path="/requests/:id" element={<RequestDetails />} />

          {/* Authenticated citizen routes */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/create-request" element={<ProtectedRoute><CreateRequest /></ProtectedRoute>} />
          <Route path="/edit-request" element={<ProtectedRoute><EditRequest /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
          <Route path="/my-donations" element={<ProtectedRoute><MyDonations /></ProtectedRoute>} />
          <Route path="/donation-receipt" element={<ProtectedRoute><DonationReceipt /></ProtectedRoute>} />

          {/* Authenticated admin routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/verifications" element={<ProtectedRoute role="admin"><AdminVerifications /></ProtectedRoute>} />
          <Route path="/admin/disputes" element={<ProtectedRoute role="admin"><AdminDisputes /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
