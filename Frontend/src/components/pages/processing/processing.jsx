import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './processing.css';

export default function Processing() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0); // 0 to 9

  const tasks = [
    "Reading your profile",
    "Extracting technical skills",
    "Understanding career interests",
    "Building your Career Intelligence Graph",
    "Matching mentors",
    "Finding internships",
    "Identifying skill gaps",
    "Generating AI recommendations",
    "Preparing personalized dashboard"
  ];

  // Advance steps every 750 milliseconds (fits within the 6-8 seconds total duration)
  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex(prev => {
        if (prev < tasks.length) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [tasks.length]);

  // Handle redirect to DNA Onboarding after all tasks complete
  useEffect(() => {
    if (stepIndex >= tasks.length) {
      const runAnalysis = async () => {
        try {
          console.log("Triggering profile analysis on backend...");
          await axios.post('http://localhost:3001/api/profile/analyze');
        } catch (err) {
          console.error("Error triggering profile analysis:", err);
        } finally {
          navigate('/dna');
        }
      };

      const redirectTimer = setTimeout(() => {
        runAnalysis();
      }, 800); // Brief pause at 100% for confirmation
      return () => clearTimeout(redirectTimer);
    }
  }, [stepIndex, navigate, tasks.length]);

  // Calculate percentage
  const progressPercent = Math.min(100, Math.round((stepIndex / tasks.length) * 100));

  // Determine graph nodes states
  const getNodeState = (nodeIdx) => {
    // nodeIdx: 0: Student, 1: Skills, 2: Projects, 3: Mentors, 4: Companies, 5: Opportunities
    const stepToNodeMapping = [
      { active: [0], completedAfter: 0 }, // Student: active on step 0, completed on step 1+
      { active: [1], completedAfter: 1 }, // Skills: active on step 1, completed on 2+
      { active: [2, 3], completedAfter: 3 }, // Projects: active on steps 2-3, completed on 4+
      { active: [4], completedAfter: 4 }, // Mentors: active on step 4, completed on 5+
      { active: [5, 6], completedAfter: 6 }, // Companies: active on steps 5-6, completed on 7+
      { active: [7, 8], completedAfter: 8 }  // Opportunities: active on steps 7-8, completed on 9 (finished)
    ];

    const mapping = stepToNodeMapping[nodeIdx];
    if (mapping.active.includes(stepIndex)) {
      return "active";
    } else if (stepIndex > mapping.completedAfter) {
      return "completed";
    }
    return "";
  };

  return (
    <div className="proc-page-container">
      {/* Background drifting meshes */}
      <div className="proc-bg-mesh"></div>

      {/* LEFT COLUMN: Logo, Titles, Progress bar, & Timeline Task logs (60%) */}
      <div className="proc-left-panel">
        {/* Logo */}
        <div className="proc-logo-wrap" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <div className="proc-logo-icon">N</div>
          <span>XBridge</span>
        </div>

        {/* Heading */}
        <h1>Building Your Career Intelligence</h1>
        
        {/* Subtitle */}
        <p className="proc-subtitle">
          Please wait while XBridge analyzes your profile, identifies your strengths, matches opportunities, and prepares your personalized dashboard.
        </p>

        {/* Progress Section */}
        <div className="proc-progress-wrapper">
          <div className="proc-progress-stats">
            <span>Analyzing Profile Inputs</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="proc-progress-bar-track">
            <div className="proc-progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>

        {/* AI Task List */}
        <div className="proc-tasks-timeline">
          {tasks.map((task, idx) => {
            let taskClass = "";
            let indicator = "";

            if (idx === stepIndex) {
              taskClass = "active";
              indicator = <div className="proc-task-dot-active"></div>;
            } else if (idx < stepIndex) {
              taskClass = "completed";
              indicator = "✓";
            } else {
              indicator = "";
            }

            return (
              <div key={idx} className={`proc-task-step ${taskClass}`}>
                <div className="proc-task-icon-box">
                  {indicator}
                </div>
                <span>{task}</span>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="proc-footer-engine">
          POWERED BY NEXUSAI INTELLIGENCE ENGINE • BETA Fall 2026
        </div>
      </div>

      {/* RIGHT COLUMN: Network Graph visualizer & Dynamic AI Insights (40%) */}
      <div className="proc-right-panel">
        <div className="proc-visuals-container">
          
          {/* Network Graph Box */}
          <div className="proc-graph-box">
            <div className="proc-graph-title">Career Graph Visualizer</div>
            
            <div className="network-vertical-nodes">
              {/* Dynamic SVG connecting line */}
              <svg className="network-connection-svg">
                <line 
                  x1="50%" y1="0" x2="50%" y2="100%" 
                  className={stepIndex > 0 ? "network-svg-line-active" : "network-svg-line"} 
                />
              </svg>

              <div className={`network-node-card ${getNodeState(0)}`}>
                <span className="network-node-dot"></span>
                <span>Student</span>
              </div>

              <div className={`network-node-card ${getNodeState(1)}`}>
                <span className="network-node-dot"></span>
                <span>Skills</span>
              </div>

              <div className={`network-node-card ${getNodeState(2)}`}>
                <span className="network-node-dot"></span>
                <span>Projects</span>
              </div>

              <div className={`network-node-card ${getNodeState(3)}`}>
                <span className="network-node-dot"></span>
                <span>Mentors</span>
              </div>

              <div className={`network-node-card ${getNodeState(4)}`}>
                <span className="network-node-dot"></span>
                <span>Companies</span>
              </div>

              <div className={`network-node-card ${getNodeState(5)}`}>
                <span className="network-node-dot"></span>
                <span>Opportunities</span>
              </div>
            </div>
          </div>

          {/* Dynamic AI Insights panel populated in real-time */}
          <div className="proc-insight-panel-card">
            <div className="proc-insight-header">
              <span>🧠</span>
              <span>AI Engine Insights</span>
            </div>

            <div className="proc-insight-rows">
              {stepIndex >= 1 && (
                <div className="proc-insight-row">
                  <span className="proc-insight-row-label">Detected Student</span>
                  <span className="proc-insight-row-value">Jordan Devereaux (Stanford CS major)</span>
                </div>
              )}

              {stepIndex >= 2 && (
                <div className="proc-insight-row">
                  <span className="proc-insight-row-label">Extracted Skills</span>
                  <span className="proc-insight-row-value detected-skills">Java, React, Spring Boot</span>
                </div>
              )}

              {stepIndex >= 3 && (
                <div className="proc-insight-row">
                  <span className="proc-insight-row-label">Target Goal</span>
                  <span className="proc-insight-row-value">Software Engineer (Backend Focus)</span>
                </div>
              )}

              {stepIndex >= 5 && (
                <div className="proc-insight-row">
                  <span className="proc-insight-row-label">Recommended Mentor</span>
                  <span className="proc-insight-row-value">Rahul Sharma (Google Software Engineer)</span>
                </div>
              )}

              {stepIndex >= 7 && (
                <div className="proc-insight-row">
                  <span className="proc-insight-row-label">Calculated Readiness</span>
                  <span className="proc-insight-row-value readiness-score">82% Match Ratio</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
