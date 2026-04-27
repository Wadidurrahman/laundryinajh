import React, { useState, useEffect, useCallback } from "react";
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import AuthService from "./utils/authService";
import "./utils/apiInterceptor";

import Header from "./components/common/Header";
import LandingPage from "./pages/LandingPage";
import CustomerPage from "./pages/CustomerPage/CustomerPage";

import AdminLayout from "./layouts/AdminLayout";
import DriverLayout from "./layouts/DriverLayout";

import AdminDashboard from "./pages/admin/Dashboard";
import TimeSlotManagement from "./components/admin/components/TimeSlotManagement";
import StoreProfile from "./components/admin/components/StoreProfile";
import ServiceManagement from "./components/admin/components/ServiceManagement";

import DashboardScreen from "./pages/DriverPage/DashboardScreen";
import DriverHistory from "./components/driver/DriverHistory";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [modalTrigger, setModalTrigger] = useState(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  useEffect(() => {
    const { token, user } = AuthService.init();
    if (token && user) setCurrentUser(user);
    setIsAuthChecked(true);
  }, []);

  const handleLogin = (user, token) => {
    AuthService.saveUser(user, token);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    AuthService.logout();
    setCurrentUser(null);
  };

  const handleCloseModal = useCallback(() => setModalTrigger(null), []);

  if (!isAuthChecked) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  const ProtectedRoute = ({ role, children }) => {
    if (!currentUser || currentUser.role !== role) return <Navigate to="/" replace />;
    return children ? children : <Outlet />;
  };

  const getHomeElement = () => {
    if (!currentUser) return <LandingPage currentUser={currentUser} onLogin={handleLogin} triggerModal={modalTrigger} onCloseModal={handleCloseModal} />;
    switch (currentUser.role) {
      case "customer":
        return <Navigate to="/customer" replace />;
      case "admin":
        return <Navigate to="/admin" replace />;
      case "driver":
        return <Navigate to="/driver" replace />;
      default:
        handleLogout();
        return <Navigate to="/" replace />;
    }
  };

  return (
    <Router>
      {!currentUser && <Header currentUser={currentUser} onLogout={handleLogout} setTriggerModal={setModalTrigger} />}

      <Routes>
        <Route path="/" element={getHomeElement()} />

        <Route
          path="/customer/*"
          element={
            <ProtectedRoute role="customer">
              <CustomerPage user={currentUser} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="timeslots" element={<TimeSlotManagement />} />
          <Route path="services" element={<ServiceManagement />} />
          <Route path="settings" element={<StoreProfile />} />
        </Route>

        <Route
          path="/driver"
          element={
            <ProtectedRoute role="driver">
              <DriverLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={currentUser ? <DashboardScreen user={currentUser} /> : null} />
          <Route path="history" element={<DriverHistory />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
