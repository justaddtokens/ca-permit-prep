import React, { useState } from 'react';
import {
  Play,
  LogIn,
  Sparkles,
  Repeat,
  CheckCircle2,
  XCircle,
  TrendingUp,
  ShieldCheck,
  Info,
  ArrowRight,
  Flame,
  Eye,
  Lock,
  BookOpen,
} from 'lucide-react';
import heroPuppyImg from '../assets/hero-puppy.jpg';
import RoadVisual from './RoadVisual.jsx';
import AuthModal from './AuthModal.jsx';

const DEMO_QUESTIONS = [
  {
    id: 'demo-daylighting',
    topic: '2025 CA Law Update',
    visual: 'pedestrian_crossing',
    question:
      'Under California’s crosswalk "daylighting" law, how far back must you park from a marked or unmarked crosswalk?',
    choices: [
      'At least 10 feet from marked crosswalks only',
      'At least 20 feet from any marked or unmarked crosswalk (15 feet with a curb extension)',
      'At least 5 feet as long as the curb is not painted red',
    ],
    answerIndex: 1,
    explanation:
      'California law prohibits parking within 20 feet of any marked or unmarked crosswalk (15 feet where a curb extension exists) so approaching drivers can clearly see pedestrians.',
    citation: '2025 CA Handbook · Section 6, p. 28',
  },
  {
    id: 'demo-school',
    topic: 'Signs & Signals',
    visual: 'school_zone',
    question: 'What does this 5-sided fluorescent yellow-green pentagon sign warn you of?',
    choices: [
      'A pedestrian-only downtown plaza ahead',
      'You are near a school zone or school crossing; slow down and watch for children',
      'A state highway scenic overlook',
    ],
    answerIndex: 1,
    explanation:
      'A 5-sided pentagon sign exclusively warns that you are near a school or school crosswalk. The speed limit is 25 mph within 500 feet while children are present (sometimes 15 mph).',
    citation: '2025 CA Handbook · Section 7, p. 38',
  },
  {
    id: 'demo-teen',
    topic: 'Teen Provisional Rules',
    visual: 'signal_flashing_yellow',
    question: 'What does a flashing yellow traffic signal light require you to do?',
    choices: [
      'Come to a full stop, then proceed when safe',
      'Slow down and proceed with caution — no full stop required',
      'Wait until the light turns solid green',
    ],
    answerIndex: 1,
    explanation:
      'A flashing yellow light means PROCEED WITH CAUTION. Slow down and stay alert without needing to stop, unlike a flashing red light which acts like a STOP sign.',
    citation: '2025 CA Handbook · Section 7, p. 34',
  },
];

const SIGN_SHOWCASE = [
  { key: 'stop', label: 'STOP' },
  { key: 'yield', label: 'YIELD' },
  { key: 'school_zone', label: 'School Zone' },
  { key: 'no_u_turn', label: 'No U-Turn' },
  { key: 'railroad_advance', label: 'Railroad' },
  { key: 'signal_ahead', label: 'Signal Ahead' },
];

export default function LandingPage({
  apiAvailable = true,
  onAuthenticated,
  onContinueAsGuest,
  onStartQuickPractice,
}) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoSelected, setDemoSelected] = useState(null);

  const demoQ = DEMO_QUESTIONS[demoIndex];
  const demoAnswered = demoSelected !== null;
  const demoCorrect = demoSelected === demoQ.answerIndex;

  const nextDemoQuestion = () => {
    setDemoIndex((prev) => (prev + 1) % DEMO_QUESTIONS.length);
    setDemoSelected(null);
  };

  return (
    <div className="landing-shell">
      {/* Sleek Glassmorphic Sticky Navbar */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a href="#top" className="brand" style={{ textDecoration: 'none' }}>
            <div className="brand-shield">CA</div>
            <div>
              <div className="brand-title">California DMV Permit Prep</div>
              <div className="brand-sub">2025 Handbook · 100% Free Adaptive Study</div>
            </div>
          </a>

          <nav className="landing-links" aria-label="Page sections">
            <a href="#why-adaptive" className="landing-link">Why It Works</a>
            <a href="#try-live" className="landing-link">Try a Question</a>
            <a href="#features" className="landing-link">Inside the App</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="account-action-btn"
              onClick={() => setShowAuthModal(true)}
            >
              <LogIn size={14} />
              Sign In
            </button>
            <button
              type="button"
              className="btn btn-hero-primary"
              style={{ borderRadius: 999, padding: '8px 16px' }}
              onClick={onContinueAsGuest}
            >
              Start Practicing
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="landing-main">
        {/* CINEMATIC FULL-BLEED HERO */}
        <section className="cinematic-hero">
          <div className="cinematic-hero-bg" aria-hidden="true">
            <img
              src={heroPuppyImg}
              alt="Happy golden retriever puppy leaning out a car window along the sunlit California Pacific Coast"
              className="cinematic-hero-img"
            />
            <div className="cinematic-hero-overlay" />
            <div className="cinematic-hero-glow" />
          </div>

          <div className="cinematic-hero-grid single-col">
            <div className="cinematic-hero-copy">
              <div className="cinematic-eyebrow">
                <Sparkles size={14} />
                <span>100% Free Forever · No Prices, No Paywalls, No Catch</span>
              </div>

              <h1 className="cinematic-title">
                California Permit Practice,
                <span className="cinematic-title-accent">
                  without the busywork.
                </span>
              </h1>

              <p className="cinematic-lead">
                <strong>This site is completely free — nothing to buy, ever.</strong> Powered by{' '}
                <strong>Adaptive Spaced Repetition</strong>: why test yourself on questions you
                already know? Missed questions return more often until they stick, while questions
                you get right step aside.
              </p>

              <div className="cinematic-cta-row">
                <button
                  type="button"
                  className="btn btn-hero-primary btn-lg"
                  onClick={onStartQuickPractice}
                >
                  <Play size={18} fill="currentColor" />
                  Practice 20 Questions Now
                </button>
                <button
                  type="button"
                  className="btn btn-hero-glass btn-lg"
                  onClick={onContinueAsGuest}
                >
                  Open Study Dashboard
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="cinematic-meta-row">
                <span><strong>Always $0</strong> · no pricing or upgrades</span>
                <span className="dot-sep" />
                <span><strong>200</strong> verified 2025 handbook rules</span>
                <span className="dot-sep" />
                <span><strong>38 / 46</strong> real CA teen standard</span>
              </div>
            </div>
          </div>
        </section>

        {/* IMPORTANT 30-HOUR DRIVER'S ED DISCLOSURE */}
        <section className="disclosure-banner" role="note" aria-label="Driver Education Requirement Notice">
          <div className="disclosure-icon">
            <Info size={20} />
          </div>
          <div className="disclosure-body">
            <strong>Heads up — this is NOT the required 30-hour Driver’s Ed course.</strong>{' '}
            California requires teens under 18 to finish a DMV-approved 30-hour Driver Education
            course to earn their completion certificate.{' '}
            <span>
              This website is 100% free written-test prep—no fees, no subscriptions, nothing for
              sale—built purely to help you study smarter and pass the official 46-question DMV
              knowledge test.
            </span>
          </div>
        </section>

        {/* WHY ADAPTIVE WORKS — VISUAL COMPARISON */}
        <section id="why-adaptive" className="landing-section">
          <div className="section-center-head">
            <span className="section-eyebrow">Adaptive Spaced Repetition &amp; Mastery Learning</span>
            <h2 className="section-heading">
              Why test yourself on questions you already know?
            </h2>
            <p className="section-sub">
              Most online DMV quizzes hand you random questions every time — repeating easy stop
              sign questions you already know while tricky rules slip through the cracks. This app
              uses proven cognitive science to focus every minute on what actually matters.
            </p>
          </div>

          <div className="science-pillars landing-pillars" aria-label="Learning science methods">
            <div className="science-pillar">
              <span className="science-pill-tag">Adaptive Learning</span>
              <p>Tracks every answer in real time and tailors each test to your exact weak spots.</p>
            </div>
            <div className="science-pillar">
              <span className="science-pill-tag">Spaced Repetition</span>
              <p>Surfaces questions you miss more often until they move into long-term memory.</p>
            </div>
            <div className="science-pillar">
              <span className="science-pill-tag">Mastery Learning</span>
              <p>Retires rules once you prove you know them—zero time wasted on busywork.</p>
            </div>
            <div className="science-pillar">
              <span className="science-pill-tag">Active Recall</span>
              <p>Retrieving answers from memory locks in road rules far faster than rereading.</p>
            </div>
          </div>

          <div className="compare-grid">
            <div className="compare-card old-way">
              <div className="compare-badge muted">Typical Practice Quizzes</div>
              <h3>Random repetition that wastes study time</h3>
              <ul className="compare-list">
                <li>
                  <XCircle size={17} className="icon-muted" />
                  <span>Keeps asking easy questions you got right 5 times already</span>
                </li>
                <li>
                  <XCircle size={17} className="icon-muted" />
                  <span>Forgets which questions tripped you up yesterday</span>
                </li>
                <li>
                  <XCircle size={17} className="icon-muted" />
                  <span>Outdated questions missing 2025 California laws</span>
                </li>
                <li>
                  <XCircle size={17} className="icon-muted" />
                  <span>No clear signal of when you’re truly ready for the DMV</span>
                </li>
              </ul>
            </div>

            <div className="compare-card smart-way">
              <div className="compare-badge primary">California Permit Prep</div>
              <h3>Laser-focused adaptive mastery</h3>
              <ul className="compare-list">
                <li>
                  <CheckCircle2 size={17} className="icon-green" />
                  <span>
                    <strong>Get a question right?</strong> It’s retired from regular practice so you
                    move straight to new rules.
                  </span>
                </li>
                <li>
                  <Repeat size={17} className="icon-amber" />
                  <span>
                    <strong>Miss a question (or flag a lucky guess)?</strong> It’s boosted back into
                    your tests until you nail it consistently.
                  </span>
                </li>
                <li>
                  <Sparkles size={17} className="icon-green" />
                  <span>
                    <strong>100% 2025 CA Handbook verified</strong> — including 20-ft crosswalk
                    daylighting &amp; $30k/$60k/$15k insurance limits.
                  </span>
                </li>
                <li>
                  <TrendingUp size={17} className="icon-green" />
                  <span>
                    <strong>Graded history &amp; Readiness Meter</strong> benchmarked to CA’s real
                    38/46 (83%) pass line.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* INTERACTIVE LIVE QUESTION PREVIEW */}
        <section id="try-live" className="landing-section">
          <div className="demo-shell">
            <div className="demo-left">
              <span className="section-eyebrow">Try It Right Here</span>
              <h2 className="section-heading" style={{ textAlign: 'left' }}>
                See the adaptive engine react in real time.
              </h2>
              <p className="section-sub" style={{ textAlign: 'left', margin: '10px 0 20px' }}>
                Pick an answer on this real 2025 California permit question. Watch how our engine
                either retires a mastered rule or queues a tricky one back up.
              </p>

              <div className="demo-bullets">
                <div className="demo-bullet">
                  <BookOpen size={17} color="#0f6b4b" />
                  <span>Exact 3-choice A/B/C format used on California DMV touchscreens</span>
                </div>
                <div className="demo-bullet">
                  <Eye size={17} color="#0f6b4b" />
                  <span>Crisp custom SVG signs, curbs, lane markings &amp; hand signals</span>
                </div>
                <div className="demo-bullet">
                  <Lock size={17} color="#0f6b4b" />
                  <span>Your study history stays 100% private in your browser</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onStartQuickPractice}
                >
                  <Play size={17} fill="currentColor" />
                  Take a Full Smart Practice
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={nextDemoQuestion}
                >
                  Try Another Sample ({demoIndex + 1}/{DEMO_QUESTIONS.length})
                </button>
              </div>
            </div>

            <div className="demo-card">
              <div className="demo-card-top">
                <span className="pill pill-primary">{demoQ.topic}</span>
                <span className="citation-tag">{demoQ.citation}</span>
              </div>

              <RoadVisual visual={demoQ.visual} />

              <h3 className="demo-question-text">{demoQ.question}</h3>

              <div className="choices-list">
                {demoQ.choices.map((text, idx) => {
                  let cls = '';
                  if (demoAnswered) {
                    if (idx === demoQ.answerIndex) cls = 'correct';
                    else if (idx === demoSelected) cls = 'wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`choice-btn ${cls}`}
                      onClick={() => setDemoSelected(idx)}
                      disabled={demoAnswered}
                    >
                      <span className="choice-letter">{['A', 'B', 'C'][idx]}</span>
                      <span>{text}</span>
                    </button>
                  );
                })}
              </div>

              {demoAnswered && (
                <div className={`demo-reaction ${demoCorrect ? 'good' : 'boost'}`}>
                  <div className="demo-reaction-title">
                    {demoCorrect ? (
                      <>
                        <CheckCircle2 size={18} />
                        <span>Nailed it — retired from your practice queue!</span>
                      </>
                    ) : (
                      <>
                        <Repeat size={18} />
                        <span>Good catch — boosted to return until you master it!</span>
                      </>
                    )}
                  </div>
                  <p>{demoQ.explanation}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BENTO FEATURE GRID */}
        <section id="features" className="landing-section">
          <div className="section-center-head">
            <span className="section-eyebrow">Everything You Need to Pass on Try #1</span>
            <h2 className="section-heading">Designed like a real study coach, not a worksheet.</h2>
          </div>

          <div className="bento-grid">
            <div className="bento-card bento-wide">
              <div className="bento-label">Visual Recognition Built In</div>
              <h3 className="bento-title">39 custom California road signs, curbs, signals &amp; hand gestures</h3>
              <p className="bento-desc">
                The real CA test mixes road signs right into your 46 questions. Every visual in our
                bank is hand-crafted as crisp vector artwork that matches California MUTCD shapes
                and colors.
              </p>
              <div className="sign-strip">
                {SIGN_SHOWCASE.map((item) => (
                  <div key={item.key} className="sign-mini">
                    <RoadVisual visual={item.key} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bento-card bento-dark">
              <div className="bento-label light">DMV Kiosk Simulation</div>
              <h3 className="bento-title">Practice under real California exam rules</h3>
              <p className="bento-desc">
                Choose any custom test length (10, 20, 30, or the full 46-question teen exam), use
                up to 3 DMV-style skips, and toggle real kiosk early-stop when you lock in 38 right
                or hit 9 misses.
              </p>
              <div className="kiosk-mini-stats">
                <div>
                  <span className="mono">46Q</span>
                  <small>Teen Exam</small>
                </div>
                <div>
                  <span className="mono">38/46</span>
                  <small>To Pass</small>
                </div>
                <div>
                  <span className="mono">3</span>
                  <small>Kiosk Skips</small>
                </div>
              </div>
            </div>

            <div className="bento-card">
              <div className="bento-label">8 Handbook Sections</div>
              <h3 className="bento-title">Zero filler. 100% testable rules.</h3>
              <p className="bento-desc">
                Covers Teen Provisional Curfew &amp; Passenger Rules, Signs, Right-of-Way, Lanes &amp;
                Turns, Speed &amp; Curbs, Safe Driving, Sharing the Road, and DUI Laws — zero DMV
                paperwork trivia.
              </p>
            </div>

            <div className="bento-card">
              <div className="bento-label">Score History &amp; Backup</div>
              <h3 className="bento-title">Track every attempt &amp; clear every blind spot</h3>
              <p className="bento-desc">
                Review every past exam question-by-question, watch your trend chart climb past the
                83% pass line, flag lucky guesses as Hard, and export/import JSON progress backups
                anytime.
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM OPEN-ACCESS BAND */}
        <section className="landing-cta-band">
          <div className="landing-cta-content">
            <span className="cinematic-eyebrow" style={{ marginBottom: 12 }}>
              <ShieldCheck size={14} />
              <span>Completely Free · No Pricing, No Ads, No Upsells</span>
            </span>
            <h2>Everything unlocked from question one.</h2>
            <p>
              All 200 handbook-verified questions, visual road signs, adaptive weak-spot drills,
              and full 46-question DMV simulations are completely free with no paywalls or hidden
              fees. Practice immediately as a guest, or optionally create a local profile to keep
              separate scores on this device.
            </p>
            <div className="cinematic-cta-row" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-hero-primary btn-lg"
                onClick={onContinueAsGuest}
              >
                <Play size={18} fill="currentColor" />
                Start Practicing Now
              </button>
              <button
                type="button"
                className="btn btn-hero-glass btn-lg"
                onClick={() => setShowAuthModal(true)}
              >
                <LogIn size={17} />
                Optional Account Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div>
            <strong>California Permit Prep</strong> · A 100% free, community educational practice
            tool (no fees, no subscriptions).{' '}
            <strong>Not a DMV-approved 30-hour Driver’s Education course</strong> and not
            affiliated with the California DMV.
          </div>
          <div className="landing-footer-credit">
            Questions adapted for non-commercial educational study from the{' '}
            <em>2025 California Driver’s Handbook</em> (DL 600 Rev. 6/2025), California Department
            of Motor Vehicles, licensed under CC BY-NC 4.0.
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal
          isOverlay
          apiAvailable={apiAvailable}
          onAuthenticated={(user) => {
            setShowAuthModal(false);
            onAuthenticated(user);
          }}
          onContinueAsGuest={() => {
            setShowAuthModal(false);
            onContinueAsGuest();
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}
