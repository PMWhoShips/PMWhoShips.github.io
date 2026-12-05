// Prepared answers for the "Ask me" box. Written from Harshdeep's verified career record and his own words; no live AI.
const QA = [
  {
    id: 'rescue',
    q: 'How do you rescue a project that is already late?',
    keywords: ['rescue', 'late', 'delay', 'delayed', 'behind', 'deadline', 'turnaround', 'troubled', 'failing', 'save', 'recover'],
    a: "I start with a retrospective, so we fix what actually went wrong, not what people assume. Then a fresh plan, and a reset with the client so everyone agrees on what we're building. When I took over a public-health platform that had missed its deadline, that got it live in four months. Most rescues are an alignment problem before they're a technical one."
  },
  {
    id: 'stall',
    q: 'What do you do when a project is stuck?',
    keywords: ['stuck', 'stall', 'stalled', 'stalls', 'blocked', 'blocker', 'unresponsive', 'silent', 'chasing', 'unclear', 'ambiguity', 'ambiguous', 'next'],
    a: "Stop chasing harder and change the question: what can we make certain on our side, and who owns this next? Then I write down the next five steps. Recently an analyst on my team was stuck on a client contact who was leaving. We updated the plan, named the risks, went looking for the new owner and made sure our own data and commitments were beyond question."
  },
  {
    id: 'team',
    q: 'How big are the teams you have led?',
    keywords: ['team', 'teams', 'managing', 'manage', 'manager', 'lead', 'led', 'leading', 'people', 'size', 'big', 'hire', 'hired', 'hiring', 'mentor', 'mentoring', 'leadership'],
    a: "Cross-functional teams of 10 to 15 at ClickLabs. At my current company, a five-person core team plus DevOps on my most technical program, and about eight people on a WHO surveillance program. I've also hired two people, built the interview kits for QA and project roles, and I mentor other project managers."
  },
  {
    id: 'influence',
    q: "How do you get teams that don't report to you to deliver?",
    keywords: ['influence', 'authority', 'report', 'stakeholder', 'stakeholders', 'align', 'alignment', 'cross-functional', 'convince', 'states'],
    a: "I make the right thing easy. On an 8-state launch I trained each state's master trainers before go-live, so they owned their rollout. For the data, every state got the same template, I checked each file myself and sent back specific fixes instead of \"please correct\", and one tracker showed every state where it stood."
  },
  {
    id: 'pushback',
    q: 'How do you push back on a client?',
    keywords: ['push', 'pushback', 'no', 'conflict', 'scope', 'client', 'disagree', 'difficult', 'creep', 'change'],
    a: "In writing, and framed as a risk to their data rather than a cost to my team. When a state health team asked for a third master-data update in one month, I asked them to confirm one final version with every district before we touched production. We did one clean update instead of three more, and the contract was renewed the following month."
  },
  {
    id: 'ai',
    q: 'How do you use AI in your work?',
    keywords: ['ai', 'claude', 'chatgpt', 'llm', 'automation', 'automate', 'tools', 'build', 'code', 'coding', 'genai', 'playbook'],
    a: "Every day, hands-on, and with a written playbook: plan before changing anything, ask one question at a time, never invent a number, verify before calling anything done. I designed my company's AI-assisted delivery workflow, built a Claude plugin three colleagues now use, and built this site the same way."
  },
  {
    id: 'why',
    q: 'How did you get into program management?',
    keywords: ['why', 'background', 'story', 'engineering', 'start', 'started', 'began', 'career', 'journey', 'path', 'became', 'choose', 'chose', 'into'],
    a: "Sideways. I studied electronics engineering to build cars, but running our college events is what hooked me. My first job was in sales and it didn't work out. The company invited me back to look after clients directly, I picked up the technical side there, and someone suggested project management. Software turned out to be the most interesting problem I'd found, so I stayed."
  },
  {
    id: 'mistake',
    q: "What's a mistake you've learned from?",
    keywords: ['mistake', 'failure', 'fail', 'failed', 'wrong', 'learn', 'learned', 'learnt', 'regret', 'weakness'],
    a: "I once told a client an issue was fixed, and it broke again the next morning. I owned it with them directly and changed how I work: nothing gets a \"resolved\" message until I've verified it on the live system myself. I report test results the same way, proven, disproven and not yet run, never \"mostly done\"."
  },
  {
    id: 'quality',
    q: 'How do you keep quality high?',
    keywords: ['quality', 'defect', 'defects', 'bugs', 'bug', 'testing', 'qa', 'requirements'],
    a: "Most defects start as unclear requirements, so that's where I fix them: check-ins during scoping, priorities agreed with the client up front, monthly delivery reviews and clean tracking. At ClickLabs that cut post-release defects by more than 15%."
  },
  {
    id: 'scale',
    q: 'How many programs can you run at once?',
    keywords: ['many', 'concurrent', 'parallel', 'portfolio', 'programs', 'projects', 'once', 'juggle', 'multiple'],
    a: "Four to seven at a time, in a portfolio of about ₹2.75 Cr across public health, agritech and grant management. What makes it work is honest status: red early beats green until the deadline."
  }
];

const VISIBLE_CHIPS = 4;

function tokenize(text) {
  return String(text || '').toLowerCase().match(/[a-z0-9-]+/g) || [];
}

function matchQuestion(text) {
  const words = new Set(tokenize(text));
  if (words.size === 0) return null;
  let best = null;
  let bestScore = 0;
  for (const item of QA) {
    const score = item.keywords.reduce((n, k) => n + (words.has(k) ? 1 : 0), 0);
    if (score > bestScore) { best = item; bestScore = score; }
  }
  return best;
}

function initAsk(root) {
  const log = root.querySelector('[data-ask-log]');
  const form = root.querySelector('[data-ask-form]');
  const input = root.querySelector('[data-ask-input]');
  const chips = root.querySelector('[data-ask-chips]');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let typing = null;

  const buttons = QA.map((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = item.q;
    b.hidden = i >= VISIBLE_CHIPS;
    b.addEventListener('click', () => answer(item.q, item));
    chips.appendChild(b);
    return b;
  });
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'chip chip-more';
  more.textContent = 'More questions (' + (QA.length - VISIBLE_CHIPS) + ')';
  more.addEventListener('click', () => {
    buttons.forEach((b) => { b.hidden = false; });
    more.remove();
    buttons[VISIBLE_CHIPS].focus();
  });
  chips.appendChild(more);

  function bubble(cls, text) {
    const el = document.createElement('div');
    el.className = 'msg ' + cls;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function answer(question, item) {
    if (typing) { clearInterval(typing.id); typing.el.textContent = typing.full; typing = null; }
    bubble('msg-q', question);
    if (!item) {
      const el = bubble('msg-a', '');
      el.innerHTML = 'I haven’t written an answer to that one yet. <a href="mailto:harshdeep.s.m.7@gmail.com">Email me</a> and I’ll answer it properly.';
      return;
    }
    const el = bubble('msg-a', '');
    if (reduce) { el.textContent = item.a; return; }
    let i = 0;
    const id = setInterval(() => {
      i += 3;
      el.textContent = item.a.slice(0, i);
      log.scrollTop = log.scrollHeight;
      if (i >= item.a.length) { clearInterval(id); typing = null; }
    }, 16);
    typing = { id, el, full: item.a };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    answer(text, matchQuestion(text));
    input.value = '';
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QA, matchQuestion, initAsk, VISIBLE_CHIPS };
} else {
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-ask]').forEach(initAsk);
  });
}
