// Run with: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { work } from './sums.js';

const base = { minutes: 60, times: 1, per: 'week', people: 2, rate: 50, share: 50, build: 2000, run: 0 };

test('hours, cost and savings add up', () => {
  const r = work(base);
  assert.equal(r.hours, 92);
  assert.equal(r.cost, 4600);
  assert.equal(r.hoursSaved, 46);
  assert.ok(Math.abs(r.savedMonthly - 2300 / 12) < 1e-9);
  assert.ok(Math.abs(r.payback - 2000 / (2300 / 12)) < 1e-9);
  assert.ok(Math.abs(r.threeYears - (6900 - 2000)) < 1e-9);
  assert.equal(r.verdict, 'probably');
});

test('daily and monthly tasks use the right number of times a year', () => {
  assert.equal(work({ ...base, per: 'day' }).hours, 460);
  assert.equal(work({ ...base, per: 'month' }).hours, 24);
});

test('verdicts are honest about bad ideas', () => {
  assert.equal(work({ ...base, run: 1000 }).verdict, 'never');
  assert.equal(work({ ...base, share: 0 }).verdict, 'never');
  assert.equal(work({ ...base, build: 50000 }).verdict, 'no');
  assert.equal(work({ ...base, build: 5000 }).verdict, 'slow');
  assert.equal(work({ ...base, build: 500 }).verdict, 'yes');
  assert.equal(work({ ...base, times: 0 }).verdict, 'empty');
  assert.equal(work({ ...base, build: 0 }).payback, 0);
});
