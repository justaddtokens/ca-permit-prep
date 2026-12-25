import { describe, it, expect } from 'vitest';
import { QUESTIONS } from '../data/questions.js';
import { TOPIC_MAP } from '../data/topics.js';
import {
  computeQuestionWeight,
  selectAdaptiveQuestions,
  updateQuestionStat,
  toggleQuestionFlag,
  getRequiredCorrect,
  getMaxAllowedMisses,
  computeReadiness,
} from './adaptive.js';
import { createEmptyState, exportStateJson, parseImportedState } from './storage.js';

const VALID_VISUALS = new Set([
  'stop',
  'yield',
  'do_not_enter',
  'wrong_way',
  'no_u_turn',
  'no_left_turn',
  'one_way',
  'keep_right',
  'railroad_advance',
  'railroad_crossbuck',
  'school_zone',
  'pedestrian_crossing',
  'signal_ahead',
  'stop_ahead',
  'merge',
  'lane_ends',
  'divided_highway_begins',
  'divided_highway_ends',
  'two_way_traffic',
  'slippery_when_wet',
  'winding_road',
  'no_passing_zone',
  'work_zone',
  'slow_moving_vehicle',
  'curb_red',
  'curb_white',
  'curb_green',
  'curb_yellow',
  'curb_blue',
  'lane_double_yellow',
  'lane_broken_yellow',
  'lane_solid_and_broken_yellow',
  'lane_broken_on_your_side',
  'lane_two_way_left_turn',
  'lane_double_double_yellow',
  'lane_broken_white',
  'lane_hov_diamond',
  'hand_left',
  'hand_right',
  'hand_stop',
  'signal_flashing_red',
  'signal_flashing_yellow',
  'signal_red_arrow',
  'signal_yellow_arrow',
  'signal_green_arrow',
]);

describe('Question bank integrity', () => {
  it('contains exactly 200 valid, unique, 3-choice handbook questions', () => {
    expect(QUESTIONS.length).toBe(200);
    const ids = new Set();
    for (const q of QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(TOPIC_MAP[q.topic]).toBeDefined();
      expect(q.question.trim().length).toBeGreaterThan(15);
      expect(q.choices).toHaveLength(3);
      expect(new Set(q.choices).size).toBe(3);
      expect([0, 1, 2]).toContain(q.answerIndex);
      expect(q.explanation.trim().length).toBeGreaterThan(15);
      expect(q.citation.trim().length).toBeGreaterThan(4);
      if (q.visual) {
        expect(VALID_VISUALS.has(q.visual)).toBe(true);
      }
    }
  });
});

describe('CA Under-18 pass thresholds', () => {
  it('requires 38/46 (max 8 misses) for the official provisional exam', () => {
    expect(getRequiredCorrect(46)).toBe(38);
    expect(getMaxAllowedMisses(46)).toBe(8);
  });

  it('scales proportionally for custom test counts', () => {
    expect(getRequiredCorrect(36)).toBe(30);
    expect(getRequiredCorrect(20)).toBe(17);
    expect(getRequiredCorrect(10)).toBe(9);
  });
});

describe('Adaptive question weighting & selection', () => {
  it('weights frequently missed questions dramatically higher than mastered questions', () => {
    const now = Date.now();
    const missedStat = { attempts: 3, correct: 0, wrong: 3, streak: 0, lastSeen: now - 10000, lastWrong: now - 10000, flagged: false };
    const masteredStat = { attempts: 3, correct: 3, wrong: 0, streak: 3, lastSeen: now - 10000, lastWrong: null, flagged: false };
    const unseenWeight = computeQuestionWeight(undefined, now);
    const missedWeight = computeQuestionWeight(missedStat, now);
    const masteredWeight = computeQuestionWeight(masteredStat, now);

    expect(missedWeight).toBeGreaterThan(unseenWeight * 5);
    expect(missedWeight).toBeGreaterThan(masteredWeight * 25);
  });

  it('samples missed and flagged questions far more often than mastered questions', () => {
    const now = Date.now();
    const stats = {};
    // Mark first 5 questions as frequently missed, rest as mastered
    QUESTIONS.forEach((q, idx) => {
      if (idx < 5) {
        stats[q.id] = { attempts: 3, correct: 0, wrong: 3, streak: 0, lastSeen: now - 600000, lastWrong: now - 600000, flagged: idx === 0 };
      } else {
        stats[q.id] = { attempts: 3, correct: 3, wrong: 0, streak: 3, lastSeen: now - 600000, lastWrong: null, flagged: false };
      }
    });

    const hits = new Map();
    for (let trial = 0; trial < 40; trial += 1) {
      const batch = selectAdaptiveQuestions({ questions: QUESTIONS, questionStats: stats, count: 10, now });
      expect(batch).toHaveLength(10);
      for (const item of batch) {
        hits.set(item.id, (hits.get(item.id) || 0) + 1);
        // Verify shuffled answer matches original correct choice text
        expect(item.shuffledChoices[item.shuffledAnswerIndex]).toBe(item.choices[item.answerIndex]);
      }
    }

    const avgMissedHits = QUESTIONS.slice(0, 5).reduce((s, q) => s + (hits.get(q.id) || 0), 0) / 5;
    const avgMasteredHits = QUESTIONS.slice(5).reduce((s, q) => s + (hits.get(q.id) || 0), 0) / (QUESTIONS.length - 5);
    expect(avgMissedHits).toBeGreaterThan(avgMasteredHits * 10);
  });

  it('skips questions you already answered right whenever unseen or missed questions can fill the test', () => {
    const now = Date.now();
    const stats = {};
    // Mark first 100 questions as answered right cleanly (known), leave remaining 100 unseen
    QUESTIONS.slice(0, 100).forEach((q) => {
      stats[q.id] = { attempts: 1, correct: 1, wrong: 0, streak: 1, lastSeen: now - 60000, lastWrong: null, flagged: false };
    });

    const batch = selectAdaptiveQuestions({ questions: QUESTIONS, questionStats: stats, count: 25, now });
    expect(batch).toHaveLength(25);
    const knownIds = new Set(QUESTIONS.slice(0, 100).map((q) => q.id));
    for (const item of batch) {
      expect(knownIds.has(item.id)).toBe(false);
    }
  });

  it('tracks streaks, resets on wrong answer, and toggles manual hard flag', () => {
    let stat = updateQuestionStat(undefined, { isCorrect: true, now: 1000 });
    expect(stat.streak).toBe(1);
    stat = updateQuestionStat(stat, { isCorrect: true, now: 2000 });
    expect(stat.streak).toBe(2);
    stat = updateQuestionStat(stat, { isCorrect: false, now: 3000 });
    expect(stat.streak).toBe(0);
    expect(stat.wrong).toBe(1);
    stat = toggleQuestionFlag(stat);
    expect(stat.flagged).toBe(true);
  });

  it('computes readiness score and round-trips JSON backups', () => {
    const state = createEmptyState();
    const readiness = computeReadiness(QUESTIONS, state.questionStats, state.testHistory);
    expect(readiness.score).toBe(0);
    expect(readiness.label).toBe('Just Getting Started');

    const json = exportStateJson(state);
    const restored = parseImportedState(json);
    expect(restored.version).toBe(1);
    expect(restored.preferences.defaultCount).toBe(46);
  });
});
