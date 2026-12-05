// The four film panels. Every date and number traces to profile/career-record.md; visuals are illustrations.

const FILMS = {
  pcva: {
    duration: 17000,
    beats: [
      { at: 0, when: 'Apr 2024', title: 'Took it over', text: 'Already past its February deadline. An unhappy client and a team that had lost people.' },
      { at: 0.15, when: 'Apr–Aug 2024', title: 'Retrospective', text: 'First, find what had actually gone wrong, not what people assumed.' },
      { at: 0.29, when: 'Apr–Aug 2024', title: 'A new plan', text: 'The project plan, rebuilt from scratch.' },
      { at: 0.43, when: 'Apr–Aug 2024', title: 'Client reset', text: 'The client, the state team and our developers agreeing on exactly what we were building.' },
      { at: 0.57, when: 'Apr–Aug 2024', title: 'Delivery', text: 'Driven with the tech lead, weekends included.' },
      { at: 0.71, when: '20 Aug 2024', title: 'Live', text: 'Doctors coded 124 cases on day one.' },
      { at: 0.86, when: '2024–25', title: 'Scale', text: '50K+ verbal autopsies, 300+ users and two contract renewals.' }
    ]
  },
  mhm: {
    duration: 17000,
    beats: [
      { at: 0, when: '27 May 2024', title: 'Trainers first', text: 'I trained master trainers from seven states, three days before launch.' },
      { at: 0.14, when: '30 May 2024', title: 'Live', text: 'Eight state programmes on one system, about two months after I joined.' },
      { at: 0.28, when: 'May–Jul 2024', title: 'One template, every file checked', text: "Then each state's existing data had to come across. One template for everyone, every file checked before upload." },
      { at: 0.5, when: 'May–Jul 2024', title: 'Two mismatches caught', text: "Village codes in two states didn't match the government's official list. Caught in the checks, fixed before upload." },
      { at: 0.7, when: 'By Jul 2024', title: 'Migrated, state by state', text: 'Geography, users, beneficiaries, sessions, tests. I ran the backend upload myself.' },
      { at: 0.86, when: 'Aug–Oct 2024', title: 'Kept shipping', text: 'A Play Store app in August, Assamese language in October.' }
    ]
  },
  agri: {
    duration: 15000,
    beats: [
      { at: 0, when: 'Before', title: 'A week in a lab', text: 'Samples went to a lab. Results came back a week or more later.' },
      { at: 0.2, when: '2026', title: 'Testing moved to the site', text: 'A web portal and two mobile apps, so a sample could be tested where it was collected.' },
      { at: 0.42, when: '2026', title: 'A quality ladder', text: 'Internal QA, then tester sign-off, then client review, before anything reached the field.' },
      { at: 0.64, when: '22 May 2026', title: 'Live', text: 'In production, then running at three sites.' },
      { at: 0.82, when: '2026', title: 'Minutes, not a week', text: '2K+ samples tested, with results in minutes on site.' }
    ]
  },
  manual: {
    duration: 16000,
    beats: [
      { at: 0, when: 'The message', title: 'One ordinary client message' },
      { at: 0.13, when: 'Step 1 of 5', title: 'Check before answering' },
      { at: 0.3, when: 'Step 2 of 5', title: "Ask, don't guess" },
      { at: 0.47, when: 'Step 3 of 5', title: 'Draft with the facts' },
      { at: 0.64, when: 'Step 4 of 5', title: 'Flag the risk' },
      { at: 0.81, when: 'Step 5 of 5', title: 'Leave a handoff' }
    ]
  }
};

const MHM_STATES = ['Assam', 'Andhra Pradesh', 'Maharashtra I', 'Maharashtra II', 'Jharkhand', 'Gujarat', 'Rajasthan', 'Uttar Pradesh'];
const MHM_FLAGGED = [1, 6]; // Andhra Pradesh and Rajasthan: village-code mismatches
const MHM_LABELS = ['Waiting', 'Template sent', 'Checked', 'Mismatch, fix sent', 'Uploaded'];
// Programme index -> map region. Maharashtra ran two programmes.
const MHM_REGION = ['Assam', 'Andhra Pradesh', 'Maharashtra', 'Maharashtra', 'Jharkhand', 'Gujarat', 'Rajasthan', 'Uttar Pradesh'];

// Migration stage for programme i at time t: 0 waiting, 1 template, 2 checked, 3 mismatch, 4 uploaded.
function mhmStage(i, t) {
  const start = 0.3 + i * 0.05;
  const flagged = MHM_FLAGGED.includes(i);
  if (t < start) return 0;
  if (t < start + 0.06) return 1;
  if (!flagged) return t < start + 0.12 ? 2 : 4;
  const fixed = Math.max(start + 0.14, 0.64);
  return t < fixed ? 3 : 4;
}

// Map colour state for a region at time t: off, live, migrating, mismatch, done.
// A region with two programmes shows the least-finished one.
function mhmRegionState(region, t) {
  if (t < 0.14) return 'off';
  const stages = MHM_REGION.map((r, i) => (r === region ? mhmStage(i, t) : null)).filter((x) => x !== null);
  if (!stages.length) return 'none';
  if (stages.includes(3)) return 'mismatch';
  const s = Math.min(...stages);
  return s === 0 ? 'live' : s === 4 ? 'done' : 'migrating';
}

function mhmCount(t) {
  if (t < 0.14) return { num: '0', label: 'programmes live' };
  if (t < 0.3) return { num: '8', label: 'programmes live, one system' };
  const n = MHM_STATES.filter((_, i) => mhmStage(i, t) === 4).length;
  return { num: String(n), label: 'of 8 programmes migrated' };
}

// PCVA numbers: day-one counter (live chapter) and the scale counter (last chapter).
function pcvaCount(t) {
  const live = Math.round(124 * Math.min(Math.max((t - 0.72) / 0.09, 0), 1));
  const x = Math.min(Math.max((t - 0.87) / 0.1, 0), 1);
  const n = 124 + (50749 - 124) * (1 - Math.pow(1 - x, 3));
  return { live: String(live), scale: n < 1000 ? String(Math.round(n)) : Math.floor(n / 1000) + 'K+' };
}

function agriLab(t) {
  const fill = Math.min(t / 0.95, 1);
  return { fill, label: fill < 1 ? 'Day ' + Math.max(1, Math.ceil(fill * 7)) : 'A week or more' };
}

function agriSite(t) {
  if (t < 0.2) return { fill: 0, label: 'Not built yet', done: false };
  const fill = Math.min((t - 0.22) / 0.1, 1);
  return { fill: Math.max(fill, 0), label: fill < 1 ? 'Testing…' : 'Minutes', done: fill >= 1 };
}

function initPcva(root) {
  const live = root.querySelector('[data-pcva-live]');
  const scale = root.querySelector('[data-pcva-scale]');
  const pics = root.querySelectorAll('.pv');
  return (t, bi) => {
    pics.forEach((el, k) => el.classList.toggle('is-on', k === bi));
    const c = pcvaCount(t);
    if (live.textContent !== c.live) live.textContent = c.live;
    if (scale.textContent !== c.scale) scale.textContent = c.scale;
  };
}

function initMhm(root) {
  const svg = root.querySelector('[data-india]');
  const num = root.querySelector('[data-mhm-count]');
  const lab = root.querySelector('[data-mhm-count-label]');
  const NS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', INDIA_VIEWBOX);
  const regions = {};
  Object.keys(INDIA).forEach((name) => {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', INDIA[name]);
    path.dataset.name = name;
    path.dataset.state = MHM_REGION.includes(name) ? 'off' : 'none';
    svg.appendChild(path);
    if (MHM_REGION.includes(name)) regions[name] = path;
  });
  // Programme regions drawn last so their outlines sit on top.
  Object.values(regions).forEach((p) => svg.appendChild(p));
  return (t) => {
    Object.entries(regions).forEach(([name, p]) => {
      const s = mhmRegionState(name, t);
      if (p.dataset.state !== s) p.dataset.state = s;
    });
    const c = mhmCount(t);
    if (num.textContent !== c.num) num.textContent = c.num;
    if (lab.textContent !== c.label) lab.textContent = c.label;
  };
}

function initAgri(root) {
  const lab = root.querySelector('[data-route-lab]');
  const site = root.querySelector('[data-route-site]');
  const labTime = root.querySelector('[data-route-lab-time]');
  const siteTime = root.querySelector('[data-route-site-time]');
  const rungs = root.querySelectorAll('[data-agri-ladder] li');
  const rungAt = [0.44, 0.5, 0.56, 0.66];
  return (t) => {
    const l = agriLab(t);
    const s = agriSite(t);
    lab.style.setProperty('--fill', l.fill.toFixed(4));
    site.style.setProperty('--fill', s.fill.toFixed(4));
    labTime.textContent = l.label;
    siteTime.textContent = s.label;
    site.classList.toggle('is-done', s.done);
    site.classList.toggle('is-idle', t < 0.2);
    rungs.forEach((r, k) => r.classList.toggle('is-on', t >= rungAt[k]));
  };
}

// Which replies are showing, and whether a pane is "typing", at time t.
// Reply k appears at chapter at[k], after a short typing pause at the start of that chapter.
const MANUAL_DEFAULT_AT = [1, 2, 4];
const MANUAL_MINE_AT = [1, 2, 3, 4, 5];
function manualPane(at, beats, t) {
  const bi = beatIndex(beats, t);
  const frac = segmentFill(beats, bi, t);
  const shown = at.filter((b) => b < bi || (b === bi && frac >= 0.3)).length;
  const typing = at.includes(bi) && frac < 0.3;
  return { shown, typing };
}

function initManual(root) {
  const beats = FILMS.manual.beats;
  const panes = [
    { el: root.querySelector('[data-pane="default"]'), items: root.querySelectorAll('[data-manual-default] li'), at: MANUAL_DEFAULT_AT },
    { el: root.querySelector('[data-pane="mine"]'), items: root.querySelectorAll('[data-manual-mine] li'), at: MANUAL_MINE_AT }
  ];
  return (t) => panes.forEach((p) => {
    const s = manualPane(p.at, beats, t);
    p.items.forEach((li, k) => li.classList.toggle('is-on', k < s.shown));
    p.el.classList.toggle('is-typing', s.typing && t < 1);
  });
}

const INIT = { pcva: initPcva, mhm: initMhm, agri: initAgri, manual: initManual };

if (typeof module !== 'undefined' && module.exports) {
  const film = require('./film.js'); global.beatIndex = film.beatIndex; global.segmentFill = film.segmentFill;
  module.exports = { manualPane, MANUAL_DEFAULT_AT, MANUAL_MINE_AT, FILMS, MHM_STATES, MHM_FLAGGED, MHM_LABELS, MHM_REGION, mhmStage, mhmRegionState, mhmCount, pcvaCount, agriLab, agriSite };
} else {
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('films');
    document.querySelectorAll('[data-film]').forEach((root) => {
      const key = root.dataset.film;
      if (!FILMS[key] || !INIT[key]) return;
      createFilm(root, { ...FILMS[key], render: INIT[key](root) });
    });
  });
}
