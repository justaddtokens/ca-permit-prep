import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Flame,
  Flag,
  ArrowLeft,
  Clock,
} from 'lucide-react';
import RoadVisual from './RoadVisual.jsx';
import { TOPIC_MAP } from '../data/topics.js';

const LETTERS = ['A', 'B', 'C'];

function formatDuration(sec) {
  const m = Math.floor((sec || 0) / 60);
  const s = (sec || 0) % 60;
  return `${m}m ${s}s`;
}

export default function TestResults({
  result,
  questionStats,
  onToggleFlag,
  onRetryMissed,
  onRetakeSame,
  onBackHome,
}) {
  const [filter, setFilter] = useState(result.wrongCount > 0 ? 'missed' : 'all');

  const missedIds = useMemo(
    () => result.items.filter((i) => i.answered && !i.isCorrect).map((i) => i.questionId),
    [result.items]
  );

  const topicSummary = useMemo(() => {
    const map = {};
    for (const item of result.items) {
      if (!item.answered) continue;
      if (!map[item.topic]) {
        map[item.topic] = { total: 0, correct: 0 };
      }
      map[item.topic].total += 1;
      if (item.isCorrect) map[item.topic].correct += 1;
    }
    return Object.entries(map)
      .map(([topicId, counts]) => ({
        topic: TOPIC_MAP[topicId],
        ...counts,
        pct: Math.round((counts.correct / counts.total) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [result.items]);

  const filteredItems = useMemo(() => {
    return result.items.filter((item) => {
      if (!item.answered) return false;
      if (filter === 'missed') return !item.isCorrect;
      if (filter === 'flagged') return Boolean(questionStats[item.questionId]?.flagged);
      return true;
    });
  }, [result.items, filter, questionStats]);

  return (
    <div className="stack-gap">
      <div>
        <button type="button" className="btn btn-ghost" onClick={onBackHome} style={{ paddingLeft: 4 }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      {/* Pass / Fail Banner */}
      <section className={`result-banner ${result.passed ? 'passed' : 'failed'}`}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            {result.passed ? (
              <CheckCircle2 size={28} color="#0f6b4b" />
            ) : (
              <XCircle size={28} color="#dc2626" />
            )}
            <h1 style={{ fontSize: 26 }}>
              {result.passed ? 'Passed California Standard!' : 'Not Passed Yet — Keep Drilling'}
            </h1>
          </div>

          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: 15 }}>
            {result.earlyStopReason === 'passed' && (
              <>DMV Kiosk Early-Stop: You hit <strong>{result.requiredCorrect}</strong> right answers to guarantee a pass! </>
            )}
            {result.earlyStopReason === 'failed' && (
              <>DMV Kiosk Early-Stop: You reached <strong>{result.wrongCount}</strong> misses (max {result.totalQuestions - result.requiredCorrect} allowed). </>
            )}
            Passing score required: <strong>{result.requiredCorrect} / {result.totalQuestions}</strong> &middot;{' '}
            <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> {formatDuration(result.durationSec)}
            </span>
          </p>

          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            {missedIds.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onRetryMissed(missedIds)}
              >
                <Flame size={16} /> Drill {missedIds.length} Missed Question{missedIds.length === 1 ? '' : 's'}
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onRetakeSame}>
              <RotateCcw size={16} /> New Adaptive Test
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="result-score-big">
            {result.correctCount}/{result.earlyStopReason ? result.answeredCount : result.totalQuestions}
          </div>
          <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-secondary)', marginTop: 4 }}>
            {Math.round((result.correctCount / Math.max(1, result.answeredCount)) * 100)}% accuracy
          </div>
        </div>
      </section>

      {/* Topic Breakdown for this test */}
      {topicSummary.length > 1 && (
        <section className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title">Score by Handbook Topic</h2>
              <p className="card-subtitle">Lowest-scoring topics appear first so you know where to focus.</p>
            </div>
          </div>
          <div className="topics-grid">
            {topicSummary.map(({ topic, correct, total, pct }) => (
              <div key={topic.id} className="stat-tile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{topic.shortName}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {correct} of {total} correct
                  </div>
                </div>
                <span className={`topic-accuracy ${pct >= 85 ? 'good' : pct >= 70 ? 'warn' : 'low'}`}>
                  {pct}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Question-by-Question Review */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Question Review</h2>
            <p className="card-subtitle">
              Missed questions are automatically prioritized in future tests. Flag any lucky guesses too!
            </p>
          </div>
        </div>

        <div className="filter-tabs">
          <button
            type="button"
            className={`count-chip ${filter === 'missed' ? 'selected' : ''}`}
            onClick={() => setFilter('missed')}
          >
            Missed ({result.wrongCount})
          </button>
          <button
            type="button"
            className={`count-chip ${filter === 'all' ? 'selected' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Answered ({result.answeredCount})
          </button>
          <button
            type="button"
            className={`count-chip ${filter === 'flagged' ? 'selected' : ''}`}
            onClick={() => setFilter('flagged')}
          >
            Flagged Hard
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-state">
            {filter === 'missed'
              ? 'Zero missed questions on this test! Outstanding work.'
              : 'No questions match this filter.'}
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const isFlagged = Boolean(questionStats[item.questionId]?.flagged);
            const topic = TOPIC_MAP[item.topic];
            return (
              <div
                key={`${item.questionId}-${idx}`}
                className={`review-item ${item.isCorrect ? 'correct' : 'missed'}`}
              >
                <div className="question-header" style={{ marginBottom: 10 }}>
                  <div className="question-tags">
                    <span className={`pill ${item.isCorrect ? 'pill-primary' : 'pill-danger'}`}>
                      {item.isCorrect ? 'Correct' : 'Missed'}
                    </span>
                    <span className="pill">{topic?.shortName}</span>
                    <span className="citation-tag">2025 Handbook · {item.citation}</span>
                  </div>
                  <button
                    type="button"
                    className={`flag-btn ${isFlagged ? 'flagged' : ''}`}
                    onClick={() => onToggleFlag(item.questionId)}
                  >
                    <Flag size={13} fill={isFlagged ? '#d97706' : 'none'} />
                    {isFlagged ? 'Flagged' : 'Flag Hard'}
                  </button>
                </div>

                {item.visual && <RoadVisual visual={item.visual} />}

                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>{item.question}</div>

                {item.choices.map((cText, cIdx) => {
                  const isCorrectChoice = cIdx === item.correctIndex;
                  const isUserWrong = cIdx === item.selectedIndex && !isCorrectChoice;
                  return (
                    <div
                      key={cIdx}
                      className={`review-choice-row ${
                        isCorrectChoice ? 'is-correct' : isUserWrong ? 'is-wrong' : ''
                      }`}
                    >
                      <strong className="mono">{LETTERS[cIdx]}.</strong> {cText}
                      {isCorrectChoice && ' ✓ Correct Answer'}
                      {isUserWrong && ' ✗ Your Answer'}
                    </div>
                  );
                })}

                <p style={{ margin: '10px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                  <strong>Why:</strong> {item.explanation}
                </p>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
