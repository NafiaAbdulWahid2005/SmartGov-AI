import API_URL from '../api';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';

function Profile() {
  const { user, login } = useAuth();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem('smartgov_token');

        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load profile.');
        }

        setProfile(data.user);

        setFormData({
          fullName: data.user.fullName,
          mobile: data.user.mobile
        });

      } catch (err) {
        console.error('Profile Error:', err);
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (formData.fullName.trim().length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setSaving(true);

      const token = sessionStorage.getItem('smartgov_token');

      const response = await fetch(`${API_URL}/auth/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            fullName: formData.fullName,
            mobile: formData.mobile
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed.');
      }

      setProfile(data.user);

      // Update AuthContext and saved citizen details
      login(data.user, token);

      setFormData({
        fullName: data.user.fullName,
        mobile: data.user.mobile
      });

      setEditing(false);
      setSuccess('Your profile has been updated successfully!');

    } catch (err) {
      console.error('Profile Update Error:', err);
      setError(err.message);

    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: profile.fullName,
      mobile: profile.mobile
    });

    setEditing(false);
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <section className="profile-page">
        <p>Loading your profile...</p>
      </section>
    );
  }

  if (error && !profile) {
    return (
      <section className="profile-page">
        <p>{error}</p>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="profile-page">
        <p>Profile information is unavailable.</p>
      </section>
    );
  }

  return (
    <section className="profile-page">

      <div className="profile-card">

        <div className="profile-icon">👤</div>

        <h2>My Citizen Profile</h2>

        <p className="profile-subtitle">
          Manage your registered SmartGov AI account details.
        </p>

        {success && (
          <div className="profile-success-message">
            {success}
          </div>
        )}

        {error && (
          <div className="profile-error-message">
            {error}
          </div>
        )}

        {!editing ? (

          <>
            <div className="profile-details">

              <div className="profile-detail-item">
                <span>Full Name</span>
                <strong>{profile.fullName}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Email Address</span>
                <strong>{profile.email}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Mobile Number</span>
                <strong>{profile.mobile}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Account Role</span>
                <strong>{profile.role}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Member Since</span>
                <strong>
                  {profile.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString('en-IN')
                    : 'Not available'}
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="profile-edit-btn"
              onClick={() => {
                setEditing(true);
                setSuccess('');
                setError('');
              }}
            >
              ✏️ Edit Profile
            </button>
          </>

        ) : (

          <form className="profile-edit-form" onSubmit={handleSave}>

            <div className="profile-input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                minLength="2"
                maxLength="100"
                required
              />
            </div>

            <div className="profile-input-group">
              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                readOnly
              />
              <small>Email address cannot be changed here.</small>
            </div>

            <div className="profile-input-group">
              <label>Mobile Number</label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                maxLength="10"
                pattern="[0-9]{10}"
                required
              />
            </div>

            <div className="profile-edit-actions">

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

            </div>

          </form>

        )}

      </div>

    </section>
  );
}

export default Profile;
