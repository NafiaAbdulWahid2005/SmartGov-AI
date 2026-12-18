import API_URL from '../api';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const passwordChecks = {
  length: formData.password.length >= 8,
  uppercase: /[A-Z]/.test(formData.password),
  lowercase: /[a-z]/.test(formData.password),
  number: /[0-9]/.test(formData.password),
  special: /[^A-Za-z0-9]/.test(formData.password)
};
const [registrationSuccess, setRegistrationSuccess] = useState(false);

const strengthScore = Object.values(passwordChecks).filter(Boolean).length;

const passwordStrength =
  strengthScore <= 2 ? "Weak" :
  strengthScore <= 4 ? "Medium" :
  "Strong";
  const isFormValid =
  formData.fullName.trim() !== "" &&
  formData.email.trim() !== "" &&
  /^[0-9]{10}$/.test(formData.mobile) &&
  strengthScore === 5 &&
  formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  
const handleRegister = async (e) => {
  e.preventDefault();
  console.log('Register button clicked!');

  // Validate password strength
  if (strengthScore < 5) {
    alert('Please create a strong password that meets all requirements.');
    return;
  }

  // Validate password confirmation
  if (formData.password !== formData.confirmPassword) {
    alert('Passwords do not match!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          mobile: formData.mobile,
          password: formData.password
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Registration failed. Please try again.');
      return;
    }

    // Show registration success screen
    setRegistrationSuccess(true);

  } catch (error) {
    console.error('Registration Error:', error);
    alert('Unable to connect to the server. Please try again.');
  }
};

  if (registrationSuccess) {
  return (
    <div className="auth-page">
      <div className="auth-card register-card success-card">

        <div className="success-icon">
          ✓
        </div>

        <h2>Account Created Successfully!</h2>

        <p>
          Welcome to SmartGov AI!
          Your registration was completed successfully.
        </p>

        <Link to="/login" className="auth-submit-btn">
          Continue to Login
        </Link>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>

      </div>
    </div>
  );
}

  return (
    <section className="auth-page">

      <div className="auth-card register-card">

        <div className="auth-icon">🏛️</div>

        <h2>Create Your Account</h2>

        <p className="auth-subtitle">
          Join SmartGov AI and access citizen services easily.
        </p>

        <form onSubmit={handleRegister}>

          {/* FULL NAME */}
          <div className="auth-form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="auth-form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* MOBILE NUMBER */}
          <div className="auth-form-group">
            <label>Mobile Number</label>
            <input
              type="tel"
              name="mobile"
              placeholder="Enter your mobile number"
              pattern="[0-9]{10}"
              maxLength="10"
              value={formData.mobile}
              onChange={handleChange}
              required
            />
          </div>

          
{/* PASSWORD */}
<div className="auth-form-group">

  <label>Password</label>

  <div className="password-input-wrapper">
    <input
      type={showPassword ? "text" : "password"}
      name="password"
      placeholder="Create a password"
      value={formData.password}
      onChange={handleChange}
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
        <svg viewBox="0 0 24 24" width="20" height="20"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.5 9 7-.3 1.1-1.1 2.4-2.3 3.5" />
          <path d="M6.6 6.6C4.5 7.8 3.4 9.7 3 12c.7 2.5 4 7 9 7 1.1 0 2.1-.2 3-.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  </div>
  {formData.confirmPassword && (
  <p
    className={
      formData.password === formData.confirmPassword
        ? "password-match success"
        : "password-match error"
    }
  >
    {formData.password === formData.confirmPassword
      ? "✓ Passwords match"
      : "✕ Passwords do not match"}
  </p>
)}

  {formData.password && (
    <div className="password-strength">

      <div className="strength-heading">
        <span>Password Strength</span>
        <strong className={`strength-${passwordStrength.toLowerCase()}`}>
          {passwordStrength}
        </strong>
      </div>

      <div className="strength-bars">
        {[1, 2, 3, 4, 5].map((bar) => (
          <div
            key={bar}
            className={`strength-bar ${
              bar <= strengthScore
                ? `active ${passwordStrength.toLowerCase()}`
                : ''
            }`}
          ></div>
        ))}
      </div>

      <p className="password-requirements">
        Your password should contain:
      </p>

      <ul className="password-check-list">
        <li className={passwordChecks.length ? "valid" : ""}>
          {passwordChecks.length ? "✓" : "○"} At least 8 characters
        </li>
        <li className={passwordChecks.uppercase ? "valid" : ""}>
          {passwordChecks.uppercase ? "✓" : "○"} One uppercase letter
        </li>
        <li className={passwordChecks.lowercase ? "valid" : ""}>
          {passwordChecks.lowercase ? "✓" : "○"} One lowercase letter
        </li>
        <li className={passwordChecks.number ? "valid" : ""}>
          {passwordChecks.number ? "✓" : "○"} One number
        </li>
        <li className={passwordChecks.special ? "valid" : ""}>
          {passwordChecks.special ? "✓" : "○"} One special character
        </li>
      </ul>

    </div>
  )}

</div>


          {/* CONFIRM PASSWORD */}
          <div className="auth-form-group">
            <label>Confirm Password</label>

            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <svg viewBox="0 0 24 24" width="20" height="20"
                    fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.5 9 7-.3 1.1-1.1 2.4-2.3 3.5" />
                    <path d="M6.6 6.6C4.5 7.8 3.4 9.7 3 12c.7 2.5 4 7 9 7 1.1 0 2.1-.2 3-.6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="20" height="20"
                    fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="auth-submit-btn"
            disabled={!isFormValid}
          >
            Create Account
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="auth-home-link">
          ← Back to Home
        </Link>

      </div>

    </section>
  );
}

export default Register;
