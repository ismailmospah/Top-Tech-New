(() => {
  const { $, calm, play, film, sound, mv } = TT;
  const D = JSON.parse($('data').textContent);
  const root = document.documentElement;
  const rtl = root.dir === 'rtl';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const back = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
  const el = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.append(n); return n; };

  let W = innerWidth, H = innerHeight;

  /* ------------------------------------------------ headline: kashida in Arabic, the width axis in English */
  const lines = [...document.querySelectorAll('.ln')].map((n) => ({ n, a: n.dataset.a, b: n.dataset.b, cur: 0, base: 0, last: null }));
  const setLine = (l, v) => {
    if (rtl) {
      const k = Math.max(0, Math.round(v));
      if (k !== l.last) { l.n.textContent = l.a + 'ـ'.repeat(k) + l.b; l.last = k; }
    } else {
      const w = Math.round(clamp(v, 25, 151) * 2) / 2;
      if (w !== l.last) { l.n.style.fontStretch = w + '%'; l.last = w; }
    }
  };
  // Every line is stretched until it fills the same measure, the way the studio sets its posters.
  const fitLines = () => {
    const target = $('heroCopy').clientWidth * (rtl ? 0.97 : 0.96), h1 = $('fit');
    h1.style.fontSize = '';
    lines.forEach((l) => setLine(l, rtl ? 1 : 25));
    const over = Math.max(...lines.map((l) => l.n.offsetWidth)) / target;
    if (over > 1) h1.style.fontSize = parseFloat(getComputedStyle(h1).fontSize) / over + 'px';
    lines.forEach((l) => {
      if (rtl) {
        setLine(l, 0); const w0 = l.n.offsetWidth;
        setLine(l, 20); const step = (l.n.offsetWidth - w0) / 20;
        l.base = step > 0 ? Math.max(0, Math.floor((target - w0) / step)) : 3;
      } else {
        let lo = 25, hi = 151;
        for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; setLine(l, m); if (l.n.offsetWidth > target) hi = m; else lo = m; }
        l.base = lo;
      }
      setLine(l, l.cur || (rtl ? 0 : 25));
    });
  };

  // one word pulled to a given width: kashida in Arabic, letter width in English
  const words = new Map([...document.querySelectorAll('.kash')].map((n) => [n, { n, a: n.dataset.a, b: n.dataset.b, base: 0, last: null }]));
  const fitWord = (l, target) => {
    const box = l.n.parentNode, low = rtl ? 0 : 25; box.style.fontSize = '';
    setLine(l, low); const w0 = l.n.offsetWidth;
    if (w0 > target) box.style.fontSize = (parseFloat(getComputedStyle(box).fontSize) * target * 0.98) / w0 + 'px';
    if (rtl) { setLine(l, 0); const w = l.n.offsetWidth; setLine(l, 20); const step = (l.n.offsetWidth - w) / 20; l.base = step > 0 ? Math.max(0, Math.floor((target - w) / step)) : 0; }
    else { let lo = 25, hi = 151; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; setLine(l, m); if (l.n.offsetWidth > target) hi = m; else lo = m; } l.base = lo; }
    setLine(l, low);
  };
  const pull = (l, t) => setLine(l, rtl ? l.base * t : 25 + (l.base - 25) * t);

  /* ------------------------------------------------ who we are: the character sits on the stretched line */
  const who = $('who'), whoTop = $('whoTop'), whoGuy = $('whoGuy'), whoWord = words.get(whoTop.querySelector('.kash'));
  let ends = [0, 0];
  const layoutWho = () => {
    fitWord(whoWord, whoTop.clientWidth - (rtl ? 0 : whoGuy.offsetWidth * 0.92));
    if (rtl) ends = [whoWord.a, whoWord.b].map((x) => { whoWord.n.textContent = x; return whoWord.n.offsetWidth; });
    whoWord.last = null; pull(whoWord, 0);
  };
  const drawWho = (sc) => {
    const y = sc + H - who.offsetTop;
    if (y < 0 || sc > who.offsetTop + who.offsetHeight) return;
    const t = calm ? 1 : inOut(clamp((y / H - 0.18) / 0.72)); pull(whoWord, t);
    const w = whoWord.n.offsetWidth, g = whoGuy.offsetWidth, x = rtl ? ends[0] + Math.max(0, w - ends[0] - ends[1]) / 2 - g / 2 : w - g * 0.04;
    whoGuy.style.transform = `translateX(${rtl ? -x : x}px) rotate(${calm ? 0 : (1 - t) * (rtl ? 9 : -9)}deg)`;
  };

  /* ------------------------------------------------ hero: the logo's play shape opens into the reel */
  const hero = $('hero'), word = $('word'), lens = $('lens'), tint = $('tint'), guy = $('guy'), copy = $('heroCopy'), bar = $('reelbar'), reel = $('reel');
  const wt = word.querySelector('.w-t'), wp = word.querySelector('.w-p');
  const SX = 824.67, SY = 904, SW = 387, SH = 537;
  const shape = (x, y, k) => {
    const p = (a, b) => `${(x + (a - SX) * k).toFixed(1)} ${(y + (b - SY) * k).toFixed(1)}`;
    return `path("M${p(824.67, 927.94)}L${p(824.67, 1426.89)}C${p(824.67, 1430.3)} ${p(826.8, 1433.4)} ${p(829.96, 1434.6)}L${p(844.2, 1440.2)}C${p(845.5, 1440.7)} ${p(846.9, 1440.9)} ${p(848.3, 1440.7)}C${p(877.5, 1436.8)} ${p(1197.9, 1389.7)} ${p(1211.7, 1177.1)}C${p(1212.1, 961)} ${p(848.3, 910.9)} ${p(848.3, 910.9)}C${p(848.3, 910.9)} ${p(839.4, 909.1)} ${p(830.6, 915.8)}C${p(826.8, 918.6)} ${p(824.67, 923.2)} ${p(824.67, 927.94)}Z")`;
  };
  let rest = null, box = null;
  const measure = () => {
    W = root.clientWidth; H = hero.querySelector('.hero-stage').clientHeight;
    // upright phones open the reel into a whole 16:9 frame; everywhere else it fills the stage
    const wide = W <= 820 && H > W * 1.1;
    const bw = wide ? Math.min(W - 20, (H - 260) * 16 / 9) : W;
    box = { w: bw, h: wide ? (bw * 9) / 16 : H, y: wide ? H * 0.52 : H / 2 };
    hero.classList.toggle('reel-wide', wide);
    lens.style.width = box.w + 'px'; lens.style.height = box.h + 'px';
    hero.style.setProperty('--reel-top', box.y - box.h / 2 + 'px'); hero.style.setProperty('--reel-end', box.y + box.h / 2 + 'px');
    const s = hero.querySelector('.hero-stage').getBoundingClientRect(), r = word.getBoundingClientRect();
    const u = r.width / 1486;
    rest = { x: r.left - s.left + (SX - 338) * u, y: r.top - s.top + (SY - 617) * u, h: SH * u, u };
  };
  // on phones the character hangs between the logo and the headline, whatever height the headline ends up
  const placeGuy = () => {
    if (W > 820) { guy.style.top = guy.style.height = ''; return; }
    const top = rest.y + rest.h * 0.72, end = copy.offsetTop - 4;
    guy.style.top = top + 'px'; guy.style.height = Math.max(90, end - top) + 'px';
  };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, cy: -1 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / W - 0.5; mouse.y = e.clientY / H - 0.5; mouse.cy = e.clientY; }, { passive: true });

  let t0 = 0, lit = false;
  const drawHero = (sc, now) => {
    const p = clamp(sc / (hero.offsetHeight - H));
    const intro = calm ? 1 : clamp((now - t0) / 1100);
    // the page already shows the reel's first frame inside the logo; the film takes over once it is really moving
    if (!lit && (reel.currentTime > 0 || p > 0.004)) { lit = true; root.classList.add('lit'); }
    const e = inOut(span(p, 0.02, 0.72));
    const { w: bw, h: bh } = box, k0 = bh / SH, k1 = Math.max((3 * bw) / SW, (2.8 * bh) / SH);
    const rs = rest.h / bh;
    // one continuous zoom: the layer scales up to full size first, after that only the shape keeps growing
    const size = k0 * rs * Math.pow(k1 / (k0 * rs), e), s = Math.min(1, size / k0), k = size / s;
    const m = inOut(clamp(e / (Math.log(1 / rs) / Math.log(k1 / (k0 * rs)))));
    const lx = (q) => bw / 2 - 0.38 * SW * q, ly = (q) => bh / 2 - 0.5 * SH * q;
    const cx = mix(rest.x + 0.38 * SW * k0 * rs, W / 2, m), cy = mix(rest.y + rest.h / 2, box.y, m);
    lens.style.transform = `translate(${cx - (bw / 2) * s}px,${cy - (bh / 2) * s}px) scale(${s})`;
    lens.style.clipPath = e > 0.995 ? 'none' : shape(lx(k), ly(k), k);
    tint.style.opacity = 1 - span(e, 0.05, 0.5);
    const away = Math.pow(e, 1.4) * 2600;
    wt.setAttribute('transform', `translate(${-away} 0)`);
    wp.setAttribute('transform', `translate(${away} 0)`);
    word.style.opacity = 1 - span(e, 0.5, 0.75);

    const out = span(p, 0.02, 0.3);
    copy.style.transform = `translateX(${(rtl ? 1 : -1) * out * out * 70}vw)`;
    copy.style.visibility = out >= 1 ? 'hidden' : 'visible';
    const land = calm ? 1 : back(clamp((now - t0 - 500) / 900));
    const f = calm ? 0 : Math.sin(now / 1300);
    guy.style.transform = `translate(${(1 - land) * -60 + mouse.sx * -3 + span(p, 0.05, 0.5) * 90}vw,${(1 - land) * -70 + f * 1.1 + mouse.sy * -2 + span(p, 0.05, 0.5) * 60}vh) rotate(${(1 - land) * -40 + f * 1.6 + mouse.sx * 5}deg)`;
    bar.classList.toggle('on', p > 0.72);

    lines.forEach((l, i) => {
      const go = calm ? 1 : back(clamp((now - t0 - 250 - i * 120) / 900));
      let near = 0;
      if (mouse.cy >= 0 && p < 0.1 && W > 820) { const r = l.n.getBoundingClientRect(); near = clamp(1 - Math.abs(mouse.cy - (r.top + r.height / 2)) / (r.height * 1.1)); }
      const goal = rtl ? l.base * go + near * 5 : 25 + (l.base - 25) * go - near * 34;
      l.cur += (goal - l.cur) * (intro < 1 ? 1 : 0.16);
      setLine(l, l.cur);
    });
  };

  /* ------------------------------------------------ the studio's film: pencil on one side of the curve, film on the other */
  const own = $('own'), strip = $('strip'), stripC = $('stripC'), stripE = $('stripE');
  const tracks = [...strip.querySelectorAll('.strip-t')], shots = [...stripC.querySelectorAll('video')];
  let sh = 0, sw = 0;
  const layoutOwn = () => {
    sh = Math.round(W < 821 ? Math.min(H * 0.46, W * 0.74) : Math.min(H * 0.56, W * 0.42)); sw = (sh * 16) / 9;
    strip.style.setProperty('--sh', sh + 'px');
    own.style.height = `${H + sw * (shots.length - 1) * (W < 821 ? 1.05 : 0.85)}px`;
  };
  const drawOwn = (sc) => {
    const y = sc - own.offsetTop;
    if (y < -H || y > own.offsetHeight) { shots.forEach((v) => v.paused || v.pause()); return; }
    const p = clamp(y / (own.offsetHeight - H));
    const x = W / 2 - sw / 2 - p * sw * (shots.length - 1);
    tracks.forEach((t) => { t.style.transform = `translate3d(${x}px,0,0)`; });
    // the pointer can pull the curve back over the drawing; at the end it sweeps the last scene into colour
    const g = sh * 0.3, b = mix(W * 0.5 - g * 0.55 + (W > 820 ? mouse.sx * W * 0.34 : 0), W + 20, inOut(span(p, 0.93, 1)));
    const c = `C${b} 0 ${b + g} ${sh * 0.094} ${b + g} ${sh / 2}C${b + g * 0.96} ${sh * 0.9} ${b + g * 0.08} ${sh * 0.99} ${b} ${sh}`;
    stripC.style.clipPath = `path("M-20 0H${b}${c}H-20Z")`;
    stripE.setAttribute('d', `M${b} 0${c}`);
    shots.forEach((v, i) => {
      const l = x + i * sw, near = l < W * 1.5 && l + sw > -W * 0.5, show = l < b + g && l + sw > 0;
      if (near && !v.src) v.src = v.dataset.src;
      if (show && v.paused && !document.hidden) play(v); else if (!show && !v.paused) v.pause();
    });
  };
  const lazyIO = new IntersectionObserver((xs) => xs.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) { if (!v.src) v.src = v.dataset.src; play(v); } else v.pause(); }), { threshold: 0.2 });
  document.querySelectorAll('.lazyv').forEach((v) => lazyIO.observe(v));

  /* ------------------------------------------------ work: clip width = film length */
  const work = $('work'), track = $('tlTrack'), clipsEl = $('tlClips'), ruler = $('tlRuler'), monitor = $('monitor'), stage = $('workStage');
  const total = D.projects.reduce((s, p) => s + p.dur, 0);
  let pps = 8, active = -1;
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let acc = 0;
  D.projects.forEach((p, i) => {
    p.at = acc; acc += p.dur;
    const b = el('button', 'clip', clipsEl); b.type = 'button'; b.setAttribute('aria-label', p.title);
    b.style.cssText = `--c:${p.bg};--k:${p.ink}`;
    el('i', '', b).style.backgroundImage = `url(/assets/strip/${p.id}.jpg)`; el('span', '', b).textContent = p.title;
    b.addEventListener('click', () => { if (i === active) film(p.id, p.title); else goClip(i); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible') && i !== active) goClip(i); });
    p.el = b;
  });
  const workTravel = () => work.offsetHeight - H;
  const goClip = (i) => { const p = D.projects[i]; scrollTo({ top: work.offsetTop + ((p.at + p.dur / 2) / total) * workTravel(), behavior: calm ? 'auto' : 'smooth' }); };
  const layoutWork = () => {
    pps = W < 821 ? 5 : 8;
    work.style.height = `${H + total * pps * (W < 821 ? 1.15 : 0.95)}px`;
    D.projects.forEach((p) => { p.el.style.width = p.dur * pps + 'px'; });
    ruler.replaceChildren();
    for (let s = 0; s <= total; s += 30) { const b = el('b', '', ruler); b.style.left = s * pps + 'px'; b.textContent = mmss(s); }
  };
  const swapIn = (box, id) => {
    const l = el('div', 'layer', box);
    const im = el('img', '', l); im.src = `/assets/poster/${id}.jpg`; im.alt = '';
    if (!calm) { const v = el('video', '', l); v.muted = v.loop = v.playsInline = true; v.style.opacity = 0; v.src = `/assets/preview/${id}.mp4${mv}`; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true }); play(v); }
    const old = [...box.querySelectorAll('.layer')].slice(0, -1);
    setTimeout(() => old.forEach((o) => { const v = o.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } o.remove(); }), 700);
  };
  const restart = (n) => { n.classList.remove('swap'); void n.offsetWidth; n.classList.add('swap'); };
  const setProject = (i) => {
    active = i; const p = D.projects[i];
    stage.style.setProperty('--wbg', p.bg); stage.style.setProperty('--wink', p.ink);
    monitor.style.setProperty('--ar', p.v ? 0.5625 : 1.7778);
    $('wTitle').textContent = p.title; $('wKind').textContent = p.kind; restart($('wTitle')); restart($('wKind'));
    D.projects.forEach((q, j) => q.el.classList.toggle('on', j === i));
    swapIn(monitor, p.id);
  };
  const drawWork = (sc) => {
    const y = sc - work.offsetTop;
    if (y < -H * 1.2 || y > work.offsetHeight + H * 0.2) return;
    const s = clamp(y / workTravel()) * total;
    track.style.transform = `translate3d(${W / 2 - s * pps}px,0,0)`;
    $('tlTime').textContent = mmss(s);
    let i = D.projects.findIndex((p) => s < p.at + p.dur); if (i < 0) i = D.projects.length - 1;
    if (i !== active) setProject(i);
  };
  const openActive = () => film(D.projects[active].id, D.projects[active].title);
  monitor.addEventListener('click', openActive); $('wPlay').addEventListener('click', openActive);

  /* ------------------------------------------------ services: the MOTION keyboard */
  const POLY = [
    [[0, 545], [8, 510], [128, 402], [395, 332], [440, 348], [468, 396], [560, 565], [568, 600], [583, 735], [575, 767], [515, 793], [232, 870], [180, 858], [148, 822]],
    [[468, 398], [500, 380], [555, 365], [745, 316], [792, 335], [822, 383], [862, 447], [915, 540], [925, 590], [948, 715], [935, 745], [915, 755], [768, 792], [590, 836], [540, 822], [515, 793], [575, 767], [583, 735], [568, 600], [560, 565]],
    [[862, 447], [1068, 391], [1105, 402], [1130, 430], [1170, 500], [1218, 607], [1234, 650], [1248, 800], [1225, 838], [890, 926], [848, 920], [813, 885], [768, 792], [915, 755], [935, 745], [948, 715], [925, 590], [915, 540]],
    [[496, 252], [502, 226], [618, 122], [880, 54], [927, 74], [1003, 208], [1048, 285], [1055, 310], [1068, 391], [862, 447], [822, 383], [792, 335], [745, 316], [555, 365]],
    [[1003, 208], [1063, 152], [1330, 85], [1372, 97], [1390, 123], [1500, 320], [1508, 350], [1530, 500], [1518, 524], [1490, 540], [1218, 609], [1170, 500], [1130, 430], [1105, 402], [1068, 391], [1055, 310], [1048, 285]],
    [[1390, 123], [1443, 68], [1705, 0], [1742, 8], [1767, 40], [1880, 240], [1888, 265], [1908, 410], [1897, 442], [1870, 453], [1560, 536], [1528, 532], [1518, 524], [1530, 500], [1508, 350], [1500, 320]],
  ];
  const keysEl = $('keys'), services = $('services');
  let cur = -1, touched = false, auto = 0, servicesOn = false;
  const keys = D.services.map((s, i) => {
    const b = el('button', 'key', keysEl); b.type = 'button'; b.setAttribute('aria-label', s.title); b.setAttribute('aria-pressed', 'false');
    b.style.clipPath = `polygon(${POLY[i].map(([x, y]) => `${((x / 1908) * 100).toFixed(2)}% ${((y / 927) * 100).toFixed(2)}%`).join(',')})`;
    b.addEventListener('click', () => { touched = true; press(i); });
    return b;
  });
  const press = (i) => {
    if (i === cur) return; cur = i;
    keys.forEach((k, j) => { k.classList.toggle('on', j === i); k.setAttribute('aria-pressed', j === i); });
    const s = D.services[i]; $('sTitle').textContent = s.title; $('sText').textContent = s.text; restart($('sTitle')); restart($('sText'));
    swapIn($('screenV'), 'k-' + s.id);
  };
  addEventListener('keydown', (e) => {
    if (!servicesOn || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return;
    const letters = ['KeyM', 'KeyO', 'KeyT', 'KeyI', 'KeyO', 'KeyN'];
    if (!letters.includes(e.code)) return;
    touched = true; press(e.code === 'KeyO' ? (cur === 1 ? 4 : 1) : letters.indexOf(e.code));
  });
  new IntersectionObserver(([x]) => {
    servicesOn = x.isIntersecting;
    if (servicesOn && cur < 0) press(0);
    clearTimeout(auto);
    // with the sound on, every clip gets to finish its line
    const next = () => { auto = setTimeout(() => { if (!touched) press((cur + 1) % keys.length); next(); }, sound.live() ? 7400 : 5000); };
    if (servicesOn && !calm) next();
  }, { threshold: 0.35 }).observe(services);

  /* ------------------------------------------------ process: one frame, five states */
  const AT = [0, 1, 2, 2.5, 3], nums = [...$('nums').children];
  const proc = $('process'), lays = [...document.querySelectorAll('.lay')], steps = [...$('steps').children], wipe = $('wipe'), procV = $('procV'), frame = $('frame');
  const bars = D.wave.map((v) => { const b = el('i', '', $('wave')); b.style.setProperty('--h', Math.max(0.06, Math.pow(v, 2.6)).toFixed(2)); return b; });
  const names = steps.map((s) => words.get(s.querySelector('.kash')));
  const layoutProc = () => names.forEach((l) => fitWord(l, l.n.parentNode.clientWidth));
  nums.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: proc.offsetTop + ((i + 0.3) / steps.length) * (proc.offsetHeight - H), behavior: calm ? 'auto' : 'smooth' })));
  let step = -1;
  const drawProc = (sc) => {
    const y = sc - proc.offsetTop;
    if (y < -H || y > proc.offsetHeight) return;
    if (!procV.src) procV.src = procV.dataset.src;
    const q = clamp(y / (proc.offsetHeight - H)) * steps.length;
    const fw = frame.clientWidth; let edge = -1;
    lays.forEach((l, i) => {
      if (!i) return;
      const t = inOut(span(q, AT[i] - 0.2, AT[i] + 0.12));
      l.style.clipPath = rtl ? `inset(0 0 0 ${(1 - t) * 100}%)` : `inset(0 ${(1 - t) * 100}% 0 0)`;
      if (t > 0 && t < 1) edge = t;
    });
    wipe.style.opacity = edge < 0 ? 0 : 1;
    if (edge >= 0) wipe.style.transform = `translateX(${(rtl ? 1 - edge : edge) * fw - 4}px)`;
    const now = clamp(Math.floor(q + 0.1), 0, steps.length - 1);
    if (now !== step) { step = now; proc.dataset.step = now; nums.forEach((b, i) => b.classList.toggle('on', i === now)); steps.forEach((s, i) => s.classList.toggle('on', i === now)); if (now === 3) play(procV); else procV.pause(); }
    names.forEach((l, i) => { if (Math.abs(i - q + 0.5) < 1.2) pull(l, calm ? 1 : inOut(span(q, i - 0.12, i + 0.62))); });
    const said = sound.at('voice'), vo = (said === null ? span(q, 1.05, 1.85) : said) * bars.length;
    bars.forEach((b, i) => b.classList.toggle('on', i < vo));
  };

  /* ------------------------------------------------ toys: drag and throw */
  const toysBox = $('toys'); let z = 10; const moving = new Set();
  const place = (t) => { t.n.style.translate = `${t.x}px ${t.y}px`; t.n.style.rotate = `${t.r}deg`; };
  toysBox.querySelectorAll('.toy').forEach((n) => {
    const t = { n, x: 0, y: 0, vx: 0, vy: 0, r: parseFloat(n.style.getPropertyValue('--r')), held: false, lx: 0, ly: 0, lt: 0 };
    n.draggable = false; n.addEventListener('dragstart', (e) => e.preventDefault());
    n.addEventListener('pointerdown', (e) => { n.setPointerCapture(e.pointerId); t.held = true; t.vx = t.vy = 0; t.lx = e.clientX; t.ly = e.clientY; t.lt = e.timeStamp; n.style.zIndex = ++z; n.classList.add('drag'); });
    n.addEventListener('pointermove', (e) => {
      if (!t.held) return;
      const dx = e.clientX - t.lx, dy = e.clientY - t.ly, dt = Math.max(8, e.timeStamp - t.lt);
      t.x += dx; t.y += dy; t.vx = mix(t.vx, (dx / dt) * 16, 0.5); t.vy = mix(t.vy, (dy / dt) * 16, 0.5); t.r += dx * 0.05;
      t.lx = e.clientX; t.ly = e.clientY; t.lt = e.timeStamp; place(t);
    });
    n.addEventListener('pointerdown', () => { t.far = 0; }); n.addEventListener('pointermove', (e) => { if (t.held) t.far += Math.abs(e.movementX) + Math.abs(e.movementY); });
    if (n.classList.contains('mood')) n.addEventListener('click', () => { if (t.far > 8) { t.far = 0; return; } const im = n.firstElementChild, m = ['smile', 'wink', 'wow']; im.src = `/assets/img/${m[(m.findIndex((x) => im.src.includes(x)) + 1) % 3]}.webp`; });
    const drop = () => { if (!t.held) return; t.held = false; n.classList.remove('drag'); if (!calm) moving.add(t); };
    n.addEventListener('pointerup', drop); n.addEventListener('pointercancel', drop);
  });
  // two characters keep moving: 30 frames cut from the Moho recording, played forwards then backwards
  const sprites = [...toysBox.querySelectorAll('.sprite')]; let near = false, last = -1;
  new IntersectionObserver(([x]) => { near = x.isIntersecting; if (near) toysBox.classList.add('live'); }, { rootMargin: '60% 0px' }).observe(toysBox);
  const drawSprites = (now) => {
    const k = Math.floor(now / 95); if (!near || calm || k === last) return; last = k;
    sprites.forEach((n, i) => { const q = (k + i * 17) % 58, fr = q < 30 ? q : 58 - q; n.style.backgroundPosition = `${(fr % 6) * 20}% ${Math.floor(fr / 6) * 25}%`; });
  };
  const drawToys = () => moving.forEach((t) => {
    if (t.held) { moving.delete(t); return; }
    const b = toysBox.getBoundingClientRect(), r = t.n.getBoundingClientRect();
    if ((r.left < b.left && t.vx < 0) || (r.right > b.right && t.vx > 0)) t.vx *= -0.75;
    if ((r.top < b.top && t.vy < 0) || (r.bottom > b.bottom && t.vy > 0)) t.vy *= -0.75;
    t.x += t.vx; t.y += t.vy; t.r += t.vx * 0.12; t.vx *= 0.955; t.vy *= 0.955; place(t);
    if (Math.abs(t.vx) + Math.abs(t.vy) < 0.15) moving.delete(t);
  });

  /* ------------------------------------------------ contact */
  const face = $('face'), brief = $('brief');
  const mood = (m) => face.querySelectorAll('img').forEach((i) => i.classList.toggle('on', i.dataset.f === m));
  mood('smile');
  brief.addEventListener('focusin', (e) => mood(e.target.id === 'send' ? 'wow' : 'wink'));
  brief.addEventListener('focusout', () => mood('smile'));
  $('send').addEventListener('pointerenter', () => mood('wow'));
  $('send').addEventListener('pointerleave', () => mood('smile'));
  // the details continue on the full page; nothing personal goes in the address
  const TYPES = ['explain', 'app', 'ad', 'logo', 'character', 'season'], LENS = [1, 0, 2, 3, 4];
  brief.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = brief.elements;
    try { sessionStorage.setItem('tt-brief', JSON.stringify({ name: f.name.value.trim(), brand: f.brand.value.trim(), types: [TYPES[f.type.selectedIndex]], len: LENS[f.len.selectedIndex], market: f.market.selectedIndex === 2 ? 1 : 0 })); } catch (x) { /* storage blocked */ }
    location.href = D.contact;
  });
  const wa = $('sendWa');
  const drawWa = () => { const f = brief.elements; wa.href = `https://wa.me/${f.market.selectedIndex === 2 ? '201501030214' : '966592661980'}?text=${encodeURIComponent(D.brief.replace(/\{(\w+)\}/g, (_, k) => f[k].value.trim() || '…'))}`; };
  brief.addEventListener('input', drawWa); drawWa();
  wa.addEventListener('click', () => { if (window.fbq) fbq('track', 'Lead'); if (window.gtag) gtag('event', 'generate_lead', { method: 'whatsapp' }); if (window.ttq) ttq.track('Contact'); });

  /* ------------------------------------------------ sound: the film in front of the visitor speaks */
  const front = (box) => () => box.querySelector('.layer:last-child video');
  const inFront = (n, y) => y > n.offsetTop - H * 0.35 && y < n.offsetTop + n.offsetHeight - H * 0.6;
  const drawSound = (y) => {
    if (y > (hero.offsetHeight - H) * 0.5 && y < hero.offsetHeight - H * 0.45) sound.cue('reel', 'reel', null, true);
    else if (inFront(own, y)) { const i = Math.round(clamp((y - own.offsetTop) / (own.offsetHeight - H)) * (shots.length - 1)); sound.cue('own' + i, shots[i].dataset.src.match(/([\w-]+)\.mp4/)[1], () => shots[i]); }
    else if (active >= 0 && inFront(work, y)) sound.cue('work' + active, D.projects[active].id, front(monitor));
    else if (cur >= 0 && servicesOn) sound.cue('key' + cur, 'k-' + D.services[cur].id, front($('screenV')));
    else if (step === 1 && inFront(proc, y)) sound.cue('voice', 'p-plan');
    else if (step === 3 && inFront(proc, y)) sound.cue('motion', 'p-plan', () => procV);
    else sound.cue(null);
  };

  const sections = [...document.querySelectorAll('main>section')];
  let sc = scrollY;
  const layout = () => { measure(); layoutOwn(); layoutWork(); fitLines(); placeGuy(); layoutWho(); layoutProc(); };
  const frameLoop = (now) => {
    const to = scrollY; sc = calm || Math.abs(to - sc) > H * 3 ? to : mix(sc, to, 0.18); if (Math.abs(to - sc) < 0.3) sc = to;
    mouse.sx = mix(mouse.sx, mouse.x, 0.07); mouse.sy = mix(mouse.sy, mouse.y, 0.07);
    if (sc < hero.offsetHeight) { drawHero(sc, now); if (reel.paused && !document.hidden) play(reel); } else if (!reel.paused) reel.pause();
    drawWho(sc); drawOwn(sc); drawWork(sc); drawProc(sc); drawSound(sc); drawToys(); drawSprites(now);
    if (sc > sections.at(-1).offsetTop - H && !calm) face.style.transform = `translate(${mouse.sx * 26}px,${mouse.sy * 20}px) rotate(${mouse.sx * 9}deg)`;
    requestAnimationFrame(frameLoop);
  };
  let rw = innerWidth, timer;
  // phones fire resize when the address bar hides; only relayout when the width really changes
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth !== rw || innerWidth > 820) { rw = innerWidth; layout(); } }, 120); });

  const start = () => { layout(); root.classList.add('ready'); t0 = performance.now(); requestAnimationFrame(frameLoop); if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView({ behavior: 'auto' }); } };
  const fonts = document.fonts ? Promise.all([document.fonts.load(rtl ? '900 40px Elgharib' : '900 40px "Google Sans Flex"', rtl ? 'غيّر' : 'Change'), document.fonts.ready]) : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(start, start);
  // a font that arrives late changes every width that was measured
  if (document.fonts) {
    const refit = () => { if (root.classList.contains('ready')) { fitLines(); placeGuy(); layoutWho(); layoutProc(); } };
    document.fonts.ready.then(refit); document.fonts.addEventListener('loadingdone', refit);
  }
})();
