// The arithmetic, kept apart from the page so it can be tested.
export const WEEKS = 46, DAY = 8; // working weeks a year, hours in a working day
export const PER_YEAR = { day: WEEKS * 5, week: WEEKS, month: 12 };

/** `check` is the minutes someone still spends looking over each result */
export function work({ minutes, times, per, people, rate, share, build, run, check = 0 }) {
  const goes = times * PER_YEAR[per] * people, hours = (goes * minutes) / 60, cost = hours * rate;
  const hoursSaved = Math.max(0, (goes * ((minutes * share) / 100 - check)) / 60);
  const plan = (part) => {
    const monthly = (hoursSaved * part * rate) / 12 - run;
    return { monthly, payback: monthly <= 0 ? Infinity : build / monthly, threeYears: monthly * 36 - build };
  };
  const { monthly, payback, threeYears } = plan(1);
  return { hours, cost, hoursSaved, savedMonthly: monthly, payback, threeYears, half: plan(0.5), verdict: judge(cost, monthly, payback) };
}

function judge(cost, savedMonthly, payback) {
  if (cost === 0) return 'empty';
  if (savedMonthly <= 0) return 'never';
  if (payback <= 6) return 'yes';
  if (payback <= 18) return 'probably';
  if (payback <= 36) return 'slow';
  return 'no';
}

/** Adds up the tasks worth doing */
export function together(tasks) {
  const good = tasks.map((t) => ({ t, r: work(t) })).filter(({ r }) => r.verdict === 'yes' || r.verdict === 'probably');
  return { count: good.length, hours: good.reduce((n, { r }) => n + r.hoursSaved, 0), saved: good.reduce((n, { r }) => n + r.savedMonthly * 12, 0), build: good.reduce((n, { t }) => n + t.build, 0) };
}

// ---------- tasks to and from a link ----------
const KEYS = ['task', 'minutes', 'times', 'per', 'people', 'rate', 'share', 'check', 'build', 'run'];
const safe = (v) => encodeURIComponent(v).replaceAll('~', '%7E').replaceAll('!', '%21'); // the two marks used as separators
export const pack = (tasks) => tasks.map((t) => KEYS.map((k) => safe(t[k])).join('~')).join('!');
export function unpack(text) {
  return text.split('!').slice(0, 12).map((part) => {
    const v = part.split('~'); if (v.length !== KEYS.length) return null;
    const t = {}; for (const [i, k] of KEYS.entries()) { let x; try { x = decodeURIComponent(v[i]); } catch { return null; } if (k === 'task') t[k] = x.slice(0, 60); else if (k === 'per') { if (!(x in PER_YEAR)) return null; t[k] = x; } else { const n = Number(x); if (!Number.isFinite(n) || n < 0 || x === '') return null; t[k] = k === 'share' ? Math.min(100, n) : n; } }
    return t;
  }).filter(Boolean);
}
