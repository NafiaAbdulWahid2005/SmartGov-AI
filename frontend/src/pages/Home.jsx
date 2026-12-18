
function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">

          <span className="hero-tag">
            TAMIL NADU · DIGITAL CITIZEN SERVICES
          </span>

          <h1>
            Government Services,
            <span> Within Everyone's Reach.</span>
          </h1>

          <p>
            Your unified gateway to Tamil Nadu government services
            and welfare schemes. Discover benefits, understand
            application procedures, and get citizen support
            all in one place.
          </p>

          <div className="hero-highlights">
            <div>
              <strong>One Platform</strong>
              <span>Unified Access</span>
            </div>

            <div>
              <strong>Citizen First</strong>
              <span>Easy Guidance</span>
            </div>

            <div>
              <strong>Smart Support</strong>
              <span>AI Assistance</span>
            </div>
          </div>

        </div>
      </section>

      {/* Why SmartGov AI Section */}
      <section className="why-smartgov-section">
        <div className="why-smartgov-container">

          <div className="why-smartgov-heading">
            <span className="section-tag">WHY SMARTGOV AI?</span>
            <h2>Making Government Services <span>Simpler for Everyone.</span></h2>
            <p>
              Access information, understand your options, and
              navigate government services with greater confidence.
            </p>
          </div>

          <div className="why-smartgov-grid">

            <div className="why-smartgov-card">
              <div className="why-icon">🏛️</div>
              <h3>Unified Information</h3>
              <p>
                Find information about essential government services
                and welfare schemes in one convenient place.
              </p>
            </div>

            <div className="why-smartgov-card">
              <div className="why-icon">📋</div>
              <h3>Simple Guidance</h3>
              <p>
                Understand eligibility, required documents,
                and application procedures with clear guidance.
              </p>
            </div>

            <div className="why-smartgov-card">
              <div className="why-icon">🤖</div>
              <h3>Smart Assistance</h3>
              <p>
                Get helpful answers and guidance through the
                SmartGov AI Citizen Assistant.
              </p>
            </div>

            <div className="why-smartgov-card">
              <div className="why-icon">🤝</div>
              <h3>Citizen First</h3>
              <p>
                Explore public service information through a
                simple and citizen-friendly digital experience.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="how-it-works-container">

          <div className="how-it-works-heading">
            <span className="section-tag">HOW IT WORKS</span>
            <h2>Access Public Services in <span>Three Simple Steps.</span></h2>
            <p>
              SmartGov AI helps citizens find information and
              understand government service procedures with ease.
            </p>
          </div>

          <div className="steps-grid">

            <div className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon">🔍</div>
              <h3>Explore</h3>
              <p>
                Browse government services and welfare schemes
                to find the information you need.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon">📑</div>
              <h3>Understand</h3>
              <p>
                Learn about eligibility, required documents,
                benefits and application procedures.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon">💬</div>
              <h3>Get Guidance</h3>
              <p>
                Ask the SmartGov AI Citizen Assistant
                for helpful information and guidance.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Citizen Information Notice */}
      <section className="citizen-notice-section">
        <div className="citizen-notice-container">

          <div className="notice-icon">ℹ️</div>

          <div className="notice-content">
            <span className="section-tag">IMPORTANT INFORMATION</span>

            <h2>Stay Informed. Make Informed Decisions.</h2>

            <p>
              SmartGov AI is an independent citizen-support prototype
              designed to simplify access to government service and
              welfare scheme information. It is not an official
              government website or portal.
            </p>

            <p>
              Eligibility conditions, required documents, benefits
              and application procedures may change. Always verify
              the latest details through the relevant official
              Tamil Nadu Government department before applying.
            </p>

          </div>

        </div>
      </section>



    </>
  );
}

export default Home;
