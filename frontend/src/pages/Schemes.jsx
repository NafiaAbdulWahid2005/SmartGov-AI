
import { useState } from 'react';

const schemes = [
  {
    name: "Pudhumai Penn Scheme",
    category: "Education",
    icon: "🎓",
    description: "Financial assistance for eligible girl students pursuing higher education.",
    eligibility: [
      "Eligible girl students who studied Classes 6 to 12 continuously in Government or Government-aided Tamil-medium schools.",
      "Must be pursuing higher education in an eligible institution."
    ],
    benefits: ["₹1,000 monthly assistance, subject to current scheme guidelines."],
    documents: ["Aadhaar Card", "School study certificate", "Community certificate", "Income certificate", "Bank passbook", "College admission proof"],
    procedure: ["Check the current scheme guidelines.", "Contact the educational institution.", "Apply through the prescribed UMIS process."],
    assessment: "pudhumai"
  },
  {
    name: "Tamil Pudhalvan Scheme",
    category: "Education",
    icon: "📚",
    description: "Financial support for eligible male students pursuing higher education.",
    eligibility: [
      "Eligible male students who studied Classes 6 to 12 continuously in Government or Government-aided Tamil-medium schools.",
      "Must be pursuing higher education in an eligible institution."
    ],
    benefits: ["₹1,000 monthly assistance, subject to current scheme guidelines."],
    documents: ["Aadhaar Card", "School study certificate", "Community certificate", "Income certificate", "Bank passbook", "College admission proof"],
    procedure: ["Check the current scheme guidelines.", "Contact the educational institution.", "Apply through the prescribed UMIS process."],
    assessment: "pudhalvan"
  },
  {
    name: "Chief Minister's Uzhavar Pathukappu Thittam",
    category: "Agriculture",
    icon: "🌾",
    description: "Welfare assistance for eligible agricultural workers and farming families.",
    eligibility: [
      "Applicants must satisfy the applicable occupation, registration and other scheme requirements."
    ],
    benefits: ["Assistance according to the applicable scheme provisions."],
    documents: ["Identity proof", "Address proof", "Agricultural worker or registration details", "Bank account details"],
    procedure: ["Contact the relevant revenue or agricultural office.", "Verify the current registration requirements.", "Submit the required documents."],
    assessment: null
  },
  {
    name: "Social Security Pension Schemes",
    category: "Social Welfare",
    icon: "🤝",
    description: "Social security assistance for eligible senior citizens and vulnerable groups.",
    eligibility: [
      "Eligibility depends on the specific pension category and its age, income and personal conditions."
    ],
    benefits: ["Pension assistance under the applicable scheme."],
    documents: ["Identity proof", "Age proof", "Income details", "Bank account details", "Other category-specific documents"],
    procedure: ["Identify the applicable pension category.", "Contact the local revenue office.", "Verify eligibility and submit the prescribed application."],
    assessment: null
  },
  {
    name: "Chief Minister's Girl Child Protection Scheme",
    category: "Social Welfare",
    icon: "👧",
    description: "A welfare initiative supporting eligible families with girl children.",
    eligibility: [
      "Families must satisfy the scheme-specific income, family composition, domicile and child-age conditions."
    ],
    benefits: ["Financial assistance through prescribed deposit arrangements, subject to eligibility."],
    documents: ["Girl child's birth certificate", "Parents' identity proof", "Income certificate", "Family details", "Other prescribed certificates"],
    procedure: ["Contact the Social Welfare Department.", "Verify the latest scheme conditions.", "Submit the required application and supporting documents."],
    assessment: null
  },
  {
    name: "Adi Dravidar and Tribal Welfare Post-Matric Scholarship",
    category: "Education",
    icon: "🏫",
    description: "Educational assistance for eligible Adi Dravidar and Scheduled Tribe students studying beyond Class 10.",
    eligibility: [
      "Must belong to an eligible Adi Dravidar or Scheduled Tribe community.",
      "Must study a recognised course beyond Class 10 in a recognised institution.",
      "Annual parental or guardian income must not exceed ₹2.50 lakh for the cited Post-Matric schemes."
    ],
    benefits: ["Eligible educational fees and academic allowances according to the applicable scholarship guidelines."],
    documents: ["Community certificate", "Income certificate", "Previous year mark sheet", "Institution bonafide certificate", "Bank passbook", "Aadhaar Card"],
    procedure: ["Check the applicable scholarship category.", "Contact the college principal or relevant welfare officer.", "Apply through the prescribed Post-Matric Scholarship Portal."],
    assessment: "postmatric"
  }
];

const weights = {
  income: 30,
  age: 20,
  occupation: 20,
  location: 15,
  other: 15
};

function getAssessment(scheme, form) {
  let checks = [];

  if (scheme.assessment === "pudhumai") {
    checks = [
      {
        name: "Student status",
        weight: weights.occupation,
        passed: form.occupation === "Student"
      },
      {
        name: "Tamil Nadu residence",
        weight: weights.location,
        passed: form.state === "Tamil Nadu"
      },
      {
        name: "Published education and gender criteria",
        weight: weights.other,
        passed:
          form.gender === "Female" &&
          form.schoolType === "Government / Government-aided Tamil medium" &&
          form.schoolClasses === "Yes" &&
          form.higherEducation === "Yes"
      }
    ];
  }

  if (scheme.assessment === "pudhalvan") {
    checks = [
      {
        name: "Student status",
        weight: weights.occupation,
        passed: form.occupation === "Student"
      },
      {
        name: "Tamil Nadu residence",
        weight: weights.location,
        passed: form.state === "Tamil Nadu"
      },
      {
        name: "Published education and gender criteria",
        weight: weights.other,
        passed:
          form.gender === "Male" &&
          form.schoolType === "Government / Government-aided Tamil medium" &&
          form.schoolClasses === "Yes" &&
          form.higherEducation === "Yes"
      }
    ];
  }

  if (scheme.assessment === "postmatric") {
    checks = [
      {
        name: "Annual family income",
        weight: weights.income,
        passed: Number(form.income) <= 250000
      },
      {
        name: "Student status",
        weight: weights.occupation,
        passed: form.occupation === "Student"
      },
      {
        name: "Tamil Nadu study location",
        weight: weights.location,
        passed: form.state === "Tamil Nadu"
      },
      {
        name: "Community and education requirements",
        weight: weights.other,
        passed:
          ["Adi Dravidar", "Scheduled Tribe"].includes(form.community) &&
          form.educationLevel === "Studying beyond Class 10"
      }
    ];
  }

  if (checks.length === 0) {
    return {
      score: null,
      status: "Needs verification",
      checks: []
    };
  }

  const possiblePoints = checks.reduce(
    (total, check) => total + check.weight,
    0
  );

  const earnedPoints = checks.reduce(
    (total, check) => total + (check.passed ? check.weight : 0),
    0
  );

  const score = Math.round((earnedPoints / possiblePoints) * 100);

  const hasFailedCriterion = checks.some(check => !check.passed);

  return {
    score,
    status: hasFailedCriterion ? "Possible mismatch" : "Potential match",
    checks
  };
}

function Schemes() {
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [showFinder, setShowFinder] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    age: '',
    income: '',
    occupation: '',
    state: 'Tamil Nadu',
    gender: '',
    schoolType: '',
    schoolClasses: '',
    higherEducation: '',
    community: '',
    educationLevel: ''
  });

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const handleRecommendation = (e) => {
    e.preventDefault();

    if (
      !form.age ||
      !form.income ||
      !form.occupation ||
      !form.gender ||
      !form.community ||
      !form.educationLevel ||
      !form.schoolType ||
      !form.schoolClasses ||
      !form.higherEducation
    ) {
      setError('Please complete all the required fields.');
      return;
    }

    if (Number(form.age) < 1 || Number(form.age) > 120) {
      setError('Please enter a valid age.');
      return;
    }

    if (Number(form.income) < 0) {
      setError('Please enter a valid annual family income.');
      return;
    }

    const results = schemes.map(scheme => ({
      ...scheme,
      ...getAssessment(scheme, form)
    }));

    results.sort((a, b) => {
      if (a.score === null) return 1;
      if (b.score === null) return -1;
      return b.score - a.score;
    });

    setRecommendations(results);
    setError('');
  };

  const hiddenPrompt = (label) => (
    <option value="" disabled hidden>{label}</option>
  );

  return (
    <section className="schemes-section" id="schemes">

      <div className="section-heading">
        <span className="section-tag">CITIZEN WELFARE</span>
        <h2>Government Welfare Schemes</h2>
        <p>
          Explore welfare initiatives, understand eligibility
          and discover available assistance.
        </p>
      </div>

      {!selectedScheme && (
        <div className="scheme-finder-banner">
          <div>
            <span className="section-tag">SMART RECOMMENDATION</span>
            <h3>Find Schemes Suitable for You</h3>
            <p>
              Enter your details to discover potentially relevant
              government welfare schemes.
            </p>
          </div>

          <button
            type="button"
            className="apply-now-btn"
            onClick={() => {
              setShowFinder(!showFinder);
              setRecommendations(null);
              setError('');
            }}
          >
            {showFinder ? "Close Finder ↑" : "Find My Schemes →"}
          </button>
        </div>
      )}

      {showFinder && !selectedScheme && (
        <div className="scheme-finder-container">

          <h2>Smart Scheme Finder</h2>

          <p>
            Enter your details to receive preliminary recommendations.
            Some scheme conditions require separate official verification.
          </p>

          <form onSubmit={handleRecommendation}>

            <div className="form-group">
              <label htmlFor="finder-age">Age</label>
              <input
                id="finder-age"
                type="number"
                min="1"
                max="120"
                placeholder="Enter your age"
                value={form.age}
                onChange={e => updateField('age', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="finder-income">Annual Family Income (₹)</label>
              <input
                id="finder-income"
                type="number"
                min="0"
                placeholder="Enter annual family income"
                value={form.income}
                onChange={e => updateField('income', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="finder-occupation">Occupation</label>
              <select
                id="finder-occupation"
                value={form.occupation}
                onChange={e => updateField('occupation', e.target.value)}
                required
              >
                {hiddenPrompt("Choose occupation")}
                <option value="Student">Student</option>
                <option value="Farmer">Farmer</option>
                <option value="Agricultural Labourer">Agricultural Labourer</option>
                <option value="Senior Citizen">Senior Citizen</option>
                <option value="Unemployed">Unemployed</option>
                <option value="Parent">Parent</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-state">State</label>
              <select
                id="finder-state"
                value={form.state}
                onChange={e => updateField('state', e.target.value)}
              >
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Other">Other State</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-gender">Gender</label>
              <select
                id="finder-gender"
                value={form.gender}
                onChange={e => updateField('gender', e.target.value)}
                required
              >
                {hiddenPrompt("Choose gender")}
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other / Prefer not to say</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-community">Community Category</label>
              <select
                id="finder-community"
                value={form.community}
                onChange={e => updateField('community', e.target.value)}
                required
              >
                {hiddenPrompt("Choose community category")}
                <option value="Adi Dravidar">Adi Dravidar</option>
                <option value="Scheduled Tribe">Scheduled Tribe</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-school">School Background</label>
              <select
                id="finder-school"
                value={form.schoolType}
                onChange={e => updateField('schoolType', e.target.value)}
                required
              >
                {hiddenPrompt("Choose school background")}
                <option value="Government / Government-aided Tamil medium">
                  Government / Government-aided Tamil medium
                </option>
                <option value="Other">Other school background</option>
                <option value="Not applicable">Not applicable</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-classes">
                Studied Classes 6 to 12 continuously in the selected school category?
              </label>
              <select
                id="finder-classes"
                value={form.schoolClasses}
                onChange={e => updateField('schoolClasses', e.target.value)}
                required
              >
                {hiddenPrompt("Choose your school history")}
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Not sure">Not sure</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-higher">
                Are you currently pursuing higher education?
              </label>
              <select
                id="finder-higher"
                value={form.higherEducation}
                onChange={e => updateField('higherEducation', e.target.value)}
                required
              >
                {hiddenPrompt("Choose your education status")}
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Not sure">Not sure</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="finder-level">Current Education Level</label>
              <select
                id="finder-level"
                value={form.educationLevel}
                onChange={e => updateField('educationLevel', e.target.value)}
                required
              >
                {hiddenPrompt("Choose your current level")}
                <option value="Studying beyond Class 10">Studying beyond Class 10</option>
                <option value="Class 10 or below">Class 10 or below</option>
                <option value="Not currently studying">Not currently studying</option>
              </select>
            </div>

            {error && (
              <p className="tracking-error">{error}</p>
            )}

            <button
              type="submit"
              className="submit-application-btn"
            >
              Find Suitable Schemes →
            </button>

          </form>
        </div>
      )}

      {recommendations && !selectedScheme && (
        <div className="scheme-recommendations">

          <div className="recommendations-header">
            <span className="section-tag">PERSONALISED RESULTS</span>
            <h2>Your Scheme Recommendations</h2>
            <p>
              These results compare your answers with the criteria
              currently configured in SmartGov AI.
            </p>
          </div>

          <div className="recommendation-list">

            {recommendations.map(scheme => (
              <div className="scheme-recommendation-card" key={scheme.name}>

                <div className="scheme-recommendation-heading">
                  <span>{scheme.icon} {scheme.category}</span>

                  <strong>
                    {scheme.score === null
                      ? "Needs verification"
                      : `${scheme.score}% criteria match`}
                  </strong>
                </div>

                <h3>{scheme.name}</h3>

                {scheme.score !== null && (
                  <>
                    <div className="scheme-score-track">
                      <div
                        className="scheme-score-fill"
                        style={{ width: `${scheme.score}%` }}
                      />
                    </div>

                    <p className="scheme-assessment-status">
                      Assessment status: <strong>{scheme.status}</strong>
                    </p>

                    <ul className="scheme-check-list">
                      {scheme.checks.map(check => (
                        <li key={check.name}>
                          <span className="check-name">
                            {check.passed ? "✓" : "✕"} {check.name}
                          </span>
                          <span className="check-points">
                            {check.weight} points
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <p className="scheme-recommendation-description">
                  {scheme.description}
                </p>

                <p className="scheme-verification-note">
                  {scheme.score === null
                    ? "Detailed assessment rules have not yet been configured. Please verify eligibility with the relevant department."
                    : "This is a preliminary criteria comparison, not an official eligibility decision. Some scheme conditions may still require verification."}
                </p>

                <button
                  type="button"
                  className="service-link"
                  onClick={() => setSelectedScheme(scheme)}
                >
                  View Scheme Details →
                </button>

              </div>
            ))}

          </div>

          <button
            type="button"
            className="back-button"
            onClick={() => setRecommendations(null)}
          >
            ← Back to Finder
          </button>

        </div>
      )}

      {!selectedScheme && !showFinder && (
        <div className="schemes-grid">
          {schemes.map(scheme => (
            <div className="scheme-card" key={scheme.name}>
              <div className="scheme-icon">{scheme.icon}</div>
              <span>{scheme.category}</span>
              <h3>{scheme.name}</h3>
              <p>{scheme.description}</p>

              <button
                type="button"
                className="service-link"
                onClick={() => setSelectedScheme(scheme)}
              >
                Explore Scheme →
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedScheme && (
        <div className="service-details-section" id="scheme-details">

          <button
            type="button"
            className="back-button"
            onClick={() => setSelectedScheme(null)}
          >
            ← Back to Schemes
          </button>

          <div className="service-details-header">
            <span className="section-tag">{selectedScheme.category}</span>
            <h2>{selectedScheme.icon} {selectedScheme.name}</h2>
            <p>{selectedScheme.description}</p>
          </div>

          <div className="service-info-card">
            <h3>Eligibility Criteria</h3>
            <ul>
              {selectedScheme.eligibility.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="service-info-card">
            <h3>Benefits</h3>
            <ul>
              {selectedScheme.benefits.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="service-info-card">
            <h3>Required Documents</h3>
            <ul>
              {selectedScheme.documents.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="service-info-card">
            <h3>How to Apply</h3>
            <ol>
              {selectedScheme.procedure.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
          </div>

          <p className="catalogue-note">
            Scheme information is provided for guidance only.
            Verify current eligibility, benefits and application
            procedures with the relevant government department.
            SmartGov AI is an independent prototype, not an official
            government portal.
          </p>

        </div>
      )}

    </section>
  );
}

export default Schemes;
