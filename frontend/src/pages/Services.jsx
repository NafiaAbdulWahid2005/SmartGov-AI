
import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';

const services = [
  {
    name: "Community Certificate",
    code: "REV-101",
    department: "Revenue Department",
    category: "Revenue",
    icon: "👥",
    description: "Access information about applying for a community certificate."
  },
  {
    name: "Nativity Certificate",
    code: "REV-102",
    department: "Revenue Department",
    category: "Revenue",
    icon: "📍",
    description: "Find guidance about obtaining a nativity certificate."
  },
  {
    name: "Income Certificate",
    code: "REV-103",
    department: "Revenue Department",
    category: "Revenue",
    icon: "💰",
    description: "Explore the process for obtaining an income certificate."
  },
  {
    name: "First Graduate Certificate",
    code: "REV-104",
    department: "Revenue Administration",
    category: "Education",
    icon: "🎓",
    description: "Find information about the First Graduate Certificate."
  },
  {
    name: "Legal Heir Certificate",
    code: "REV-114",
    department: "Revenue Department",
    category: "Revenue",
    icon: "📄",
    description: "Learn about the legal heir certificate service."
  },
  {
    name: "Residence Certificate",
    code: "REV-116",
    department: "Revenue Department",
    category: "Revenue",
    icon: "🏠",
    description: "Find guidance about obtaining a residence certificate."
  },
  {
    name: "Birth Certificate",
    code: "DPH-102",
    department: "Directorate of Public Health",
    category: "Civil Registration",
    icon: "👶",
    description: "Find information about birth certificate services."
  },
  {
    name: "Death Certificate",
    code: "DPH-103",
    department: "Directorate of Public Health",
    category: "Civil Registration",
    icon: "📑",
    description: "Find information about death certificate services."
  },
  {
    name: "Old Age Pension Scheme",
    code: "REV-201",
    department: "Revenue Department",
    category: "Social Welfare",
    icon: "🤝",
    description: "Explore information about old age pension assistance."
  },
  {
    name: "Destitute Widow Pension Scheme",
    code: "REV-202",
    department: "Revenue Department",
    category: "Social Welfare",
    icon: "💜",
    description: "Explore information about widow pension assistance."
  }
];

const categories = [
  "All",
  "Revenue",
  "Education",
  "Civil Registration",
  "Social Welfare"
];

function Services({ handleApplicationSubmit }) {
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedService, setSelectedService] = useState(null);

  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [applicationReference, setApplicationReference] = useState("");
  const [referenceCopied, setReferenceCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Scroll to selected service details
  useEffect(() => {
    if (selectedService) {
      setTimeout(() => {
        document.getElementById("service-details")?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }
  }, [selectedService]);

  // Filter services
  const filteredServices = services.filter((service) => {
    const matchesCategory =
      activeCategory === "All" ||
      service.category === activeCategory;

    const matchesSearch =
      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.code.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Submit application to MongoDB through backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const form = e.currentTarget;

    const applicationData = {
      serviceName: selectedService.name,
      applicantName: form.applicantName.value.trim(),
      email: form.email.value.trim(),
      mobile: form.mobile.value.trim(),
      address: `${form.address.value.trim()}, ${form.district.value.trim()} - ${form.pinCode.value.trim()}`
    };

    setSubmitting(true);

    try {
      const savedApplication = await handleApplicationSubmit(applicationData);

      if (!savedApplication) {
        return;
      }

      setApplicationReference(savedApplication.applicationNumber);
      setReferenceCopied(false);
      setApplicationSubmitted(true);
      setShowApplicationForm(false);

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="services-section" id="services">

      {/* Section Heading */}
      <div className="section-heading">
        <span className="section-tag">TAMIL NADU E-SERVICES</span>
        <h2>Government Services</h2>
        <p>
          Explore essential government services through
          one unified digital platform.
        </p>
      </div>

      {/* Search */}
      <div className="services-search">
        <span>⌕</span>
        <input
          type="text"
          placeholder="Search for a service, certificate or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <p className="filter-label">
        Browse services by department
      </p>

      {/* Category Filters */}
      <div className="category-filters">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={
              activeCategory === category
                ? "category-btn active"
                : "category-btn"
            }
            onClick={() => {
              setActiveCategory(category);
              setSearchTerm("");
            }}
          >
            {category}
          </button>
        ))}
      </div>

      <p className="results-count">
        Showing {filteredServices.length} of {services.length} services
      </p>

      {/* Services Grid */}
      <div className="services-grid">
        {filteredServices.length > 0 ? (
          filteredServices.map((service) => (
            <div className="service-card" key={service.code}>
              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.name}</h3>

              <span>
                {service.code} · {service.department}
              </span>

              <p className="service-description">
                {service.description}
              </p>

              <button
                type="button"
                className="service-link"
                onClick={() => {
                  setSelectedService(service);
                  setShowApplicationForm(false);
                  setApplicationSubmitted(false);
                  setReferenceCopied(false);
                }}
              >
                View Details →
              </button>
            </div>
          ))
        ) : (
          <div className="no-services">
            <h3>No services found</h3>
            <p>
              Try another keyword or select a different category.
            </p>

            <button
              type="button"
              className="reset-search"
              onClick={() => {
                setSearchTerm("");
                setActiveCategory("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Service Details */}
      {selectedService && (
        <div className="service-details-section" id="service-details">

          <button
            type="button"
            className="back-button"
            onClick={() => {
              setSelectedService(null);
              setShowApplicationForm(false);
            }}
          >
            ← Back to Services
          </button>

          <div className="service-details-header">
            <span className="section-tag">
              GOVERNMENT SERVICE DETAILS
            </span>

            <h2>{selectedService.name}</h2>

            <p>{selectedService.description}</p>

            <span>
              {selectedService.code} · {selectedService.department}
            </span>
          </div>

          <div className="service-info-card">
            <h3>Eligibility</h3>
            <p>
              Eligibility requirements may vary depending on the
              selected government service. Citizens should verify
              the applicable conditions with the relevant department.
            </p>
          </div>

          <div className="service-info-card">
            <h3>Required Documents</h3>
            <ul>
              <li>Identity proof</li>
              <li>Address proof</li>
              <li>Relevant supporting documents</li>
              <li>Additional documents as required by the department</li>
            </ul>
          </div>

          <div className="service-info-card">
            <h3>Application Procedure</h3>
            <ol>
              <li>Review the eligibility requirements.</li>
              <li>Keep the necessary supporting documents ready.</li>
              <li>Visit the appropriate government service centre or official portal.</li>
              <li>Complete the application process as instructed by the department.</li>
              <li>Keep your application reference number for future tracking.</li>
            </ol>
          </div>

          <button
            type="button"
            className="apply-now-btn"
            onClick={() => {
              setShowApplicationForm(true);
              setApplicationSubmitted(false);
              setReferenceCopied(false);
            }}
          >
            Apply Now →
          </button>

          {/* Application Form */}
          {showApplicationForm && (
            <div className="application-form-section">

              <h2>Application Form</h2>

              <p>
                Apply for: <strong>{selectedService.name}</strong>
              </p>

              <form onSubmit={handleSubmit}>

                <div className="form-group">
                  <label htmlFor="applicantName">Full Name</label>
                  <input
                    id="applicantName"
                    name="applicantName"
                    type="text"
                    defaultValue={user?.fullName || ""}
                    placeholder="Enter your full name"
                    minLength="2"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={user?.email || ""}
                    placeholder="Enter your email address"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="mobile">Mobile Number</label>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    defaultValue={user?.mobile || ""}
                    placeholder="Enter your mobile number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address">Residential Address</label>
                  <textarea
                    id="address"
                    name="address"
                    placeholder="Enter your full residential address"
                    rows="3"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="district">District</label>
                  <input
                    id="district"
                    name="district"
                    type="text"
                    placeholder="Enter your district"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pinCode">PIN Code</label>
                  <input
                    id="pinCode"
                    name="pinCode"
                    type="text"
                    placeholder="Enter your 6-digit PIN code"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="submit-application-btn"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Application →"}
                </button>

              </form>
            </div>
          )}
        </div>
      )}

      {/* Application Success Message */}
      {applicationSubmitted && (
        <div className="application-success">

          <div className="success-icon">✓</div>

          <h2>Application Submitted Successfully!</h2>

          <p className="success-description">
            Your demonstration application has been saved
            successfully through SmartGov AI.
          </p>

          <div className="reference-box">
            <span>Application Reference Number</span>

            <div className="reference-copy-row">
              <h3>{applicationReference}</h3>

              <button
                type="button"
                className="copy-reference-btn"
                onClick={async () => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(applicationReference);
    } else {
      const textArea = document.createElement('textarea');

      textArea.value = applicationReference;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';

      document.body.appendChild(textArea);
      textArea.select();

      const copied = document.execCommand('copy');

      document.body.removeChild(textArea);

      if (!copied) {
        throw new Error('Copy failed');
      }
    }

    setReferenceCopied(true);

  } catch {
  setReferenceCopied(false);
  alert('Unable to copy automatically. Please copy your reference number manually.');
}
}}
              >
                {referenceCopied ? "✓ Copied!" : "📋 Copy Reference"}
              </button>
            </div>
          </div>

          <p className="success-note">
            Please keep this reference number for demonstration
            tracking. This application has not been submitted to
            a government department.
          </p>

          <button
            type="button"
            className="back-button"
            onClick={() => {
              setApplicationSubmitted(false);
              setSelectedService(null);
              setShowApplicationForm(false);
              setReferenceCopied(false);
            }}
          >
            ← Back to Services
          </button>

        </div>
      )}

      <p className="catalogue-note">
        Service information is based on the Tamil Nadu e-Sevai
        catalogue. Availability and requirements should be
        verified before applying. SmartGov AI is an independent
        prototype, not an official government portal.
      </p>

    </section>
  );
}

export default Services;
