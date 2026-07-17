import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './dashboard.css';

// --- Default fallback Knowledge Graph (used until backend responds) ---
const DEFAULT_NODES = [
  { id: 'YOU', label: 'You', type: 'student', x: 1000, y: 1000 },
  { id: 'GOAL_0', label: 'Software Engineer', type: 'goal', x: 1000, y: 850 },
  { id: 'SKILL_Java', label: 'Java', type: 'skill', x: 820, y: 940 },
  { id: 'SKILL_React', label: 'React', type: 'skill', x: 840, y: 1020 },
  { id: 'SKILL_SQL', label: 'SQL', type: 'skill', x: 860, y: 900 },
  { id: 'PROJ_0', label: 'Backend Project', type: 'project', x: 760, y: 1080 },
  { id: 'COMP_Google', label: 'Google', type: 'company', x: 1200, y: 900 },
  { id: 'COMP_Amazon', label: 'Amazon', type: 'company', x: 1220, y: 1040 },
  { id: 'INTERN_Google', label: 'Google STEP', type: 'internship', x: 1300, y: 820 },
  { id: 'INTERN_Amazon', label: 'Amazon SDE', type: 'internship', x: 1340, y: 980 },
  { id: 'GROWTH_Docker', label: 'Docker', type: 'growth', x: 1050, y: 1180 },
  { id: 'GROWTH_AWS', label: 'AWS', type: 'growth', x: 950, y: 1200 },
];

const DEFAULT_EDGES = [
  { from: 'YOU', to: 'GOAL_0' },
  { from: 'YOU', to: 'SKILL_Java' },
  { from: 'YOU', to: 'SKILL_React' },
  { from: 'YOU', to: 'SKILL_SQL' },
  { from: 'YOU', to: 'PROJ_0' },
  { from: 'GOAL_0', to: 'COMP_Google' },
  { from: 'GOAL_0', to: 'COMP_Amazon' },
  { from: 'COMP_Google', to: 'INTERN_Google' },
  { from: 'COMP_Amazon', to: 'INTERN_Amazon' },
  { from: 'GOAL_0', to: 'GROWTH_Docker' },
  { from: 'GOAL_0', to: 'GROWTH_AWS' },
];

const getNodeDetails = (nodeId) => {
  const detailsMap = {
    Docker: {
      importance: "★★★★★",
      usedBy: "Google, Amazon, Netflix",
      relatedProjects: "Banking Microservices, Inventory System",
      recommendedCourse: "Docker Essentials: Containerize your Apps",
      aiRec: "Learning Docker will increase your backend profile strength and improve your match for cloud-focused engineering roles."
    },
    Google: {
      importance: "★★★★★",
      usedBy: "Google STEP, Google Generation Scholarship",
      relatedProjects: "System Design, Backend Microservices",
      recommendedCourse: "Cracking the Google SDE Mock Prep",
      aiRec: "Your current compatibility match is 82%. Adding cloud scaling parameters and Dockerizing your backend projects will help close the remaining readiness gap."
    },
    Java: {
      importance: "★★★★★",
      usedBy: "Google, Amazon, Microsoft, Zoho",
      relatedProjects: "Banking Microservices, Hospital Management",
      recommendedCourse: "Java Advanced Streams & Concurrency",
      aiRec: "Your Java foundations are solid. Moving to advanced framework integrations like Spring Cloud will maximize your backend efficacy."
    },
    Rahul: {
      importance: "★★★★★",
      usedBy: "Google Backend Platforms Team",
      relatedProjects: "Distributed Cache Integrations",
      recommendedCourse: "Direct Alumni Interview Simulation",
      aiRec: "Rahul is a senior software engineer at Google. Setting up a session will give you direct insight into Google's backend systems design bar."
    }
  };

  return detailsMap[nodeId] || {
    importance: "★★★★☆",
    usedBy: "Tech Industry Leaders",
    relatedProjects: "Command Center Portfolio",
    recommendedCourse: "XBridge Advanced Track",
    aiRec: "Connecting this nodes block will increase your profile credibility and unlock additional mentor alignment tags."
  };
};

export default function Dashboard() {
  const navigate = useNavigate();
  // Sidebar tab routing
  const [activeSubTab, setActiveSubTab] = useState('overview'); // 'overview', 'resume', 'roadmap', 'mentors', 'jobs'

  // AI Assistant Floating Panel toggle
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', text: "Hi Rex 👋\nHow can I help your career today?" }
  ]);

  // Dynamic States for Interactive Sub-tabs
  const [resumeScore, setResumeScore] = useState(91);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(true);

  // Skill Checkbox list (Roadmap tab)
  const [skills, setSkills] = useState({
    react: true,
    typescript: true,
    python: true,
    systems: false,
    algorithms: true,
    databases: false,
    docker: false,
    testing: false,
  });

  const [readinessScore, setReadinessScore] = useState(84);
  const [nodes, setNodes] = useState(DEFAULT_NODES);
  const [graphEdges, setGraphEdges] = useState(DEFAULT_EDGES);
  const [profileData, setProfileData] = useState(null);

  // Fetch user profile on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        console.log("Fetching dashboard profile data...");
        const res = await axios.get('http://localhost:3001/api/profile');
        const profile = res.data;
        if (profile) {
          setProfileData(profile);
          if (profile.resumeScore) setResumeScore(profile.resumeScore);
          if (profile.readinessScore) setReadinessScore(profile.readinessScore);
          
          // Pre-populate skills checklist based on backend profile skills
          if (profile.skills) {
            setSkills(prev => {
              const updatedSkills = { ...prev };
              Object.keys(prev).forEach(key => {
                const matched = profile.skills.some(s => 
                  s.toLowerCase() === key.toLowerCase() || 
                  (key === 'systems' && s.toLowerCase().includes('system')) ||
                  (key === 'testing' && s.toLowerCase().includes('test'))
                );
                updatedSkills[key] = matched;
              });
              return updatedSkills;
            });
          }

          // Update Knowledge Graph from backend dynamic data
          if (profile.knowledgeGraph?.nodes && profile.knowledgeGraph?.edges) {
            setNodes(profile.knowledgeGraph.nodes);
            setGraphEdges(profile.knowledgeGraph.edges);
          } else {
            // Fallback: just update the student node label
            setNodes(prev => prev.map(n => n.id === 'YOU' ? { ...n, label: profile.fullName?.split(' ')[0] || 'You' } : n));
          }

          // Set chat initial greeting with user's name
          setChatHistory([
            { role: 'assistant', text: `Hi ${profile.fullName.split(' ')[0]} 👋\nHow can I help your career today?` }
          ]);
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const totalSkills = Object.keys(skills).length;
    const activeCount = Object.values(skills).filter(Boolean).length;
    const computed = Math.round((activeCount / totalSkills) * 100);
    setReadinessScore(computed);
  }, [skills]);

  // --- Career Intelligence Graph States ---
  const [graphSearchQuery, setGraphSearchQuery] = useState('');
  const [visibleTypes, setVisibleTypes] = useState({
    skill: true,
    project: true,
    mentor: true,
    company: true,
    cert: true,
    goal: true,
    internship: true,
    scholarship: true
  });
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedGraphNode, setSelectedGraphNode] = useState(null);

  const isNodeVisible = (node) => {
    if (node.id === 'YOU') return true;
    if (!visibleTypes[node.type]) return false;
    if (graphSearchQuery && !node.label.toLowerCase().includes(graphSearchQuery.toLowerCase())) return false;
    return true;
  };

  const handleMouseDown = (e) => {
    if (e.target.closest('.cig-node') || e.target.closest('.cig-zoom-controls')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPanX(e.clientX - dragStart.x);
    setPanY(e.clientY - dragStart.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleToggleSkill = (key) => {
    setSkills(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Resume Scanner Trigger
  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      setResumeScore(97);
    }, 1500);
  };

  const handleResetScan = () => {
    setScanComplete(false);
    setResumeScore(91);
  };

  // Mentor Booking simulation
  const [bookedMentors, setBookedMentors] = useState({});
  const handleBookMentor = (mentorId, mentorName) => {
    setBookedMentors(prev => ({
      ...prev,
      [mentorId]: true
    }));
    alert(`Success! Mock interview booked with ${mentorName}. Check your registered email for calendar invites.`);
  };

  // Job Application simulation
  const [appliedJobs, setAppliedJobs] = useState({});
  const handleApplyJob = (jobId, companyName) => {
    setAppliedJobs(prev => ({
      ...prev,
      [jobId]: 'applying'
    }));
    setTimeout(() => {
      setAppliedJobs(prev => ({
        ...prev,
        [jobId]: 'applied'
      }));
    }, 850);
  };

  // Active Roadmap Phase select
  const [roadmapPhase, setRoadmapPhase] = useState(2); // Starts in Industry Internship Prep
  const phases = [
    { title: "Foundational Phase", description: "Familiarity with algorithm complexity, simple database constraints, and git repository workflows." },
    { title: "Full-Stack Specialization", description: "Design responsive user components using standard state management, server controllers, and CRUD architectures." },
    { title: "Industry Internship Prep", description: "Understanding scalable system architectures, Docker environments, and quantitative metrics for resume submissions." },
    { title: "Full-Time Placement Ready", description: "Reviewing architectural trade-offs, live coding mock formats, and polishing portfolio presentation decks." },
  ];

  // Send Chat Query to Gemini Career Assistant
  const handleSendChat = async (e, textOverride) => {
    if (e && e.preventDefault) e.preventDefault();
    
    const userMessage = textOverride || chatInput;
    if (!userMessage.trim()) return;

    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setChatInput('');
    
    // Add temporary assistant loading state
    setChatHistory(prev => [...prev, { role: 'assistant', text: "Typing..." }]);

    try {
      const res = await axios.post('http://localhost:3001/api/chat', { message: userMessage });
      setChatHistory(prev => {
        const history = [...prev];
        history[history.length - 1] = { role: 'assistant', text: res.data.response };
        return history;
      });
    } catch (err) {
      console.error("Chat API error:", err);
      setChatHistory(prev => {
        const history = [...prev];
        history[history.length - 1] = { role: 'assistant', text: "Sorry, I ran into an error connecting to the career service." };
        return history;
      });
    }
  };

  // Sidebar link warnings for coming-soon tabs
  const handleComingSoonTab = (tabName) => {
    alert(`${tabName} module integration is coming soon in the next release!`);
  };

  return (
    <div className="cc-dashboard-container">
      {/* LEFT SIDEBAR */}
      <aside className="cc-sidebar">
        <div className="cc-sidebar-logo" onClick={() => setActiveSubTab('overview')}>
          <div className="cc-sidebar-logo-icon">X</div>
          <span>XBridge</span>
        </div>

        <nav className="cc-sidebar-menu">
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('overview')}
          >
            <span className="cc-sidebar-icon">🎛️</span>
            <span>Command Center</span>
          </button>
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'roadmap' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('roadmap')}
          >
            <span className="cc-sidebar-icon">🗺️</span>
            <span>Career Roadmap</span>
          </button>
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('resume')}
          >
            <span className="cc-sidebar-icon">📄</span>
            <span>Resume Analysis</span>
          </button>
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'mentors' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('mentors')}
          >
            <span className="cc-sidebar-icon">🤝</span>
            <span>Mentor Network</span>
          </button>
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'jobs' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('jobs')}
          >
            <span className="cc-sidebar-icon">💼</span>
            <span>Internships</span>
          </button>
          <button className="cc-sidebar-item" onClick={() => handleComingSoonTab('Scholarships')}>
            <span className="cc-sidebar-icon">🎓</span>
            <span>Scholarships</span>
          </button>
          <button className="cc-sidebar-item" onClick={() => handleComingSoonTab('AI Mock Interview')}>
            <span className="cc-sidebar-icon">🤖</span>
            <span>AI Mock Interview</span>
          </button>
          <button 
            className={`cc-sidebar-item ${activeSubTab === 'graph' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('graph')}
          >
            <span className="cc-sidebar-icon">🕸️</span>
            <span>Knowledge Graph</span>
          </button>
          <button className="cc-sidebar-item" onClick={() => handleComingSoonTab('Messages')}>
            <span className="cc-sidebar-icon">💬</span>
            <span>Messages</span>
          </button>
          <button className="cc-sidebar-item" onClick={() => handleComingSoonTab('Settings')}>
            <span className="cc-sidebar-icon">⚙️</span>
            <span>Settings</span>
          </button>
        </nav>

        <div className="cc-sidebar-footer">
          <div className="cc-sidebar-profile">
            <div className="cc-sidebar-avatar">
              {profileData?.fullName ? profileData.fullName.charAt(0) : 'R'}
            </div>
            <div className="cc-sidebar-profile-info">
              <span className="cc-sidebar-profile-name">{profileData?.fullName || 'Rex John'}</span>
              <span className="cc-sidebar-profile-role">{profileData?.department || 'CS Major'}</span>
            </div>
          </div>
          <button className="cc-sidebar-item" style={{ color: 'var(--danger-color)' }} onClick={() => navigate('/')}>
            <span className="cc-sidebar-icon">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEW CONTROLLER FRAME */}
      <div className={`cc-main-wrapper ${showAiPanel ? 'with-aside' : ''}`}>
        {/* Topbar */}
        <header className="cc-topbar">
          <div className="cc-topbar-left">
            <div className="cc-topbar-search">
              <span>🔍</span>
              <input type="text" placeholder="Search milestones, matching jobs..." />
            </div>
          </div>

          <div className="cc-topbar-right">
            <button className="cc-topbar-btn ai-btn" onClick={() => setShowAiPanel(!showAiPanel)}>
              ✨ AI Assistant
            </button>
            <button className="cc-topbar-btn">
              <span>🔔</span>
              <span className="cc-notify-dot"></span>
            </button>
            <div className="cc-sidebar-avatar" style={{ cursor: 'pointer' }}>
              {profileData?.fullName ? profileData.fullName.charAt(0) : 'R'}
            </div>
          </div>
        </header>

        {/* Greeting block (Applies to Command Center) */}
        {activeSubTab === 'overview' && (
          <div className="cc-greeting-header">
            <h1 className="cc-greeting-title">Good Morning, {profileData?.fullName ? profileData.fullName.split(' ')[0] : 'Rex'} 👋</h1>
            <p className="cc-greeting-desc">Welcome back to XBridge. Here is your personalized career intelligence overview.</p>
          </div>
        )}

        {/* View Switch Boards */}
        <div className="cc-content-pane">

          {/* ==========================================================================
             SUB-TAB: Command Center (Main Dashboard)
             ========================================================================== */}
          {activeSubTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              
              {/* Row 1: Analytics widgets */}
              <div>
                <div className="cc-row-title">Command Overview</div>
                <div className="cc-row-1-grid">
                  <div className="cc-card cc-analytic-card" onClick={() => setActiveSubTab('resume')} style={{ cursor: 'pointer' }}>
                    <div className="cc-analytic-left">
                      <span className="cc-analytic-label">Resume Score</span>
                      <span className="cc-analytic-value">{resumeScore}%</span>
                      <span className="cc-analytic-trend up">↑ Excellent (+3)</span>
                    </div>
                    <div className="cc-analytic-icon-box">📄</div>
                  </div>

                  <div className="cc-card cc-analytic-card" onClick={() => setActiveSubTab('roadmap')} style={{ cursor: 'pointer' }}>
                    <div className="cc-analytic-left">
                      <span className="cc-analytic-label">Placement Readiness</span>
                      <span className="cc-analytic-value">{readinessScore}%</span>
                      <span className="cc-analytic-trend up">↑ Stable benchmark</span>
                    </div>
                    <div className="cc-analytic-icon-box">📊</div>
                  </div>

                  <div className="cc-card cc-analytic-card" onClick={() => setActiveSubTab('roadmap')} style={{ cursor: 'pointer' }}>
                    <div className="cc-analytic-left">
                      <span className="cc-analytic-label">Skill Match</span>
                      <span className="cc-analytic-value">{profileData?.readinessScore ? Math.min(100, Math.round(profileData.readinessScore * 0.95)) : 78}%</span>
                      <span className="cc-analytic-trend up">↑ Unlocks Google STEP</span>
                    </div>
                    <div className="cc-analytic-icon-box">🎯</div>
                  </div>

                  <div className="cc-card cc-analytic-card" onClick={() => setActiveSubTab('roadmap')} style={{ cursor: 'pointer' }}>
                    <div className="cc-analytic-left">
                      <span className="cc-analytic-label">Profile Strength</span>
                      <span className="cc-analytic-value">{profileData?.resumeScore ? Math.min(100, Math.round(profileData.resumeScore * 1.03)) : 94}%</span>
                      <span className="cc-analytic-trend up">↑ Top 5% in class</span>
                    </div>
                    <div className="cc-analytic-icon-box">⭐</div>
                  </div>
                </div>
              </div>

              {/* Row 2: AI Insights & Goals progress */}
              <div className="cc-row-2-grid">
                <div className="cc-card cc-insights-box">
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>✨ AI Career Insights</div>
                  <div className="cc-insight-list">
                    {profileData?.githubData?.insights && profileData.githubData.insights.length > 0 ? (
                      profileData.githubData.insights.map((insight, idx) => (
                        <div className="cc-insight-item" key={idx}>
                          <div className="cc-insight-item-left">
                            <span className="cc-insight-check">✓</span>
                            <span className="cc-insight-text">{insight}</span>
                          </div>
                          <span className="cc-priority-badge high">{idx % 2 === 0 ? 'High' : 'Medium'} Priority</span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="cc-insight-item">
                          <div className="cc-insight-item-left">
                            <span className="cc-insight-check">✓</span>
                            <span className="cc-insight-text">Learn Docker concepts</span>
                          </div>
                          <span className="cc-priority-badge high">High Priority</span>
                        </div>
                        <div className="cc-insight-item">
                          <div className="cc-insight-item-left">
                            <span className="cc-insight-check">✓</span>
                            <span className="cc-insight-text">Build one Spring Boot backend caching layer</span>
                          </div>
                          <span className="cc-priority-badge medium">Medium Priority</span>
                        </div>
                        <div className="cc-insight-item">
                          <div className="cc-insight-item-left">
                            <span className="cc-insight-check">✓</span>
                            <span className="cc-insight-text">Practice Dynamic Programming on Arrays</span>
                          </div>
                          <span className="cc-priority-badge high">High Priority</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="cc-card cc-progress-card">
                  <div className="cc-progress-radial-wrap">
                    <div className="radial-progress" style={{ width: '90px', height: '90px' }}>
                      <svg><circle className="radial-bg" cx="45" cy="45" r="38" style={{ strokeWidth: 5 }} /><circle className="radial-fill" cx="45" cy="45" r="38" style={{ strokeWidth: 5, strokeDasharray: 238.6, strokeDashoffset: 238.6 - (238.6 * 0.75) }} /></svg>
                      <span className="radial-text" style={{ fontSize: '20px' }}>75%</span>
                    </div>
                  </div>
                  <div className="cc-goals-list">
                    <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: '8px' }}>Today's Goal Checklist</div>
                    {profileData?.goalsChecklist && profileData.goalsChecklist.length > 0 ? (
                      profileData.goalsChecklist.map((goal, idx) => (
                        <div className="cc-goal-item" key={idx}>
                          <span className="cc-goal-bullet" style={goal.done ? { backgroundColor: '#10B981' } : {}}></span>
                          <span style={goal.done ? { textDecoration: 'line-through', opacity: 0.5 } : {}}>{goal.text}</span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="cc-goal-item">
                          <span className="cc-goal-bullet"></span>
                          <span>Solve 2 DSA Arrays Problems</span>
                        </div>
                        <div className="cc-goal-item">
                          <span className="cc-goal-bullet"></span>
                          <span>Complete Java Backend module</span>
                        </div>
                        <div className="cc-goal-item">
                          <span className="cc-goal-bullet"></span>
                          <span>Update resume description details</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 3: Skills Graph & Opportunities */}
              <div className="cc-row-3-grid">
                <div className="cc-card">
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px', textAlign: 'left' }}>⚙️ Skill Graph Metrics</div>
                  <div className="cc-skills-bars-list">
                    {profileData?.skills && profileData.skills.length > 0 ? (
                      profileData.skills.map((skill, idx) => {
                        const score = Math.max(50, Math.min(100, 75 + (idx * 7) % 25));
                        return (
                          <div className="cc-skill-bar-row" key={idx}>
                            <div className="cc-skill-bar-header">
                              <span className="cc-skill-bar-name">{skill}</span>
                              <span className="cc-skill-bar-pct">{score}%</span>
                            </div>
                            <div className="cc-skill-bar-track">
                              <div className={`cc-skill-bar-fill ${idx % 2 === 0 ? '' : 'accent'}`} style={{ width: `${score}%` }}></div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <>
                        <div className="cc-skill-bar-row">
                          <div className="cc-skill-bar-header"><span className="cc-skill-bar-name">Java</span><span className="cc-skill-bar-pct">92%</span></div>
                          <div className="cc-skill-bar-track"><div className="cc-skill-bar-fill" style={{ width: '92%' }}></div></div>
                        </div>
                        <div className="cc-skill-bar-row">
                          <div className="cc-skill-bar-header"><span className="cc-skill-bar-name">React</span><span className="cc-skill-bar-pct">88%</span></div>
                          <div className="cc-skill-bar-track"><div className="cc-skill-bar-fill accent" style={{ width: '88%' }}></div></div>
                        </div>
                        <div className="cc-skill-bar-row">
                          <div className="cc-skill-bar-header"><span className="cc-skill-bar-name">Spring Boot</span><span className="cc-skill-bar-pct">85%</span></div>
                          <div className="cc-skill-bar-track"><div className="cc-skill-bar-fill" style={{ width: '85%' }}></div></div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="cc-card">
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px', textAlign: 'left' }}>🎯 Upcoming Opportunities</div>
                  <div className="cc-opps-list">
                    {profileData?.upcomingOpportunities && profileData.upcomingOpportunities.length > 0 ? (
                      profileData.upcomingOpportunities.map((opp, idx) => (
                        <div className="cc-opp-card" key={idx}>
                          <div className="cc-opp-left">
                            <div className="cc-opp-logo" style={{ background: opp.color || '#EA4335', color: '#FFF' }}>{opp.logo}</div>
                            <div>
                              <div className="cc-opp-title">{opp.title}</div>
                              <div className="cc-opp-meta">Deadline: {opp.deadline}</div>
                            </div>
                          </div>
                          <div className="cc-opp-right">
                            <span className="cc-opp-match-tag">{opp.match}% Match</span>
                            <button className="btn btn-primary" style={{ fontSize: '11px', padding: '6px 12px' }} onClick={() => handleApplyJob(opp.key, opp.company)}>Apply</button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="cc-opp-card">
                          <div className="cc-opp-left">
                            <div className="cc-opp-logo" style={{ background: '#EA4335', color: '#FFF' }}>G</div>
                            <div>
                              <div className="cc-opp-title">Google STEP Internship</div>
                              <div className="cc-opp-meta">Deadline: Oct 15 • Software</div>
                            </div>
                          </div>
                          <div className="cc-opp-right">
                            <span className="cc-opp-match-tag">95% Match</span>
                            <button className="btn btn-primary" style={{ fontSize: '11px', padding: '6px 12px' }} onClick={() => handleApplyJob('step', 'Google')}>Apply</button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 4: Timeline & Mentors */}
              <div className="cc-row-4-grid">
                <div className="cc-card">
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px', textAlign: 'left' }}>🗺️ Roadmap Milestones</div>
                  <div className="cc-vertical-timeline">
                    <div className="cc-timeline-line"></div>
                    {profileData?.roadmapMilestones && profileData.roadmapMilestones.length > 0 ? (
                      profileData.roadmapMilestones.map((milestone, idx) => (
                        <div className="cc-timeline-item" key={idx}>
                          <div className="cc-timeline-node"></div>
                          <div className="cc-timeline-header">{milestone.week}</div>
                          <div className="cc-timeline-desc">{milestone.desc}</div>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="cc-timeline-item">
                          <div className="cc-timeline-node"></div>
                          <div className="cc-timeline-header">Week 1</div>
                          <div className="cc-timeline-desc">Complete Arrays and String puzzles</div>
                        </div>
                        <div className="cc-timeline-item">
                          <div className="cc-timeline-node"></div>
                          <div className="cc-timeline-header">Week 2</div>
                          <div className="cc-timeline-desc">Learn Spring Boot and connect scale databases</div>
                        </div>
                        <div className="cc-timeline-item">
                          <div className="cc-timeline-node"></div>
                          <div className="cc-timeline-header">Week 3</div>
                          <div className="cc-timeline-desc">Dockerize container configurations</div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="cc-card">
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px', textAlign: 'left' }}>🤝 Recommended Mentors</div>
                  <div className="cc-mentors-col">
                    {profileData?.recommendedMentors && profileData.recommendedMentors.length > 0 ? (
                      profileData.recommendedMentors.map((mentor, idx) => (
                        <div className="cc-mentor-rec-card" key={idx}>
                          <div className="cc-mentor-rec-left">
                            <div className="cc-mentor-rec-avatar" style={mentor.color ? { backgroundColor: mentor.color, color: '#FFF' } : {}}>{mentor.avatar}</div>
                            <div>
                              <div className="cc-mentor-rec-name">{mentor.name}</div>
                              <div className="cc-mentor-rec-company">{mentor.company}</div>
                              <span className="cc-mentor-rec-match">{mentor.match}% Match</span>
                            </div>
                          </div>
                          <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px 12px' }} onClick={() => handleBookMentor(mentor.id, mentor.name)}>Connect</button>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="cc-mentor-rec-card">
                          <div className="cc-mentor-rec-left">
                            <div className="cc-mentor-rec-avatar">RS</div>
                            <div>
                              <div className="cc-mentor-rec-name">Rahul Sharma</div>
                              <div className="cc-mentor-rec-company">Google • Backend Engineer</div>
                              <span className="cc-mentor-rec-match">95% Match</span>
                            </div>
                          </div>
                          <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px 12px' }} onClick={() => handleBookMentor('rahul', 'Rahul Sharma')}>Connect</button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 5: Knowledge Graph Preview */}
              <div>
                <div className="cc-row-title">Signature Knowledge Graph</div>
                <div className="cc-graph-pane">
                  {/* Legend */}
                  <div className="kg-legend">
                    {[
                      { type: 'skill',       color: '#10B981', label: 'Skills' },
                      { type: 'project',     color: '#EC4899', label: 'Projects' },
                      { type: 'company',     color: '#3B82F6', label: 'Companies' },
                      { type: 'internship',  color: '#6B7280', label: 'Internships' },
                      { type: 'mentor',      color: '#8B5CF6', label: 'Mentors' },
                      { type: 'growth',      color: '#F59E0B', label: 'Growth' },
                    ].map(l => (
                      <div key={l.type} className="kg-legend-item">
                        <span className="kg-legend-dot" style={{ background: l.color }}></span>
                        <span>{l.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* SVG Network Graph */}
                  {(() => {
                    const TYPE_COLOR = {
                      student:    '#6366F1',
                      goal:       '#06B6D4',
                      skill:      '#10B981',
                      project:    '#EC4899',
                      company:    '#3B82F6',
                      internship: '#6B7280',
                      mentor:     '#8B5CF6',
                      growth:     '#F59E0B',
                      cert:       '#EAB308',
                      scholarship:'#F97316',
                    };

                    const W = 680, H = 320, CX = W / 2, CY = H / 2;

                    // Pick nodes to display: centre + up to 14 satellites
                    const center = nodes.find(n => n.type === 'student') || nodes[0];
                    const goal   = nodes.find(n => n.type === 'goal');
                    const rest   = nodes.filter(n => n.id !== center?.id);

                    // Bucket by type with limits
                    const LIMITS = { goal:1, skill:4, project:3, company:3, internship:2, mentor:2, growth:3 };
                    const buckets = {};
                    rest.forEach(n => {
                      if (!buckets[n.type]) buckets[n.type] = [];
                      if (buckets[n.type].length < (LIMITS[n.type] ?? 2)) buckets[n.type].push(n);
                    });

                    // Arrange types in arcs around centre
                    const typeArcs = [
                      { types: ['skill'],       startAngle: Math.PI * 1.1,  spread: Math.PI * 0.6,  radius: 118 },
                      { types: ['project'],     startAngle: Math.PI * 1.75, spread: Math.PI * 0.45, radius: 118 },
                      { types: ['company'],     startAngle: -Math.PI * 0.35,spread: Math.PI * 0.55, radius: 122 },
                      { types: ['internship'],  startAngle: -Math.PI * 0.1, spread: Math.PI * 0.3,  radius: 140 },
                      { types: ['mentor'],      startAngle: -Math.PI * 0.55,spread: Math.PI * 0.3,  radius: 140 },
                      { types: ['growth'],      startAngle: Math.PI * 0.5,  spread: Math.PI * 0.5,  radius: 118 },
                      { types: ['goal'],        startAngle: -Math.PI / 2,   spread: 0,              radius: 90  },
                    ];

                    const positioned = [];
                    typeArcs.forEach(({ types, startAngle, spread, radius }) => {
                      const typeNodes = types.flatMap(t => buckets[t] || []);
                      const count = typeNodes.length;
                      if (count === 0) return;
                      typeNodes.forEach((node, i) => {
                        const angle = count === 1 ? startAngle : startAngle + (i / (count - 1)) * spread;
                        positioned.push({
                          ...node,
                          px: CX + radius * Math.cos(angle),
                          py: CY + radius * Math.sin(angle),
                        });
                      });
                    });

                    // Build edges: center→all; goal→companies; skills→projects
                    const svgEdges = [];
                    const posMap = {};
                    posMap[center.id] = { px: CX, py: CY };
                    positioned.forEach(n => { posMap[n.id] = { px: n.px, py: n.py }; });

                    // center → all direct children
                    positioned.forEach(n => {
                      if (['skill', 'project', 'goal', 'growth'].includes(n.type)) {
                        svgEdges.push({ from: center.id, to: n.id, dashed: false });
                      }
                    });
                    // goal → companies
                    positioned.filter(n => n.type === 'goal').forEach(g => {
                      positioned.filter(n => n.type === 'company').forEach(c => {
                        svgEdges.push({ from: g.id, to: c.id, dashed: false });
                      });
                    });
                    // companies → internships + mentors
                    positioned.filter(n => n.type === 'company').forEach((c, ci) => {
                      positioned.filter(n => n.type === 'internship').slice(ci, ci + 1).forEach(intern => {
                        svgEdges.push({ from: c.id, to: intern.id, dashed: true });
                      });
                      positioned.filter(n => n.type === 'mentor').slice(ci, ci + 1).forEach(m => {
                        svgEdges.push({ from: c.id, to: m.id, dashed: true });
                      });
                    });

                    return (
                      <svg
                        viewBox={`0 0 ${W} ${H}`}
                        width="100%"
                        height={`${H}px`}
                        style={{ display: 'block', overflow: 'visible', minHeight: `${H}px` }}
                      >
                        <defs>
                          <radialGradient id="hubGrad" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#818CF8" />
                            <stop offset="100%" stopColor="#4F46E5" />
                          </radialGradient>
                          <filter id="glow">
                            <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                            <feMerge>
                              <feMergeNode in="coloredBlur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* Edges */}
                        {svgEdges.map((e, i) => {
                          const f = posMap[e.from], t = posMap[e.to];
                          if (!f || !t) return null;
                          const col = TYPE_COLOR[positioned.find(n => n.id === e.to)?.type] || '#CBD5E1';
                          return (
                            <line key={i}
                              x1={f.px} y1={f.py} x2={t.px} y2={t.py}
                              stroke={col}
                              strokeWidth={e.dashed ? 1 : 1.4}
                              strokeOpacity={e.dashed ? 0.35 : 0.5}
                              strokeDasharray={e.dashed ? '4 4' : 'none'}
                            />
                          );
                        })}

                        {/* Satellite nodes */}
                        {positioned.map((node, idx) => {
                          const col = TYPE_COLOR[node.type] || '#94A3B8';
                          const r = node.type === 'company' ? 28 : node.type === 'skill' ? 24 : 20;
                          const fs = node.label.length > 8 ? 7.5 : node.label.length > 5 ? 8.5 : 9.5;
                          return (
                            <g key={node.id}>
                              <circle
                                cx={node.px} cy={node.py} r={r + 5}
                                fill={col} fillOpacity={0.08}
                              />
                              <circle
                                cx={node.px} cy={node.py} r={r}
                                fill="#fff"
                                stroke={col}
                                strokeWidth={2}
                                filter="url(#glow)"
                                style={{
                                  animation: `ccPulseNode ${2.8 + (idx % 4) * 0.4}s infinite alternate`
                                }}
                              />
                              <text
                                x={node.px} y={node.py + 1}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fontSize={fs}
                                fontWeight="700"
                                fill={col}
                                fontFamily="var(--font-family, Inter, sans-serif)"
                              >
                                {node.label.length > 11 ? node.label.substring(0, 10) + '…' : node.label}
                              </text>
                            </g>
                          );
                        })}

                        {/* Center hub */}
                        <circle cx={CX} cy={CY} r={44} fill="url(#hubGrad)" filter="url(#glow)" opacity={0.15} />
                        <circle cx={CX} cy={CY} r={36} fill="url(#hubGrad)" filter="url(#glow)" />
                        <text x={CX} y={CY - 7} textAnchor="middle" dominantBaseline="middle"
                          fontSize={11} fontWeight="800" fill="#fff"
                          fontFamily="var(--font-family, Inter, sans-serif)">
                          {center.label.length > 10 ? center.label.substring(0, 9) + '…' : center.label}
                        </text>
                        <text x={CX} y={CY + 9} textAnchor="middle" dominantBaseline="middle"
                          fontSize={8} fontWeight="600" fill="rgba(255,255,255,0.75)"
                          fontFamily="var(--font-family, Inter, sans-serif)">
                          YOU
                        </text>
                      </svg>
                    );
                  })()}
                </div>
              </div>



              {/* Row 6: Placement Probability */}
              <div>
                <div className="cc-row-title">Placement Compatibility Probability</div>
                <div className="cc-card">
                  <div className="cc-probability-list">
                    {(profileData?.placementProbability && profileData.placementProbability.length > 0
                      ? profileData.placementProbability
                      : [
                          { company: 'Google', score: Math.max(50, Math.min(100, readinessScore - 6)) },
                          { company: 'Microsoft', score: Math.max(50, Math.min(100, readinessScore - 3)) },
                          { company: 'Amazon', score: Math.max(50, Math.min(100, readinessScore + 2)) },
                          { company: 'Zoho', score: Math.max(50, Math.min(100, readinessScore + 11)) }
                        ]
                    ).map((item, idx) => (
                      <div className="cc-prob-row" key={idx}>
                        <span className="cc-prob-company">{item.company}</span>
                        <div className="cc-prob-track"><div className="cc-prob-fill" style={{ width: `${item.score}%` }}></div></div>
                        <span className="cc-prob-value">{item.score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ==========================================================================
             SUB-TAB: Resume Analysis (scanner tool)
             ========================================================================== */}
          {activeSubTab === 'resume' && (
            <div className="ri-container">
              {/* TOP HEADER */}
              <div className="panel-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                <h1 className="panel-title">Resume Intelligence</h1>
                <p className="panel-subtitle">AI-powered analysis of your resume with personalized career insights.</p>
                <div className="ri-badge-success">
                  <span>✓</span> Resume Uploaded Successfully
                </div>
              </div>

              {/* AI Confidence Banner */}
              <div className="ri-confidence-card">
                <div className="ri-confidence-icon">🧠</div>
                <div className="ri-confidence-details">
                  <span className="ri-confidence-title">AI Confidence: 96%</span>
                  <span className="ri-confidence-meta">High Confidence Analysis based on Resume Content, Skills, Career Interests, and Industry Trends.</span>
                </div>
              </div>

              {/* SECTION 1: ATS Compatibility Score */}
              <div>
                <div className="cc-row-title">ATS Compatibility Analysis</div>
                <div className="ri-grid-ats">
                  <div className="ri-ats-card">
                    <div className="radial-progress" style={{ width: '80px', height: '80px' }}>
                      <svg><circle className="radial-bg" cx="40" cy="40" r="32" style={{ strokeWidth: 6 }} /><circle className="radial-fill" cx="40" cy="40" r="32" style={{ strokeWidth: 6, strokeDasharray: 201, strokeDashoffset: 201 - (201 * 89) / 100 }} /></svg>
                      <span className="radial-text" style={{ fontSize: '18px' }}>89%</span>
                    </div>
                    <span className="ri-ats-label">Overall ATS Score</span>
                    <span className="ri-ats-badge" style={{ backgroundColor: 'rgba(34, 197, 94, 0.08)', color: 'var(--success-color)' }}>Excellent ATS Compatibility</span>
                  </div>

                  <div className="ri-ats-card">
                    <div className="radial-progress" style={{ width: '80px', height: '80px' }}>
                      <svg><circle className="radial-bg" cx="40" cy="40" r="32" style={{ strokeWidth: 6 }} /><circle className="radial-fill" cx="40" cy="40" r="32" style={{ strokeWidth: 6, strokeDasharray: 201, strokeDashoffset: 201 - (201 * 95) / 100, stroke: 'var(--accent-color)' }} /></svg>
                      <span className="radial-text" style={{ fontSize: '18px' }}>95%</span>
                    </div>
                    <span className="ri-ats-label">Formatting</span>
                  </div>

                  <div className="ri-ats-card">
                    <div className="radial-progress" style={{ width: '80px', height: '80px' }}>
                      <svg><circle className="radial-bg" cx="40" cy="40" r="32" style={{ strokeWidth: 6 }} /><circle className="radial-fill" cx="40" cy="40" r="32" style={{ strokeWidth: 6, strokeDasharray: 201, strokeDashoffset: 201 - (201 * 91) / 100 }} /></svg>
                      <span className="radial-text" style={{ fontSize: '18px' }}>91%</span>
                    </div>
                    <span className="ri-ats-label">Keyword Optimization</span>
                  </div>

                  <div className="ri-ats-card">
                    <div className="radial-progress" style={{ width: '80px', height: '80px' }}>
                      <svg><circle className="radial-bg" cx="40" cy="40" r="32" style={{ strokeWidth: 6 }} /><circle className="radial-fill" cx="40" cy="40" r="32" style={{ strokeWidth: 6, strokeDasharray: 201, strokeDashoffset: 201 - (201 * 92) / 100, stroke: 'var(--accent-color)' }} /></svg>
                      <span className="radial-text" style={{ fontSize: '18px' }}>92%</span>
                    </div>
                    <span className="ri-ats-label">Readability</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Skills Detected */}
              <div className="ri-skills-detected-box">
                <h3 className="ri-skills-detected-title">Skills Detected</h3>
                <p className="ri-skills-detected-subtitle">AI extracted these skills from your resume.</p>
                <div className="ri-skills-chips-wrapper">
                  {["Java", "Spring Boot", "React", "REST APIs", "SQL", "Git", "Docker", "HTML", "CSS", "JavaScript"].map((sk, idx) => (
                    <span key={idx} className="ri-skill-chip">{sk}</span>
                  ))}
                </div>
              </div>

              {/* SECTION 3: Growth Opportunities */}
              <div>
                <div className="cc-row-title">Growth Opportunities</div>
                <div className="ri-growth-grid">
                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">Docker</span>
                      <span className="ri-growth-badge high">High Priority</span>
                    </div>
                    <p className="ri-growth-desc">Required by most backend engineering roles to ensure production container configurations match developers' boxes.</p>
                  </div>

                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">AWS</span>
                      <span className="ri-growth-badge medium">Medium Priority</span>
                    </div>
                    <p className="ri-growth-desc">Deploying scalable cloud compute instances and file stores. Critical for standard backend architectures.</p>
                  </div>

                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">Redis</span>
                      <span className="ri-growth-badge medium">Medium Priority</span>
                    </div>
                    <p className="ri-growth-desc">Configuring in-memory database caching. Strongly offsets database latency constraints in recruiter evaluations.</p>
                  </div>

                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">Microservices</span>
                      <span className="ri-growth-badge high">High Priority</span>
                    </div>
                    <p className="ri-growth-desc">Decoupling platform features into distributed APIs. Crucial for engineering team scales.</p>
                  </div>

                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">System Design</span>
                      <span className="ri-growth-badge high">High Priority</span>
                    </div>
                    <p className="ri-growth-desc">Answering architectural scalability trade-offs. Key benchmark metric for tech interview readiness loops.</p>
                  </div>

                  <div className="ri-growth-card">
                    <div className="ri-growth-header">
                      <span className="ri-growth-name">Kubernetes</span>
                      <span className="ri-growth-badge" style={{ backgroundColor: 'rgba(91, 91, 214, 0.08)', color: 'var(--primary-color)' }}>Low Priority</span>
                    </div>
                    <p className="ri-growth-desc">Container orchestration at scale. Good helper block but secondary to Docker caching modules.</p>
                  </div>
                </div>
              </div>

              {/* SECTION 4: AI Improvement Suggestions */}
              <div className="ri-suggestions-box">
                <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>📝 AI Improvement Suggestions</div>
                <div className="ri-suggestion-list">
                  <div className="ri-suggestion-card">
                    <div className="ri-suggestion-left">
                      <span className="ri-suggestion-icon">📈</span>
                      <span className="ri-suggestion-text">Add measurable achievements instead of listing responsibilities.</span>
                    </div>
                    <span className="ri-priority-badge high">High</span>
                  </div>

                  <div className="ri-suggestion-card">
                    <div className="ri-suggestion-left">
                      <span className="ri-suggestion-icon">🔗</span>
                      <span className="ri-suggestion-text">Include your GitHub repository links in project descriptors.</span>
                    </div>
                    <span className="ri-priority-badge medium">Medium</span>
                  </div>

                  <div className="ri-suggestion-card">
                    <div className="ri-suggestion-left">
                      <span className="ri-suggestion-icon">✨</span>
                      <span className="ri-suggestion-text">Highlight impactful full-stack React projects higher up on your page.</span>
                    </div>
                    <span className="ri-priority-badge high">High</span>
                  </div>

                  <div className="ri-suggestion-card">
                    <div className="ri-suggestion-left">
                      <span className="ri-suggestion-icon">☁️</span>
                      <span className="ri-suggestion-text">Explicitly mention cloud deployment technologies (AWS, GCP).</span>
                    </div>
                    <span className="ri-priority-badge low">Low</span>
                  </div>

                  <div className="ri-suggestion-card">
                    <div className="ri-suggestion-left">
                      <span className="ri-suggestion-icon">✍️</span>
                      <span className="ri-suggestion-text">Improve professional summary by highlighting targets in software engineering.</span>
                    </div>
                    <span className="ri-priority-badge medium">Medium</span>
                  </div>
                </div>
              </div>

              {/* SECTION 5: Company Match Analysis */}
              <div>
                <div className="cc-row-title">Company Match Analysis</div>
                <div className="ri-company-grid">
                  <div className="ri-company-card">
                    <div className="ri-company-header">
                      <div className="ri-company-logo" style={{ background: '#EA4335', color: '#FFF' }}>G</div>
                      <span className="ri-company-pct">82%</span>
                    </div>
                    <div className="ri-company-name">Google</div>
                    <p className="ri-company-desc">Strong backend skills align with Google hiring expectations.</p>
                    <div className="ri-company-bar-track"><div className="ri-company-bar-fill" style={{ width: '82%' }}></div></div>
                  </div>

                  <div className="ri-company-card">
                    <div className="ri-company-header">
                      <div className="ri-company-logo" style={{ background: '#111827', color: '#FFF' }}>A</div>
                      <span className="ri-company-pct">91%</span>
                    </div>
                    <div className="ri-company-name">Amazon</div>
                    <p className="ri-company-desc">Spring Boot and backend depth meet Amazon SDE requirements.</p>
                    <div className="ri-company-bar-track"><div className="ri-company-bar-fill" style={{ width: '91%' }}></div></div>
                  </div>

                  <div className="ri-company-card">
                    <div className="ri-company-header">
                      <div className="ri-company-logo" style={{ background: '#0078D4', color: '#FFF' }}>M</div>
                      <span className="ri-company-pct">87%</span>
                    </div>
                    <div className="ri-company-name">Microsoft</div>
                    <p className="ri-company-desc">Good coverage of foundational computer science principles.</p>
                    <div className="ri-company-bar-track"><div className="ri-company-bar-fill" style={{ width: '87%' }}></div></div>
                  </div>

                  <div className="ri-company-card">
                    <div className="ri-company-header">
                      <div className="ri-company-logo" style={{ background: '#76B900', color: '#FFF' }}>N</div>
                      <span className="ri-company-pct">79%</span>
                    </div>
                    <div className="ri-company-name">NVIDIA</div>
                    <p className="ri-company-desc">Consider strengthening low-level systems profiling tools.</p>
                    <div className="ri-company-bar-track"><div className="ri-company-bar-fill" style={{ width: '79%' }}></div></div>
                  </div>

                  <div className="ri-company-card">
                    <div className="ri-company-header">
                      <div className="ri-company-logo" style={{ background: '#22C55E', color: '#FFF' }}>Z</div>
                      <span className="ri-company-pct">95%</span>
                    </div>
                    <div className="ri-company-name">Zoho</div>
                    <p className="ri-company-desc">Full-stack React and database alignment matches Zoho standards.</p>
                    <div className="ri-company-bar-track"><div className="ri-company-bar-fill" style={{ width: '95%' }}></div></div>
                  </div>
                </div>
              </div>

              {/* BOTTOM SECTION */}
              <div className="ri-footer-actions">
                <button className="btn btn-primary" onClick={() => setActiveSubTab('roadmap')}>
                  Generate Career Roadmap
                </button>
                <button className="btn btn-secondary" onClick={() => setActiveSubTab('overview')}>
                  Open Career Intelligence Graph
                </button>
              </div>
            </div>
          )}

          {/* ==========================================================================
             SUB-TAB: Career Roadmap (nodes checklist)
             ========================================================================== */}
          {activeSubTab === 'roadmap' && (
            <div className="rm-split-layout">
              {/* Left Section: 70% Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Header */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                  <h1 className="panel-title" style={{ margin: 0 }}>AI Career Roadmap</h1>
                  <p className="panel-subtitle" style={{ margin: 0 }}>A personalized roadmap generated by XBridge AI to help you achieve your career goals.</p>
                  <div className="rm-badge-ai">
                    <span>✨</span> AI Generated
                  </div>
                </div>

                {/* Career Goal Card */}
                <div className="rm-goal-card">
                  <div className="rm-goal-details">
                    <div className="rm-goal-header">
                      <span className="rm-goal-label">Dream Role</span>
                      <span className="rm-goal-role">Backend Software Engineer</span>
                    </div>
                    <div className="rm-goal-metrics-row">
                      <div className="rm-goal-metric">
                        <span className="rm-goal-label">Target Companies</span>
                        <span className="rm-goal-metric-val">Google, Microsoft, Amazon</span>
                      </div>
                      <div className="rm-goal-metric">
                        <span className="rm-goal-label">Current Readiness</span>
                        <span className="rm-goal-metric-val">82%</span>
                      </div>
                      <div className="rm-goal-metric">
                        <span className="rm-goal-label">Est. Completion</span>
                        <span className="rm-goal-metric-val">12 Weeks</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <div className="radial-progress" style={{ width: '80px', height: '80px' }}>
                      <svg><circle className="radial-bg" cx="40" cy="40" r="32" style={{ strokeWidth: 6 }} /><circle className="radial-fill" cx="40" cy="40" r="32" style={{ strokeWidth: 6, strokeDasharray: 201, strokeDashoffset: 201 }} /></svg>
                      <span className="radial-text" style={{ fontSize: '18px' }}>0%</span>
                    </div>
                    <span className="rm-goal-label" style={{ fontSize: '9px' }}>Roadmap Progress</span>
                  </div>
                </div>

                {/* AI Summary & Predictions Card */}
                <div className="rm-pred-card">
                  <div className="rm-pred-header">
                    <span>💡</span> AI Placement Compatibility Forecast
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '20px' }}>
                    Based on your resume and Career Intelligence Graph, you already have strong Java and Spring Boot skills. To become competitive for top product-based companies, focus on cloud computing, Docker, system design, and interview preparation.
                  </p>

                  <div className="rm-pred-list">
                    <div className="rm-pred-row">
                      <span>Overall Career Readiness</span>
                      <div className="rm-pred-trend">
                        <span>82%</span>
                        <span className="rm-pred-arrow">➔</span>
                        <span>95%</span>
                      </div>
                    </div>

                    <div className="rm-pred-row">
                      <span className="rm-pred-company">Google Match Scale</span>
                      <div className="rm-pred-trend">
                        <span>82%</span>
                        <span className="rm-pred-arrow">➔</span>
                        <span>91%</span>
                      </div>
                    </div>

                    <div className="rm-pred-row">
                      <span className="rm-pred-company">Amazon Match Scale</span>
                      <div className="rm-pred-trend">
                        <span>88%</span>
                        <span className="rm-pred-arrow">➔</span>
                        <span>95%</span>
                      </div>
                    </div>

                    <div className="rm-pred-row">
                      <span className="rm-pred-company">Microsoft Match Scale</span>
                      <div className="rm-pred-trend">
                        <span>84%</span>
                        <span className="rm-pred-arrow">➔</span>
                        <span>90%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline vertical stack */}
                <div>
                  <div className="cc-row-title">Roadmap Timeline</div>
                  <div className="rm-timeline-track">
                    <div className="rm-timeline-line"></div>

                    {(profileData?.roadmapTimeline && profileData.roadmapTimeline.length > 0
                      ? profileData.roadmapTimeline
                      : [
                          { week: 'Week 1', title: 'Learn Docker Fundamentals', tasks: ['Complete Docker Essentials Module', 'Containerize one backend Java project', 'Watch Docker container networking tutorial'], hours: '6 Hours', difficulty: 'Medium', status: 'not-started' },
                          { week: 'Week 2', title: 'AWS Fundamentals', tasks: ['Complete AWS Cloud Practitioner prep', 'Deploy one static project manually', 'Learn S3 buckets and EC2 compute'], hours: '8 Hours', difficulty: 'Medium', status: 'not-started' },
                          { week: 'Week 3', title: 'System Design Core', tasks: ['Study Load Balancer routing algorithms', 'Set up database scaling and sharding', 'Configure distributed caching layouts'], hours: '8 Hours', difficulty: 'Hard', status: 'not-started' },
                          { week: 'Week 4', title: 'Resume Optimization', tasks: ['Run ATS scans on resume layout', 'Add measurable metrics', 'Update GitHub repos with README'], hours: '5 Hours', difficulty: 'Easy', status: 'not-started' },
                          { week: 'Week 5', title: 'Interview Prep', tasks: ['Complete high-frequency DSA tasks', 'Book mock screens with alumni mentors', 'Practice STAR format behavioral responses'], hours: '10 Hours', difficulty: 'Hard', status: 'not-started' },
                          { week: 'Week 6', title: 'Applications Launch', tasks: ['Apply to dream company internship roles', 'Leverage alumni references to expedite reviews', 'Track matching statuses on Job Finder'], hours: '6 Hours', difficulty: 'Medium', status: 'not-started' }
                        ]
                    ).map((week, idx) => (
                      <div className="rm-timeline-card" key={idx}>
                        <div className="rm-timeline-card-node"></div>
                        <span className="rm-timeline-week">{week.week}</span>
                        <h3 className="rm-timeline-title">{week.title}</h3>
                        <div className="rm-timeline-tasks">
                          {week.tasks.map((task, ti) => (
                            <div className="rm-timeline-task-item" key={ti}><span className="rm-timeline-task-bullet"></span> {task}</div>
                          ))}
                        </div>
                        <div className="rm-timeline-meta">
                          <span>Est: {week.hours}</span>
                          <span>•</span>
                          <span>Difficulty: {week.difficulty}</span>
                          <span>•</span>
                          <span className={`rm-status-badge ${week.status === 'complete' ? 'complete' : 'not-started'}`}>
                            {week.status === 'complete' ? 'Complete' : 'Not Started'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skill Progress Tracker */}
                <div className="rm-skills-progress-box">
                  <div className="cc-row-title" style={{ margin: 0, marginBottom: '4px' }}>Skill Progress</div>
                  <p className="panel-subtitle" style={{ marginBottom: '16px' }}>Projected skill progress tracking based on your roadmap interactions.</p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {(profileData?.skillProgress && profileData.skillProgress.length > 0
                      ? profileData.skillProgress
                      : [
                          { name: 'Java', val: 92 }, { name: 'Spring Boot', val: 90 },
                          { name: 'React', val: 70 }, { name: 'Docker', val: 20 },
                          { name: 'AWS', val: 15 }, { name: 'System Design', val: 10 },
                          { name: 'Microservices', val: 25 }, { name: 'Git', val: 80 }
                        ]
                    ).map((sk, idx) => (
                      <div key={idx}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '4px' }}>
                          <span>{sk.name}</span>
                          <span>{sk.val}%</span>
                        </div>
                        <div className="cc-metric-bar"><div className="cc-metric-fill" style={{ width: `${sk.val}%` }}></div></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Milestones achievement cards */}
                <div className="rm-milestones-box">
                  <div className="cc-row-title" style={{ margin: 0, marginBottom: '4px' }}>Milestones Achievements</div>
                  <p className="panel-subtitle" style={{ marginBottom: '16px' }}>Unlock verification metrics as you complete timeline chapters.</p>
                  
                  <div className="rm-milestones-grid">
                    {(profileData?.milestoneAchievements && profileData.milestoneAchievements.length > 0
                      ? profileData.milestoneAchievements
                      : [
                          { icon: '📄', name: 'Resume Optimized', status: 'complete' },
                          { icon: '🐳', name: 'Docker Certified', status: 'pending' },
                          { icon: '☁️', name: 'AWS Certified', status: 'pending' },
                          { icon: '💼', name: 'Portfolio Updated', status: 'pending' },
                          { icon: '🤝', name: 'Mock Completed', status: 'pending' },
                          { icon: '🎯', name: 'Dream Company Ready', status: 'pending' }
                        ]
                    ).map((m, idx) => (
                      <div className="rm-milestone-card" key={idx}>
                        <span className="rm-milestone-icon">{m.icon}</span>
                        <div className="rm-milestone-info">
                          <span className="rm-milestone-name">{m.name}</span>
                          <span className={`rm-milestone-status ${m.status}`}>{m.status === 'complete' ? '✓ Complete' : 'Pending'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Suggestions Guidance */}
                <div className="ri-suggestions-box" style={{ margin: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>📝 AI Roadmap Guidelines</div>
                  <div className="ri-suggestion-list">
                    {(profileData?.aiGuidelines && profileData.aiGuidelines.length > 0
                      ? profileData.aiGuidelines
                      : [
                          { color: 'green', text: 'Learn Docker fundamentals before deploying AWS services.' },
                          { color: 'green', text: 'Complete at least one production-level full-stack project.' },
                          { color: 'yellow', text: 'Improve your GitHub profile with detailed project Readmes.' },
                          { color: 'yellow', text: 'Practice high-frequency DSA questions daily.' },
                          { color: 'blue', text: 'Book introductory mocks with backend mentors to audit system design.' },
                          { color: 'blue', text: 'Schedule your first mock tech interview session by end of week.' }
                        ]
                    ).map((g, idx) => (
                      <div className="rm-timeline-task-item" key={idx}>
                        <span className={`bullet-dot ${g.color}`}></span> {g.text}
                      </div>
                    ))}
                  </div>
                </div>

                {/* BOTTOM ACTION BUTTONS */}
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button className="btn btn-primary" onClick={() => alert("Learning session launched! Open Docker Module 1 to begin.")}>
                    Start Today's Learning
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveSubTab('mentors')}>
                    View Mentor Recommendations
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveSubTab('graph')}>
                    Explore Career Intelligence Graph
                  </button>
                </div>

              </div>

              {/* Right Section: 30% Study Widget info */}
              <div>
                <div className="rm-aside-study-card">
                  <span className="rm-study-header">📅 Today's Learning Agenda</span>
                  
                  <div className="rm-study-goal-box">
                    <span className="rm-study-goal-title">Today's Goal</span>
                    <p className="rm-study-goal-val" style={{ margin: 0 }}>Complete Docker Module 1</p>
                  </div>

                  <div className="rm-study-stats-list">
                    <div className="rm-study-stat-row">
                      <span className="rm-study-stat-lbl">Study Time</span>
                      <span className="rm-study-stat-val">2 Hours Remaining</span>
                    </div>

                    <div className="rm-study-stat-row">
                      <span className="rm-study-stat-lbl">Current Streak</span>
                      <span className="rm-study-stat-val" style={{ color: 'var(--accent-color)' }}>🔥 12 Days</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="rm-study-stat-row">
                        <span className="rm-study-stat-lbl">Weekly Progress</span>
                        <span className="rm-study-stat-val">35%</span>
                      </div>
                      <div className="cc-metric-bar"><div className="cc-metric-fill" style={{ width: '35%', backgroundColor: 'var(--accent-color)' }}></div></div>
                    </div>
                  </div>

                  <div className="rm-study-quote-box">
                    "Small improvements every day lead to remarkable career growth."
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ==========================================================================
             SUB-TAB: Mentor Network (listing)
             ========================================================================== */}
          {activeSubTab === 'mentors' && (
            <div>
              <div className="panel-header">
                <h1 className="panel-title">Alumni Mentor Matches</h1>
                <p className="panel-subtitle">Direct mock screens and technical career audits with college graduates currently active at top-tier firms.</p>
              </div>

              <div className="mentors-view-grid">
                <div className="mentor-profile-card" style={{ padding: '20px' }}>
                  <div className="mentor-profile-header">
                    <div className="dash-profile-circle" style={{ width: '48px', height: '48px', fontSize: '16px', background: '#5B5BD6', color: '#FFF' }}>LA</div>
                    <div className="mentor-profile-info">
                      <span className="mentor-profile-name" style={{ fontSize: '14px' }}>Liam Anderson</span>
                      <span className="mentor-profile-tagline" style={{ fontSize: '11px' }}>Software Engineer @ Apple</span>
                    </div>
                  </div>
                  <div className="mentor-profile-badges" style={{ margin: '8px 0 16px' }}>
                    <span className="mentor-profile-badge">Stanford '23</span>
                    <span className="mentor-profile-badge">macOS Systems</span>
                  </div>
                  <button 
                    className="mentor-profile-action"
                    disabled={bookedMentors.liam}
                    onClick={() => handleBookMentor('liam', 'Liam Anderson')}
                  >
                    {bookedMentors.liam ? "✓ Session Booked" : "Schedule Mock Interview"}
                  </button>
                </div>

                <div className="mentor-profile-card" style={{ padding: '20px' }}>
                  <div className="mentor-profile-header">
                    <div className="dash-profile-circle" style={{ width: '48px', height: '48px', fontSize: '16px', background: '#8B5CF6', color: '#FFF' }}>MC</div>
                    <div className="mentor-profile-info">
                      <span className="mentor-profile-name" style={{ fontSize: '14px' }}>Maya Patel</span>
                      <span className="mentor-profile-tagline" style={{ fontSize: '11px' }}>Product Designer @ Vercel</span>
                    </div>
                  </div>
                  <div className="mentor-profile-badges" style={{ margin: '8px 0 16px' }}>
                    <span className="mentor-profile-badge">Stanford '22</span>
                    <span className="mentor-profile-badge">Next.js UX</span>
                  </div>
                  <button 
                    className="mentor-profile-action"
                    disabled={bookedMentors.maya}
                    onClick={() => handleBookMentor('maya', 'Maya Patel')}
                  >
                    {bookedMentors.maya ? "✓ Session Booked" : "Schedule UX Audit"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================================
             SUB-TAB: Internships (matching list)
             ========================================================================== */}
          {activeSubTab === 'jobs' && (
            <div>
              <div className="panel-header">
                <h1 className="panel-title">Precision Internship Finder</h1>
                <p className="panel-subtitle">Live internship opportunities from vetted tech firms matching your career roadmap and verified skills.</p>
              </div>

              <div className="jobs-view-list">
                <div className="jobs-view-item">
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-color)' }}>Frontend Infrastructure Intern</h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Linear • SF Bay Area (Hybrid)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--success-color)' }}>98% Compatibility</span>
                    <button 
                      className="btn btn-primary" 
                      style={{ fontSize: '12px', padding: '8px 16px' }}
                      onClick={() => handleApplyJob('linear', 'Linear')}
                      disabled={appliedJobs.linear === 'applied' || appliedJobs.linear === 'applying'}
                    >
                      {appliedJobs.linear === 'applying' ? "Applying..." : appliedJobs.linear === 'applied' ? "✓ Applied" : "Quick Apply"}
                    </button>
                  </div>
                </div>

                <div className="jobs-view-item">
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-color)' }}>Core Platform Engineering Intern</h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Stripe • Remote</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--success-color)' }}>93% Compatibility</span>
                    <button 
                      className="btn btn-primary" 
                      style={{ fontSize: '12px', padding: '8px 16px' }}
                      onClick={() => handleApplyJob('stripe', 'Stripe')}
                      disabled={appliedJobs.stripe === 'applied' || appliedJobs.stripe === 'applying'}
                    >
                      {appliedJobs.stripe === 'applying' ? "Applying..." : appliedJobs.stripe === 'applied' ? "✓ Applied" : "Quick Apply"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================================
             SUB-TAB: Career Intelligence Graph (interactive network canvas)
             ========================================================================== */}
          {activeSubTab === 'graph' && (
            <div className="cig-container">
              {/* TOP HEADER */}
              <div className="cig-header-bar">
                <div className="cig-header-top">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <h1 className="panel-title" style={{ margin: 0 }}>Career Intelligence Graph</h1>
                    <p className="panel-subtitle" style={{ margin: 0 }}>Explore how your skills, projects, mentors, companies, and career goals are intelligently connected.</p>
                  </div>
                  <div className="cig-search-box">
                    <span>🔍</span>
                    <input 
                      type="text" 
                      placeholder="Search skill, company, mentor..." 
                      value={graphSearchQuery}
                      onChange={(e) => setGraphSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="cig-filters-row">
                  <span className="cig-filter-label">Node Type Filter</span>
                  <div className="cig-filters-list">
                    {Object.keys(visibleTypes).map((type) => {
                      const labelMap = {
                        skill: 'Skills',
                        project: 'Projects',
                        mentor: 'Mentors',
                        company: 'Companies',
                        cert: 'Certifications',
                        goal: 'Career Goals',
                        internship: 'Internships',
                        scholarship: 'Scholarships'
                      };
                      return (
                        <button 
                          key={type}
                          className={`cig-filter-chip ${visibleTypes[type] ? 'active' : ''}`}
                          onClick={() => setVisibleTypes(prev => ({ ...prev, [type]: !prev[type] }))}
                        >
                          {labelMap[type]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* TOP INSIGHT CARD */}
              <div className="cig-summary-card">
                <div className="cig-summary-left">
                  <span className="cig-summary-title">💡 Career Intelligence Summary</span>
                  <p className="cig-summary-text">
                    Your strongest career path is <strong>Backend Software Engineering</strong>. Your profile has strong Java and Spring Boot skills. Learning Docker and AWS will significantly improve your opportunities for product-based companies.
                  </p>
                </div>
                <div className="cig-summary-right">
                  <span className="cig-readiness-val">89%</span>
                  <span className="cig-readiness-lbl">Career Readiness</span>
                </div>
              </div>

              {/* MAIN GRAPH SPLIT SCREEN */}
              <div className={`cig-split-layout ${selectedGraphNode ? 'with-details' : ''}`}>
                
                {/* Left Side: Drag/Pan Canvas Viewport */}
                <div 
                  className="cig-canvas-box"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  <div 
                    className="cig-viewport"
                    style={{
                      transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoomScale})`
                    }}
                  >
                    {/* SVG connection lines */}
                    <svg className="cig-svg-canvas">
                      {graphEdges.map((edge, idx) => {
                        const fromNode = nodes.find(n => n.id === edge.from);
                        const toNode = nodes.find(n => n.id === edge.to);
                        if (!fromNode || !toNode) return null;

                        // Check visibility of both nodes
                        if (!isNodeVisible(fromNode) || !isNodeVisible(toNode)) return null;

                        const isHighlighted = selectedGraphNode && 
                          (selectedGraphNode.id === edge.from || selectedGraphNode.id === edge.to);

                        // Highlight paths from Java -> SpringBoot -> Banking -> Docker -> AWS
                        const flowPaths = [
                          ['Java', 'SpringBoot'],
                          ['SpringBoot', 'Banking'],
                          ['Banking', 'Docker'],
                          ['Docker', 'AWS'],
                          ['AWS', 'AWSCert'],
                          ['AWSCert', 'AWSScholarship']
                        ];
                        const isFlow = flowPaths.some(p => p[0] === edge.from && p[1] === edge.to);

                        return (
                          <line 
                            key={idx}
                            x1={fromNode.x}
                            y1={fromNode.y}
                            x2={toNode.x}
                            y2={toNode.y}
                            className={`cig-line ${isHighlighted ? 'highlighted' : isFlow ? 'flow' : ''}`}
                          />
                        );
                      })}
                    </svg>

                    {/* Nodes */}
                    {nodes.map((node) => {
                      if (!isNodeVisible(node)) return null;

                      // Determine Node style classes
                      const colorMap = {
                        student: 'center-student',
                        skill: 'cig-node-green',
                        company: 'cig-node-blue',
                        mentor: 'cig-node-purple',
                        growth: 'cig-node-orange',
                        cert: 'cig-node-yellow',
                        project: 'cig-node-pink',
                        goal: 'cig-node-teal',
                        internship: 'cig-node-gray',
                        scholarship: 'cig-node-light-orange'
                      };

                      const isSelected = selectedGraphNode && selectedGraphNode.id === node.id;

                      return (
                        <div 
                          key={node.id}
                          className={`cig-node ${colorMap[node.type] || ''} ${isSelected ? 'active-clicked' : ''}`}
                          style={{ left: `${node.x}px`, top: `${node.y}px` }}
                          onClick={(e) => {
                            e.stopPropagation(); // Avoid canvas triggers
                            setSelectedGraphNode(node);
                          }}
                        >
                          <span className="cig-node-dot"></span>
                          <span>{node.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Zoom Action controls overlays */}
                  <div className="cig-zoom-controls" onMouseDown={e => e.stopPropagation()}>
                    <button className="cig-zoom-btn" onClick={() => setZoomScale(prev => Math.min(2.0, prev + 0.15))}>＋</button>
                    <button className="cig-zoom-btn" onClick={() => setZoomScale(prev => Math.max(0.4, prev - 0.15))}>－</button>
                    <button className="cig-zoom-btn" style={{ fontSize: '11px' }} onClick={() => { setPanX(0); setPanY(0); setZoomScale(1); }}>⟲</button>
                  </div>
                </div>

                {/* Right Side: Detail Card panel */}
                {selectedGraphNode && (
                  <div className="cig-detail-aside">
                    <div className="cig-detail-header">
                      <span className="cig-detail-node-name">{selectedGraphNode.label}</span>
                      <button className="cig-detail-close" onClick={() => setSelectedGraphNode(null)}>✕</button>
                    </div>

                    <div className="cig-detail-meta-list">
                      <div className="cig-detail-row">
                        <span className="cig-detail-lbl">Importance Level</span>
                        <span className="cig-detail-val stars">
                          {getNodeDetails(selectedGraphNode.id).importance}
                        </span>
                      </div>

                      <div className="cig-detail-row">
                        <span className="cig-detail-lbl">Used By</span>
                        <span className="cig-detail-val">
                          {getNodeDetails(selectedGraphNode.id).usedBy}
                        </span>
                      </div>

                      <div className="cig-detail-row">
                        <span className="cig-detail-lbl">Related Projects</span>
                        <span className="cig-detail-val">
                          {getNodeDetails(selectedGraphNode.id).relatedProjects}
                        </span>
                      </div>

                      <div className="cig-detail-row">
                        <span className="cig-detail-lbl">Recommended Course</span>
                        <span className="cig-detail-val">
                          {getNodeDetails(selectedGraphNode.id).recommendedCourse}
                        </span>
                      </div>

                      <div className="cig-detail-ai-box">
                        <span className="cig-detail-ai-title">🤖 AI Recommendation</span>
                        <p className="cig-detail-ai-text">
                          {getNodeDetails(selectedGraphNode.id).aiRec}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* BOTTOM SUGGESTION CHECKLIST */}
              <div className="cig-actions-box">
                <h3 className="cig-actions-title">🧠 Recommended Next Actions</h3>
                <div className="cig-actions-grid">
                  <div className="cig-action-card">
                    <span className="cig-action-icon">🐳</span>
                    <span className="cig-action-text">Learn Docker Essentials</span>
                  </div>
                  <div className="cig-action-card">
                    <span className="cig-action-icon">☁️</span>
                    <span className="cig-action-text">Complete AWS Cloud Practitioner</span>
                  </div>
                  <div className="cig-action-card">
                    <span className="cig-action-icon">🤝</span>
                    <span className="cig-action-text">Connect with Rahul Sharma (Google)</span>
                  </div>
                  <div className="cig-action-card">
                    <span className="cig-action-icon">🎯</span>
                    <span className="cig-action-text">Apply for Google STEP Internship</span>
                  </div>
                  <div className="cig-action-card">
                    <span className="cig-action-icon">⚙️</span>
                    <span className="cig-action-text">Build a Spring Boot Microservices Project</span>
                  </div>
                  <div className="cig-action-card">
                    <span className="cig-action-icon">📊</span>
                    <span className="cig-action-text">Practice System Design Scalability</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* RIGHT SIDE FLOATING PANEL: AI Assistant */}
      <aside className={`cc-aside-ai-panel ${!showAiPanel ? 'collapsed' : ''}`}>
        <div className="cc-ai-panel-header">
          <div className="cc-ai-panel-title">
            <span>✨</span> XBridge Advisor
          </div>
          <button className="cc-ai-close-btn" onClick={() => setShowAiPanel(false)}>✕</button>
        </div>

        <div className="cc-ai-panel-body">
          <div className="cc-ai-greeting-box">
            <div className="cc-ai-greeting-title">Hi {profileData?.fullName ? profileData.fullName.split(' ')[0] : 'Rex'} 👋</div>
            <p className="cc-ai-greeting-text">I am your XBridge Career Copilot. Ask me to audit your resume score, match skill checkmarks, or book mocks.</p>
          </div>

          <div style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Quick Prompts
          </div>

          <div className="cc-ai-suggestions-list">
            <button className="cc-ai-suggestion-chip" onClick={() => handleSendChat({ preventDefault: () => {}, target: { value: 'Improve Resume' } }, 'Improve Resume')}>
              <span>Improve Resume</span>
              <span>→</span>
            </button>
            <button className="cc-ai-suggestion-chip" onClick={() => handleSendChat({ preventDefault: () => {}, target: { value: 'Find Mentors' } }, 'Find Mentors')}>
              <span>Find Mentors</span>
              <span>→</span>
            </button>
            <button className="cc-ai-suggestion-chip" onClick={() => handleSendChat({ preventDefault: () => {}, target: { value: 'Recommend Projects' } }, 'Recommend Projects')}>
              <span>Recommend Projects</span>
              <span>→</span>
            </button>
            <button className="cc-ai-suggestion-chip" onClick={() => handleSendChat({ preventDefault: () => {}, target: { value: 'Mock Interview' } }, 'Mock Interview')}>
              <span>Mock Interview</span>
              <span>→</span>
            </button>
          </div>

          {/* Chat message display */}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
            {chatHistory.map((msg, idx) => (
              <div 
                key={idx} 
                style={{ 
                  fontSize: '11px', 
                  padding: '8px 12px', 
                  borderRadius: '8px', 
                  maxWidth: '85%',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.role === 'user' ? 'var(--primary-color)' : '#F3F4F6',
                  color: msg.role === 'user' ? '#FFFFFF' : 'var(--text-color)',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-line',
                  textAlign: 'left'
                }}
              >
                {msg.text}
              </div>
            ))}
          </div>
        </div>

        <form className="cc-ai-panel-footer" onSubmit={handleSendChat}>
          <div className="cc-ai-input-wrapper">
            <input 
              type="text" 
              placeholder="Ask AI Copilot..." 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="cc-ai-send-btn">
              <span>↑</span>
            </button>
          </div>
        </form>
      </aside>

      {/* Floating Toggle trigger icon when AI panel is collapsed */}
      {!showAiPanel && (
        <button className="cc-ai-float-toggle-trigger" onClick={() => setShowAiPanel(true)}>
          ✨
        </button>
      )}
    </div>
  );
}
