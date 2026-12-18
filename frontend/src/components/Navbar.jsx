
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Navbar() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  
const handleLogout = async () => {
  await logout();

  alert('You have been logged out successfully.');

  navigate('/');
};


  return (
    <nav className="navbar">
      <div className="brand">
        <div className="brand-symbol">
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M12 22 L32 8 L52 22 Z" fill="currentColor" />
            <path d="M17 25 H47" stroke="currentColor" strokeWidth="3" />
            <path
              d="M20 27 V45 M29 27 V45 M38 27 V45 M47 27 V45"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              d="M14 49 H50 M10 54 H54"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M5 16 L12 22 M52 22 L59 16"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="5" cy="13" r="3" fill="currentColor" />
            <circle cx="59" cy="13" r="3" fill="currentColor" />
          </svg>
        </div>

        <div className="brand-text">
          <div>SmartGov <strong>AI</strong></div>
          <span>Serve · Support · Empower</span>
        </div>
      </div>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/schemes">Schemes</NavLink>
        <NavLink to="/assistant">AI Assistant</NavLink>
        <NavLink to="/track-application">Track Application</NavLink>
        <NavLink to="/about">About Us</NavLink>
      </div>

      <div className="nav-buttons">
        {!loading && (
          user ? (
            <>
              <span className="nav-user-name">
                Hi, {user.fullName}
              </span>

              {user.role === 'admin' && (
                <>
                  <NavLink to="/admin" className="login-btn">
                    Admin Dashboard
                  </NavLink>

                  <NavLink to="/admin/users" className="login-btn">
                    Manage Citizens
                  </NavLink>
                </>
              )}

              <NavLink to="/profile" className="login-btn">
                My Profile
              </NavLink>

              <button
                type="button"
                className="login-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="login-btn">
                Login
              </NavLink>

              <NavLink to="/register" className="register-btn">
                Register
              </NavLink>
            </>
          )
        )}
      </div>
    </nav>
  );
}

export default Navbar;
