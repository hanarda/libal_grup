import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard/Dashboard'
import DevelopmentPage from './pages/DevelopmentPage/DevelopmentPage'
import CustomerManagementPage from './pages/CustomerManagement/CustomerManagementPage'
import ConstantDefinitionsPage from './pages/ConstantDefinitions/ConstantDefinitionsPage'
import UsersManagementPage from './pages/UsersManagement/UsersManagementPage'
import OrderManagementPage from './pages/OrderManagement/OrderManagementPage'
import PendingOrderManagementPage from './pages/PendingOrderManagement/PendingOrderManagementPage'
import ProfilePage from './pages/ProfilePage/ProfilePage'
import Login from './pages/Login/Login'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useState, useEffect } from 'react'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './App.css'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import RawMaterialManagementPage from './pages/RawMaterialManagement/RawMaterialManagementPage'
import SupplierManagementPage from './pages/SupplierManagement/SupplierManagementPage'
import PrescriptionManagementPage from './pages/PlanningMenu/PrescriptionManagement/PrescriptionManagementPage'
import ProcessManagementPage from './pages/PlanningMenu/ProcessManagement/ProcessManagementPage'
import WorkOrdersManagementPage from './pages/WorkOrdersManagement/WorkOrdersManagementPage'
import MachineManagementPage from './pages/MachineManagement/MachineManagementPage'
import DepoManagementPage from './pages/DepoModule/DepoManagementPage'
import IsPlanlamaPage from './pages/IsPlanlamaManagement/IsPlanlamaPage'
import OrderMailManagementPage from './pages/OrderMailManagement/OrderMailManagement'

import RawMaterialConfirmationPage from './pages/RawMaterialConfirmation/RawMaterialConfirmationPage'

function AppContent() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSidebarCollapse = (collapsed) => {
    setSidebarCollapsed(collapsed);
  };

  // Don't show sidebar or topbar on login page
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-container">
      <Sidebar onCollapse={handleSidebarCollapse} />
      <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar />
        <div className="page-content">
          <Routes>
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            <Route 
              path="/" 
              element={<Navigate to="/dashboard" replace />} 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin Menu Routes */}
            <Route 
              path="/user-management" 
              element={
                <ProtectedRoute>
                  <UsersManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/user-permissions" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Customer Menu Routes */}
            <Route 
              path="/customer-management" 
              element={
                <ProtectedRoute>
                  <CustomerManagementPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Order Management Routes */}
            <Route 
              path="/orders" 
              element={
                <ProtectedRoute>
                  <OrderManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pending-orders" 
              element={
                <ProtectedRoute>
                  <PendingOrderManagementPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Raw Material Menu Routes */}
            <Route 
              path="/raw-material-management" 
              element={
                <ProtectedRoute>
                  <RawMaterialManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/raw-material-approval" 
              element={
                <ProtectedRoute>
                  <RawMaterialConfirmationPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/raw-material-stock" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/order-mail-management" 
              element={
                <ProtectedRoute>
                  <OrderMailManagementPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Planning Menu Routes */}
            <Route 
              path="/process-management" 
              element={
                <ProtectedRoute>
                  <ProcessManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/prescription-management" 
              element={
                <ProtectedRoute>
                  <PrescriptionManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/work-order-management" 
              element={
                <ProtectedRoute>
                  <WorkOrdersManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/planning-management" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/machine-assignment" 
              element={
                <ProtectedRoute>
                  <IsPlanlamaPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Definitions Routes */}
            <Route 
              path="/shift-management" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/warehouse-management" 
              element={
                <ProtectedRoute>
                  <DepoManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/waste-reasons" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/downtime-reasons" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/definitions" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/create-checklist" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Machine Menu Routes */}
            <Route 
              path="/machine-management" 
              element={
                <ProtectedRoute>
                  <MachineManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/alarm-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/message-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/factory-management" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/operator-screen" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/manual-operator-screen" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Supplier Menu Routes */}
            <Route 
              path="/supplier-management" 
              element={
                <ProtectedRoute>
                  <SupplierManagementPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Product Menu Routes */}
            <Route 
              path="/product-management" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Cutter Tip Management Routes */}
            <Route 
              path="/cutter-tip-definition" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cutter-tip-order" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cutter-tip-stock" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Reports Management Routes */}
            <Route 
              path="/cutter-tip-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cutter-tip-tracking" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/machine-downtime-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cutter-tip-warehouse-prep-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/user-action-report" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Stock Management Routes */}
            <Route 
              path="/stock-management" 
              element={
                <ProtectedRoute>
                  <DevelopmentPage />
                </ProtectedRoute>
              } 
            />

            {/* Constant Definitions Routes */}
            <Route 
              path="/constant-definitions" 
              element={
                <ProtectedRoute>
                  <ConstantDefinitionsPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            style={{ zIndex: 9999999, position: 'fixed', top: '20px', right: '20px' }}
            toastStyle={{
              backgroundColor: '#0c4a6e',
              color: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              borderRadius: '4px',
              margin: '10px 0',
              padding: '12px 24px'
            }}
            bodyStyle={{ margin: 0 }}
            closeButton={false}
            draggable
            pauseOnHover
            theme="light"
          />
          <AppContent />
        </Router>
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App
