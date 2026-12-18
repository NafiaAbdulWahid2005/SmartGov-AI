import API_URL from '../api';
import { useCallback, useEffect, useState } from 'react';


function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = sessionStorage.getItem('smartgov_token');

      if (!token) {
        throw new Error('Please log in again.');
      }

      const query = new URLSearchParams();

      if (search.trim()) {
        query.append('search', search.trim());
      }

      const response = await fetch(
        `${API_URL}?${query.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load users.');
      }

      setUsers(data.users || []);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="admin-dashboard">

      <div className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">
            SMARTGOV AI · ADMINISTRATION
          </p>
          <h1>Citizen Management</h1>
          <p>
            View and manage registered citizen accounts.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={fetchUsers}
          disabled={loading}
        >
          ↻ Refresh Users
        </button>
      </div>

      <section className="admin-statistics-section">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">👥</div>
          <div>
            <p>Registered Citizens</p>
            <h3>{loading ? '...' : users.length}</h3>
          </div>
        </div>
      </section>

      <section className="admin-applications-section">

        <div className="admin-section-heading">
          <div>
            <h2>Registered Citizens</h2>
            <p>Search and view citizen account details.</p>
          </div>

          <span className="admin-record-count">
            {users.length} Records
          </span>
        </div>

        <div className="admin-filters">
          <input
            type="text"
            placeholder="Search by name, email or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && (
          <div className="admin-alert admin-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-empty-state">
            Loading citizen accounts...
          </div>
        ) : users.length === 0 ? (
          <div className="admin-empty-state">
            <span>👥</span>
            <h3>No citizens found</h3>
            <p>Try another search term.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-applications-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Registered On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td><strong>{user.fullName}</strong></td>
                    <td>{user.email}</td>
                    <td>{user.mobile}</td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <button
                        className="admin-manage-button"
                        onClick={() => setSelectedUser(user)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {selectedUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">

            <div className="admin-modal-header">
              <div>
                <p>CITIZEN ACCOUNT</p>
                <h2>User Details</h2>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="admin-application-details">
              <div>
                <span>Full Name</span>
                <strong>{selectedUser.fullName}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{selectedUser.email}</strong>
              </div>

              <div>
                <span>Mobile Number</span>
                <strong>{selectedUser.mobile}</strong>
              </div>

              <div>
                <span>Account Role</span>
                <strong>Citizen</strong>
              </div>

              <div>
                <span>Registration Date</span>
                <strong>
                  {formatDate(selectedUser.createdAt)}
                </strong>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-cancel-button"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      <p className="admin-dashboard-disclaimer">
        Citizen account information is available only to
        authorized administrators. Passwords and authentication
        credentials are never displayed.
      </p>

    </div>
  );
}

export default AdminUsers;
