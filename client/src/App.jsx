import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeModeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PredictionHistory from './pages/PredictionHistory';
import TransactionForm from './components/TransactionForm';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Private Route Gate check
const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="spinner-container" style={{ height: '100vh' }}>
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }
  
  return token ? children : <Navigate to="/login" replace />;
};

// Dashboard layout binding Sidebar + Navbar + Content
const DashboardLayout = () => {
  return (
    <div className="app-layout">
      {/* Top Navbar */}
      <Navbar />
      
      {/* Main Body */}
      <div className="app-body">
        {/* Navigation Sidebar */}
        <Sidebar />
        
        {/* Content Container */}
        <main className="main-content-custom">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/predict" element={<TransactionForm />} />
            <Route path="/history" element={<PredictionHistory />} />
            
            {/* Catch-all redirection */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ThemeModeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Auth screens */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Application screens under surveillance layout */}
            <Route
              path="/*"
              element={
                <PrivateRoute>
                  <DashboardLayout />
                </PrivateRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeModeProvider>
  );
};

export default App;
