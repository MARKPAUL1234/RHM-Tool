import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HealthProvider, useHealth } from './context/HealthContext';
import Layout from './components/Layout';

// Pages
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import PatientMonitoring from './pages/PatientMonitoring';
import NutritionHub from './pages/NutritionHub';
import FitnessTrack from './pages/FitnessTrack';
import EmergencyPanel from './pages/EmergencyPanel';
import Analytics from './pages/Analytics';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import AdminConsole from './pages/AdminConsole';

// Protected Route Wrapper to redirect unauthenticated sessions to /auth
function ProtectedRoute({ children }) {
  const { user, loading } = useHealth();

  if (loading) {
    return (
      <div className="min-h-screen bg-clinical-50 flex items-center justify-center font-sans">
        <div className="text-center">
          <div className="h-10 w-10 border-4 border-health-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs text-clinical-600 font-semibold uppercase tracking-wider">Verifying Medical Sessions...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <HealthProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing / Login */}
          <Route path="/auth" element={<Auth />} />

          {/* Connected Patient Portal Views */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/services/monitoring" element={
            <ProtectedRoute>
              <PatientMonitoring />
            </ProtectedRoute>
          } />

          <Route path="/services/nutrition" element={
            <ProtectedRoute>
              <NutritionHub />
            </ProtectedRoute>
          } />

          <Route path="/services/fitness" element={
            <ProtectedRoute>
              <FitnessTrack />
            </ProtectedRoute>
          } />

          <Route path="/services/emergency" element={
            <ProtectedRoute>
              <EmergencyPanel />
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminConsole />
            </ProtectedRoute>
          } />

          {/* Fallback routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </HealthProvider>
  );
}
