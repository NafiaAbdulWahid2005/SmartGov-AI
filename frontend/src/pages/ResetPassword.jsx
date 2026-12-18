
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API_URL from '../api';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid or missing password reset link.');
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError('Password must contain between 8 and 128 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reset your password.');
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section className="auth-page">
        <div className="auth-card success-card">

          <div className="success-icon">✓</div>

          <h2>Password Reset Successful!</h2>

          <p>
            Your password has been updated successfully.
            You can now log in using your new password.
          </p>

          <Link to="/login" className="auth-submit-btn">
            Go to Login
          </Link>

          <Link to="/" className="auth-home-link">
            ← Back to Home
          </Link>

        </div>
      </section>
    );
  }

  return (
    <section className="auth-page">
      <div className="auth-card">

        <div className="auth-icon">🔐</div>

        <h2>Reset Your Password</h2>

        <p className="auth-subtitle">
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="auth-form-group">
            <label>New Password</label>

            <input
              type="password"
              placeholder="Enter your new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
              disabled={loading}
            />
          </div>

          <div className="auth-form-group">
            <label>Confirm New Password</label>

            <input
              type="password"
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading || !token}
          >
            {loading ? 'Updating...' : 'Reset Password'}
          </button>

        </form>

        <p className="auth-switch">
          Remember your password?{' '}
          <Link to="/login">Back to Login</Link>
        </p>

      </div>
    </section>
  );
}

export default ResetPassword;
