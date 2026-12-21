import React, { useState } from 'react';
import { LogIn, UserPlus, UserCheck, ShieldCheck, X } from 'lucide-react';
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
            <h1 className="card-title" style={{ fontSize: 20 }}>
              California Permit Prep
            </h1>
            <p className="card-subtitle">
              2025 CA Driver’s Knowledge Test · 200 Handbook Questions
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
            <span>or</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={onContinueAsGuest}
          >
            <UserCheck size={16} /> Continue as Guest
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

  return <div className="auth-page">{card}</div>;
}
