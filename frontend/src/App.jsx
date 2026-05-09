import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import PersonalDrive from './pages/PersonalDrive';
import SharedResources from './pages/SharedResources';
import SharedResourceDetail from './pages/SharedResourceDetail';
import LecturerProfile from './pages/LecturerProfile';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/index.css';

function App() {
  return (
    <Router>
      <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drive"
            element={
              <ProtectedRoute>
                <PersonalDrive />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shared-resources"
            element={
              <ProtectedRoute>
                <SharedResources />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shared-resources/:resourceId"
            element={
              <ProtectedRoute>
                <SharedResourceDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lecturer/:lecturerId"
            element={
              <ProtectedRoute>
                <LecturerProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-right" />
      </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
