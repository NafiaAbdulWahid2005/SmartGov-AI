import { Link } from 'react-router-dom';
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        <div className="footer-brand">
          <h2>SmartGov <span>AI</span></h2>
          <p>
            Simplifying access to government services
            and welfare schemes through intelligent
            digital assistance.
          </p>
          <span className="footer-tagline">
            Serve · Support · Empower
          </span>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/services">Government Services</Link>
          <Link to="/schemes">Welfare Schemes</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-column">
  <h3>Citizen Support</h3>
  <Link to="/assistant">AI Assistant</Link>
  <Link to="/track-application">Track Application</Link>
  <Link to="/services">Service Information</Link>
  <Link to="/schemes">Scheme Information</Link>
</div>

        <div className="footer-column">
          <h3>Platform</h3>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
          <a href="/faqs">FAQs</a>
          <a href="/contact">Contact Us</a>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} SmartGov AI.
          All rights reserved.
        </p>

        <p>
          SmartGov AI is an independent prototype and is not
          affiliated with or operated by the Government of Tamil Nadu.
          Please verify official service information through
          the relevant government departments.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
