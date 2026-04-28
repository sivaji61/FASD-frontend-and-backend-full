import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkshopProvider } from './context/WorkshopContext';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import WorkshopsPage from './pages/WorkshopsPage';
import WorkshopDetailPage from './pages/WorkshopDetailPage';
import CreateWorkshopPage from './pages/CreateWorkshopPage';
import EditWorkshopPage from './pages/EditWorkshopPage';
import MyWorkshopsPage from './pages/MyWorkshopsPage';
import UsersPage from './pages/UsersPage';
import LiveSessionPage from './pages/LiveSessionPage';
import AdminWorkshopsPage from './pages/AdminWorkshopsPage';

// Components
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/workshops" replace />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />

      {/* Browse workshops (public) */}
      <Route path="/workshops" element={<Layout><WorkshopsPage /></Layout>} />
      <Route path="/workshops/:id" element={<Layout><WorkshopDetailPage /></Layout>} />

      {/* Protected */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout><DashboardPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-workshops" element={
        <ProtectedRoute roles={['ROLE_USER']}>
          <Layout><MyWorkshopsPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/workshops/:id/live" element={
        <ProtectedRoute>
          <Layout><LiveSessionPage /></Layout>
        </ProtectedRoute>
      } />

      {/* Admin Only */}
      <Route path="/workshops/create" element={
        <ProtectedRoute roles={['ROLE_ADMIN']}>
          <Layout><CreateWorkshopPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/workshops/:id/edit" element={
        <ProtectedRoute roles={['ROLE_ADMIN']}>
          <Layout><EditWorkshopPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute roles={['ROLE_ADMIN']}>
          <Layout><UsersPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/admin/workshops" element={
        <ProtectedRoute roles={['ROLE_ADMIN']}>
          <Layout><AdminWorkshopsPage /></Layout>
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/workshops" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <WorkshopProvider>
          <AppRoutes />
        </WorkshopProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
