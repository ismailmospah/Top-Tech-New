/* Shared by every page: film player, navigation bar, highlighted words, preview videos */
const TT = (() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = (v) => { if (!calm) { const p = v.play(); if (p) p.catch(() => {}); } };

  const dlg = $('film'), fv = $('filmV');
  const mv = '?v=' + (document.documentElement.dataset.m || 1);

  /* The voice of whichever film is in front of the visitor, one at a time.
     Clips stay muted videos; their sound is a separate small file started together with the picture.
     Browsers allow sound only after a tap, click or key, so it wakes on the first one. */
  const sound = (() => {
    const btn = $('snd'), bank = new Map();
    let ctx = null, on = true, key = null, cur = null, node = null, timer = 0;
    try { on = localStorage.getItem('tt-sound') !== 'off'; } catch (e) { /* storage blocked */ }
    const live = () => on && !!ctx && ctx.state === 'running';
    const draw = () => {
      const l = live(); btn.classList.toggle('live', l); btn.classList.toggle('talk', l && !!node); btn.classList.toggle('muted', !on);
      btn.setAttribute('aria-label', l ? btn.dataset.off : btn.dataset.on);
    };
    const load = (id) => {
      if (!bank.has(id)) {
        const get = fetch(`/assets/sound/${id}.m4a${mv}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b));
        get.catch(() => bank.delete(id)); bank.set(id, get);
      }
      return bank.get(id);
    };
    const stop = () => {
      if (!node) return;
      const { src, gain } = node, t = ctx.currentTime; node = null;
      gain.gain.setTargetAtTime(0, t, 0.07); src.stop(t + 0.35); draw();
    };
    const begin = async (c) => {
      if (!c || c.done || !live() || dlg.open || document.hidden) return;
      let buf; try { buf = await load(c.id); } catch (e) { return; }
      const v = c.video && c.video();
      // wait for the picture, but never hold the voice back for long
      if (v && (v.paused || v.readyState < 3)) await new Promise((go) => { v.addEventListener('playing', go, { once: true }); setTimeout(go, 1200); });
      if (cur !== c || c.done || node || !live() || dlg.open || document.hidden) return;
      let from = 0;
      if (v && !v.paused) { if (v.currentTime < 0.25) from = v.currentTime; else v.currentTime = 0; }
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buf; src.loop = !!c.loop; src.connect(gain).connect(ctx.destination);
      const me = node = { src, gain, c, t: ctx.currentTime - from, d: buf.duration };
      src.onended = () => { if (node === me) { node = null; c.done = true; draw(); } };
      src.start(0, from); draw();
    };
    const wake = (e) => {
      if (!on || (ctx && ctx.state === 'running') || (e && e.target.closest && e.target.closest('#snd'))) return;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        // otherwise an iPhone on silent plays the pictures without the voice
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (x) { /* older Safari */ }
        ctx = new AC(); ctx.onstatechange = draw;
      }
      ctx.resume().then(() => { draw(); begin(cur); }).catch(() => {});
    };
    ['pointerup', 'touchend', 'click', 'keydown'].forEach((n) => addEventListener(n, wake, { capture: true, passive: true }));
    btn.addEventListener('click', () => {
      if (live()) { on = false; stop(); } else { on = true; if (cur) cur.done = false; if (ctx && ctx.state === 'running') begin(cur); else wake(); }
      try { localStorage.setItem('tt-sound', on ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
      draw();
    });
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { stop(); ctx.suspend(); } else if (on) ctx.resume().catch(() => {}); });
    // k names the moment, id the sound file; a passing scroll never starts a clip
    const cue = (k, id, video, loop) => {
      if (k === key) return;
      key = k; clearTimeout(timer); stop(); cur = null;
      if (k) timer = setTimeout(() => { cur = { key: k, id, video, loop, done: false }; begin(cur); }, 180);
    };
    const drop = (k) => { if (k === key) cue(null); };
    // how far the voice has got, or null while there is no sound to follow
    const at = (k) => (!live() || k !== key ? null : node && node.c.key === k ? Math.min(1, (ctx.currentTime - node.t) / node.d) : cur && cur.done ? 1 : 0);
    draw();
    return { cue, drop, at, live, stop, btn };
  })();
  const film = (id, title) => { fv.src = `/assets/video/${id}.mp4`; dlg.setAttribute('aria-label', title); sound.stop(); dlg.showModal(); fv.play().catch(() => {}); };
  document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', () => film(b.dataset.film, b.dataset.title)));
  $('filmX').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { fv.pause(); fv.removeAttribute('src'); fv.load(); });

  const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -22% 0px' });
  document.querySelectorAll('mark').forEach((m) => io.observe(m));

  // the bar leaves while you scroll down and comes back as soon as you scroll up
  const nav = $('nav'), home = document.body.classList.contains('p-home');
  let seen = 0;
  // the words step aside after a few seconds, so the button never sits on the text of a phone
  const invite = () => { if (sound.btn.classList.contains('in')) return; sound.btn.classList.add('in'); setTimeout(() => sound.btn.classList.add('small'), 6000); };
  const drawNav = () => {
    const y = scrollY, top = y < innerHeight * 0.12;
    nav.classList.toggle('past', !home || !top); if (!home || !top) invite();
    if (top) nav.classList.remove('away');
    else if (Math.abs(y - seen) > 6) nav.classList.toggle('away', y > seen);
    if (Math.abs(y - seen) > 6) seen = y;
  };
  addEventListener('scroll', drawNav, { passive: true }); drawNav();

  // a card shows its still, and plays its preview while it is pointed at, focused or picked.
  // Touch screens have no pointer to hover with, so there the card in the middle of the screen plays.
  const cards = (list) => {
    const name = (v) => v.dataset.src.match(/([\w-]+)\.mp4/)[1];
    const on = (c) => { const v = c.querySelector('video'); if (calm) return; sound.cue('card-' + name(v), name(v), () => v); if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('live'), { once: true }); } play(v); };
    const off = (c) => { const v = c.querySelector('video'); sound.drop('card-' + name(v)); if (!c.querySelector('input:checked')) v.pause(); };
    if (matchMedia('(hover: hover)').matches) list.forEach((c) => { c.addEventListener('pointerenter', () => on(c)); c.addEventListener('pointerleave', () => off(c)); c.addEventListener('focusin', () => on(c)); c.addEventListener('focusout', () => off(c)); });
    else { const mid = new IntersectionObserver((xs) => xs.forEach((x) => (x.isIntersecting ? on : off)(x.target)), { rootMargin: '-32% 0px -32% 0px' }); list.forEach((c) => mid.observe(c)); }
    return { on, off };
  };
  return { $, calm, play, film, cards, sound, mv };
})();
