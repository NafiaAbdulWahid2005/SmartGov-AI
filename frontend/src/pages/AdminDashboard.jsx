
import API_URL from '../api';
import { useCallback, useEffect, useState } from 'react';

const STAT_CARDS = [
  { key: 'total', label: 'Total Applications', icon: '📋' },
  { key: 'submitted', label: 'Submitted', icon: '📨' },
  { key: 'underReview', label: 'Under Review', icon: '🔍' },
  { key: 'approved', label: 'Approved', icon: '✅' },
  { key: 'rejected', label: 'Rejected', icon: '❌' }
];

const STATUSES = [
  'Submitted',
  'Under Review',
  'Approved',
  'Rejected'
];

function AdminDashboard() {
  const [statistics, setStatistics] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    approved: 0,
    rejected: 0
  });

  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [newStatus, setNewStatus] = useState('Submitted');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const getToken = () => sessionStorage.getItem('smartgov_token');

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = getToken();

      if (!token) {
        throw new Error('Please log in again.');
      }

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const query = new URLSearchParams();

      if (statusFilter) {
        query.append('status', statusFilter);
      }

      if (search.trim()) {
        query.append('search', search.trim());
      }

      const [statisticsResponse, applicationsResponse] =
        await Promise.all([
          fetch(`${API_URL}/admin/statistics`, { headers }),
          fetch(`${API_URL}/admin/applications?${query.toString()}`, {
            headers
          })
        ]);

      const statisticsData = await statisticsResponse.json();
      const applicationsData = await applicationsResponse.json();

      if (!statisticsResponse.ok) {
        throw new Error(
          statisticsData.message || 'Unable to load statistics.'
        );
      }

      if (!applicationsResponse.ok) {
        throw new Error(
          applicationsData.message || 'Unable to load applications.'
        );
      }

      setStatistics(statisticsData.statistics);
      setApplications(applicationsData.applications || []);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchDashboardData]);

  const openApplication = (application) => {
    setSelectedApplication(application);
    setNewStatus(application.status);
    setRemarks(application.remarks || '');
    setSuccess('');
  };

  const closeApplication = () => {
    setSelectedApplication(null);
    setRemarks('');
  };

  const handleUpdateApplication = async (e) => {
    e.preventDefault();

    if (!selectedApplication) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_URL}/admin/applications/${selectedApplication._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`
          },
          body: JSON.stringify({
            status: newStatus,
            remarks: remarks.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update application.'
        );
      }

      setSuccess('Application updated successfully!');

      setSelectedApplication(data.application);

      await fetchDashboardData();

    } catch (err) {
      setError(err.message || 'Application update failed.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="admin-dashboard">

      <div className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">SMARTGOV AI · ADMINISTRATION</p>
          <h1>Admin Dashboard</h1>
          <p>
            Monitor citizen applications and manage their progress.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          ↻ Refresh Data
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-alert admin-success">
          {success}
        </div>
      )}

      <section className="admin-statistics-section">
        <h2>Application Overview</h2>

        <div className="admin-statistics-grid">
          {STAT_CARDS.map((card) => (
            <div className="admin-stat-card" key={card.key}>
              <div className="admin-stat-icon">{card.icon}</div>

              <div>
                <p>{card.label}</p>
                <h3>
                  {loading ? '...' : statistics[card.key] ?? 0}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-applications-section">

        <div className="admin-section-heading">
          <div>
            <h2>Citizen Applications</h2>
            <p>
              View and manage applications submitted by citizens.
            </p>
          </div>

          <span className="admin-record-count">
            {applications.length} Records
          </span>
        </div>

        <div className="admin-filters">

          <input
            type="text"
            placeholder="Search application, applicant, service or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

        </div>

        {loading ? (
          <div className="admin-empty-state">
            Loading application records...
          </div>
        ) : applications.length === 0 ? (
          <div className="admin-empty-state">
            <span>📂</span>
            <h3>No applications found</h3>
            <p>
              Applications matching your search will appear here.
            </p>
          </div>
        ) : (

          <div className="admin-table-wrapper">
            <table className="admin-applications-table">

              <thead>
                <tr>
                  <th>Reference Number</th>
                  <th>Applicant</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Submitted On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>

                    <td>
                      <strong>
                        {application.applicationNumber}
                      </strong>
                    </td>

                    <td>
                      <strong>{application.applicantName}</strong>
                      <small>{application.email}</small>
                    </td>

                    <td>{application.serviceName}</td>

                    <td>
                      <span
                        className={`admin-status status-${application.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td>{formatDate(application.createdAt)}</td>

                    <td>
                      <button
                        className="admin-manage-button"
                        onClick={() => openApplication(application)}
                      >
                        Manage
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        )}

      </section>

      {selectedApplication && (

        <div className="admin-modal-overlay">

          <div className="admin-modal">

            <div className="admin-modal-header">
              <div>
                <p>APPLICATION DETAILS</p>
                <h2>Manage Application</h2>
              </div>

              <button
                className="admin-modal-close"
                onClick={closeApplication}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="admin-application-details">

              <div>
                <span>Reference Number</span>
                <strong>
                  {selectedApplication.applicationNumber}
                </strong>
              </div>

              <div>
                <span>Applicant Name</span>
                <strong>
                  {selectedApplication.applicantName}
                </strong>
              </div>

              <div>
                <span>Service</span>
                <strong>
                  {selectedApplication.serviceName}
                </strong>
              </div>

              <div>
                <span>Mobile</span>
                <strong>{selectedApplication.mobile}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedApplication.email}</strong>
              </div>

              <div>
                <span>Registered Citizen</span>
                <strong>
                  {selectedApplication.user?.fullName || 'Unavailable'}
                </strong>
              </div>

              <div>
                <span>Submitted On</span>
                <strong>
                  {formatDate(selectedApplication.createdAt)}
                </strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{selectedApplication.address}</strong>
              </div>

            </div>

            <form
              className="admin-update-form"
              onSubmit={handleUpdateApplication}
            >

              <label htmlFor="application-status">
                Update Application Status
              </label>

              <select
                id="application-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label htmlFor="admin-remarks">
                Administrator Remarks
              </label>

              <textarea
                id="admin-remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter an update or remarks for this application..."
                maxLength={1000}
                rows={4}
              />

              <small>{remarks.length}/1000 characters</small>

              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeApplication}
                  disabled={saving}
                >
                  Close
                </button>

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      <p className="admin-dashboard-disclaimer">
        SmartGov AI is an independent demonstration project.
        Application updates here represent prototype administrative
        actions and do not constitute official government decisions.
      </p>

    </div>
  );
}

export default AdminDashboard;
