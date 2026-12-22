import { work } from './sums.js';

const EXAMPLE = { task: 'Weekly sales report', minutes: 90, times: 2, per: 'week', people: 3, currency: 'GBP', rate: 40, share: 70, build: 4000, run: 50 };
const $ = (id) => document.getElementById(id);
const form = $('form'), fields = form.elements;

// Everything lives in the address after the #, so a link carries the numbers and nothing is sent anywhere
const fromLink = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
for (const [key, value] of Object.entries({ ...EXAMPLE, ...fromLink })) if (key in EXAMPLE) fields[key].value = value;

const num = (name) => Math.max(0, Number(fields[name].value) || 0);
const read = () => ({
  task: fields.task.value.trim(), per: fields.per.value || 'week', currency: fields.currency.value || 'GBP',
  minutes: num('minutes'), times: num('times'), people: num('people'), rate: num('rate'), share: num('share'), build: num('build'), run: num('run'),
});

const months = (n) => (n < 1 ? 'under a month' : n < 23.5 ? `about ${Math.round(n)} ${Math.round(n) === 1 ? 'month' : 'months'}` : `about ${(n / 12).toFixed(1).replace('.0', '')} years`);

function update() {
  const v = read(), r = work(v);
  const money = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: v.currency, maximumFractionDigits: 0 }).format(Math.round(n) || 0);
  const count = (n) => `${Math.round(n).toLocaleString('en-GB')} ${Math.round(n) === 1 ? 'hour' : 'hours'}`;
  const WORDS = {
    empty: ['Add some numbers', 'Fill in how long the task takes and how often it happens.'],
    yes: ['Yes, automate it', `It pays for itself in ${months(r.payback)}.`],
    probably: ['Probably, yes', `It pays for itself in ${months(r.payback)}. Worth it if the task isn’t about to change.`],
    slow: ['Only if it’s painful', `It takes ${months(r.payback)} to pay for itself. A smaller, cheaper version may make more sense.`],
    no: ['No, leave it alone', `It would take ${months(r.payback)} to pay for itself. Your money is better spent elsewhere.`],
    never: ['No, it never pays off', 'Running it would cost as much as it saves, or more.'],
  };
  $('shareOut').textContent = `${v.share}%`;
  $('task').textContent = v.task || 'Your task';
  [$('verdict').textContent, $('why').textContent] = WORDS[r.verdict];
  $('rows').replaceChildren(...[
    ['Time spent a year', count(r.hours)], ['What that costs', money(r.cost)],
    ['Time you’d get back', count(r.hoursSaved)], ['Saved a year, after running costs', money(r.savedMonthly * 12)],
    ['Ahead after three years', money(r.threeYears)],
  ].map(([k, val]) => { const d = document.createElement('div'), t = document.createElement('dt'), n = document.createElement('dd'); t.textContent = k; n.textContent = val; d.append(t, n); return d; }));
  chart(v, r, money);
  history.replaceState(null, '', `#${new URLSearchParams(v)}`);
}

function chart(v, r, money) {
  const start = -v.build, end = r.threeYears, top = Math.max(0, start, end), low = Math.min(0, start, end), span = top - low || 1;
  const x = (m) => 6 + (m / 36) * 388, y = (n) => 24 + ((top - n) / span) * 118;
  const good = end >= 0, year = (m, label) => `<text x="${x(m)}" y="164" text-anchor="${m === 36 ? 'end' : m ? 'middle' : 'start'}">${label}</text>`;
  $('chart').setAttribute('aria-label', `Starts at ${money(start)} and reaches ${money(end)} after three years`);
  $('chart').innerHTML = `
    <line x1="6" x2="394" y1="${y(0)}" y2="${y(0)}" class="zero"/>
    <path d="M${x(0)} ${y(start)}L${x(36)} ${y(end)}" class="${good ? 'good' : 'bad'}"/>
    ${r.payback > 0 && r.payback <= 36 ? `<circle cx="${x(r.payback)}" cy="${y(0)}" r="6"/>` : ''}
    <text x="394" y="${Math.max(13, y(end) - 9)}" text-anchor="end" class="end">${money(end)}</text>
    ${year(0, 'Now')}${year(12, 'Year 1')}${year(24, 'Year 2')}${year(36, 'Year 3')}`;
}

form.addEventListener('input', update);
form.addEventListener('submit', (e) => e.preventDefault());
$('copy').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copied'; } catch { prompt('Copy this link:', location.href); }
  setTimeout(() => { e.target.textContent = 'Copy a link to this'; }, 1800);
});
update();
