import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './welcome.css';

export default function Welcome() {
  const navigate = useNavigate();
  // Navigation & Interactive Tabs
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'resume', 'roadmap', 'mentor', 'intern'
  
  // Interactive States
  const [resumeScore, setResumeScore] = useState(84);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  
  // Roadmap interactive state
  const [activeRoadmapStep, setActiveRoadmapStep] = useState(1); // 0: Sophomore, 1: Junior, 2: Intern, 3: Full-Time
  
  // Skill Simulator state (for the interactive simulator widget down the page)
  const [selectedSkills, setSelectedSkills] = useState({
    react: true,
    python: true,
    systems: false,
    typescript: false,
    algorithms: true,
    databases: false,
  });

  // Calculate readiness score based on selected skills
  const [readinessScore, setReadinessScore] = useState(65);
  useEffect(() => {
    const totalSkills = Object.keys(selectedSkills).length;
    const activeSkillsCount = Object.values(selectedSkills).filter(Boolean).length;
    const baseScore = Math.round((activeSkillsCount / totalSkills) * 100);
    setReadinessScore(baseScore);
  }, [selectedSkills]);

  // Toggle skills in the simulator
  const toggleSkill = (skill) => {
    setSelectedSkills(prev => ({
      ...prev,
      [skill]: !prev[skill]
    }));
  };

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Simulate a Resume Scan
  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      setResumeScore(96);
    }, 1500);
  };

  // Reset Resume Simulation
  const handleResetScan = () => {
    setScanComplete(false);
    setResumeScore(84);
  };

  // Mock Roadmap Steps Data
  const roadmapSteps = [
    {
      title: "Foundational Phase",
      desc: "Mastering algorithms, data structures, and foundational databases.",
      skills: ["Data Structures", "SQL", "Git"]
    },
    {
      title: "Full-Stack Specialization",
      desc: "Building highly interactive web applications and setting up servers.",
      skills: ["React.js", "Node.js", "REST APIs"]
    },
    {
      title: "Industry Internship Prep",
      desc: "Solving system architecture problems and preparing for live mock screens.",
      skills: ["System Design", "Docker", "CI/CD"]
    },
    {
      title: "Full-Time Placement Ready",
      desc: "Fine-tuning portfolio assets and conducting behavioral interview reviews.",
      skills: ["Kubernetes", "Next.js", "Scalability"]
    }
  ];

  return (
    <div className="landing-page">
      {/* Background radial gradient mesh */}
      <div className="bg-gradient-mesh"></div>

      {/* Navigation */}
      <nav className="navbar" id="navbar">
        <div className="logo-container">
          <div className="logo-icon">N</div>
          <span>XBridge</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#simulator">Interactive Demo</a>
          <a href="#faq">FAQ</a>
        </div>
        <div className="nav-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/login')}>Login</button>
          <button className="btn btn-primary" onClick={() => navigate('/signup')}>Get Started</button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="section-container hero-section">
        <div className="hero-content">
          <div className="badge-pill">
            <span className="badge-pill-dot"></span>
            <span>Now in Beta for Fall 2026</span>
          </div>
          <h1>Welcome to XBridge</h1>
          <h2>Your AI Career Operating System</h2>
          <p className="hero-description">
            Build your career with AI-powered resume analysis, mentor matching, internship discovery, scholarships, and personalized learning—all in one platform.
          </p>

          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => navigate('/signup')}>Get Started Free</button>
            <button className="btn btn-secondary" onClick={() => navigate('/login')}>Login</button>
          </div>

          <div className="feature-pills-container">
            <div className="feature-pills-label">Explore features in real-time:</div>
            <div className="feature-pills">
              <button 
                className={`feature-pill-btn ${activeTab === 'resume' ? 'active' : ''}`}
                onClick={() => setActiveTab(activeTab === 'resume' ? 'dashboard' : 'resume')}
              >
                <span className="pill-icon">📄</span>
                AI Resume Analysis
              </button>
              <button 
                className={`feature-pill-btn ${activeTab === 'roadmap' ? 'active' : ''}`}
                onClick={() => setActiveTab(activeTab === 'roadmap' ? 'dashboard' : 'roadmap')}
              >
                <span className="pill-icon">🗺️</span>
                Career Roadmap
              </button>
              <button 
                className={`feature-pill-btn ${activeTab === 'mentor' ? 'active' : ''}`}
                onClick={() => setActiveTab(activeTab === 'mentor' ? 'dashboard' : 'mentor')}
              >
                <span className="pill-icon">🤝</span>
                Mentor Matching
              </button>
              <button 
                className={`feature-pill-btn ${activeTab === 'intern' ? 'active' : ''}`}
                onClick={() => setActiveTab(activeTab === 'intern' ? 'dashboard' : 'intern')}
              >
                <span className="pill-icon">💼</span>
                Internship Finder
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Visual Mock */}
        <div className="hero-visual">
          <div className="dashboard-wrapper">
            {/* Dashboard Mock Header */}
            <div className="dash-header">
              <div className="dash-header-left">
                <div className="dash-profile-circle">JD</div>
                <div>
                  <div className="dash-header-title">Jordan Devereaux</div>
                  <div className="dash-header-subtitle">Computer Science Sophomore</div>
                </div>
              </div>
              <div className="dash-header-right">
                <span className="dash-badge">
                  <span>⚡</span> AI Advisor Online
                </span>
              </div>
            </div>

            {/* Main Grid View */}
            {activeTab === 'dashboard' && (
              <div className="dash-grid">
                {/* Resume Score Card */}
                <div className="dash-card float-1" onClick={() => setActiveTab('resume')} style={{ cursor: 'pointer' }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Resume Score</span>
                    <span className="dash-card-icon">📄</span>
                  </div>
                  <div className="resume-score-container">
                    <div className="radial-progress">
                      <svg>
                        <circle className="radial-bg" cx="36" cy="36" r="30" />
                        <circle 
                          className="radial-fill" 
                          cx="36" 
                          cy="36" 
                          r="30" 
                          style={{ strokeDasharray: 188.4, strokeDashoffset: 188.4 - (188.4 * resumeScore) / 100 }}
                        />
                      </svg>
                      <span className="radial-text">{resumeScore}</span>
                    </div>
                    <div className="resume-score-details">
                      <span className="score-trend">↑ Excellent (+4)</span>
                      <span className="score-desc">Top 12% in class benchmark.</span>
                    </div>
                  </div>
                </div>

                {/* Placement Readiness */}
                <div className="dash-card float-2" onClick={() => setActiveTab('roadmap')} style={{ cursor: 'pointer' }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Placement Readiness</span>
                    <span className="dash-card-icon">📊</span>
                  </div>
                  <div className="readiness-container">
                    <div className="readiness-status">
                      78% <span className="readiness-percent">Benchmark Ready</span>
                    </div>
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: '78%' }}></div>
                    </div>
                    <div className="readiness-meta">
                      <span>Mock screens complete: 3/4</span>
                    </div>
                  </div>
                </div>

                {/* Skill Progress */}
                <div className="dash-card" onClick={() => setActiveTab('roadmap')} style={{ cursor: 'pointer' }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Skill Progress</span>
                    <span className="dash-card-icon">⚙️</span>
                  </div>
                  <div className="skills-list">
                    <div className="skill-item">
                      <div className="skill-info">
                        <span className="skill-name">Systems & React</span>
                        <span className="skill-value">92%</span>
                      </div>
                      <div className="skill-bar-bg">
                        <div className="skill-bar-fill" style={{ width: '92%' }}></div>
                      </div>
                    </div>
                    <div className="skill-item">
                      <div className="skill-info">
                        <span className="skill-name">Algorithms</span>
                        <span className="skill-value">75%</span>
                      </div>
                      <div className="skill-bar-bg">
                        <div className="skill-bar-fill accent" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upcoming Interview */}
                <div className="dash-card" onClick={() => setActiveTab('mentor')} style={{ cursor: 'pointer' }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Upcoming Interview</span>
                    <span className="dash-card-icon">📅</span>
                  </div>
                  <div className="interview-card">
                    <div className="dash-profile-circle" style={{ background: '#F59E0B', color: '#FFF' }}>SA</div>
                    <div className="interview-details">
                      <span className="interview-mentor">Sarah Al-Mansoor</span>
                      <span className="interview-company">Sr. Engineer at Stripe</span>
                      <span className="interview-time">Tomorrow, 4:00 PM</span>
                    </div>
                  </div>
                </div>

                {/* AI Suggestions */}
                <div className="dash-card" style={{ gridColumn: 'span 2' }} onClick={() => setActiveTab('resume')}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">AI Suggestions</span>
                    <span className="dash-card-icon font-semibold text-xs text-indigo-500">✨</span>
                  </div>
                  <div className="suggestions-list">
                    <div className="suggestion-item">
                      <span className="suggestion-bullet">•</span>
                      <span>Link your TypeScript repo to improve Resume Score benchmark ranking by +8.</span>
                    </div>
                    <div className="suggestion-item">
                      <span className="suggestion-bullet">•</span>
                      <span>Sarah Al-Mansoor specializes in Payments integration. Review API docs prior to mock.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Overlays / Focused Interactive Tabs */}
            {activeTab === 'resume' && (
              <div className="dash-overlay">
                <div className="dash-overlay-header">
                  <span className="dash-overlay-title">AI Resume Analysis</span>
                  <button className="dash-close-overlay" onClick={() => setActiveTab('dashboard')}>
                    ← Back to Dashboard
                  </button>
                </div>
                
                <div className="interactive-resume-grid">
                  <div className="resume-uploader" onClick={handleSimulateScan}>
                    <div className="uploader-icon">
                      {isScanning ? (
                        <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>🔄</span>
                      ) : (
                        <span>📤</span>
                      )}
                    </div>
                    <div className="uploader-title">
                      {isScanning ? "Scanning with AI..." : scanComplete ? "resume_v2.pdf Loaded" : "Upload Resume"}
                    </div>
                    <div className="uploader-subtitle">
                      {isScanning ? "Analyzing impact verbs & structure" : scanComplete ? "Click to scan again" : "Drag PDF or click to simulate analysis"}
                    </div>
                  </div>

                  <div className="feedback-details">
                    <div className="radial-progress" style={{ alignSelf: 'center', marginBottom: '8px' }}>
                      <svg>
                        <circle className="radial-bg" cx="36" cy="36" r="30" />
                        <circle 
                          className="radial-fill" 
                          cx="36" 
                          cy="36" 
                          r="30" 
                          style={{ strokeDasharray: 188.4, strokeDashoffset: 188.4 - (188.4 * resumeScore) / 100 }}
                        />
                      </svg>
                      <span className="radial-text">{resumeScore}</span>
                    </div>
                    
                    <span className="feedback-section-title">Critical Feedback</span>
                    <div className="feedback-bullets">
                      <div className="feedback-bullet">
                        <span className="bullet-dot red"></span>
                        <span>Missing quantitative results in Stripe project section</span>
                      </div>
                      <div className="feedback-bullet">
                        <span className="bullet-dot yellow"></span>
                        <span>Add technical stack keywords: Next.js, Node.js</span>
                      </div>
                      {scanComplete ? (
                        <div className="feedback-bullet" style={{ border: '1px solid #10B981', backgroundColor: 'rgba(16, 185, 129, 0.05)' }}>
                          <span className="bullet-dot green"></span>
                          <span>Quantitative results added! (+12 Score)</span>
                        </div>
                      ) : (
                        <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px' }} onClick={handleSimulateScan}>
                          Auto-Fix Resume Layout
                        </button>
                      )}
                    </div>
                    {scanComplete && (
                      <button className="dash-close-overlay" style={{ fontSize: '10px', marginTop: 'auto' }} onClick={handleResetScan}>
                        Reset Demo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'roadmap' && (
              <div className="dash-overlay">
                <div className="dash-overlay-header">
                  <span className="dash-overlay-title">Dynamic Career Roadmap</span>
                  <button className="dash-close-overlay" onClick={() => setActiveTab('dashboard')}>
                    ← Back to Dashboard
                  </button>
                </div>
                
                <div className="interactive-roadmap">
                  <div className="roadmap-nodes">
                    <div className="roadmap-line"></div>
                    <div 
                      className="roadmap-line-progress" 
                      style={{ width: `${(activeRoadmapStep / (roadmapSteps.length - 1)) * 100}%` }}
                    ></div>
                    {roadmapSteps.map((step, idx) => (
                      <div 
                        key={idx} 
                        className={`roadmap-node ${idx === activeRoadmapStep ? 'active' : idx < activeRoadmapStep ? 'completed' : ''}`}
                        onClick={() => setActiveRoadmapStep(idx)}
                      >
                        <div className="node-circle">
                          {idx < activeRoadmapStep ? '✓' : idx + 1}
                        </div>
                        <span className="node-label">Phase {idx + 1}</span>
                      </div>
                    ))}
                  </div>

                  <div className="node-card-desc">
                    <div className="node-card-title">{roadmapSteps[activeRoadmapStep].title}</div>
                    <p style={{ fontSize: '11px', color: '#6B7280' }}>{roadmapSteps[activeRoadmapStep].desc}</p>
                    <div style={{ marginTop: '10px', fontWeight: '600', fontSize: '10px' }}>Targeted Skillsets:</div>
                    <div className="node-card-skills">
                      {roadmapSteps[activeRoadmapStep].skills.map((skill, idx) => (
                        <span key={idx} className="node-card-skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'mentor' && (
              <div className="dash-overlay">
                <div className="dash-overlay-header">
                  <span className="dash-overlay-title">Alumni Mentor Matches</span>
                  <button className="dash-close-overlay" onClick={() => setActiveTab('dashboard')}>
                    ← Back to Dashboard
                  </button>
                </div>
                
                <div className="mentor-matching-grid">
                  <div className="mentor-profile-card">
                    <div className="mentor-profile-header">
                      <div className="dash-profile-circle" style={{ background: '#5B5BD6', color: '#FFF' }}>LA</div>
                      <div className="mentor-profile-info">
                        <span className="mentor-profile-name">Liam Anderson</span>
                        <span className="mentor-profile-tagline">Software Engineer @ Apple</span>
                      </div>
                    </div>
                    <div className="mentor-profile-badges">
                      <span className="mentor-profile-badge">Stanford '23</span>
                      <span className="mentor-profile-badge">iOS & SwiftUI</span>
                    </div>
                    <button className="mentor-profile-action">Book mock interview</button>
                  </div>

                  <div className="mentor-profile-card">
                    <div className="mentor-profile-header">
                      <div className="dash-profile-circle" style={{ background: '#8B5CF6', color: '#FFF' }}>MC</div>
                      <div className="mentor-profile-info">
                        <span className="mentor-profile-name">Maya Patel</span>
                        <span className="mentor-profile-tagline">Product Designer @ Vercel</span>
                      </div>
                    </div>
                    <div className="mentor-profile-badges">
                      <span className="mentor-profile-badge">MIT '22</span>
                      <span className="mentor-profile-badge">UX Design & React</span>
                    </div>
                    <button className="mentor-profile-action" style={{ backgroundColor: 'var(--primary-color)' }}>Schedule review</button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'intern' && (
              <div className="dash-overlay">
                <div className="dash-overlay-header">
                  <span className="dash-overlay-title">Tailored Internships</span>
                  <button className="dash-close-overlay" onClick={() => setActiveTab('dashboard')}>
                    ← Back to Dashboard
                  </button>
                </div>
                
                <div className="internship-list">
                  <div className="internship-card">
                    <div className="intern-details">
                      <span className="intern-role">Frontend Engineering Intern</span>
                      <span className="intern-company-location">Linear • San Francisco (Hybrid)</span>
                    </div>
                    <div className="intern-meta">
                      <span className="intern-match-score">98% Match</span>
                      <button className="intern-apply-btn">Apply</button>
                    </div>
                  </div>

                  <div className="internship-card">
                    <div className="intern-details">
                      <span className="intern-role">Core Infrastructure Intern</span>
                      <span className="intern-company-location">Stripe • Remote</span>
                    </div>
                    <div className="intern-meta">
                      <span className="intern-match-score">93% Match</span>
                      <button className="intern-apply-btn">Apply</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Trust & Alumni Affiliations */}
      <section className="trust-section">
        <div className="section-container">
          <div className="trust-title">Empowering students from elite universities & startups</div>
          
        </div>
      </section>

      {/* Features Section */}
      <section className="section-container features-section" id="features">
        <div className="section-header">
          <span className="section-tag">Core Capabilities</span>
          <h2 className="section-title">An intelligent operating system for your career</h2>
          <p className="section-subtitle">
            XBridge automates the manual, anxiety-inducing parts of matching with internships and alumni mentors, letting you focus on leveling up your hard skills.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-card-icon-container">
              <span>📄</span>
            </div>
            <h3>AI Resume Scanner</h3>
            <p>
              Compare your resume against live corporate ATS benchmarks. Get specific guidance on impact verbs, quantitative measurements, and technical gaps to bypass resume filters automatically.
            </p>
            <span className="feature-card-learn" onClick={() => { setActiveTab('resume'); window.scrollTo({top: 0, behavior: 'smooth'}); }}>
              Launch Simulator <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
          </div>

          <div className="feature-card">
            <div className="feature-card-icon-container accent">
              <span>🗺️</span>
            </div>
            <h3>Custom Career Roadmaps</h3>
            <p>
              Tell XBridge your dream role (e.g. Systems Architect at Vercel) and instantly generate an structured semester-by-semester course, project, and study path designed to get you hired.
            </p>
            <span className="feature-card-learn" onClick={() => { setActiveTab('roadmap'); window.scrollTo({top: 0, behavior: 'smooth'}); }}>
              View Career Paths <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
          </div>

          <div className="feature-card">
            <div className="feature-card-icon-container accent">
              <span>🤝</span>
            </div>
            <h3>Alumni Warm-Introductions</h3>
            <p>
              Skip cold LinkedIn connection requests. Get paired directly with alumni mentors from your college who are currently active at your dream companies for mock interviews and mentorship.
            </p>
            <span className="feature-card-learn" onClick={() => { setActiveTab('mentor'); window.scrollTo({top: 0, behavior: 'smooth'}); }}>
              Meet Alumni Mentors <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
          </div>

          <div className="feature-card">
            <div className="feature-card-icon-container">
              <span>💼</span>
            </div>
            <h3>Precision Job Matching</h3>
            <p>
              Our matcher cross-references your skill checklist and verified project achievements with incoming mandates from recruiters, showing you internship listings with a 90%+ match rate.
            </p>
            <span className="feature-card-learn" onClick={() => { setActiveTab('intern'); window.scrollTo({top: 0, behavior: 'smooth'}); }}>
              Find Internships <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Simulator Section */}
      <section className="simulator-section" id="simulator">
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Interactive Preview</span>
            <h2 className="section-title">Calculate Your Placement Readiness</h2>
            <p className="section-subtitle">
              Toggle your current skillset checkmarks to simulate how recruiters would see your background in real-time.
            </p>
          </div>

          <div className="simulator-box">
            <div className="simulator-input-side">
              <h3>Select your skill set</h3>
              <p>Add tools, technologies, and certifications that you've mastered to calculate your compatibility score:</p>
              
              <div className="skills-checkbox-grid">
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.react}
                    onChange={() => toggleSkill('react')}
                  />
                  <span>React / Frontend</span>
                </label>
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.python} 
                    onChange={() => toggleSkill('python')}
                  />
                  <span>Python / AI scripting</span>
                </label>
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.systems} 
                    onChange={() => toggleSkill('systems')}
                  />
                  <span>Systems Design</span>
                </label>
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.typescript} 
                    onChange={() => toggleSkill('typescript')}
                  />
                  <span>TypeScript</span>
                </label>
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.algorithms} 
                    onChange={() => toggleSkill('algorithms')}
                  />
                  <span>Algorithms & DS</span>
                </label>
                <label className="skill-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.databases} 
                    onChange={() => toggleSkill('databases')}
                  />
                  <span>Database Scale</span>
                </label>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                ⭐ <i>Tip: Adding Systems Design and TypeScript dramatically unlocks high-tier matching roles at companies like Stripe and Linear.</i>
              </div>
            </div>

            <div className="simulator-result-side">
              <div className="sim-radial-wrapper">
                <div className="radial-progress" style={{ width: '120px', height: '120px' }}>
                  <svg>
                    <circle className="radial-bg" cx="60" cy="60" r="50" style={{ strokeWidth: 8 }} />
                    <circle 
                      className="radial-fill radial-fill-accent" 
                      cx="60" 
                      cy="60" 
                      r="50" 
                      style={{ 
                        strokeWidth: 8,
                        strokeDasharray: 314, 
                        strokeDashoffset: 314 - (314 * readinessScore) / 100 
                      }}
                    />
                  </svg>
                  <span className="radial-text" style={{ fontSize: '28px' }}>{readinessScore}%</span>
                </div>
              </div>
              <div className="simulator-score-label">Placement Readiness Score</div>
              <div className="simulator-score-description">
                {readinessScore < 50 ? (
                  "Needs core skill development. We suggest finishing Phase 1 of the Career Roadmap."
                ) : readinessScore < 80 ? (
                  "Good position! Qualified for early stage seed startups and mid-tier software internships."
                ) : (
                  "Elite candidate standing. Unlocks top recruiter filters at Apple, Vercel, and Stripe!"
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section-container faq-section" id="faq">
        <div className="section-header">
          <span className="section-tag">Answering Questions</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          <div className={`faq-item ${openFaq === 0 ? 'open' : ''}`}>
            <button className="faq-question-btn" onClick={() => toggleFaq(0)}>
              <span>How does the AI Resume Analysis scoring system work?</span>
              <span className="faq-toggle-icon">+</span>
            </button>
            <div className="faq-answer">
              Our AI parses your resume using natural language processing trained on thousands of accepted top-tier tech resumes. It checks for action verbs, impact numbers, formatting consistency, and checks alignment against target job descriptions in real time.
            </div>
          </div>

          <div className={`faq-item ${openFaq === 1 ? 'open' : ''}`}>
            <button className="faq-question-btn" onClick={() => toggleFaq(1)}>
              <span>Are the alumni mentors real or simulated?</span>
              <span className="faq-toggle-icon">+</span>
            </button>
            <div className="faq-answer">
              Every mentor match on our platform is a real alumnus from your affiliated college who has signed up to give back to current students. They donate 1-2 hours per week for mock screening interviews, career advice, and resume audits.
            </div>
          </div>

          <div className={`faq-item ${openFaq === 2 ? 'open' : ''}`}>
            <button className="faq-question-btn" onClick={() => toggleFaq(2)}>
              <span>Can recruiters contact me directly on XBridge?</span>
              <span className="faq-toggle-icon">+</span>
            </button>
            <div className="faq-answer">
              Yes. Once your placement readiness score hits 80% or higher, your profile (minus direct contact info to preserve privacy) is displayed on recruiter boards. Recruiters can extend warm-introductions directly through the platform chat interface.
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-mesh"></div>
        <div className="cta-container">
          <h2>Ready to launch your career?</h2>
          <p>
            Join thousands of computer science and business students matching with alumni mentors and premium roles. Sign up for free today.
          </p>
          <button className="btn btn-secondary" onClick={() => navigate('/signup')}>Get Started Free</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="section-container">
          <div className="footer-grid">
            <div className="footer-info">
              <div className="logo-container">
                <div className="logo-icon" style={{ width: '24px', height: '24px', fontSize: '13px' }}>N</div>
                <span style={{ fontSize: '16px' }}>XBridge</span>
              </div>
              <p className="footer-info-desc">
                The career intelligence platform for students, alumni, and elite tech recruiters.
              </p>
            </div>
            
            <div>
              <div className="footer-col-title">Platform</div>
              <ul className="footer-links">
                <li><a href="#features" onClick={() => setActiveTab('resume')}>Resume Analyzer</a></li>
                <li><a href="#features" onClick={() => setActiveTab('roadmap')}>Career Roadmaps</a></li>
                <li><a href="#features" onClick={() => setActiveTab('mentor')}>Mentor Finder</a></li>
                <li><a href="#features" onClick={() => setActiveTab('intern')}>Internship Matches</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Resources</div>
              <ul className="footer-links">
                <li><a href="#">Success Stories</a></li>
                <li><a href="#">Career Blog</a></li>
                <li><a href="#">Colleges & Partners</a></li>
                <li><a href="#">Beta Program</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Company</div>
              <ul className="footer-links">
                <li><a href="#">About Us</a></li>
                <li><a href="#">We're Hiring</a></li>
                <li><a href="#">Press Kit</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Legal</div>
              <ul className="footer-links">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">Security Policy</a></li>
                <li><a href="#">Cookie settings</a></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <div>© {new Date().getFullYear()} XBridge Technologies, Inc. All rights reserved.</div>
            <div className="footer-socials">
              <a href="#">Twitter</a>
              <a href="#">LinkedIn</a>
              <a href="#">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
