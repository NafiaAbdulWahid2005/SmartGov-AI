
import API_URL from './api';
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Schemes from './pages/Schemes';
import Assistant from './pages/Assistant';
import TrackApplication from './pages/TrackApplication';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';

function App() {
  const [applications, setApplications] = useState([]);

  const handleApplicationSubmit = async (application) => {
    try {
      const token = sessionStorage.getItem('smartgov_token');

      const response = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(application)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Application submission failed.'
        );
      }

      setApplications((previousApplications) => [
        data.application,
        ...previousApplications
      ]);

      alert(
        `Application submitted successfully!\nReference Number: ${data.application.applicationNumber}`
      );

      return data.application;

    } catch (error) {
      console.error('Application Submission Error:', error);
      alert(error.message || 'Unable to submit application.');
      return null;
    }
  };

  return (
    <div className="app">

      <Navbar />

      <main>
        <Routes>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />

          <Route
            path="/services"
            element={
              <Services
                handleApplicationSubmit={handleApplicationSubmit}
              />
            }
          />

          <Route path="/schemes" element={<Schemes />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/about" element={<About />} />

          {/* Authentication Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          {/* Protected Citizen Pages */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/track-application"
              element={
                <TrackApplication applications={applications} />
              }
            />

            <Route
              path="/profile"
              element={<Profile />}
            />
          </Route>

          {/* Protected Administrator Pages */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            }
          />

        </Routes>
      </main>

      <Footer />

    </div>
  );
}

export default App;
