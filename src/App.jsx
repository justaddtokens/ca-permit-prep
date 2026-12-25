import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { LayoutDashboard, History, Shield, User, LogOut, LogIn } from 'lucide-react';
import { QUESTIONS, QUESTION_MAP } from './data/questions.js';
import {
  selectAdaptiveQuestions,
  prepareQuestionInstance,
  updateQuestionStat,
  toggleQuestionFlag,
} from './engine/adaptive.js';
import {
  getUserStorageKey,
  loadState,
  saveState,
  createEmptyState,
  exportStateJson,
  parseImportedState,
} from './engine/storage.js';
import { fetchCurrentUser, logoutUser } from './engine/authClient.js';
import AuthModal from './components/AuthModal.jsx';
import LandingPage from './components/LandingPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import QuizSession from './components/QuizSession.jsx';
import TestResults from './components/TestResults.jsx';
import HistoryView from './components/HistoryView.jsx';

const GUEST_SESSION_FLAG = 'ca_permit_guest_mode';

function readGuestSessionFlag() {
  try {
    return window.sessionStorage.getItem(GUEST_SESSION_FLAG) === '1';
  } catch {
    return false;
  }
}

function writeGuestSessionFlag(enabled) {
  try {
    if (enabled) {
      window.sessionStorage.setItem(GUEST_SESSION_FLAG, '1');
    } else {
      window.sessionStorage.removeItem(GUEST_SESSION_FLAG);
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

export default function App() {
  const [authStatus, setAuthStatus] = useState('loading'); // 'loading' | 'authenticated' | 'guest' | 'prompt'
  const [authApiAvailable, setAuthApiAvailable] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthOverlay, setShowAuthOverlay] = useState(false);

  const activeStorageKey = useMemo(
    () => getUserStorageKey(currentUser),
    [currentUser]
  );

  // Pair state with its storageKey so switching accounts never writes stale data to the new key.
  const [stateBucket, setStateBucket] = useState(() => ({
    storageKey: null,
    state: createEmptyState(),
  }));

  const [view, setView] = useState('home'); // 'home' | 'quiz' | 'results' | 'history'
  const [activeSession, setActiveSession] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const [lastConfig, setLastConfig] = useState({ mode: 'practice', count: 46, topicId: 'all', earlyStop: true });

  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser().then(({ user, apiAvailable }) => {
      if (cancelled) return;
      setAuthApiAvailable(apiAvailable);
      if (user) {
        setCurrentUser(user);
        setAuthStatus('authenticated');
        writeGuestSessionFlag(false);
      } else if (readGuestSessionFlag()) {
        setCurrentUser(null);
        setAuthStatus('guest');
      } else {
        setCurrentUser(null);
        setAuthStatus('prompt');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load the active account's localStorage state whenever the signed-in user or guest mode becomes active.
  useEffect(() => {
    if (authStatus !== 'authenticated' && authStatus !== 'guest') return;
    const loaded = loadState(activeStorageKey, { migrateLegacy: true });
    setStateBucket({ storageKey: activeStorageKey, state: loaded });
  }, [authStatus, activeStorageKey]);

  // Persist changes only when stateBucket matches the active storageKey.
  useEffect(() => {
    if (authStatus !== 'authenticated' && authStatus !== 'guest') return;
    if (stateBucket.storageKey !== activeStorageKey) return;
    saveState(stateBucket.state, activeStorageKey);
  }, [authStatus, activeStorageKey, stateBucket]);

  const appState = stateBucket.state;

  const updateAppState = useCallback(
    (updater) => {
      setStateBucket((prev) => {
        const nextState = typeof updater === 'function' ? updater(prev.state) : updater;
        return { storageKey: activeStorageKey, state: nextState };
      });
    },
    [activeStorageKey]
  );

  const handleAuthenticated = useCallback((user) => {
    writeGuestSessionFlag(false);
    setCurrentUser(user);
    setAuthStatus('authenticated');
    setShowAuthOverlay(false);
    setActiveSession(null);
    setActiveResult(null);
    setView('home');
  }, []);

  const handleContinueAsGuest = useCallback(() => {
    writeGuestSessionFlag(true);
    setCurrentUser(null);
    setAuthStatus('guest');
    setShowAuthOverlay(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartQuickPracticeFromLanding = useCallback(() => {
    const guestKey = getUserStorageKey(null);
    const loaded = loadState(guestKey, { migrateLegacy: true });
    const selected = selectAdaptiveQuestions({
      questions: QUESTIONS,
      questionStats: loaded.questionStats,
      count: 20,
      topicId: 'all',
      weakOnly: false,
    });
    writeGuestSessionFlag(true);
    setCurrentUser(null);
    setStateBucket({ storageKey: guestKey, state: loaded });
    setAuthStatus('guest');
    setShowAuthOverlay(false);
    if (selected.length > 0) {
      setLastConfig({ mode: 'practice', count: 20, topicId: 'all', earlyStop: false });
      setActiveSession({
        mode: 'practice',
        topicId: 'all',
        earlyStop: false,
        questions: selected,
      });
      setView('quiz');
    } else {
      setView('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutUser();
    writeGuestSessionFlag(false);
    setCurrentUser(null);
    setActiveSession(null);
    setActiveResult(null);
    setView('home');
    setAuthStatus('prompt');
  }, []);

  const weakCount = useMemo(() => {
    return QUESTIONS.filter((q) => {
      const s = appState.questionStats[q.id];
      return s && (s.flagged || (s.wrong > 0 && s.streak < 3));
    }).length;
  }, [appState.questionStats]);

  const handleUpdatePreferences = useCallback(
    (partial) => {
      updateAppState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...partial },
      }));
    },
    [updateAppState]
  );

  const handleStartTest = useCallback(
    ({ mode, count, topicId = 'all', earlyStop = false }) => {
      const selected = selectAdaptiveQuestions({
        questions: QUESTIONS,
        questionStats: appState.questionStats,
        count,
        topicId,
        weakOnly: mode === 'weak',
      });
      if (selected.length === 0) return;
      setLastConfig({ mode, count, topicId, earlyStop });
      setActiveSession({
        mode,
        topicId,
        earlyStop,
        questions: selected,
      });
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [appState.questionStats]
  );

  const handleRetryMissed = useCallback((missedIds) => {
    const specificQuestions = missedIds
      .map((id) => QUESTION_MAP[id])
      .filter(Boolean)
      .map((q) => prepareQuestionInstance(q));

    if (specificQuestions.length === 0) return;

    setActiveSession({
      mode: 'weak',
      topicId: 'all',
      earlyStop: false,
      questions: specificQuestions,
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAnswerRecorded = useCallback(
    (questionId, isCorrect) => {
      updateAppState((prev) => ({
        ...prev,
        questionStats: {
          ...prev.questionStats,
          [questionId]: updateQuestionStat(prev.questionStats[questionId], { isCorrect }),
        },
      }));
    },
    [updateAppState]
  );

  const handleToggleFlag = useCallback(
    (questionId) => {
      updateAppState((prev) => ({
        ...prev,
        questionStats: {
          ...prev.questionStats,
          [questionId]: toggleQuestionFlag(prev.questionStats[questionId]),
        },
      }));
    },
    [updateAppState]
  );

  const handleCompleteTest = useCallback(
    (result) => {
      updateAppState((prev) => ({
        ...prev,
        testHistory: [result, ...prev.testHistory].slice(0, 100),
      }));
      setActiveResult(result);
      setActiveSession(null);
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateAppState]
  );

  const handleExportBackup = useCallback(() => {
    const json = exportStateJson(appState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    const slug = currentUser ? `-${currentUser.username}` : '-guest';
    a.href = url;
    a.download = `ca-permit-prep${slug}-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [appState, currentUser]);

  const handleImportBackup = useCallback(
    (jsonText) => {
      const restored = parseImportedState(jsonText);
      updateAppState(restored);
    },
    [updateAppState]
  );

  const handleResetProgress = useCallback(() => {
    updateAppState(createEmptyState());
  }, [updateAppState]);

  if (authStatus === 'loading') {
    return (
      <div className="auth-page">
        <div className="card auth-card" style={{ textAlign: 'center', padding: 36 }}>
          <div className="brand-shield" style={{ margin: '0 auto 12px' }}>CA</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Loading California Permit Prep…</div>
        </div>
      </div>
    );
  }

  if (authStatus === 'prompt') {
    return (
      <LandingPage
        apiAvailable={authApiAvailable}
        onAuthenticated={handleAuthenticated}
        onContinueAsGuest={handleContinueAsGuest}
        onStartQuickPractice={handleStartQuickPracticeFromLanding}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => {
              if (view !== 'quiz') setView('home');
            }}
          >
            <div className="brand-shield">CA</div>
            <div>
              <div className="brand-title">California DMV Permit Prep</div>
              <div className="brand-sub">2025 Driver’s Handbook · Under-18 Class C</div>
            </div>
          </button>

          <div className="topbar-right">
            {view !== 'quiz' && (
              <nav className="nav-tabs" aria-label="Main navigation">
                <button
                  type="button"
                  className={`nav-tab ${view === 'home' ? 'active' : ''}`}
                  onClick={() => setView('home')}
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </button>
                <button
                  type="button"
                  className={`nav-tab ${view === 'history' ? 'active' : ''}`}
                  onClick={() => setView('history')}
                >
                  <History size={16} />
                  History &amp; Hard Queue
                  {weakCount > 0 && <span className="nav-badge">{weakCount}</span>}
                </button>
              </nav>
            )}

            {view === 'quiz' && (
              <div className="pill pill-primary">
                <Shield size={14} /> Active Test Session
              </div>
            )}

            {view !== 'quiz' && (
              <div className="account-controls">
                {currentUser ? (
                  <>
                    <span className="account-pill" title={`Signed in as @${currentUser.username}`}>
                      <User size={14} />
                      <span>{currentUser.displayName}</span>
                    </span>
                    <button
                      type="button"
                      className="account-action-btn"
                      onClick={handleLogout}
                      title="Sign out"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="account-action-btn"
                    onClick={() => setShowAuthOverlay(true)}
                  >
                    <LogIn size={14} />
                    Sign In
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className={`main-container ${view === 'quiz' ? 'narrow' : ''}`}>
        {view === 'home' && (
          <Dashboard
            questions={QUESTIONS}
            questionStats={appState.questionStats}
            testHistory={appState.testHistory}
            preferences={appState.preferences}
            onStartTest={handleStartTest}
            onUpdatePreferences={handleUpdatePreferences}
          />
        )}

        {view === 'quiz' && activeSession && (
          <QuizSession
            session={activeSession}
            questionStats={appState.questionStats}
            onAnswerRecorded={handleAnswerRecorded}
            onToggleFlag={handleToggleFlag}
            onComplete={handleCompleteTest}
            onCancel={() => {
              setActiveSession(null);
              setView('home');
            }}
          />
        )}

        {view === 'results' && activeResult && (
          <TestResults
            result={activeResult}
            questionStats={appState.questionStats}
            onToggleFlag={handleToggleFlag}
            onRetryMissed={handleRetryMissed}
            onRetakeSame={() => handleStartTest(lastConfig)}
            onBackHome={() => setView('home')}
          />
        )}

        {view === 'history' && (
          <HistoryView
            questions={QUESTIONS}
            questionStats={appState.questionStats}
            testHistory={appState.testHistory}
            onInspectResult={(result) => {
              setActiveResult(result);
              setView('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartWeakDrill={() =>
              handleStartTest({
                mode: 'weak',
                count: Math.min(20, Math.max(1, weakCount)),
                topicId: 'all',
                earlyStop: false,
              })
            }
            onToggleFlag={handleToggleFlag}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {showAuthOverlay && (
        <AuthModal
          isOverlay
          apiAvailable={authApiAvailable}
          onAuthenticated={handleAuthenticated}
          onClose={() => setShowAuthOverlay(false)}
        />
      )}
    </div>
  );
}
