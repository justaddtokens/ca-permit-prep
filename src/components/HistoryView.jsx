import React, { useMemo, useRef, useState } from 'react';
import {
  Flame,
  Flag,
  Download,
  Upload,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { TOPIC_MAP } from '../data/topics.js';
import { computeQuestionWeight } from '../engine/adaptive.js';

function formatDate(ts) {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function HistoryView({
  questions,
  questionStats,
  testHistory,
  onInspectResult,
  onStartWeakDrill,
  onToggleFlag,
  onExportBackup,
  onImportBackup,
  onResetProgress,
}) {
  const fileInputRef = useRef(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const weakQuestions = useMemo(() => {
    return questions
      .filter((q) => {
        const s = questionStats[q.id];
        return s && (s.flagged || (s.wrong > 0 && s.streak < 3));
      })
      .map((q) => ({
        question: q,
        stat: questionStats[q.id],
        weight: computeQuestionWeight(questionStats[q.id]),
      }))
      .sort((a, b) => b.weight - a.weight);
  }, [questions, questionStats]);

  const recentForChart = useMemo(() => {
    return testHistory.slice(0, 12).reverse();
  }, [testHistory]);

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
      setStatusMessage('Progress backup restored successfully!');
    } catch (err) {
      setStatusMessage(err.message || 'Could not import backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="stack-gap">
      {/* Score History & Trend */}
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title">Performance History</h1>
            <p className="card-subtitle">
              Every completed test is graded and saved here against California’s 83% (38/46) passing standard.
            </p>
          </div>
          <span className="pill mono">{testHistory.length} Tests Taken</span>
        </div>

        {recentForChart.length > 0 && (
          <div style={{ marginBottom: 22 }}>
            <div className="field-label">Recent Score Trend (Oldest → Newest)</div>
            <div className="chart-bars">
              <div className="chart-pass-line">
                <span className="chart-pass-label">83% Pass Line</span>
              </div>
              {recentForChart.map((t) => (
                <div key={t.id} className="chart-bar-col" title={`${t.correctCount}/${t.totalQuestions} (${t.percent}%)`}>
                  <span className="chart-bar-pct">{t.percent}%</span>
                  <div
                    className={`chart-bar ${t.passed ? 'pass' : 'fail'}`}
                    style={{ height: `${Math.max(8, Math.round(t.percent * 1.15))}px` }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {testHistory.length === 0 ? (
          <div className="empty-state">
            No completed tests yet. Finish your first practice set or DMV Exam Simulation to track your score history.
          </div>
        ) : (
          <div className="history-list">
            {testHistory.map((t) => (
              <div key={t.id} className="history-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {t.passed ? (
                    <CheckCircle2 size={22} color="#0f6b4b" />
                  ) : (
                    <XCircle size={22} color="#dc2626" />
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {t.mode === 'exam'
                        ? 'DMV Exam Simulation'
                        : t.mode === 'weak'
                          ? 'Weak Spots Drill'
                          : 'Practice Test'}
                      {t.topicId && t.topicId !== 'all' && TOPIC_MAP[t.topicId]
                        ? ` · ${TOPIC_MAP[t.topicId].shortName}`
                        : ''}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      {formatDate(t.timestamp)} &middot; {t.answeredCount}/{t.totalQuestions} answered
                      {t.earlyStopReason ? ` · Early-stop (${t.earlyStopReason})` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div className="mono" style={{ fontWeight: 800, fontSize: 16 }}>
                      {t.correctCount}/{t.earlyStopReason ? t.answeredCount : t.totalQuestions} ({t.percent}%)
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: t.passed ? 'var(--primary)' : 'var(--danger)' }}>
                      {t.passed ? 'PASSED' : 'NEEDS WORK'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '7px 12px', fontSize: 13 }}
                    onClick={() => onInspectResult(t)}
                  >
                    <Eye size={14} /> Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Hard Questions Queue */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Hard & Frequently Missed Queue ({weakQuestions.length})</h2>
            <p className="card-subtitle">
              These questions are boosted by the adaptive engine until you answer them correctly multiple times in a row.
            </p>
          </div>
          {weakQuestions.length > 0 && (
            <button type="button" className="btn btn-primary" onClick={onStartWeakDrill}>
              <Flame size={16} /> Drill Weak Spots
            </button>
          )}
        </div>

        {weakQuestions.length === 0 ? (
          <div className="empty-state">
            Your hard-questions queue is currently empty. Any question you miss or flag will appear here!
          </div>
        ) : (
          <div className="history-list">
            {weakQuestions.map(({ question, stat }) => (
              <div key={question.id} className="weak-item">
                <div style={{ flex: 1 }}>
                  <div className="question-tags" style={{ marginBottom: 6 }}>
                    <span className="pill">{TOPIC_MAP[question.topic]?.shortName}</span>
                    {stat.wrong > 0 && (
                      <span className="pill pill-danger">
                        Missed {stat.wrong} of {stat.attempts}
                      </span>
                    )}
                    <span className="pill">Current streak: {stat.streak}</span>
                    <span className="citation-tag">{question.citation}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>{question.question}</div>
                  <div style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>
                    Correct answer: {question.choices[question.answerIndex]}
                  </div>
                </div>
                <button
                  type="button"
                  className={`flag-btn ${stat.flagged ? 'flagged' : ''}`}
                  onClick={() => onToggleFlag(question.id)}
                >
                  <Flag size={13} fill={stat.flagged ? '#d97706' : 'none'} />
                  {stat.flagged ? 'Flagged' : 'Flag'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Backup & Reset Controls */}
      <section className="card">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="card-title">Progress Backup & Data</h2>
            <p className="card-subtitle">
              Your progress is saved automatically in this browser. Export a JSON backup anytime to move progress between devices.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={onExportBackup}>
            <Download size={15} /> Export Progress (.json)
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} /> Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            style={{ display: 'none' }}
          />

          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={15} /> Reset All Progress
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-danger-outline"
                style={{ background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' }}
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMessage('All progress and test history cleared.');
                }}
              >
                Yes, Erase Everything
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {statusMessage && (
          <p style={{ margin: '12px 0 0', fontSize: 13.5, fontWeight: 600, color: 'var(--primary)' }}>
            {statusMessage}
          </p>
        )}
      </section>
    </div>
  );
}
