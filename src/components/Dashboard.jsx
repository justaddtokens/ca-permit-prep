import React, { useMemo, useState } from 'react';
import {
  Play,
  ShieldCheck,
  Target,
  Flame,
  BookOpen,
  ChevronRight,
  SlidersHorizontal,
  AlertTriangle,
} from 'lucide-react';
import {
  computeReadiness,
  computeTopicBreakdown,
  getRequiredCorrect,
  getMaxAllowedMisses,
} from '../engine/adaptive.js';
import { TOPICS } from '../data/topics.js';

const PRESET_COUNTS = [10, 20, 30, 46];

export default function Dashboard({
  questions,
  questionStats,
  testHistory,
  preferences,
  onStartTest,
  onUpdatePreferences,
}) {
  const [mode, setMode] = useState(preferences.defaultMode || 'practice');
  const [count, setCount] = useState(preferences.defaultCount || 46);
  const [topicId, setTopicId] = useState('all');
  const [earlyStop, setEarlyStop] = useState(preferences.earlyStop ?? true);

  const readiness = useMemo(
    () => computeReadiness(questions, questionStats, testHistory),
    [questions, questionStats, testHistory]
  );

  const topicBreakdown = useMemo(
    () => computeTopicBreakdown(questions, questionStats),
    [questions, questionStats]
  );

  const weakCount = useMemo(() => {
    return questions.filter((q) => {
      const s = questionStats[q.id];
      return s && (s.flagged || (s.wrong > 0 && s.streak < 3));
    }).length;
  }, [questions, questionStats]);

  const availablePoolSize = useMemo(() => {
    let pool = topicId === 'all' ? questions : questions.filter((q) => q.topic === topicId);
    if (mode === 'weak') {
      pool = pool.filter((q) => {
        const s = questionStats[q.id];
        return s && (s.flagged || (s.wrong > 0 && s.streak < 3));
      });
    }
    return pool.length;
  }, [questions, questionStats, topicId, mode]);

  const effectiveCount = Math.min(Math.max(1, Number(count) || 1), Math.max(1, availablePoolSize));
  const reqCorrect = getRequiredCorrect(effectiveCount);
  const maxMisses = getMaxAllowedMisses(effectiveCount);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'exam') {
      setCount(46);
      setTopicId('all');
    } else if (nextMode === 'weak') {
      setTopicId('all');
      if (weakCount > 0) {
        setCount(Math.min(20, weakCount));
      }
    }
    onUpdatePreferences({ defaultMode: nextMode });
  };

  const handleCountChange = (val) => {
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed)) {
      setCount('');
      return;
    }
    const clamped = Math.max(1, Math.min(questions.length, parsed));
    setCount(clamped);
    onUpdatePreferences({ defaultCount: clamped });
  };

  const handleLaunch = () => {
    if (mode === 'weak' && availablePoolSize === 0) return;
    onUpdatePreferences({
      defaultMode: mode,
      defaultCount: effectiveCount,
      earlyStop,
    });
    onStartTest({
      mode,
      count: effectiveCount,
      topicId,
      earlyStop: mode === 'exam' ? earlyStop : false,
    });
  };

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - readiness.score / 100);
  const ringColor =
    readiness.tone === 'ready'
      ? '#0f6b4b'
      : readiness.tone === 'almost'
        ? '#0284c7'
        : readiness.tone === 'building'
          ? '#d97706'
          : '#94a3b8';

  return (
    <div className="stack-gap">
      <div className="dashboard-grid">
        {/* Left: Test Builder */}
        <section className="card">
          <div className="card-header">
            <div>
              <h1 className="card-title">Start a California Permit Test</h1>
              <p className="card-subtitle">
                Questions you miss or flag automatically come back more often until you master them.
              </p>
            </div>
            <SlidersHorizontal size={20} color="#667085" />
          </div>

          <div className="builder-section">
            <label className="field-label">Test Mode</label>
            <div className="mode-grid">
              <button
                type="button"
                className={`mode-option ${mode === 'practice' ? 'selected' : ''}`}
                onClick={() => handleModeChange('practice')}
              >
                <span className="mode-option-title">
                  <BookOpen size={15} /> Practice
                </span>
                <span className="mode-option-desc">
                  Instant answer + 2025 handbook explanation after every question.
                </span>
              </button>

              <button
                type="button"
                className={`mode-option ${mode === 'exam' ? 'selected' : ''}`}
                onClick={() => handleModeChange('exam')}
              >
                <span className="mode-option-title">
                  <ShieldCheck size={15} /> DMV Exam Sim
                </span>
                <span className="mode-option-desc">
                  Real kiosk feel: grade at end, 3 skips, optional early-stop.
                </span>
              </button>

              <button
                type="button"
                className={`mode-option ${mode === 'weak' ? 'selected' : ''}`}
                onClick={() => handleModeChange('weak')}
                disabled={weakCount === 0}
              >
                <span className="mode-option-title">
                  <Flame size={15} /> Weak Spots ({weakCount})
                </span>
                <span className="mode-option-desc">
                  {weakCount > 0
                    ? 'Hammer only your missed and flagged-hard questions.'
                    : 'Take a test first to build your weak-spots queue.'}
                </span>
              </button>
            </div>
          </div>

          <div className="builder-section">
            <label className="field-label">Number of Questions</label>
            <div className="count-row">
              {PRESET_COUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`count-chip ${Number(count) === preset ? 'selected' : ''}`}
                  onClick={() => handleCountChange(preset)}
                >
                  {preset === 46 ? '46 (CA Teen Exam)' : `${preset}Q`}
                </button>
              ))}
              <label className="count-input-wrap">
                <span>Custom:</span>
                <input
                  type="number"
                  min={1}
                  max={questions.length}
                  value={count}
                  onChange={(e) => handleCountChange(e.target.value)}
                  className="count-input"
                  aria-label="Custom question count"
                />
              </label>
            </div>
            <div className="pass-hint">
              <Target size={14} color="#0f6b4b" />
              <span>
                Passing target: <strong>{reqCorrect} / {effectiveCount}</strong> ({Math.round((reqCorrect / effectiveCount) * 100)}%) &middot; Max <strong>{maxMisses}</strong> miss{maxMisses === 1 ? '' : 'es'} allowed
                {availablePoolSize < Number(count) && availablePoolSize > 0
                  ? ` (capped at ${availablePoolSize} available in selection)`
                  : ''}
              </span>
            </div>
          </div>

          {mode !== 'weak' && (
            <div className="builder-section">
              <label className="field-label" htmlFor="topic-select">
                Handbook Topic Scope
              </label>
              <select
                id="topic-select"
                className="select-control"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
              >
                <option value="all">
                  All 8 Handbook Topics ({questions.length} questions — Recommended)
                </option>
                {TOPICS.map((t) => {
                  const totalInTopic = questions.filter((q) => q.topic === t.id).length;
                  return (
                    <option key={t.id} value={t.id}>
                      {t.name} ({totalInTopic} questions)
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {mode === 'exam' && (
            <label className="toggle-row" style={{ cursor: 'pointer' }}>
              <span>
                <strong>DMV Kiosk Early-Stop</strong>
                <span style={{ display: 'block', color: 'var(--ink-muted)', fontSize: '12px' }}>
                  Stop immediately once you reach {reqCorrect} right (Pass) or {maxMisses + 1} misses (Fail).
                </span>
              </span>
              <input
                type="checkbox"
                checked={earlyStop}
                onChange={(e) => {
                  setEarlyStop(e.target.checked);
                  onUpdatePreferences({ earlyStop: e.target.checked });
                }}
                style={{ width: 18, height: 18, accentColor: '#0f6b4b' }}
              />
            </label>
          )}

          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            onClick={handleLaunch}
            disabled={availablePoolSize === 0}
          >
            <Play size={18} />
            Start {mode === 'exam' ? 'DMV Exam Simulation' : mode === 'weak' ? 'Weak Spots Drill' : 'Practice Test'} ({effectiveCount} {effectiveCount === 1 ? 'Question' : 'Questions'})
          </button>
        </section>

        {/* Right: DMV Readiness Meter */}
        <section className="card readiness-card">
          <div>
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="card-title">DMV Readiness Meter</h2>
                <p className="card-subtitle">Under-18 Provisional Permit (38/46 to pass)</p>
              </div>
              <span className={`status-pill ${readiness.tone}`}>{readiness.label}</span>
            </div>

            <div className="readiness-top">
              <div className="readiness-ring-wrap">
                <svg viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r={ringRadius} fill="none" stroke="#e8ece8" strokeWidth="10" />
                  <circle
                    cx="55"
                    cy="55"
                    r={ringRadius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="readiness-ring-center">
                  <span className="readiness-score">{readiness.score}%</span>
                  <span className="readiness-unit">Ready</span>
                </div>
              </div>
              <div>
                <p className="readiness-verdict">{readiness.verdict}</p>
                {readiness.strugglingCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-amber"
                    style={{ marginTop: 12, padding: '7px 12px', fontSize: 13 }}
                    onClick={() =>
                      onStartTest({
                        mode: 'weak',
                        count: Math.min(20, weakCount),
                        topicId: 'all',
                        earlyStop: false,
                      })
                    }
                  >
                    <AlertTriangle size={14} />
                    Drill {weakCount} Hard Question{weakCount === 1 ? '' : 's'} Now
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="stat-strip">
            <div className="stat-tile">
              <div className="stat-tile-value">{readiness.seenCount}/{questions.length}</div>
              <div className="stat-tile-label">Bank Seen</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value" style={{ color: 'var(--primary)' }}>
                {readiness.masteredCount}
              </div>
              <div className="stat-tile-label">Mastered</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value" style={{ color: readiness.strugglingCount > 0 ? 'var(--danger)' : 'var(--ink)' }}>
                {readiness.strugglingCount}
              </div>
              <div className="stat-tile-label">Hard Queue</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value">
                {testHistory.length > 0 ? `${readiness.recentAvg}%` : '—'}
              </div>
              <div className="stat-tile-label">Recent Avg</div>
            </div>
          </div>
        </section>
      </div>

      {/* Topic Mastery Grid */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">2025 Handbook Topic Mastery</h2>
            <p className="card-subtitle">
              All 200 questions verified against California Driver’s Handbook (DL 600 Rev. 6/2025).
            </p>
          </div>
        </div>

        <div className="topics-grid">
          {topicBreakdown.map((t) => {
            const masteryPct = Math.round((t.mastered / Math.max(1, t.total)) * 100);
            const accClass =
              t.accuracy === null
                ? ''
                : t.accuracy >= 85
                  ? 'good'
                  : t.accuracy >= 70
                    ? 'warn'
                    : 'low';
            return (
              <div key={t.id} className="topic-card">
                <div className="topic-card-top">
                  <div>
                    <div className="topic-name">{t.name}</div>
                    <div className="topic-meta">{t.description}</div>
                  </div>
                  <span className={`topic-accuracy ${accClass}`}>
                    {t.accuracy !== null ? `${t.accuracy}%` : 'New'}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${masteryPct}%`,
                      background: t.accent,
                    }}
                  />
                </div>
                <div className="topic-footer">
                  <span>
                    {t.seen}/{t.total} seen &middot; {t.mastered} mastered
                    {t.struggling > 0 ? ` · ${t.struggling} tricky` : ''}
                  </span>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() =>
                      onStartTest({
                        mode: 'practice',
                        count: Math.min(15, t.total),
                        topicId: t.id,
                        earlyStop: false,
                      })
                    }
                  >
                    Drill topic <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
