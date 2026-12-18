import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until the existing login session is verified
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Verifying your session...</p>
      </div>
    );
  }

  // Redirect visitors who are not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated citizens to access protected pages
  return <Outlet />;
}

export default ProtectedRoute;
