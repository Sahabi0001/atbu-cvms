import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/shell/ProtectedRoute';
import AppShell from './components/shell/AppShell';

import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminVehicles from './pages/admin/Vehicles';
import AdminDrivers from './pages/admin/Drivers';
import AdminRoutes from './pages/admin/Routes';
import AdminReports from './pages/admin/Reports';
import OfficeDashboard from './pages/office/Dashboard';
import OfficeVerify from './pages/office/Verify';
import OfficeAssign from './pages/office/Assign';
import OfficeTrips from './pages/office/Trips';
import DriverDashboard from './pages/driver/Dashboard';
import DriverTasks from './pages/driver/Tasks';
import DriverVehicle from './pages/driver/Vehicle';
import DriverProfile from './pages/driver/Profile';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}/dashboard`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute roles={['admin']}><AppShell /></ProtectedRoute>}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/vehicles" element={<AdminVehicles />} />
              <Route path="/admin/drivers" element={<AdminDrivers />} />
              <Route path="/admin/routes" element={<AdminRoutes />} />
              <Route path="/admin/reports" element={<AdminReports />} />
            </Route>

            <Route element={<ProtectedRoute roles={['office']}><AppShell /></ProtectedRoute>}>
              <Route path="/office/dashboard" element={<OfficeDashboard />} />
              <Route path="/office/verify" element={<OfficeVerify />} />
              <Route path="/office/assign" element={<OfficeAssign />} />
              <Route path="/office/trips" element={<OfficeTrips />} />
            </Route>

            <Route element={<ProtectedRoute roles={['driver']}><AppShell /></ProtectedRoute>}>
              <Route path="/driver/dashboard" element={<DriverDashboard />} />
              <Route path="/driver/tasks" element={<DriverTasks />} />
              <Route path="/driver/vehicle" element={<DriverVehicle />} />
              <Route path="/driver/profile" element={<DriverProfile />} />
            </Route>

            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
