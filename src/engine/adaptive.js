import { TOPICS } from '../data/topics.js';

export const CA_MINOR_EXAM_LENGTH = 46;
export const CA_MINOR_REQUIRED_CORRECT = 38;
export const CA_PASS_RATIO = CA_MINOR_REQUIRED_CORRECT / CA_MINOR_EXAM_LENGTH; // 38/46 = 0.826087
export const MAX_DMV_SKIPS = 3;

export function getRequiredCorrect(totalQuestions) {
  if (totalQuestions <= 0) return 0;
  if (totalQuestions === 46) return 38;
  if (totalQuestions === 36) return 30;
  return Math.ceil(totalQuestions * CA_PASS_RATIO);
}

export function getMaxAllowedMisses(totalQuestions) {
  return Math.max(0, totalQuestions - getRequiredCorrect(totalQuestions));
}

export function isQuestionKnown(stat) {
  if (!stat || stat.attempts === 0) return false;
  if (stat.flagged) return false;
  if (stat.wrong === 0 && stat.correct > 0) return true;
  return stat.wrong > 0 && stat.streak >= 2;
}

export function getQuestionStatus(stat) {
  if (!stat || stat.attempts === 0) return 'unseen';
  if (stat.flagged) return 'struggling';
  if (stat.wrong > 0 && stat.streak < 2) return 'struggling';
  if (isQuestionKnown(stat)) return 'mastered';
  return 'learning';
}

/**
 * Computes how strongly a question should be prioritized in adaptive selection.
 * Higher weight = asked much more often.
 */
export function computeQuestionWeight(stat, now = Date.now()) {
  if (!stat || stat.attempts === 0) {
    return 4.0;
  }

  let weight;
  const missRate = stat.wrong / Math.max(1, stat.attempts);

  if (stat.wrong > 0) {
    if (stat.streak === 0) {
      // Most recently missed — highest priority
      weight = 12 + Math.min(stat.wrong, 6) * 4 + missRate * 10;
    } else if (stat.streak === 1) {
      // Missed before, answered right once — needs confirmation
      weight = 6.5 + Math.min(stat.wrong, 5) * 2;
    } else if (stat.streak === 2) {
      // Cooling down after 2 straight correct
      weight = 2.8 + Math.min(stat.wrong, 4) * 0.6;
    } else {
      // Mastered even after prior misses
      weight = 0.7;
    }
  } else {
    // Never missed
    if (stat.streak === 1) {
      weight = 1.6;
    } else if (stat.streak === 2) {
      weight = 0.85;
    } else {
      weight = 0.35;
    }
  }

  if (stat.flagged) {
    weight += 10;
  }

  if (stat.lastSeen) {
    const elapsedMs = Math.max(0, now - stat.lastSeen);
    const elapsedMinutes = elapsedMs / 60000;
    const elapsedDays = elapsedMs / 86400000;

    // Slightly cool down very recently answered questions unless they were just missed
    if (elapsedMinutes < 5 && stat.streak > 0 && !stat.flagged) {
      weight *= 0.55;
    } else if (elapsedDays >= 1) {
      // Gentle spaced-repetition resurgence over days
      weight += Math.min(2.5, elapsedDays * 0.4);
    }
  }

  return Math.max(0.2, Number(weight.toFixed(3)));
}

export function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Helper for weighted random sampling without replacement from a candidate list.
 */
function weightedSample(items, takeCount, questionStats, now, rng) {
  const candidates = items.map((q) => ({
    question: q,
    weight: computeQuestionWeight(questionStats[q.id], now),
  }));

  const pickedList = [];
  const limit = Math.min(takeCount, candidates.length);
  for (let i = 0; i < limit; i += 1) {
    const totalWeight = candidates.reduce((sum, c) => sum + c.weight, 0);
    let threshold = rng() * totalWeight;
    let pickIndex = candidates.length - 1;
    for (let j = 0; j < candidates.length; j += 1) {
      threshold -= candidates[j].weight;
      if (threshold <= 0) {
        pickIndex = j;
        break;
      }
    }
    const [picked] = candidates.splice(pickIndex, 1);
    pickedList.push(picked.question);
  }
  return pickedList;
}

/**
 * Adaptive question selection without replacement.
 * - Tier 1 (Active Pool): missed, flagged, and unseen questions — missed/flagged are weighted heavily.
 * - Tier 2 (Known Pool): questions you already answered correctly are skipped while Active Pool
 *   questions remain, and only used to top up when your requested test length exceeds the Active Pool.
 */
export function selectAdaptiveQuestions({
  questions,
  questionStats = {},
  count,
  topicId = 'all',
  weakOnly = false,
  now = Date.now(),
  rng = Math.random,
}) {
  let pool = topicId && topicId !== 'all'
    ? questions.filter((q) => q.topic === topicId)
    : [...questions];

  if (weakOnly) {
    const weakPool = pool.filter((q) => {
      const s = questionStats[q.id];
      if (!s) return false;
      return s.flagged || (s.wrong > 0 && s.streak < 3);
    });
    if (weakPool.length > 0) {
      pool = weakPool;
    }
  }

  const targetCount = Math.min(Math.max(1, count), pool.length);

  if (weakOnly) {
    return weightedSample(pool, targetCount, questionStats, now, rng).map((q) =>
      prepareQuestionInstance(q, rng)
    );
  }

  const activePool = [];
  const knownPool = [];
  for (const q of pool) {
    if (isQuestionKnown(questionStats[q.id])) {
      knownPool.push(q);
    } else {
      activePool.push(q);
    }
  }

  const pickedActive = weightedSample(activePool, targetCount, questionStats, now, rng);
  const remainingNeeded = targetCount - pickedActive.length;
  const pickedKnown = remainingNeeded > 0
    ? weightedSample(knownPool, remainingNeeded, questionStats, now, rng)
    : [];

  const combined = shuffleArray([...pickedActive, ...pickedKnown], rng);
  return combined.map((q) => prepareQuestionInstance(q, rng));
}

/**
 * Shuffles the 3 choices (A, B, C) for a question instance so the user learns
 * the actual rule instead of memorizing letter positions.
 */
export function prepareQuestionInstance(question, rng = Math.random) {
  const indexed = question.choices.map((text, origIdx) => ({
    text,
    isCorrect: origIdx === question.answerIndex,
  }));
  const shuffled = shuffleArray(indexed, rng);
  const answerIndex = shuffled.findIndex((c) => c.isCorrect);

  return {
    ...question,
    shuffledChoices: shuffled.map((c) => c.text),
    shuffledAnswerIndex: answerIndex,
  };
}

export function updateQuestionStat(prevStat, { isCorrect, now = Date.now() }) {
  const base = prevStat || {
    attempts: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    lastSeen: null,
    lastWrong: null,
    flagged: false,
  };

  return {
    ...base,
    attempts: base.attempts + 1,
    correct: base.correct + (isCorrect ? 1 : 0),
    wrong: base.wrong + (isCorrect ? 0 : 1),
    streak: isCorrect ? base.streak + 1 : 0,
    lastSeen: now,
    lastWrong: isCorrect ? base.lastWrong : now,
  };
}

export function toggleQuestionFlag(prevStat) {
  const base = prevStat || {
    attempts: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    lastSeen: null,
    lastWrong: null,
    flagged: false,
  };
  return {
    ...base,
    flagged: !base.flagged,
  };
}

export function computeTopicBreakdown(questions, questionStats = {}) {
  return TOPICS.map((topic) => {
    const topicQuestions = questions.filter((q) => q.topic === topic.id);
    let seen = 0;
    let mastered = 0;
    let struggling = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;

    for (const q of topicQuestions) {
      const s = questionStats[q.id];
      const status = getQuestionStatus(s);
      if (status !== 'unseen') seen += 1;
      if (status === 'mastered') mastered += 1;
      if (status === 'struggling') struggling += 1;
      if (s) {
        totalAttempts += s.attempts;
        totalCorrect += s.correct;
      }
    }

    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    return {
      ...topic,
      total: topicQuestions.length,
      seen,
      mastered,
      struggling,
      attempts: totalAttempts,
      accuracy,
    };
  });
}

export function computeReadiness(questions, questionStats = {}, testHistory = []) {
  const totalBank = questions.length || 1;
  let seenCount = 0;
  let masteredCount = 0;
  let strugglingCount = 0;

  for (const q of questions) {
    const status = getQuestionStatus(questionStats[q.id]);
    if (status !== 'unseen') seenCount += 1;
    if (status === 'mastered') masteredCount += 1;
    if (status === 'struggling') strugglingCount += 1;
  }

  const coveragePct = Math.round((seenCount / totalBank) * 100);
  const masteryPct = Math.round((masteredCount / totalBank) * 100);

  const recentTests = testHistory.slice(0, 5);
  const fullOrLongPasses = testHistory.filter((t) => t.passed && t.totalQuestions >= 30).length;
  const recentAvg = recentTests.length > 0
    ? Math.round(recentTests.reduce((sum, t) => sum + t.percent, 0) / recentTests.length)
    : 0;

  const topicBreakdown = computeTopicBreakdown(questions, questionStats);
  const weakTopics = topicBreakdown.filter((t) => t.accuracy !== null && t.accuracy < 80);

  // Weighted composite readiness score (0–100)
  const accuracyPart = Math.min(100, recentAvg) * 0.45;
  const coveragePart = Math.min(100, coveragePct) * 0.25;
  const masteryPart = Math.min(100, (masteredCount / Math.max(1, seenCount || 1)) * 100) * 0.15;
  const examProofPart = Math.min(100, (fullOrLongPasses / 3) * 100) * 0.15;
  const penalty = Math.min(18, strugglingCount * 1.2);

  const score = Math.max(0, Math.min(100, Math.round(accuracyPart + coveragePart + masteryPart + examProofPart - penalty)));

  let label = 'Just Getting Started';
  let verdict = 'Take a few practice sets to build your baseline and discover your weak spots.';
  let tone = 'neutral';

  if (seenCount >= 20) {
    if (score >= 85 && fullOrLongPasses >= 2 && weakTopics.length === 0) {
      label = 'DMV Test Ready';
      verdict = 'You are consistently clearing the 38/46 threshold across all handbook topics.';
      tone = 'ready';
    } else if (score >= 65) {
      label = 'Almost Ready';
      verdict = weakTopics.length > 0
        ? `Strong progress — shore up ${weakTopics.map((t) => t.shortName).slice(0, 2).join(' & ')} and pass a couple full 46-question exams.`
        : 'Strong accuracy! Complete a couple full 46-question DMV Exam Simulations to lock it in.';
      tone = 'almost';
    } else {
      label = 'Building Mastery';
      verdict = strugglingCount > 0
        ? `You have ${strugglingCount} tricky question${strugglingCount === 1 ? '' : 's'} queued up — run a Weak Spots Drill to turn them green.`
        : 'Keep practicing to cover more of the 2025 handbook.';
      tone = 'building';
    }
  }

  return {
    score,
    label,
    verdict,
    tone,
    seenCount,
    masteredCount,
    strugglingCount,
    coveragePct,
    masteryPct,
    recentAvg,
    fullOrLongPasses,
    weakTopics,
  };
}
