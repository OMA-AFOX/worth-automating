// The arithmetic, kept apart from the page so it can be tested.
export const WEEKS = 46;
const PER_YEAR = { day: WEEKS * 5, week: WEEKS, month: 12 };

export function work({ minutes, times, per, people, rate, share, build, run }) {
  const hours = (minutes / 60) * times * PER_YEAR[per] * people;
  const cost = hours * rate;
  const hoursSaved = (hours * share) / 100;
  const savedMonthly = (hoursSaved * rate) / 12 - run;
  const payback = build === 0 && savedMonthly > 0 ? 0 : savedMonthly > 0 ? build / savedMonthly : Infinity;
  const threeYears = savedMonthly * 36 - build;
  return { hours, cost, hoursSaved, savedMonthly, payback, threeYears, verdict: judge(cost, savedMonthly, payback) };
}

function judge(cost, savedMonthly, payback) {
  if (cost === 0) return 'empty';
  if (savedMonthly <= 0) return 'never';
  if (payback <= 6) return 'yes';
  if (payback <= 18) return 'probably';
  if (payback <= 36) return 'slow';
  return 'no';
}
