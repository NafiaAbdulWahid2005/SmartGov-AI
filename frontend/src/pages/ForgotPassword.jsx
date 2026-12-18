
import { useState } from 'react';
import { Link } from 'react-router-dom';
import API_URL from '../api';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to process your request.');
      }

      setEmailSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (emailSubmitted) {
    return (
      <section className="auth-page">
        <div className="auth-card success-card">

          <div className="success-icon">✓</div>

          <h2>Check Your Email!</h2>

          <p>
            If an account exists with <strong>{email}</strong>,
            password reset instructions will be sent to that address.
          </p>

          <Link to="/login" className="auth-submit-btn">
            Back to Login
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

        <h2>Forgot Password?</h2>

        <p className="auth-subtitle">
          Don't worry! Enter your registered email address
          and we'll help you reset your password.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="auth-form-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Continue'}
          </button>

        </form>

        <p className="auth-switch">
          Remember your password?{' '}
          <Link to="/login">Back to Login</Link>
        </p>

        <Link to="/" className="auth-home-link">
          ← Back to Home
        </Link>

      </div>
    </section>
  );
}

export default ForgotPassword;
