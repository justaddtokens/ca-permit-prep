import React, { useEffect, useState, useCallback } from 'react';
import {
  Flag,
  CheckCircle2,
  XCircle,
  SkipForward,
  ArrowRight,
  Clock,
  LogOut,
  Flame,
  Sparkles,
} from 'lucide-react';
import RoadVisual from './RoadVisual.jsx';
import { TOPIC_MAP } from '../data/topics.js';
import {
  getRequiredCorrect,
  getMaxAllowedMisses,
  MAX_DMV_SKIPS,
} from '../engine/adaptive.js';

const LETTERS = ['A', 'B', 'C'];

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function QuizSession({
  session,
  questionStats,
  onAnswerRecorded,
  onToggleFlag,
  onComplete,
  onCancel,
}) {
  const { mode, questions, earlyStop } = session;
  const totalQuestions = questions.length;
  const requiredCorrect = getRequiredCorrect(totalQuestions);
  const maxAllowedMisses = getMaxAllowedMisses(totalQuestions);

  const [queue, setQueue] = useState(() => questions.map((_, idx) => idx));
  const [cursor, setCursor] = useState(0);
  const [answers, setAnswers] = useState({}); // questionIndex -> { selectedIndex, isCorrect }
  const [skipsUsed, setSkipsUsed] = useState(0);
  const [skippedOnce, setSkippedOnce] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);

  const currentQuestionIndex = queue[cursor];
  const currentQuestion = questions[currentQuestionIndex];
  const stat = currentQuestion ? questionStats[currentQuestion.id] : null;
  const isFlagged = Boolean(stat?.flagged);

  const answeredList = Object.values(answers);
  const answeredCount = answeredList.length;
  const correctCount = answeredList.filter((a) => a.isCorrect).length;
  const wrongCount = answeredCount - correctCount;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const finishSession = useCallback(
    (finalAnswers, earlyStopReason = null) => {
      const entries = questions.map((q, idx) => {
        const ans = finalAnswers[idx];
        return {
          questionId: q.id,
          topic: q.topic,
          question: q.question,
          visual: q.visual || null,
          choices: q.shuffledChoices,
          correctIndex: q.shuffledAnswerIndex,
          selectedIndex: ans ? ans.selectedIndex : null,
          isCorrect: ans ? ans.isCorrect : false,
          answered: Boolean(ans),
          explanation: q.explanation,
          citation: q.citation,
        };
      });

      const finalCorrect = entries.filter((e) => e.isCorrect).length;
      const finalWrong = entries.filter((e) => e.answered && !e.isCorrect).length;
      const passed =
        earlyStopReason === 'passed'
          ? true
          : earlyStopReason === 'failed'
            ? false
            : finalCorrect >= requiredCorrect;

      onComplete({
        id: `test-${Date.now()}`,
        timestamp: Date.now(),
        mode,
        topicId: session.topicId,
        totalQuestions,
        answeredCount: entries.filter((e) => e.answered).length,
        correctCount: finalCorrect,
        wrongCount: finalWrong,
        requiredCorrect,
        percent: Math.round((finalCorrect / Math.max(1, totalQuestions)) * 100),
        passed,
        earlyStopReason,
        durationSec: elapsedSec,
        items: entries,
      });
    },
    [questions, requiredCorrect, mode, session.topicId, totalQuestions, elapsedSec, onComplete]
  );

  const advanceNext = useCallback(
    (updatedAnswers) => {
      const nextCursor = cursor + 1;
      if (nextCursor >= queue.length) {
        finishSession(updatedAnswers, null);
        return;
      }
      setCursor(nextCursor);
      setRevealed(false);
      setSelectedChoice(null);
    },
    [cursor, queue.length, finishSession]
  );

  const handleSelectChoice = useCallback(
    (choiceIdx) => {
      if (!currentQuestion) return;
      if (mode !== 'exam' && revealed) return;

      const isCorrect = choiceIdx === currentQuestion.shuffledAnswerIndex;
      const updatedAnswers = {
        ...answers,
        [currentQuestionIndex]: { selectedIndex: choiceIdx, isCorrect },
      };

      setSelectedChoice(choiceIdx);
      setAnswers(updatedAnswers);
      onAnswerRecorded(currentQuestion.id, isCorrect);

      if (mode === 'exam') {
        // Check DMV kiosk early-stop rule
        const newCorrect = Object.values(updatedAnswers).filter((a) => a.isCorrect).length;
        const newWrong = Object.values(updatedAnswers).filter((a) => !a.isCorrect).length;

        if (earlyStop && newCorrect >= requiredCorrect) {
          finishSession(updatedAnswers, 'passed');
          return;
        }
        if (earlyStop && newWrong > maxAllowedMisses) {
          finishSession(updatedAnswers, 'failed');
          return;
        }
        advanceNext(updatedAnswers);
      } else {
        setRevealed(true);
      }
    },
    [
      currentQuestion,
      mode,
      revealed,
      answers,
      currentQuestionIndex,
      onAnswerRecorded,
      earlyStop,
      requiredCorrect,
      maxAllowedMisses,
      finishSession,
      advanceNext,
    ]
  );

  const handleSkip = () => {
    if (mode !== 'exam' || skipsUsed >= MAX_DMV_SKIPS) return;
    if (cursor >= queue.length - 1) return; // Last remaining question cannot be skipped again
    setSkipsUsed((s) => s + 1);
    setSkippedOnce((prev) => ({ ...prev, [currentQuestionIndex]: true }));
    setQueue((prev) => [...prev, currentQuestionIndex]);
    setCursor((c) => c + 1);
    setSelectedChoice(null);
  };

  // Keyboard shortcuts (1/2/3 or A/B/C to answer, Enter/Space to continue, F to flag)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a') {
        handleSelectChoice(0);
      } else if (key === '2' || key === 'b') {
        handleSelectChoice(1);
      } else if (key === '3' || key === 'c') {
        handleSelectChoice(2);
      } else if ((key === 'enter' || key === ' ') && revealed && mode !== 'exam') {
        e.preventDefault();
        advanceNext(answers);
      } else if (key === 'f' && currentQuestion) {
        onToggleFlag(currentQuestion.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectChoice, revealed, mode, advanceNext, answers, currentQuestion, onToggleFlag]);

  if (!currentQuestion) return null;

  const topicInfo = TOPIC_MAP[currentQuestion.topic];
  const progressPct = Math.round(((answeredCount + (revealed ? 0 : 0)) / totalQuestions) * 100);
  const canSkip = mode === 'exam' && skipsUsed < MAX_DMV_SKIPS && cursor < queue.length - 1;
  const isReturnedSkip = Boolean(skippedOnce[currentQuestionIndex]);

  const adaptiveCue = (() => {
    if (!stat || stat.attempts === 0) return { label: 'New Question', kind: 'new' };
    if (stat.wrong > 0 && stat.streak < 2) {
      return {
        label: `Tricky · missed ${stat.wrong}x`,
        kind: 'tricky',
      };
    }
    if (stat.flagged) return { label: 'Flagged Hard', kind: 'tricky' };
    return null;
  })();

  return (
    <div>
      {/* Quiz Top Bar */}
      <div className="quiz-topbar">
        <div className="quiz-meta-group">
          <span className="pill pill-primary">
            {mode === 'exam' ? 'DMV Exam Sim' : mode === 'weak' ? 'Weak Spots Drill' : 'Practice Mode'}
          </span>
          <span className="pill mono">
            {Math.min(answeredCount + (revealed ? 0 : 1), totalQuestions)} / {totalQuestions}
          </span>
          <span className="pill mono">
            <Clock size={13} /> {formatDuration(elapsedSec)}
          </span>
          {mode !== 'exam' && answeredCount > 0 && (
            <span className="pill mono">
              {correctCount} right &middot; {wrongCount} wrong
            </span>
          )}
          {mode === 'exam' && (
            <span className="pill">
              Skips left: {MAX_DMV_SKIPS - skipsUsed}
            </span>
          )}
        </div>

        {!confirmExit ? (
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmExit(true)}>
            <LogOut size={15} /> Exit
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-danger-outline" onClick={onCancel}>
              Confirm Exit
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmExit(false)}>
              Keep Going
            </button>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Main Question Card */}
      <div className="card question-card">
        <div className="question-header">
          <div className="question-tags">
            <span
              className="pill"
              style={{
                borderColor: `${topicInfo.accent}44`,
                color: topicInfo.accent,
                background: `${topicInfo.accent}12`,
              }}
            >
              {topicInfo.shortName}
            </span>
            {adaptiveCue && adaptiveCue.kind === 'tricky' && (
              <span className="pill pill-amber">
                <Flame size={13} /> {adaptiveCue.label}
              </span>
            )}
            {adaptiveCue && adaptiveCue.kind === 'new' && (
              <span className="pill">
                <Sparkles size={13} /> New
              </span>
            )}
            {isReturnedSkip && (
              <span className="pill pill-amber">Skipped Question Return</span>
            )}
          </div>

          <button
            type="button"
            className={`flag-btn ${isFlagged ? 'flagged' : ''}`}
            onClick={() => onToggleFlag(currentQuestion.id)}
            title="Flag this question so it comes back more often (Shortcut: F)"
          >
            <Flag size={14} fill={isFlagged ? '#d97706' : 'none'} />
            {isFlagged ? 'Flagged as Hard' : 'Flag as Hard'}
          </button>
        </div>

        {currentQuestion.visual && <RoadVisual visual={currentQuestion.visual} />}

        <h2 className="question-text">{currentQuestion.question}</h2>

        <div className="choices-list">
          {currentQuestion.shuffledChoices.map((choiceText, idx) => {
            let stateClass = '';
            if (mode !== 'exam' && revealed) {
              if (idx === currentQuestion.shuffledAnswerIndex) {
                stateClass = 'correct';
              } else if (idx === selectedChoice) {
                stateClass = 'wrong';
              }
            } else if (selectedChoice === idx) {
              stateClass = 'selected';
            }

            return (
              <button
                key={idx}
                type="button"
                className={`choice-btn ${stateClass}`}
                disabled={mode !== 'exam' && revealed}
                onClick={() => handleSelectChoice(idx)}
              >
                <span className="choice-letter">{LETTERS[idx]}</span>
                <span>{choiceText}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Box (Practice / Weak Spots Mode) */}
        {mode !== 'exam' && revealed && (
          <div
            className={`feedback-box ${
              selectedChoice === currentQuestion.shuffledAnswerIndex ? 'correct' : 'wrong'
            }`}
          >
            <div className="feedback-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                {selectedChoice === currentQuestion.shuffledAnswerIndex ? (
                  <>
                    <CheckCircle2 size={18} /> Correct!
                  </>
                ) : (
                  <>
                    <XCircle size={18} /> Not quite — this question is now boosted in your study queue
                  </>
                )}
              </span>
              <span className="citation-tag">2025 Handbook · {currentQuestion.citation}</span>
            </div>
            <p className="feedback-body">{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="quiz-actions">
          <span className="kbd-hint">
            Keys: <strong>A / B / C</strong> (or 1–3) to answer &middot; <strong>F</strong> to flag
            {mode !== 'exam' ? ' · Enter for next' : ''}
          </span>

          <div style={{ display: 'flex', gap: 10 }}>
            {mode === 'exam' && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!canSkip}
                onClick={handleSkip}
              >
                <SkipForward size={16} />
                Skip for Later ({MAX_DMV_SKIPS - skipsUsed})
              </button>
            )}

            {mode !== 'exam' && revealed && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => advanceNext(answers)}
              >
                {cursor + 1 >= queue.length ? 'Finish & Grade Test' : 'Next Question'}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
