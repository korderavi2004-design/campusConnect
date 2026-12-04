import assert from 'node:assert/strict';
import test from 'node:test';
import { computeDeterministicMatch } from '../../src/services/matchingService.js';

const sampleCandidate = {
  id: 'aarav',
  name: 'Aarav Kulkarni',
  college: 'VIT Pune',
  campus: 'Bibwewadi',
  city: 'Pune',
  branch: 'MCA',
  batch: 'MCA 2026',
  budgetMonthly: 9000,
  sleepType: 'early',
  isVegetarian: true,
  isNonSmoker: true,
  baseBreakdown: {
    cityCampus: 30,
    branchBatch: 20,
    budgetFit: 24,
    lifestyle: 20,
  },
};

test('computeDeterministicMatch returns 94/100 for default Rohan -> Aarav profile', () => {
  const defaultUser = {
    city: 'Pune',
    campus: 'VIT Pune (Bibwewadi)',
    batch: 'MCA · 2026–2028',
    budgetMonthly: 10000,
    sleepSchedule: 'Early riser (6 AM – 10:30 PM)',
    dietSmoking: 'Vegetarian · Non-smoker',
  };

  const first = computeDeterministicMatch(sampleCandidate, defaultUser);
  const second = computeDeterministicMatch(sampleCandidate, defaultUser);
  assert.equal(first.score, 94);
  assert.deepEqual(first, second);
});

test('computeDeterministicMatch is deterministic and does not penalize unfilled preferences', () => {
  const emptyUser = {
    city: '',
    campus: '',
    batch: '',
    budgetMonthly: 0,
    sleepSchedule: '',
    dietSmoking: '',
  };

  const result = computeDeterministicMatch(sampleCandidate, emptyUser);
  assert.equal(result.breakdown.cityCampus, 24);
  assert.equal(result.breakdown.branchBatch, 15);
  assert.equal(result.breakdown.budgetFit, 20);
  assert.equal(result.breakdown.lifestyle, 25);
  assert.equal(result.score, 84);
});
