import { DAY, WEEKS, pack, together, unpack, work } from './sums.js';

// Starting points with made-up numbers, for people to change
const IDEAS = [
  { task: 'Weekly sales report', minutes: 90, times: 1, per: 'week', people: 3, rate: 40, share: 80, check: 10, build: 4000, run: 40 },
  { task: 'Researching leads before calls', minutes: 25, times: 4, per: 'day', people: 2, rate: 35, share: 70, check: 3, build: 6000, run: 120 },
  { task: 'Chasing unpaid invoices', minutes: 12, times: 15, per: 'week', people: 1, rate: 30, share: 75, check: 1, build: 2500, run: 30 },
  { task: 'Sorting support emails', minutes: 3, times: 60, per: 'day', people: 1, rate: 25, share: 60, check: 0.5, build: 7000, run: 150 },
  { task: 'Copying orders between systems', minutes: 6, times: 20, per: 'day', people: 1, rate: 24, share: 95, check: 0.5, build: 3500, run: 25 },
  { task: 'Screening job applications', minutes: 8, times: 40, per: 'month', people: 2, rate: 38, share: 40, check: 2, build: 5000, run: 60 },
  { task: 'Yearly budget slides', minutes: 480, times: 0.1, per: 'month', people: 1, rate: 60, share: 50, check: 60, build: 3000, run: 20 },
];
const $ = (id) => document.getElementById(id), form = $('form'), fields = form.elements;
const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n; };
const TAG = { empty: 'Needs numbers', yes: 'Do it', probably: 'Probably', slow: 'Slow to pay', no: 'Leave it', never: 'Never pays' };

// Everything lives in the address after the #, so a link carries the numbers and nothing is sent anywhere
const link = new URLSearchParams(location.hash.slice(1)), given = unpack(link.get('t') || '');
const s = { tasks: given.length ? given : [IDEAS[0], IDEAS[1], IDEAS[2], IDEAS[6]].map((t) => ({ ...t })), at: 0 };
if (['GBP', 'EUR', 'USD'].includes(link.get('c'))) $('currency').value = link.get('c');
$('ideas').append(...IDEAS.map((t, i) => new Option(t.task, i)));

const money = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: $('currency').value, maximumFractionDigits: 0 }).format(Math.round(n) || 0);
const count = (n) => `${Math.round(n).toLocaleString('en-GB')} ${Math.round(n) === 1 ? 'hour' : 'hours'}`;
const days = (h) => { const d = h / DAY; return `${d < 10 ? Math.round(d * 10) / 10 : Math.round(d).toLocaleString('en-GB')} working ${d.toFixed(1) === '1.0' ? 'day' : 'days'}`; };
const months = (n) => (n < 1 ? 'under a month' : n < 23.5 ? `about ${Math.round(n)} ${Math.round(n) === 1 ? 'month' : 'months'}` : `about ${(n / 12).toFixed(1).replace('.0', '')} years`);

function open(i) { s.at = i; const t = s.tasks[i]; for (const k of Object.keys(t)) fields[k].value = t[k]; draw(true); }

function draw(fresh) {
  const t = s.tasks[s.at], r = work(t);
  const WORDS = {
    empty: ['Add some numbers', 'Fill in how long the task takes and how often it happens.'],
    yes: ['Yes, automate it', `It pays for itself in ${months(r.payback)}.`],
    probably: ['Probably, yes', `It pays for itself in ${months(r.payback)}. Worth it if the task isn’t about to change.`],
    slow: ['Only if it’s painful', `It takes ${months(r.payback)} to pay for itself. A smaller, cheaper version may make more sense.`],
    no: ['No, leave it alone', `It would take ${months(r.payback)} to pay for itself. Your money is better spent elsewhere.`],
    never: ['No, it never pays off', 'Running it would cost as much as it saves, or more.'],
  };
  $('shareOut').textContent = `${t.share}%`; $('task').textContent = t.task || 'Your task';
  [$('verdict').textContent, $('why').textContent] = WORDS[r.verdict];
  $('receipt').dataset.verdict = r.verdict;
  $('rows').replaceChildren(...[
    ['Time spent a year', count(r.hours)], ['What that costs', money(r.cost)], ['Time you’d get back', count(r.hoursSaved)], ['Saved a year, after running costs', money(r.savedMonthly * 12)], ['Ahead after three years', money(r.threeYears)],
    ['If it saves only half as much', r.half.payback === Infinity ? 'Never pays' : `Pays in ${months(r.half.payback).replace('about ', '')}`],
  ].map(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); return d; }));
  if (fresh) { $('receipt').classList.remove('print'); void $('receipt').offsetWidth; $('receipt').classList.add('print'); }
  chart(t, r); year(t, r); ledger();
  history.replaceState(null, '', `#${new URLSearchParams({ c: $('currency').value, t: pack(s.tasks) })}`);
}

/** The tasks, best first, each with a bar showing where it ends up after three years */
function ledger() {
  const all = s.tasks.map((t, i) => ({ t, i, r: work(t) })).sort((a, b) => b.r.threeYears - a.r.threeYears), most = Math.max(1, ...all.map((x) => Math.abs(x.r.threeYears)));
  const list = $('list'), focus = document.activeElement?.closest?.('#list li')?.dataset.i;
  list.replaceChildren(...all.map(({ t, i, r }) => {
    const li = el('li', i === s.at ? 'on' : ''), b = el('button', 'row'), bar = el('span', 'bar'), fill = el('i', r.threeYears < 0 ? 'bad' : ''); li.dataset.i = i; b.type = 'button'; b.setAttribute('aria-current', i === s.at);
    fill.style.width = `${Math.max(1.5, (Math.abs(r.threeYears) / most) * 100)}%`; bar.append(fill);
    b.append(el('span', 'name', t.task || 'Your task'), el('span', `tag ${r.verdict}`, TAG[r.verdict]), bar, el('b', '', `${r.threeYears > 0 ? '+' : ''}${money(r.threeYears)}`)); b.addEventListener('click', () => open(i)); li.append(b);
    if (s.tasks.length > 1) { const x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${t.task || 'this task'}`); x.addEventListener('click', () => { s.tasks.splice(i, 1); open(Math.min(s.tasks.length - 1, i <= s.at ? Math.max(0, s.at - 1) : s.at)); }); li.append(x); }
    return li;
  }));
  if (focus != null) list.querySelector(`[data-i="${focus}"] .row`)?.focus({ preventScroll: true });
  const { count: n, hours, saved, build } = together(s.tasks);
  $('sum').textContent = n ? `${n === 1 ? 'One task is' : `${n} tasks are`} worth doing. ${n === 1 ? 'It' : 'Together they'} would give back ${days(hours)} and ${money(saved)} a year, for ${money(build)} up front.` : 'None of these are worth automating yet.';
}

function chart(t, r) {
  const start = -t.build, end = r.threeYears, low3 = r.half.threeYears, top = Math.max(0, start, end, low3), low = Math.min(0, start, end, low3), span = top - low || 1;
  const x = (m) => 6 + (m / 36) * 388, y = (n) => 24 + ((top - n) / span) * 118, year = (m, label) => `<text x="${x(m)}" y="164" text-anchor="${m === 36 ? 'end' : m ? 'middle' : 'start'}">${label}</text>`;
  $('chart').setAttribute('aria-label', `Starts at ${money(start)} and reaches ${money(end)} after three years, or ${money(low3)} if it saves only half as much`);
  $('chart').innerHTML = `
    <line x1="6" x2="394" y1="${y(0)}" y2="${y(0)}" class="zero"/>
    <path d="M${x(0)} ${y(start)}L${x(36)} ${y(low3)}" class="half"/>
    <path d="M${x(0)} ${y(start)}L${x(36)} ${y(end)}" class="${end >= 0 ? 'good' : 'bad'}"/>
    ${r.payback > 0 && r.payback <= 36 ? `<circle cx="${x(r.payback)}" cy="${y(0)}" r="6"/>` : ''}
    <text x="394" y="${Math.max(13, y(end) - 9)}" text-anchor="end" class="end">${money(end)}</text>
    ${year(0, 'Now')}${year(12, 'Year 1')}${year(24, 'Year 2')}${year(36, 'Year 3')}`;
}

/** A person's working year as squares, one a day */
function year(t, r) {
  const size = WEEKS * 5, spent = r.hours / DAY, back = r.hoursSaved / DAY, people = Math.max(1, Math.ceil(spent / size - 1e-9)), shown = Math.min(people, 3), scale = people > 3 ? (shown * size) / spent : 1, box = $('dots');
  $('yearTitle').textContent = r.hours ? `That’s ${days(r.hours)} a year` : 'A working year';
  $('yearText').textContent = !r.hours ? 'Each square is one working day.' : people > 1 ? `More than one person’s whole job. Each square is one working day${people > 3 ? ', squeezed to fit' : ''}.` : `Each square is one day of one person’s working year${t.people > 1 ? ', with everyone’s time added together' : ''}.`;
  const total = shown * size; while (box.children.length < total) box.append(el('i')); while (box.children.length > total) box.lastChild.remove();
  const a = Math.round(back * scale), b = Math.round(spent * scale); [...box.children].forEach((n, i) => { const c = i < a ? 'back' : i < b ? 'stay' : ''; if (n.className !== c) { n.className = c; n.style.transitionDelay = `${Math.min(500, i * 2.4)}ms`; } });
  box.setAttribute('aria-label', `${Math.round(spent)} days spent a year, of which ${Math.round(back)} would come back`);
}

form.addEventListener('input', (e) => { const k = e.target.name, t = s.tasks[s.at]; if (k) t[k] = k === 'task' ? e.target.value.slice(0, 60) : k === 'per' ? e.target.value : Math.max(0, Number(e.target.value) || 0); draw(false); });
form.addEventListener('submit', (e) => e.preventDefault());
const add = (t) => { if (s.tasks.length > 11) return; s.tasks.push(t); open(s.tasks.length - 1); fields.task.focus({ preventScroll: true }); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
$('add').addEventListener('click', () => { add({ task: '', minutes: 30, times: 1, per: 'week', people: 1, rate: s.tasks[s.at].rate, share: 70, check: 2, build: 3000, run: 30 }); });
$('ideas').addEventListener('change', (e) => { if (e.target.value !== '') add({ ...IDEAS[e.target.value] }); e.target.value = ''; });
$('copy').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(location.href); b.textContent = 'Link copied'; } catch { prompt('Copy this link:', location.href); }
  setTimeout(() => { b.textContent = 'Copy a link to all of this'; }, 1800);
});
open(s.tasks.map((t, i) => [work(t).threeYears, i]).sort((a, b) => b[0] - a[0])[0][1]);
