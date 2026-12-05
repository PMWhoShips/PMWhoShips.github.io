// Film panels: each story plays on its own like a short video, independent of scroll.
// Plays when at least ~45% of the panel is on screen, pauses when it leaves, and the visitor can
// pause, replay or jump to a chapter. Reduced motion: starts on the final frame, paused.

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

// Index of the chapter (beat) that time t (0..1) falls in.
function beatIndex(beats, t) {
  let idx = 0;
  for (let i = 0; i < beats.length; i++) if (t >= beats[i].at) idx = i;
  return idx;
}

// Progress (0..1) of t between a and b, eased out.
function span(t, a, b) {
  const x = clamp01((t - a) / Math.max(b - a, 1e-6));
  return 1 - Math.pow(1 - x, 3);
}

// How full chapter i's segment is at time t.
function segmentFill(beats, i, t) {
  const start = beats[i].at;
  const end = i + 1 < beats.length ? beats[i + 1].at : 1;
  return clamp01((t - start) / Math.max(end - start, 1e-6));
}

function createFilm(root, opts) {
  const { duration, beats, render } = opts;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const when = root.querySelector('[data-film-when]');
  const title = root.querySelector('[data-film-title]');
  const text = root.querySelector('[data-film-text]');
  const btn = root.querySelector('[data-film-toggle]');
  const ring = root.querySelector('[data-film-ring]');
  const chaptersEl = root.querySelector('[data-film-chapters]');
  const caption = root.querySelector('.film-caption');
  const label = btn ? btn.getAttribute('aria-label').replace(/^Play /, '') : 'story';
  const CIRC = 2 * Math.PI * 20;
  if (ring) ring.style.strokeDasharray = String(CIRC);

  const segs = beats.map((b, i) => {
    const s = document.createElement('button');
    s.type = 'button';
    s.className = 'seg';
    s.innerHTML = '<i></i>';
    s.setAttribute('aria-label', 'Chapter ' + (i + 1) + ': ' + b.title);
    s.addEventListener('click', () => { seek(b.at + 0.0001); state.userPaused = false; if (!state.playing) play(); });
    chaptersEl && chaptersEl.appendChild(s);
    return s;
  });

  const state = { t: 0, playing: false, userPaused: false, ended: false, visible: false, last: 0, beat: -1, raf: 0 };

  function paint() {
    const t = state.t;
    const bi = beatIndex(beats, t);
    if (bi !== state.beat) {
      state.beat = bi;
      const b = beats[bi];
      if (when) when.textContent = b.when || '';
      if (title) title.textContent = b.title;
      if (text) text.textContent = b.text || '';
      root.dataset.beat = String(bi);
      if (caption && state.playing && !reduce) {
        caption.classList.remove('beat-in');
        void caption.offsetWidth; // restart the caption entrance once per chapter
        caption.classList.add('beat-in');
      }
    }
    segs.forEach((s, i) => s.firstChild.style.transform = 'scaleX(' + segmentFill(beats, i, t).toFixed(4) + ')');
    if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - t));
    render(t, bi);
  }

  function setButton() {
    root.classList.toggle('is-playing', state.playing);
    root.classList.toggle('is-ended', state.ended);
    if (!btn) return;
    btn.setAttribute('aria-label', (state.ended ? 'Replay ' : state.playing ? 'Pause ' : 'Play ') + label);
  }

  function frame(now) {
    if (!state.playing) return;
    const dt = Math.min(now - state.last, 100);
    state.last = now;
    state.t = clamp01(state.t + dt / duration);
    paint();
    if (state.t >= 1) { state.playing = false; state.ended = true; setButton(); return; }
    state.raf = requestAnimationFrame(frame);
  }

  function play() {
    if (state.playing) return;
    if (state.ended) { state.t = 0; state.ended = false; state.beat = -1; }
    state.playing = true;
    state.last = performance.now();
    setButton();
    state.raf = requestAnimationFrame(frame);
  }

  function pause() {
    state.playing = false;
    cancelAnimationFrame(state.raf);
    setButton();
  }

  function seek(t) {
    state.t = clamp01(t);
    state.ended = state.t >= 1;
    paint();
    setButton();
  }

  if (btn) btn.addEventListener('click', () => {
    if (state.playing) { state.userPaused = true; pause(); }
    else { state.userPaused = false; play(); }
  });

  if (reduce) { seek(1); }
  else {
    seek(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        state.visible = e.isIntersecting;
        if (state.visible && !state.userPaused && !state.ended) play();
        else if (!state.visible && state.playing) pause();
      }, { threshold: 0.45 }).observe(root);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.playing) pause();
      else if (!document.hidden && state.visible && !state.userPaused && !state.ended) play();
    });
  }

  return { play, pause, seek, state };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { beatIndex, span, segmentFill, clamp01 };
}
