
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import HouseholdRegistration from './pages/HouseholdRegistration';
import ManageHousehold from './pages/ManageHousehold';
import CreateFoodListing from './pages/CreateFoodListing';
import MyFoodListings from './pages/MyFoodListings';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route
              path="/household/register"
              element={<HouseholdRegistration />}
            />

            <Route
              path="/household/manage"
              element={<ManageHousehold />}
            />

            <Route
              path="/food/create"
              element={<CreateFoodListing />}
            />

            <Route
              path="/food/my-listings"
              element={<MyFoodListings />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
