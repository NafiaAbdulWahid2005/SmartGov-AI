import API_URL from '../api';
import { useEffect, useState } from 'react';

function TrackApplication() {
  const [applications, setApplications] = useState([]);
  const [trackingReference, setTrackingReference] = useState('');
  const [trackedApplication, setTrackedApplication] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = sessionStorage.getItem('smartgov_token');

        const response = await fetch(`${API_URL}/applications/my-applications`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load applications.');
        }

        setApplications(data.applications || []);

      } catch (error) {
        console.error('Application Fetch Error:', error);
        setTrackingError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const handleTrackApplication = (e) => {
    e.preventDefault();

    const reference = trackingReference.trim();

    if (!reference) {
      setTrackingError('Please enter your application reference number.');
      setTrackedApplication(null);
      return;
    }

    const application = applications.find(
      (item) =>
        item.applicationNumber.toLowerCase() === reference.toLowerCase()
    );

    if (application) {
      setTrackedApplication(application);
      setTrackingError('');
    } else {
      setTrackedApplication(null);
      setTrackingError(
        'No application found. Please check your reference number.'
      );
    }
  };

  return (
    <section className="tracking-section" id="track-application">
      <div className="section-heading">
        <span className="section-tag">APPLICATION SUPPORT</span>
        <h2>Track Your Application</h2>
        <p>
          Check the status of your SmartGov AI demonstration application.
        </p>
      </div>

      <div className="tracking-container">
        {loading ? (
          <p>Loading your applications...</p>
        ) : (
          <>
            <form onSubmit={handleTrackApplication}>
              <label htmlFor="tracking-reference">
                Application Reference Number
              </label>

              <input
                id="tracking-reference"
                type="text"
                placeholder="Example: SGA-123456789-1234"
                value={trackingReference}
                onChange={(e) => setTrackingReference(e.target.value)}
              />

              <button type="submit">
                Track Application →
              </button>
            </form>

            {trackingError && (
              <p className="tracking-error">{trackingError}</p>
            )}

            {trackedApplication && (
              <div className="tracking-result">
                <h3>Application Details</h3>

                <p>
                  <strong>Reference Number:</strong>{' '}
                  {trackedApplication.applicationNumber}
                </p>

                <p>
                  <strong>Service:</strong>{' '}
                  {trackedApplication.serviceName}
                </p>

                <p>
                  <strong>Applicant:</strong>{' '}
                  {trackedApplication.applicantName}
                </p>

                <p>
                  <strong>Current Status:</strong>{' '}
                  <span className="tracking-status">
                    {trackedApplication.status}
                  </span>
                </p>

                <p>
                  <strong>Submitted:</strong>{' '}
                  {new Date(trackedApplication.createdAt).toLocaleDateString()}
                </p>

                {trackedApplication.remarks && (
                  <p>
                    <strong>Remarks:</strong>{' '}
                    {trackedApplication.remarks}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <p className="catalogue-note">
        This portal stores demonstration applications and is not connected
        to official government application databases.
      </p>
    </section>
  );
}

export default TrackApplication;
