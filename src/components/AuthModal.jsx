import React, { useState } from 'react';
import {
  LogIn,
  UserPlus,
  UserCheck,
  ShieldCheck,
  X,
  Repeat,
  CheckCircle2,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import heroPuppyImg from '../assets/hero-puppy.jpg';
import { loginUser, registerUser } from '../engine/authClient.js';

export default function AuthModal({
  isOverlay = false,
  apiAvailable = true,
  onAuthenticated,
  onContinueAsGuest,
  onClose,
}) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        tab === 'register'
          ? await registerUser({ username, displayName, password })
          : await loginUser({ username, password });
      onAuthenticated(user);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const card = (
    <div className="card auth-card">
      <div className="auth-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-shield">CA</div>
          <div>
            <h2 className="card-title" style={{ fontSize: 19 }}>
              {isOverlay ? 'Sign In to California Permit Prep' : 'Start Practicing Now'}
            </h2>
            <p className="card-subtitle">
              Save separate progress per driver, or jump right in as a guest.
            </p>
          </div>
        </div>
        {isOverlay && onClose && (
          <button
            type="button"
            className="auth-close-btn"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="auth-tabs" role="tablist" aria-label="Account mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'login'}
          className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
          onClick={() => {
            setTab('login');
            setError('');
          }}
        >
          <LogIn size={15} /> Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'register'}
          className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
          onClick={() => {
            setTab('register');
            setError('');
          }}
        >
          <UserPlus size={15} /> Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label className="field-label" htmlFor="auth-username">
            Username
          </label>
          <input
            id="auth-username"
            type="text"
            className="auth-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. alex_drives"
            autoComplete="username"
            required
            minLength={3}
            maxLength={24}
          />
        </div>

        {tab === 'register' && (
          <div className="auth-field">
            <label className="field-label" htmlFor="auth-display-name">
              Display Name <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>(optional)</span>
            </label>
            <input
              id="auth-display-name"
              type="text"
              className="auth-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex"
              maxLength={40}
            />
          </div>
        )}

        <div className="auth-field">
          <label className="field-label" htmlFor="auth-password">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            className="auth-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={tab === 'register' ? 'At least 6 characters' : 'Your password'}
            autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={6}
            maxLength={128}
          />
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {!apiAvailable && !error && (
          <div className="auth-notice">
            Running in local preview without the Workers auth API — use <strong>Continue as Guest</strong> below or start with <code>npx wrangler dev</code>.
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={submitting}
        >
          {tab === 'register' ? <UserPlus size={17} /> : <LogIn size={17} />}
          {submitting
            ? tab === 'register'
              ? 'Creating Account...'
              : 'Signing In...'
            : tab === 'register'
              ? 'Create Account & Start'
              : 'Sign In'}
        </button>
      </form>

      {!isOverlay && onContinueAsGuest && (
        <>
          <div className="auth-divider">
            <span>or jump straight in</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            style={{ width: '100%' }}
            onClick={onContinueAsGuest}
          >
            <UserCheck size={17} /> Continue as Guest
          </button>
        </>
      )}

      <div className="auth-privacy-note">
        <ShieldCheck size={15} color="#0f6b4b" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          Your test scores, missed questions, and history stay <strong>100% in this browser’s local storage</strong> — never stored on our server.
        </span>
      </div>
    </div>
  );

  if (isOverlay) {
    return (
      <div className="auth-overlay" role="dialog" aria-modal="true" aria-label="Account sign in">
        {card}
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-landing">
        <section className="auth-hero-panel">
          <div className="auth-hero-photo-wrap">
            <img
              src={heroPuppyImg}
              alt="Cute golden retriever puppy hanging out a car window along the California coast"
              className="auth-hero-photo"
            />
            <div className="auth-hero-badge">
              <Sparkles size={13} />
              <span>2025 CA Driver’s Handbook · 200 Real Rules</span>
            </div>
          </div>

          <div className="auth-hero-copy">
            <h1 className="auth-hero-title">
              Pass your California permit test faster.
            </h1>
            <p className="auth-hero-subtitle">
              <strong>Why test yourself on questions you already know?</strong> We track every
              answer so your missed questions come back more often while the ones you already get
              right stay out of your way.
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit-row">
                <span className="how-step-icon wrong small"><Repeat size={15} /></span>
                <span><strong>Missed questions repeat more</strong> until you prove you know them.</span>
              </div>
              <div className="auth-benefit-row">
                <span className="how-step-icon right small"><CheckCircle2 size={15} /></span>
                <span><strong>Right answers step aside</strong> so you never waste study time.</span>
              </div>
              <div className="auth-benefit-row">
                <span className="how-step-icon track small"><TrendingUp size={15} /></span>
                <span><strong>Graded history &amp; readiness</strong> built for CA’s 38/46 (83%) pass bar.</span>
              </div>
            </div>
          </div>
        </section>

        <div className="auth-form-col">{card}</div>
      </div>
    </div>
  );
}
