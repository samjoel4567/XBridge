import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Handle Login Form Submit
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Dummy empty checks
    if (!email.trim() || !password.trim()) {
      setError('Please fill in both email and password fields.');
      return;
    }

    // Checking for demo account or simply passing to onboarding for demonstration purposes
    if (email === 'demo@nexusai.com' && password === 'demo123') {
      navigate('/onboarding');
    } else {
      // Allow any non-empty inputs to login, but notify if they want the exact demo experience
      navigate('/onboarding');
    }
  };

  // Pre-fill demo credentials
  const fillDemoCredentials = () => {
    setEmail('demo@nexusai.com');
    setPassword('demo123');
    setError('');
  };

  return (
    <div className="login-page-container">
      {/* LEFT SIDE: Login Form (60%) */}
      <div className="login-left-side">
        <div className="login-left-mesh"></div>
        
        <div className="login-card">
          {/* Logo */}
          <div className="login-logo" onClick={() => navigate('/')}>
            <div className="login-logo-icon">N</div>
            <span>XBridge</span>
          </div>

          {/* Heading */}
          <div className="login-header-text">
            <h1>Welcome Back</h1>
            <p>Sign in to continue your AI-powered career journey.</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="login-error-alert">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form className="login-form" onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <input 
                  type="email" 
                  id="email" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input 
                  type="password" 
                  id="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-extras">
              <label className="remember-me">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a 
                href="#" 
                className="forgot-password-link" 
                onClick={(e) => { e.preventDefault(); alert('Password reset link sent to registered email.'); }}
              >
                Forgot Password?
              </a>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Login</button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => navigate('/signup')}
              >
                Create Account
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="login-divider">OR</div>

          {/* Social Sign In Placeholders */}
          <div className="social-login-grid">
            <button className="social-login-btn" type="button" onClick={() => navigate('/onboarding')}>
              {/* Google Icon SVG */}
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.65l3.15-3.15C17.45 1.84 14.97 1 12 1 7.35 1 3.4 3.65 1.5 7.5l3.77 2.92C6.16 7.42 8.87 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.44c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-2 3.73-4.94 3.73-8.6z" />
                <path fill="#FBBC05" d="M5.27 14.18c-.23-.69-.36-1.43-.36-2.18s.13-1.49.36-2.18L1.5 6.9C.54 8.81 0 10.96 0 13.18c0 2.22.54 4.37 1.5 6.28l3.77-2.92c-.23-.69-.36-1.43-.36-2.18z" strokeLinecap="round" />
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.92l-3.7-2.87c-1.03.69-2.35 1.11-4.26 1.11-3.13 0-5.84-2.38-6.78-5.38L1.5 15.86C3.4 19.7 7.35 23 12 23z" />
              </svg>
              Google
            </button>
            <button className="social-login-btn" type="button" onClick={() => navigate('/onboarding')}>
              {/* GitHub Icon SVG */}
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.11.82-.26.82-.577v-2.234c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22v3.293c0 .319.22.694.825.576C20.565 21.795 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              GitHub
            </button>
          </div>

          {/* Demo Details notice badge */}
          <div className="demo-badge-info">
            💡 <strong>Demo Credentials:</strong><br />
            Email: <span style={{ fontFamily: 'monospace' }}>demo@nexusai.com</span><br />
            Password: <span style={{ fontFamily: 'monospace' }}>demo123</span><br />
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); fillDemoCredentials(); }} 
              style={{ color: 'var(--primary-color)', fontWeight: 'bold', textDecoration: 'underline', marginTop: '4px', display: 'inline-block' }}
            >
              Autofill Demo Credentials
            </a>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Mock Dashboard (40%) */}
      <div className="login-right-side">
        <div className="login-right-mesh"></div>

        <div className="login-mock-dash login-dash-float-1">
          {/* Dashboard Header */}
          <div className="mini-header">
            <div className="mini-user">
              <div className="mini-avatar">SA</div>
              <div className="mini-user-info">
                <span className="mini-username">Jordan Devereaux</span>
                <span style={{ fontSize: '8px', color: 'var(--text-secondary)' }}>CS Major</span>
              </div>
            </div>
            <span className="mini-score-label">Resume: 91%</span>
          </div>

          {/* Placement Readiness */}
          <div className="mini-card login-dash-float-2">
            <div className="mini-card-header">
              <span>Placement Readiness</span>
              <span>88%</span>
            </div>
            <div className="mini-skill-track" style={{ height: '5px' }}>
              <div className="mini-skill-fill" style={{ width: '88%', background: 'linear-gradient(90deg, var(--primary-color), var(--accent-color))' }}></div>
            </div>
            <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              ✓ Complete: Live Mock Screens
            </div>
          </div>

          {/* Skill Progress */}
          <div className="mini-card">
            <div className="mini-section-title">Skill Progress</div>
            
            <div className="mini-skill-row">
              <div className="mini-skill-info">
                <span className="mini-skill-name">System Design</span>
                <span className="mini-skill-pct">85%</span>
              </div>
              <div className="mini-skill-track">
                <div className="mini-skill-fill" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div className="mini-skill-row">
              <div className="mini-skill-info">
                <span className="mini-skill-name">TypeScript & React</span>
                <span className="mini-skill-pct">94%</span>
              </div>
              <div className="mini-skill-track">
                <div className="mini-skill-fill accent" style={{ width: '94%' }}></div>
              </div>
            </div>
          </div>

          {/* Upcoming Interview */}
          <div className="mini-card">
            <div className="mini-section-title">Upcoming Interview</div>
            <div className="mini-interview">
              <div className="mini-int-pic">SM</div>
              <div className="mini-int-info">
                <span className="mini-int-title">Sarah Ma</span>
                <span className="mini-int-sub">Sr. Manager @ Stripe</span>
              </div>
            </div>
            <div style={{ fontSize: '8px', padding: '2px 6px', background: 'rgba(91,91,214,0.08)', color: 'var(--primary-color)', fontWeight: 'bold', display: 'inline-block', borderRadius: '4px', marginTop: '8px' }}>
              Today at 4:30 PM
            </div>
          </div>

          {/* AI Career Suggestions */}
          <div className="mini-card" style={{ borderLeft: '3px solid var(--accent-color)' }}>
            <div className="mini-section-title">AI Career Suggestion</div>
            <div className="mini-list-item">
              Add a Redis caching project to boost database scale ranking for Linear Backend intern role.
            </div>
            <div className="mini-list-item">
              Mentor Available: <strong>Sarah Ma (Stripe)</strong> matches your scale project interest.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
