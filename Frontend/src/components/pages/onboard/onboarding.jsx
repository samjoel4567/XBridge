import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './onboarding.css';

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1); // 1, 2

  // --- Step 1: Basic Information States ---
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('Bachelor of Science');
  const [department, setDepartment] = useState('Computer Science');
  const [currentYear, setCurrentYear] = useState('Sophomore');
  const [gradYear, setGradYear] = useState('2028');
  const [step1Error, setStep1Error] = useState('');

  // --- Step 2: Career Interests & Skills States ---
  const [careerInterests, setCareerInterests] = useState([]);
  const [skills, setSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate'); // 'Beginner', 'Intermediate', 'Advanced'
  const [dreamCompanies, setDreamCompanies] = useState([]);

  // --- Step 3: Professional Profiles & Resume States ---
  const [resumeFile, setResumeFile] = useState(null);
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  // Hardcoded options for multi-selects
  const interestOptions = [
    'Software Engineering', 'Artificial Intelligence', 'Machine Learning', 
    'Data Science', 'Cyber Security', 'Cloud Computing', 
    'DevOps', 'Product Management', 'UI/UX', 'Blockchain'
  ];

  const skillOptions = [
    'Java', 'Python', 'C++', 'Spring Boot', 'React', 'Node.js', 
    'Docker', 'SQL', 'AWS', 'Git', 'Flutter', 'TensorFlow'
  ];

  const companyOptions = [
    { name: 'Google', initial: 'G' },
    { name: 'Microsoft', initial: 'M' },
    { name: 'Amazon', initial: 'A' },
    { name: 'NVIDIA', initial: 'N' },
    { name: 'OpenAI', initial: 'O' },
    { name: 'Stripe', initial: 'S' },
    { name: 'Linear', initial: 'L' },
    { name: 'Vercel', initial: 'V' },
    { name: 'Adobe', initial: 'Ad' },
    { name: 'Atlassian', initial: 'At' }
  ];

  // --- Toggle Multi-Selects ---
  const toggleInterest = (interest) => {
    setCareerInterests(prev => 
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const toggleSkill = (skill) => {
    setSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const toggleCompany = (company) => {
    setDreamCompanies(prev => 
      prev.includes(company) ? prev.filter(c => c !== company) : [...prev, company]
    );
  };

  // --- Simulated Resume Scanner Trigger ---
  const handleResumeChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0].name);
    }
  };

  const simulateDragDrop = () => {
    setResumeFile('jordan_devereaux_resume_v2.pdf');
  };

  // --- Navigation & Validation ---
  const handleContinue = async () => {
    if (currentStep === 1) {
      // Validate Step 1 fields
      if (!fullName.trim() || !college.trim() || !degree.trim() || !department.trim()) {
        setStep1Error('Please fill in all basic information fields to continue.');
        return;
      }
      setStep1Error('');
      setCurrentStep(2);
    } else if (currentStep === 2) {
      try {
        setStep1Error('');
        const profilePayload = {
          fullName,
          college,
          degree,
          department,
          currentYear,
          gradYear,
          careerInterests,
          skills,
          experienceLevel,
          dreamCompanies,
          githubUrl,
          linkedinUrl,
          portfolioUrl
        };
        console.log("Submitting profile onboarding data:", profilePayload);
        await axios.post('http://localhost:3001/api/profile', profilePayload);
        navigate('/processing');
      } catch (err) {
        console.error("Error saving onboarding details:", err);
        setStep1Error('Error saving onboarding data. Please check if backend is running.');
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Filter skills based on search query
  const filteredSkillOptions = skillOptions.filter(skill => 
    skill.toLowerCase().includes(skillSearch.toLowerCase())
  );

  return (
    <div className="onboarding-page">
      <div className="onboarding-mesh"></div>

      <div className="onboarding-container">
        
        {/* Persistent Progress Header */}
        <div className="onboarding-progress-bar-wrapper">
          <div className="progress-header-info">
            <span>Profile Configuration</span>
            <span className="progress-step-indicator">Step {currentStep} of 2</span>
          </div>
          <div className="progress-bar-track">
            <div 
              className="progress-bar-fill-step" 
              style={{ width: `${(currentStep / 2) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Step Titles */}
        {currentStep === 1 && (
          <div className="step-header">
            <h1>Let's Personalize Your Career Journey</h1>
            <p>Help XBridge understand your profile so we can generate personalized career recommendations, mentor suggestions, internships, and learning paths.</p>
          </div>
        )}

        {currentStep === 2 && (
          <div className="step-header">
            <h1>Define Your Career Profile</h1>
            <p>Tell us about your interests, skills, and the type of companies you are targeting so our AI filter matches matches your background effectively.</p>
          </div>
        )}



        {/* Step Forms */}
        <div className="step-card-form">
          {/* ==========================================================================
             STEP 1: Basic Information
             ========================================================================== */}
          {currentStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {step1Error && (
                <div className="login-error-alert" style={{ margin: 0 }}>
                  <span>⚠️</span>
                  <span>{step1Error}</span>
                </div>
              )}
              
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <div className="input-wrapper">
                    <input 
                      type="text" 
                      id="fullName" 
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jordan Devereaux"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="college">College / University</label>
                  <div className="input-wrapper">
                    <input 
                      type="text" 
                      id="college" 
                      value={college} 
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Stanford University"
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="degree">Degree</label>
                  <div className="input-wrapper">
                    <input 
                      type="text" 
                      id="degree" 
                      value={degree} 
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="e.g. Bachelor of Science"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <div className="input-wrapper">
                    <input 
                      type="text" 
                      id="department" 
                      value={department} 
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Computer Science"
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="currentYear">Current Year</label>
                  <div className="input-wrapper">
                    <select 
                      id="currentYear" 
                      value={currentYear}
                      onChange={(e) => setCurrentYear(e.target.value)}
                    >
                      <option>Freshman</option>
                      <option>Sophomore</option>
                      <option>Junior</option>
                      <option>Senior</option>
                      <option>Graduate Student</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="gradYear">Expected Graduation Year</label>
                  <div className="input-wrapper">
                    <select 
                      id="gradYear" 
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                    >
                      <option>2026</option>
                      <option>2027</option>
                      <option>2028</option>
                      <option>2029</option>
                      <option>2030</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================================
             STEP 2: Career Profile
             ========================================================================== */}
          {currentStep === 2 && (
            <div>
              {/* Section 2: Career Interests */}
              <div className="onboarding-section-title">
                <span>Career Interests</span>
                <span className="title-desc">Select all that apply</span>
              </div>
              <div className="chips-flex-wrap">
                {interestOptions.map((interest, idx) => (
                  <div 
                    key={idx} 
                    className={`selectable-chip ${careerInterests.includes(interest) ? 'selected' : ''}`}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </div>
                ))}
              </div>

              <div className="onboarding-section-divider"></div>

              {/* Section 3: Technical Skills */}
              <div className="onboarding-section-title">
                <span>Technical Skills</span>
                <span className="title-desc">Search and select technologies</span>
              </div>
              <div className="skills-search-wrapper">
                <span>🔍</span>
                <input 
                  type="text" 
                  placeholder="Search skills (e.g. React, Docker...)" 
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                />
              </div>
              <div className="chips-flex-wrap" style={{ maxHeight: '120px', overflowY: 'auto', padding: '2px' }}>
                {filteredSkillOptions.length > 0 ? (
                  filteredSkillOptions.map((skill, idx) => (
                    <div 
                      key={idx} 
                      className={`selectable-chip ${skills.includes(skill) ? 'selected' : ''}`}
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>No skills match "{skillSearch}"</span>
                )}
              </div>

              <div className="onboarding-section-divider"></div>

              {/* Section 6: Experience Level */}
              <div className="onboarding-section-title">
                <span>Experience Level</span>
                <span className="title-desc">Select single baseline</span>
              </div>
              <div className="experience-level-grid">
                <div 
                  className={`experience-card-select ${experienceLevel === 'Beginner' ? 'selected' : ''}`}
                  onClick={() => setExperienceLevel('Beginner')}
                >
                  <span className="exp-title">Beginner</span>
                  <span className="exp-desc">Early course work, simple script builds</span>
                </div>
                <div 
                  className={`experience-card-select ${experienceLevel === 'Intermediate' ? 'selected' : ''}`}
                  onClick={() => setExperienceLevel('Intermediate')}
                >
                  <span className="exp-title">Intermediate</span>
                  <span className="exp-desc">Fullstack builds, team git projects</span>
                </div>
                <div 
                  className={`experience-card-select ${experienceLevel === 'Advanced' ? 'selected' : ''}`}
                  onClick={() => setExperienceLevel('Advanced')}
                >
                  <span className="exp-title">Advanced</span>
                  <span className="exp-desc">Scalability systems, complex architectures</span>
                </div>
              </div>

              <div className="onboarding-section-divider"></div>

              {/* Section 7: Dream Companies */}
              <div className="onboarding-section-title">
                <span>Dream Companies</span>
                <span className="title-desc">Select companies to prioritize alumni matching</span>
              </div>
              <div className="companies-grid-select">
                {companyOptions.map((comp, idx) => (
                  <div 
                    key={idx} 
                    className={`company-card-select ${dreamCompanies.includes(comp.name) ? 'selected' : ''}`}
                    onClick={() => toggleCompany(comp.name)}
                  >
                    <div className="company-card-logo-initial">{comp.initial}</div>
                    <span className="company-card-name">{comp.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions footer */}
        <div className="onboarding-actions-footer">
          <button 
            className="btn btn-secondary" 
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            Back
          </button>
          
          <button 
            className="btn btn-primary" 
            onClick={handleContinue}
          >
            {currentStep === 2 ? "Continue to AI Profile Build" : "Continue"}
          </button>
        </div>

      </div>
    </div>
  );
}
