import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import './flavour-world.css';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import App from './App.jsx';
import OrderTracking from './pages/OrderTracking.jsx';
import RewardsPage from './pages/RewardsPage.jsx';
import AdminLogin from './admin/pages/AdminLogin.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import AdminDashboard from './admin/pages/AdminDashboard.jsx';
import OrdersPage from './admin/pages/OrdersPage.jsx';
import PosPage from './admin/pages/PosPage.jsx';
import KitchenDisplay from './admin/pages/KitchenDisplay.jsx';
import MenuManagement from './admin/pages/MenuManagement.jsx';
import CategoryManagement from './admin/pages/CategoryManagement.jsx';
import InventoryPage from './admin/pages/InventoryPage.jsx';
import CollectionsPage from './admin/pages/CollectionsPage.jsx';
import ExpensesPage from './admin/pages/ExpensesPage.jsx';
import AnalyticsPage from './admin/pages/AnalyticsPage.jsx';
import OffersPage from './admin/pages/OffersPage.jsx';
import TablesPage from './admin/pages/TablesPage.jsx';
import FeedbackPage from './admin/pages/FeedbackPage.jsx';
import StaffPage from './admin/pages/StaffPage.jsx';
import ReportsPage from './admin/pages/ReportsPage.jsx';
import SettingsPage from './admin/pages/SettingsPage.jsx';
import CustomersPage from './admin/pages/CustomersPage.jsx';
import LoyaltyPage from './admin/pages/LoyaltyPage.jsx';
import ReferralsPage from './admin/pages/ReferralsPage.jsx';
import CampaignsPage from './admin/pages/CampaignsPage.jsx';
import CustomerAnalyticsPage from './admin/pages/CustomerAnalyticsPage.jsx';
import HelpGuidePage from './admin/pages/HelpGuidePage.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Customer Website (ZERO login, ZERO admin links) */}
            <Route path="/" element={<App />} />
            <Route path="/order/:token" element={<OrderTracking />} />
            <Route path="/rewards" element={<RewardsPage />} />

            {/* Private Admin Authentication */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Protected Admin Dashboard Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ProtectedRoute permission="dashboard"><AdminDashboard /></ProtectedRoute>} />
              <Route path="orders" element={<ProtectedRoute permission="orders"><OrdersPage /></ProtectedRoute>} />
              <Route path="pos" element={<ProtectedRoute permission="pos"><PosPage /></ProtectedRoute>} />
              <Route path="kitchen" element={<ProtectedRoute permission="kitchen"><KitchenDisplay /></ProtectedRoute>} />
              <Route path="menu" element={<ProtectedRoute permission="menu"><MenuManagement /></ProtectedRoute>} />
              <Route path="categories" element={<ProtectedRoute permission="categories"><CategoryManagement /></ProtectedRoute>} />
              <Route path="inventory" element={<ProtectedRoute permission="inventory"><InventoryPage /></ProtectedRoute>} />
              <Route path="collections" element={<ProtectedRoute permission="collections"><CollectionsPage /></ProtectedRoute>} />
              <Route path="expenses" element={<ProtectedRoute permission="expenses"><ExpensesPage /></ProtectedRoute>} />
              <Route path="analytics" element={<ProtectedRoute permission="analytics"><AnalyticsPage /></ProtectedRoute>} />
              <Route path="offers" element={<ProtectedRoute permission="offers"><OffersPage /></ProtectedRoute>} />
              <Route path="customers" element={<ProtectedRoute permission="analytics"><CustomersPage /></ProtectedRoute>} />
              <Route path="loyalty" element={<ProtectedRoute permission="offers"><LoyaltyPage /></ProtectedRoute>} />
              <Route path="referrals" element={<ProtectedRoute permission="offers"><ReferralsPage /></ProtectedRoute>} />
              <Route path="campaigns" element={<ProtectedRoute permission="offers"><CampaignsPage /></ProtectedRoute>} />
              <Route path="customer-analytics" element={<ProtectedRoute permission="analytics"><CustomerAnalyticsPage /></ProtectedRoute>} />
              <Route path="tables" element={<ProtectedRoute permission="tables"><TablesPage /></ProtectedRoute>} />
              <Route path="feedback" element={<ProtectedRoute permission="feedback"><FeedbackPage /></ProtectedRoute>} />
              <Route path="staff" element={<ProtectedRoute permission="staff"><StaffPage /></ProtectedRoute>} />
              <Route path="reports" element={<ProtectedRoute permission="reports"><ReportsPage /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute permission="settings"><SettingsPage /></ProtectedRoute>} />
              <Route path="help" element={<ProtectedRoute permission="dashboard"><HelpGuidePage /></ProtectedRoute>} />
            </Route>

            {/* Fallback to public website */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
