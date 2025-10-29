import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import AgriculturalAreas from './pages/AgriculturalAreas';
import District from './pages/District';
import Account from './pages/Account';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Decisions from './pages/Decisions';
import Secretariat from './pages/Secretariat';
import Agriculture from './pages/Agriculture';
import Survey from './pages/Survey';
import Properties from './pages/Properties';
import Technical from './pages/Technical';
import Profile from './pages/Profile';
import ViewDocument from './pages/ViewDocument';
import AdminUsers from './pages/AdminUsers';
import { useAuth } from './contexts/AuthContext';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Admin Route Component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

// Role-specific redirect component
const RoleBasedRedirect = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Redirect based on role
  switch (user.role) {
    case 'admin':
      return <Navigate to="/dashboard" replace />;
    case 'waly':
      return <Navigate to="/dashboard" replace />;
    case 'sg':
      return <Navigate to="/dashboard" replace />;
    case 'daira':
      return <Navigate to="/district" replace />;
    case 'secretariat':
      return <Navigate to="/secretariat" replace />;
    case 'agriculture':
      return <Navigate to="/agriculture" replace />;
    case 'survey':
      return <Navigate to="/survey" replace />;
    case 'properties':
      return <Navigate to="/properties" replace />;
    default:
      return <Navigate to="/dashboard" replace />;
  }
};

function App() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Router>
      <Routes>
        {/* Root redirect */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <RoleBasedRedirect />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Public routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <RoleBasedRedirect /> : <Login />
          }
        />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="areas" element={<AgriculturalAreas />} />
          <Route path="decisions" element={<Decisions />} />
          <Route path="district" element={<District />} />
          <Route path="secretariat" element={<Secretariat />} />
          <Route path="agriculture" element={<Agriculture />} />
          <Route path="survey" element={<Survey />} />
          <Route path="properties" element={<Properties />} />
          <Route path="technical" element={<Technical />} />
          <Route path="account" element={<Account />} />
          <Route path="profile" element={<Profile />} />
          <Route path="document/:id" element={<ViewDocument />} />
          
          {/* Admin-only routes */}
          <Route 
            path="admin/users" 
            element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            } 
          />
        </Route>

        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;