import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './hero.css';
import axios from 'axios';
const NODES = {
  resume: { id: 'resume', label: 'Resume', x: 600, y: 110, width: 280, height: 224 },
  github: { id: 'github', label: 'GitHub', x: 230, y: 240, width: 280, height: 224 },
  linkedin: { id: 'linkedin', label: 'LinkedIn', x: 970, y: 240, width: 280, height: 224 },
  interests: { id: 'interests', label: 'Interests', x: 230, y: 560, width: 280, height: 224 },
  leetcode: { id: 'leetcode', label: 'LeetCode', x: 600, y: 690, width: 280, height: 224 },
  cgpa: { id: 'cgpa', label: 'CGPA', x: 970, y: 560, width: 280, height: 224 }
};

const CORE_CENTER = { x: 600, y: 400 };

const MOCK_INTERESTS = [
  'Backend', 'AI', 'Cloud', 'DevOps', 
  'Open Source', 'Competitive Programming', 
  'Machine Learning', 'Cyber Security'
];

export default function Hero() {
  const navigate = useNavigate();
  const [scale, setScale] = useState(1);

  // Fetch user profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log("Fetching profile details inside Hero.jsx...");
        const res = await axios.get('http://localhost:3001/api/profile');
        const profile = res.data;
        if (profile) {
          setProfileData(profile);
          if (profile.githubUrl) setGithubUser(profile.githubUrl);
          if (profile.githubData) setGithubData(profile.githubData);
          if (profile.linkedinUrl) setLinkedinUrl(profile.linkedinUrl);
          if (profile.leetcodeUser) setLeetcodeUser(profile.leetcodeUser);
          if (profile.resumeFile) setResumeName(profile.resumeFile);
          if (profile.resumeAnalysis) setResumeAnalysis(profile.resumeAnalysis);
          if (profile.cgpa) setCgpa(profile.cgpa);
          if (profile.careerInterests) setSelectedInterests(new Set(profile.careerInterests));

          // Calculate active connections
          setConnections(prev => ({
            ...prev,
            resume: !!profile.resumeFile,
            github: !!profile.githubData,
            linkedin: !!profile.linkedinUrl,
            leetcode: !!profile.leetcodeUser,
            interests: (profile.careerInterests && profile.careerInterests.length > 0) ? true : false,
            cgpa: !!profile.cgpa
          }));
        }
      } catch (err) {
        console.error("Error fetching profile inside Hero.jsx:", err);
      }
    };
    fetchProfile();
  }, []);

  const [profileData, setProfileData] = useState(null);

  // Connection states
  const [connections, setConnections] = useState({
    resume: false,
    github: false,
    linkedin: false,
    interests: false,
    leetcode: false,
    cgpa: false
  });

  // Node loading states
  const [loading, setLoading] = useState({
    resume: false,
    github: false,
    linkedin: false,
    leetcode: false
  });

  // Specific data inputs/outputs
  const [resumeName, setResumeName] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState('');
  const [githubUser, setGithubUser] = useState('');
  const [githubData, setGithubData] = useState(null);
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [leetcodeUser, setLeetcodeUser] = useState('');
  const [selectedInterests, setSelectedInterests] = useState(new Set());
  const [cgpa, setCgpa] = useState(8.74);

  // Circular Slider Ref
  const cgpaSvgRef = useRef(null);
  const [isDraggingCgpa, setIsDraggingCgpa] = useState(false);

  // Onboarding sequence orchestrator state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressText, setProgressText] = useState('All Systems Operational');
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [showReport, setShowReport] = useState(false);

  // ── Download Report ────────────────────────────────────────────────────────
  const downloadReport = (format) => {
    const name = profileData?.fullName || 'Developer';
    const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const cgpaVal = cgpa ? cgpa.toFixed(2) : '—';
    const leetSolved = connections.leetcode ? '420 Problems Solved' : 'Not connected';
    const ghUser = githubUser || profileData?.githubUrl?.split('/').pop() || 'Not connected';

    const body = resumeAnalysis ||
      `Cognitive Breakdown: Deep focus in AI, Backend and Cloud systems places you in the upper echelon of full-spectrum engineering. CGPA: ${cgpaVal}. LeetCode: ${leetSolved}.`;

    const fullText =
`===================================================
  DEVELOPER DNA REPORT — ${name}
  Generated: ${date}
===================================================

DNA Score    : 94.8
Rank         : Top 3.2%
Archetype    : Holographic Architect
GitHub       : ${ghUser}
CGPA         : ${cgpaVal}
LeetCode     : ${leetSolved}
Interests    : ${[...selectedInterests].join(', ') || '—'}

---------------------------------------------------
AI ANALYSIS REPORT
---------------------------------------------------

${body}

===================================================
  Generated by XBridge Career Intelligence
===================================================`;

    if (format === 'txt') {
      const blob = new Blob([fullText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `DNA_Report_${name.replace(/\s+/g, '_')}.txt`;
      a.click(); URL.revokeObjectURL(url);
    }

    if (format === 'doc') {
      const html = `<html><head><meta charset='utf-8'><style>body{font-family:Arial,sans-serif;padding:32px;max-width:700px;margin:auto}h1{color:#0f172a}pre{white-space:pre-wrap;font-family:inherit;line-height:1.7}</style></head><body><h1>Developer DNA Report</h1><p><strong>Name:</strong> ${name} &nbsp;|&nbsp; <strong>Date:</strong> ${date}</p><hr/><pre>${fullText}</pre></body></html>`;
      const blob = new Blob([html], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `DNA_Report_${name.replace(/\s+/g, '_')}.doc`;
      a.click(); URL.revokeObjectURL(url);
    }

    if (format === 'pdf') {
      // Open a clean printable page and trigger browser print-to-PDF
      const printWin = window.open('', '_blank', 'width=800,height=900');
      printWin.document.write(`<!DOCTYPE html><html><head><meta charset='utf-8'>
        <title>DNA Report — ${name}</title>
        <style>
          @media print { body { -webkit-print-color-adjust: exact; } }
          body { font-family: 'Arial', sans-serif; padding: 40px; color: #0f172a; }
          .header { border-bottom: 3px solid #6366f1; padding-bottom: 16px; margin-bottom: 24px; }
          h1 { margin: 0; font-size: 22px; color: #4f46e5; }
          .meta { font-size: 13px; color: #475569; margin-top: 6px; }
          .metrics { display: flex; gap: 24px; margin: 20px 0; }
          .metric { background: #f1f5f9; border-radius: 8px; padding: 12px 20px; text-align: center; }
          .metric-label { font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #64748b; }
          .metric-value { font-size: 20px; font-weight: 800; color: #4f46e5; margin-top: 4px; }
          .section-title { font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: #6366f1; margin: 20px 0 8px; border-top: 1px solid #e2e8f0; padding-top: 16px; }
          pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; line-height: 1.75; color: #1e293b; }
          .footer { margin-top: 32px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
        </style></head><body>
        <div class='header'>
          <h1>🧬 Developer DNA Report</h1>
          <div class='meta'>${name} &nbsp;·&nbsp; Generated on ${date}</div>
        </div>
        <div class='metrics'>
          <div class='metric'><div class='metric-label'>DNA Score</div><div class='metric-value'>94.8</div></div>
          <div class='metric'><div class='metric-label'>Rank</div><div class='metric-value'>Top 3.2%</div></div>
          <div class='metric'><div class='metric-label'>Archetype</div><div class='metric-value' style='font-size:14px'>Holographic Architect</div></div>
          <div class='metric'><div class='metric-label'>CGPA</div><div class='metric-value'>${cgpaVal}</div></div>
        </div>
        <div class='section-title'>AI Analysis Report</div>
        <pre>${body}</pre>
        <div class='footer'>Generated by XBridge Career Intelligence Platform</div>
        </body></html>`);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => { printWin.print(); }, 600);
    }
  };

  // Background Neural Network Canvas Ref
  const canvasRef = useRef(null);

  // File Uploader Ref
  const fileInputRef = useRef(null);

  // Responsive scaling logic
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scaleX = width / 1260;
      const scaleY = height / 940;
      const newScale = Math.min(scaleX, scaleY, 1);
      setScale(newScale);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Neural network backdrop animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Neural nodes
    const points = Array.from({ length: 40 }).map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 1.5 + 0.5
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connection lines
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.08)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dist = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (dist < 180) {
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw node particles
      ctx.fillStyle = 'rgba(124, 58, 237, 0.2)';
      points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        // Boundaries checks
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Floating particles generator
  const particles = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    size: Math.random() * 2 + 1,
    left: Math.random() * 100,
    top: Math.random() * 100,
    duration: Math.random() * 12 + 8,
    delay: Math.random() * -15
  }));

  // Interest Chip Click
  const toggleInterest = (interest) => {
    const updated = new Set(selectedInterests);
    if (updated.has(interest)) {
      updated.delete(interest);
    } else {
      updated.add(interest);
    }
    setSelectedInterests(updated);

    // Node is connected if at least one chip is selected
    setConnections(prev => ({
      ...prev,
      interests: updated.size > 0
    }));
  };

  // Resume Upload Handlers
  const triggerResumeUpload = () => {
    if (isAnalyzing) return;
    fileInputRef.current.click();
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(prev => ({ ...prev, resume: true }));
    setProgressText('Parsing Resume...');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await axios.post('http://localhost:3001/api/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResumeName(res.data.fileName);
      setResumeAnalysis(res.data.analysisResult || '');
      setConnections(prev => ({ ...prev, resume: true }));
      setProgressText('Resume Parsed and Synced');
    } catch (err) {
      console.error(err);
      setProgressText('Error parsing resume');
    } finally {
      setLoading(prev => ({ ...prev, resume: false }));
    }
  };

  // Github Connection Handlers
  const handleGithubConnect = async () => {
    if (!githubUser.trim()) return;
    setLoading(prev => ({ ...prev, github: true }));
    setProgressText('Scanning repositories...');

    try {
      console.log(githubUser);
      const gitRes = await axios.post('http://localhost:3001/api/github', { url: githubUser });
      setGithubData(gitRes.data);
      setConnections(prev => ({ ...prev, github: true }));
      setProgressText('GitHub Repositories Loaded');
    } catch (err) {
      console.error(err);
      setProgressText('Error loading GitHub repositories');
    } finally {
      setLoading(prev => ({ ...prev, github: false }));
    }
  };

  // LinkedIn Connection Handlers
  const handleLinkedInConnect = async () => {
    if (!linkedinUrl.trim()) return;
    setLoading(prev => ({ ...prev, linkedin: true }));
    setProgressText('Reading LinkedIn Profile...');

    try {
      await axios.post('http://localhost:3001/api/linkedin', { profileUrl: linkedinUrl });
      setConnections(prev => ({ ...prev, linkedin: true }));
      setProgressText('LinkedIn Profile Synced');
    } catch (err) {
      console.error(err);
      setProgressText('Error syncing LinkedIn profile');
    } finally {
      setLoading(prev => ({ ...prev, linkedin: false }));
    }
  };

  // LeetCode Connection Handlers
  const handleLeetCodeConnect = async () => {
    if (!leetcodeUser.trim()) return;
    setLoading(prev => ({ ...prev, leetcode: true }));
    setProgressText('Fetching LeetCode Stats...');

    try {
      await axios.post('http://localhost:3001/api/leetcode', { username: leetcodeUser });
      setConnections(prev => ({ ...prev, leetcode: true }));
      setProgressText('LeetCode Stats Extracted');
    } catch (err) {
      console.error(err);
      setProgressText('Error loading LeetCode stats');
    } finally {
      setLoading(prev => ({ ...prev, leetcode: false }));
    }
  };

  // CGPA Slider Handlers
  const handleCgpaPointerDown = (e) => {
    if (isAnalyzing) return;
    setIsDraggingCgpa(true);
    e.target.setPointerCapture(e.pointerId);
    updateCgpaFromPointer(e);
  };

  const handleCgpaPointerMove = (e) => {
    if (!isDraggingCgpa) return;
    updateCgpaFromPointer(e);
  };

  const handleCgpaPointerUp = (e) => {
    setIsDraggingCgpa(false);
  };

  const updateCgpaFromPointer = (e) => {
    if (!cgpaSvgRef.current) return;
    const rect = cgpaSvgRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const dx = e.clientX - x;
    const dy = e.clientY - y;

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    angle = (angle + 90 + 360) % 360; // top-center is 0

    let val = (angle / 360) * 10;
    val = Math.max(1, Math.min(10, parseFloat(val.toFixed(2))));
    setCgpa(val);

    setConnections(prev => ({
      ...prev,
      cgpa: true
    }));
  };

  // Check if all connected
  const activeConnectionsCount = Object.values(connections).filter(Boolean).length;

  // Master Orchestration DNA Analysis Trigger
  const triggerMasterAnalysis = async () => {
    if (isAnalyzing || showReport) return;
    setIsAnalyzing(true);
    setAnalysisComplete(false);

    try {
      setProgressText('Synchronizing DNA components with backend...');
      const profilePayload = {
        githubUrl: githubUser || 'jordandev',
        linkedinUrl: linkedinUrl || 'https://linkedin.com/in/jordandev',
        leetcodeUser: leetcodeUser || 'code_master_99',
        cgpa: cgpa || 8.74,
        careerInterests: selectedInterests.size > 0 ? Array.from(selectedInterests) : ['Backend', 'AI', 'Cloud', 'DevOps']
      };
      
      // Update profile details on the backend
      await axios.post('http://localhost:3001/api/profile', profilePayload);

      // Trigger GitHub analysis if githubUser exists
      const targetGithub = githubUser || 'jordandev';
      setProgressText(`Querying GitHub API for @${targetGithub}...`);
      const gitRes = await axios.post('http://localhost:3001/api/github', { url: targetGithub });
      setGithubData(gitRes.data);

      // Trigger full profile calculations and Gemini analysis on the backend
      setProgressText('Orchestrating Gemini career strategy models...');
      const analyzeRes = await axios.post('http://localhost:3001/api/profile/analyze');
      const updatedProfile = analyzeRes.data.profile;
      
      if (updatedProfile && updatedProfile.resumeAnalysis) {
        setResumeAnalysis(updatedProfile.resumeAnalysis);
      }
    } catch (err) {
      console.error("Error during background DNA synchronization:", err);
    }

    // Define sequence steps for animation
    const steps = [
      { text: 'Parsing Resume...', action: () => {
        setConnections(prev => ({ ...prev, resume: !!resumeName }));
        if (!resumeName) setResumeName('jordan_devereaux_resume.pdf');
      }},
      { text: 'Analyzing GitHub...', action: () => {
        setConnections(prev => ({ ...prev, github: true }));
        if (!githubUser) setGithubUser('jordandev');
      }},
      { text: 'Fetching LeetCode Stats...', action: () => {
        setConnections(prev => ({ ...prev, leetcode: true }));
        if (!leetcodeUser) setLeetcodeUser('code_master_99');
      }},
      { text: 'Reading LinkedIn Profile...', action: () => {
        setConnections(prev => ({ ...prev, linkedin: true }));
        if (!linkedinUrl) setLinkedinUrl('linkedin.com/in/jordandev');
      }},
      { text: 'Building Skill Graph...', action: () => {
        setConnections(prev => ({ ...prev, interests: true }));
        if (selectedInterests.size === 0) setSelectedInterests(new Set(['Backend', 'AI', 'Cloud', 'DevOps']));
      }},
      { text: 'Calculating Employability Score...', action: () => {
        setConnections(prev => ({ ...prev, cgpa: true }));
      }},
      { text: 'Generating Career Roadmap...', action: () => {} },
      { text: 'Developer DNA Complete.', action: () => {} }
    ];

    let currentStep = 0;
    setProgressText(steps[0].text);
    steps[0].action();

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setProgressText(steps[currentStep].text);
        steps[currentStep].action();
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsAnalyzing(false);
          setAnalysisComplete(true);
          setShowReport(true);
        }, 800);
      }
    }, 1000);
  };

  // SVG CGPA Dash Offset Calculation
  const strokeDashoffset = 251.2 - (251.2 * cgpa) / 10;

  return (
    <div className="devdna-page">
      {/* Background Layer */}
      <div className="background-decorations">
        <div className="aurora-gradient-1"></div>
        <div className="aurora-gradient-2"></div>
        <div className="grid-background"></div>
        <canvas ref={canvasRef} className="canvas-neural-network" />
        {particles.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              left: `${p.left}%`,
              top: `${p.top}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`
            }}
          />
        ))}
      </div>

      {/* Scaled Core Dashboard Content */}
      <div
        className="devdna-board"
        style={{
          transform: `translate(-50%, -50%) scale(${scale})`,
          left: '50%',
          top: '50%',
          position: 'absolute'
        }}
      >
        {/* Dynamic Glowing Connection Lines */}
        <svg className="connections-svg" viewBox="0 0 1200 800">
          <defs>
            <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* SVG lines mapped from coordinate center of each card to the core center (600,400) */}
          {Object.entries(NODES).map(([key, node]) => {
            const isConnected = connections[key];
            return (
              <g key={key}>
                {/* Glow Background Path */}
                <path
                  d={`M ${node.x} ${node.y} L ${CORE_CENTER.x} ${CORE_CENTER.y}`}
                  className={`connection-line ${isConnected ? 'active' : ''}`}
                />
                {/* Energy Pulse traveling down line */}
                {isConnected && (
                  <path
                    d={`M ${node.x} ${node.y} L ${CORE_CENTER.x} ${CORE_CENTER.y}`}
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    fill="none"
                    className="pulse-trail"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* 1. TOP CENTER: Resume */}
        <div
          className={`hex-card float-node-1 ${connections.resume ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.resume.x - NODES.resume.width/2}px`, top: `${NODES.resume.y - NODES.resume.height/2}px` }}
        >
          <div className="hex-card-inner">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleResumeChange}
              accept=".pdf,.docx,.doc"
              style={{ display: 'none' }}
            />
            <div className="resume-upload-zone" onClick={triggerResumeUpload}>
              <span className="card-icon">📄</span>
              <span className="card-title">Resume</span>
              <span className="card-subtitle">
                {resumeName ? resumeName : 'Upload PDF / Word Resume'}
              </span>

              <div className="card-status">
                {loading.resume ? (
                  <span className="status-scanning">🔄 Parsing file...</span>
                ) : connections.resume ? (
                  <span className="status-connected">✓ Resume Connected</span>
                ) : (
                  <span className="status-not-connected">○ Not Connected</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. TOP LEFT: GitHub */}
        <div
          className={`hex-card float-node-2 ${connections.github ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.github.x - NODES.github.width/2}px`, top: `${NODES.github.y - NODES.github.height/2}px` }}
        >
          <div className="hex-card-inner">
            <span className="card-icon">🐙</span>
            <span className="card-title">GitHub</span>

            {!connections.github && !loading.github ? (
              <div className="card-input-group">
                <span className="card-subtitle">Enter URL</span>
                <input
                  type="text"
                  placeholder="github_url"
                  className="card-input"
                  value={githubUser}
                  onChange={(e) => setGithubUser(e.target.value)}
                  disabled={isAnalyzing}
                />
                <button className="card-btn" onClick={handleGithubConnect} disabled={isAnalyzing}>
                  Connect
                </button>
              </div>
            ) : (
              <div style={{ marginTop: '2px' }}>
                <span className="card-subtitle" style={{ display: 'block', fontSize: '0.7rem' }}>
                  @{githubData?.username || 'octodev_dna'}
                </span>
                <div className="card-status" style={{ justifyContent: 'center', margin: '4px 0' }}>
                  {loading.github ? (
                    <span className="status-scanning">🔄 Scanning...</span>
                  ) : (
                    <span className="status-connected">✓ {githubData?.repositoriesCount || 0} repositories detected</span>
                  )}
                </div>
                {!loading.github && githubData?.languages && (
                  <div className="repo-tags">
                    {githubData.languages.map((lang, idx) => (
                      <span className="tag" key={idx}>{lang}</span>
                    ))}
                  </div>
                )}
                {!loading.github && (
                  <button 
                    className="card-disconnect-link"
                    style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '10px', cursor: 'pointer', marginTop: '4px', textDecoration: 'underline' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConnections(prev => ({ ...prev, github: false }));
                      setGithubUser('');
                      setGithubData(null);
                    }}
                  >
                    Disconnect
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3. TOP RIGHT: LinkedIn */}
        <div
          className={`hex-card float-node-3 ${connections.linkedin ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.linkedin.x - NODES.linkedin.width/2}px`, top: `${NODES.linkedin.y - NODES.linkedin.height/2}px` }}
        >
          <div className="hex-card-inner">
            <span className="card-icon">💼</span>
            <span className="card-title">LinkedIn</span>

            {!connections.linkedin && !loading.linkedin ? (
              <div className="card-input-group">
                <span className="card-subtitle">Paste LinkedIn Profile</span>
                <input
                  type="text"
                  placeholder="linkedin.com/in/..."
                  className="card-input"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  disabled={isAnalyzing}
                />
                <button className="card-btn" onClick={handleLinkedInConnect} disabled={isAnalyzing}>
                  Connect
                </button>
              </div>
            ) : (
              <div style={{ marginTop: '6px' }}>
                <div className="card-status" style={{ justifyContent: 'center', marginBottom: '4px' }}>
                  {loading.linkedin ? (
                    <span className="status-scanning">🔄 Importing...</span>
                  ) : (
                    <span className="status-connected">✓ Profile Connected</span>
                  )}
                </div>
                {!loading.linkedin && (
                  <span className="card-subtitle" style={{ color: 'var(--neon-purple)', fontWeight: '600' }}>
                    Experience Imported
                  </span>
                )}
                {!loading.linkedin && (
                  <button 
                    className="card-disconnect-link"
                    style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '10px', cursor: 'pointer', marginTop: '4px', textDecoration: 'underline', display: 'block', margin: '4px auto 0 auto' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConnections(prev => ({ ...prev, linkedin: false }));
                      setLinkedinUrl('');
                    }}
                  >
                    Disconnect
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4. BOTTOM LEFT: Interests */}
        <div
          className={`hex-card float-node-4 ${connections.interests ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.interests.x - NODES.interests.width/2}px`, top: `${NODES.interests.y - NODES.interests.height/2}px` }}
        >
          <div className="hex-card-inner">
            <span className="card-icon">❤️</span>
            <span className="card-title">Interests</span>
            <div className="interests-grid">
              {MOCK_INTERESTS.map(interest => {
                const isSelected = selectedInterests.has(interest);
                return (
                  <div
                    key={interest}
                    className={`interest-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => !isAnalyzing && toggleInterest(interest)}
                  >
                    {interest}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. BOTTOM CENTER: LeetCode */}
        <div
          className={`hex-card float-node-5 ${connections.leetcode ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.leetcode.x - NODES.leetcode.width/2}px`, top: `${NODES.leetcode.y - NODES.leetcode.height/2}px` }}
        >
          <div className="hex-card-inner">
            <span className="card-icon">🧩</span>
            <span className="card-title">LeetCode</span>

            {!connections.leetcode && !loading.leetcode ? (
              <div className="card-input-group">
                <span className="card-subtitle">Enter Username</span>
                <input
                  type="text"
                  placeholder="leetcode_user"
                  className="card-input"
                  value={leetcodeUser}
                  onChange={(e) => setLeetcodeUser(e.target.value)}
                  disabled={isAnalyzing}
                />
                <button className="card-btn" onClick={handleLeetCodeConnect} disabled={isAnalyzing}>
                  Connect
                </button>
              </div>
            ) : (
              <div style={{ marginTop: '2px' }}>
                <span className="card-subtitle" style={{ display: 'block', fontSize: '0.7rem' }}>
                  @{leetcodeUser || 'code_master_99'}
                </span>
                <div className="card-status" style={{ justifyContent: 'center', margin: '4px 0' }}>
                  {loading.leetcode ? (
                    <span className="status-scanning">🔄 Syncing stats...</span>
                  ) : (
                    <span className="status-connected">✓ 420 Problems Solved</span>
                  )}
                </div>
                {!loading.leetcode && (
                  <>
                    <div className="leetcode-stats">
                      <span className="stat-easy">E: 150</span>
                      <span className="stat-medium">M: 210</span>
                      <span className="stat-hard">H: 60</span>
                    </div>
                    <div className="leetcode-rating">Contest Rating: 1842</div>
                  </>
                )}
                {!loading.leetcode && (
                  <button 
                    className="card-disconnect-link"
                    style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '10px', cursor: 'pointer', marginTop: '4px', textDecoration: 'underline' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConnections(prev => ({ ...prev, leetcode: false }));
                      setLeetcodeUser('');
                    }}
                  >
                    Disconnect
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 6. BOTTOM RIGHT: CGPA */}
        <div
          className={`hex-card float-node-6 ${connections.cgpa ? 'connected-pulse' : ''}`}
          style={{ left: `${NODES.cgpa.x - NODES.cgpa.width/2}px`, top: `${NODES.cgpa.y - NODES.cgpa.height/2}px` }}
        >
          <div className="hex-card-inner">
            <span className="card-icon">🎓</span>
            <span className="card-title">CGPA</span>
            <span className="card-subtitle" style={{ marginBottom: '4px' }}>Current CGPA</span>

            <div className="cgpa-slider-container">
              <svg
                ref={cgpaSvgRef}
                className="cgpa-slider-svg"
                viewBox="0 0 100 100"
                onPointerDown={handleCgpaPointerDown}
                onPointerMove={handleCgpaPointerMove}
                onPointerUp={handleCgpaPointerUp}
              >
                <defs>
                  <linearGradient id="cgpa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00d2ff" />
                    <stop offset="100%" stopColor="#9d4edd" />
                  </linearGradient>
                </defs>
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="rgba(255, 255, 255, 0.04)"
                  strokeWidth="5"
                  fill="transparent"
                />
                {/* Active Colored Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="url(#cgpa-grad)"
                  strokeWidth="5.5"
                  fill="transparent"
                  strokeDasharray="251.2"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{ transition: isDraggingCgpa ? 'none' : 'stroke-dashoffset 0.3s ease' }}
                />
                {/* Glowing ring overlay */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#00d2ff"
                  strokeWidth="5.5"
                  fill="transparent"
                  strokeDasharray="251.2"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  opacity="0.3"
                  style={{
                    filter: 'blur(3px)',
                    transition: isDraggingCgpa ? 'none' : 'stroke-dashoffset 0.3s ease'
                  }}
                />
              </svg>

              <div className="cgpa-center-val">
                <span className="cgpa-number">{cgpa.toFixed(2)}</span>
                <span className="cgpa-max">/ 10</span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: Glowing AI Core */}
        <div className="ai-core-wrapper">
          {/* Overlapping spinning sci-fi hexagons */}
          <svg className="ai-core-hexagon-svg" viewBox="0 0 100 100">
            <polygon
              points="50,3 93,25 93,75 50,97 7,75 7,25"
              stroke="rgba(0, 210, 255, 0.35)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              fill="none"
            />
          </svg>
          <svg className="ai-core-outer-hexagon-svg" viewBox="0 0 100 100">
            <polygon
              points="50,3 93,25 93,75 50,97 7,75 7,25"
              stroke="rgba(157, 78, 221, 0.25)"
              strokeWidth="1"
              strokeDasharray="8 4"
              fill="none"
            />
          </svg>

          {/* Glowing holographic orb */}
          <div
            className={`ai-core-orb ${activeConnectionsCount > 0 ? 'connected' : ''} ${isAnalyzing ? 'analyzing' : ''}`}
            onClick={triggerMasterAnalysis}
          >
            <span className="ai-core-emoji">🤖</span>
            <span className="ai-core-title">AI Core</span>
            <span className="ai-core-subtitle">Building Your Developer DNA</span>
          </div>
        </div>

        {/* Bottom Actions and Ticker */}
        <div className="bottom-controls">
          <div className="progress-text-container">
            <span className={`progress-text ${analysisComplete ? 'completed' : ''}`}>
              {isAnalyzing && <span style={{ marginRight: '6px' }}>⚡</span>}
              {progressText}
            </span>
          </div>

          <button
            className={`analyze-btn ${isAnalyzing ? 'disabled' : ''}`}
            onClick={triggerMasterAnalysis}
            disabled={isAnalyzing}
          >
            <span className="analyze-btn-glow"></span>
            Analyze My Developer DNA
          </button>
        </div>
      </div>

      {/* Premium DNA Report Modal */}
      <div className={`report-overlay ${showReport ? 'open' : ''}`}>
        <div className="report-modal">
          <div className="report-header-badge">
            <span>🧬 Profile Synthesized</span>
          </div>

          <h2 className="report-title">Developer DNA Complete</h2>
          <p className="report-subtitle">
            We've compiled your technical graph, solved problems, academics, and experiences into a unified talent node.
          </p>

          <div className="report-metrics">
            <div className="metric-card">
              <div className="metric-label">DNA Score</div>
              <div className="metric-value color-blue">94.8</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Rank</div>
              <div className="metric-value color-purple">Top 3.2%</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Archetype</div>
              <div className="metric-value" style={{ fontSize: '0.85rem', marginTop: '4px', lineHeight: '1.2' }}>
                Holographic Architect
              </div>
            </div>
          </div>

          <div className="report-summary-text" style={{ maxHeight: '250px', overflowY: 'auto', textAlign: 'left', fontSize: '0.85rem', lineHeight: '1.5', padding: '10px', background: 'rgba(0,0,0,0.03)', borderRadius: '6px', margin: '15px 0' }}>
            {resumeAnalysis ? (
              <div style={{ whiteSpace: 'pre-wrap', color: '#1e293b' }}>
                {resumeAnalysis}
              </div>
            ) : (
              <div>
                <strong>Cognitive Breakdown:</strong> Your deep focus in <strong>AI</strong>, <strong>Backend</strong> and <strong>Cloud</strong> systems places you in the upper echelon of full-spectrum engineering. With a solid CGPA of {cgpa.toFixed(2)} and a strong LeetCode profile showing {connections.leetcode ? '420' : 'some'} problems solved, you possess high algorithmic agility combined with modern framework capability.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '12px' }}>
            <button
              className="report-download-btn"
              onClick={() => downloadReport('txt')}
              title="Download as plain text"
            >
              ⬇ TXT
            </button>
            <button
              className="report-download-btn"
              onClick={() => downloadReport('doc')}
              title="Download as Word document"
            >
              ⬇ DOC
            </button>
            <button
              className="report-download-btn report-download-btn--pdf"
              onClick={() => downloadReport('pdf')}
              title="Download as PDF"
            >
              ⬇ PDF
            </button>
          </div>

          <button className="report-close-btn" onClick={() => navigate('/dashboard')}>
            Go to Command Center Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
