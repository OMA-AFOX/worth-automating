// Run with: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pack, together, unpack, work } from './sums.js';

const base = { task: 'x', minutes: 60, times: 1, per: 'week', people: 2, rate: 50, share: 50, check: 0, build: 2000, run: 0 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('hours, cost and savings add up', () => {
  const r = work(base);
  assert.equal(r.hours, 92); assert.equal(r.cost, 4600); assert.equal(r.hoursSaved, 46);
  near(r.savedMonthly, 2300 / 12); near(r.payback, 2000 / (2300 / 12)); near(r.threeYears, 6900 - 2000);
  assert.equal(r.verdict, 'probably');
});

test('daily and monthly tasks use the right number of times a year', () => {
  assert.equal(work({ ...base, per: 'day' }).hours, 460);
  assert.equal(work({ ...base, per: 'month' }).hours, 24);
});

test('time spent checking comes off the saving, and never makes it negative', () => {
  assert.equal(work({ ...base, check: 10 }).hoursSaved, (92 * 20) / 60);
  assert.equal(work({ ...base, check: 45 }).hoursSaved, 0); assert.equal(work({ ...base, check: 45 }).verdict, 'never');
});

test('the cautious case halves the saving but not the running cost', () => {
  const r = work({ ...base, run: 20 }); near(r.half.monthly, 2300 / 24 - 20); near(r.half.threeYears, (2300 / 24 - 20) * 36 - 2000);
});

test('verdicts are honest about bad ideas', () => {
  assert.equal(work({ ...base, run: 1000 }).verdict, 'never'); assert.equal(work({ ...base, share: 0 }).verdict, 'never');
  assert.equal(work({ ...base, build: 50000 }).verdict, 'no'); assert.equal(work({ ...base, build: 5000 }).verdict, 'slow');
  assert.equal(work({ ...base, build: 500 }).verdict, 'yes'); assert.equal(work({ ...base, times: 0 }).verdict, 'empty'); assert.equal(work({ ...base, build: 0 }).payback, 0);
});

test('the total only counts tasks worth doing', () => {
  const t = together([base, { ...base, build: 500 }, { ...base, run: 1000 }]);
  assert.equal(t.count, 2); assert.equal(t.hours, 92); near(t.saved, 4600); assert.equal(t.build, 2500);
});

test('links carry tasks there and back, and rubbish is ignored', () => {
  const list = [{ ...base, task: 'Chase ~ invoices! £ & 100%' }, { ...base, minutes: 12.5, per: 'day' }];
  assert.deepEqual(unpack(pack(list)), list);
  assert.deepEqual(unpack('hello!a~b~c'), []); assert.deepEqual(unpack(pack([{ ...base, minutes: -5 }])), []); assert.deepEqual(unpack(pack([{ ...base, per: 'year' }])), []);
});
