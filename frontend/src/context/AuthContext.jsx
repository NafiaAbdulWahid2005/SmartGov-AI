import API_URL from '../api';
import {
  createContext,
  useEffect,
  useState
} from 'react';

const AuthContext = createContext(null);


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore and verify this tab's login session
  useEffect(() => {
    const verifySession = async () => {
      const token = sessionStorage.getItem('smartgov_token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/auth/profile`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Session expired');
        }

        setUser(data.user);

        sessionStorage.setItem(
          'smartgov_user',
          JSON.stringify(data.user)
        );

      } catch (error) {
        console.error('Session Verification:', error.message);

        sessionStorage.removeItem('smartgov_token');
        sessionStorage.removeItem('smartgov_user');

        setUser(null);

      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  // Save login in this browser tab only
  const login = (userData, token) => {
    sessionStorage.setItem('smartgov_token', token);

    sessionStorage.setItem(
      'smartgov_user',
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  // Revoke this tab's session in the backend
  const logout = async () => {
    const token = sessionStorage.getItem('smartgov_token');

    try {
      if (token) {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error('Logout Error:', error.message);
    } finally {
      sessionStorage.removeItem('smartgov_token');
      sessionStorage.removeItem('smartgov_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom authentication hook
export default AuthContext;
