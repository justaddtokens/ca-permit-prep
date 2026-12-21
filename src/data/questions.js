import { provisionalQuestions } from './questions/provisional.js';
import { signsQuestions } from './questions/signs.js';
import { rightOfWayQuestions } from './questions/rightOfWay.js';
import { lanesTurnsQuestions } from './questions/lanesTurns.js';
import { speedParkingQuestions } from './questions/speedParking.js';
import { safeDrivingQuestions } from './questions/safeDriving.js';
import { sharingRoadQuestions } from './questions/sharingRoad.js';
import { duiLawsQuestions } from './questions/duiLaws.js';

export const QUESTIONS = [
  ...provisionalQuestions,
  ...signsQuestions,
  ...rightOfWayQuestions,
  ...lanesTurnsQuestions,
  ...speedParkingQuestions,
  ...safeDrivingQuestions,
  ...sharingRoadQuestions,
  ...duiLawsQuestions,
];

export const QUESTION_MAP = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
