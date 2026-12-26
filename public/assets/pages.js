/* Projects page and start-a-project page */
(() => {
  const { $, calm, cards } = TT;
  const D = JSON.parse($('data').textContent);
  const root = document.documentElement, rtl = root.dir === 'rtl';

  /* the page title stretches to the full width: kashida in Arabic, the width axis in English */
  const big = $('big'), ln = big.querySelector('.ln');
  const set = (v) => { if (rtl) ln.textContent = ln.dataset.a + 'ـ'.repeat(Math.max(0, Math.round(v))) + ln.dataset.b; else ln.style.fontStretch = v + '%'; };
  let full = 0;
  const fit = () => {
    big.style.fontSize = '';
    const max = big.clientWidth;
    set(rtl ? 0 : 25);
    if (ln.offsetWidth > max) big.style.fontSize = (parseFloat(getComputedStyle(big).fontSize) * max) / ln.offsetWidth * 0.99 + 'px';
    if (rtl) { const w = ln.offsetWidth; set(20); full = Math.max(0, Math.floor((max - w) / ((ln.offsetWidth - w) / 20))); }
    else { let lo = 25, hi = 151; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; set(m); if (ln.offsetWidth > max) hi = m; else lo = m; } full = lo; if (lo > 150) { const s = Math.min(1.35, max / ln.offsetWidth); big.style.fontSize = parseFloat(getComputedStyle(big).fontSize) * s * 0.99 + 'px'; } }
    set(full);
  };
  const open = () => {
    fit(); root.classList.add('ready'); if (calm) return;
    const t0 = performance.now(), from = rtl ? 0 : 25;
    const go = (now) => { const t = Math.min(1, (now - t0) / 1000), e = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); set(from + (full - from) * Math.min(1, e)); if (t < 1) requestAnimationFrame(go); else set(full); };
    requestAnimationFrame(go);
  };
  const face = rtl ? '900 40px Elgharib' : '900 40px "Google Sans Flex"';
  Promise.race([document.fonts.load(face, big.textContent), new Promise((r) => setTimeout(r, 2500))]).then(open, open);
  // the English font's stylesheet can arrive after the first measurement
  document.fonts.addEventListener('loadingdone', () => { if (root.classList.contains('ready')) fit(); });
  let rw = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; fit(); } });

  /* ------------------------------------------------ projects */
  if ($('grid')) {
    const tiles = [...$('grid').children], tabs = [...$('filters').children];
    cards(tiles);
    tiles.forEach((t, i) => { t.style.viewTransitionName = 't' + i; });
    const show = (g) => { tabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === g)); tiles.forEach((t) => { t.hidden = g !== 'all' && t.dataset.g !== g; }); $('grid').classList.toggle('some', g !== 'all'); };
    $('filters').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (document.startViewTransition && !calm) document.startViewTransition(() => show(b.dataset.g)); else show(b.dataset.g);
    });
  }

  /* ------------------------------------------------ start a project */
  const form = $('form');
  if (!form) return;
  // same EmailJS account and template the old site's form used
  const MAIL = { user_id: '-vRpD7rblXOjDMu1N', service_id: 'service_wybaj13', template_id: 'template_fz6m9wt' };
  const S = D.say, f = form.elements;
  const market = () => Number(form.querySelector('[name=market]:checked').value);
  const val = (n) => f[n].value.trim();
  const picked = (n) => { const c = form.querySelector(`[name=${n}]:checked`); return c ? c.parentNode.textContent.trim() : ''; };
  const types = () => [...form.querySelectorAll('[name=type]:checked')].map((c) => D.types[c.value]).join(rtl ? '، ' : ', ');

  const picks = [...form.querySelectorAll('.pick')], pc = cards(picks);
  picks.forEach((p) => p.querySelector('input').addEventListener('change', (e) => (e.target.checked ? pc.on : pc.off)(p)));

  const drawBudget = () => { f.budget.placeholder = D.budgets[market()]; };

  // what was typed on the home page comes along, and a reload keeps what was typed here (this tab only)
  const tick = (n, v) => { const c = v == null ? null : form.querySelector(`[name=${n}][value="${v}"]`); if (c) c.checked = true; };
  const chosen = (n) => { const c = form.querySelector(`[name=${n}]:checked`); return c ? c.value : null; };
  let draft = null;
  try { draft = JSON.parse(sessionStorage.getItem('tt-brief') || 'null'); } catch (e) { /* storage blocked: start with an empty form */ }
  if (draft) {
    ['name', 'brand', 'phone', 'budget', 'message'].forEach((n) => { f[n].value = draft[n] || ''; });
    (draft.types || []).forEach((id) => tick('type', D.ids.indexOf(id)));
    tick('len', draft.len); tick('market', draft.market);
    picks.forEach((p) => { if (p.querySelector('input').checked) pc.on(p); });
  }
  drawBudget();
  const keep = () => { try { sessionStorage.setItem('tt-brief', JSON.stringify({ name: f.name.value, brand: f.brand.value, phone: f.phone.value, message: f.message.value, types: [...form.querySelectorAll('[name=type]:checked')].map((c) => D.ids[c.value]), len: chosen('len'), market: chosen('market'), budget: f.budget.value })); } catch (e) { /* storage blocked */ } };

  const text = () => [S.hi, '', [S.name, val('name')], [S.brand, val('brand')], [S.phone, val('phone')], [S.type, types()], [S.len, picked('len')], [S.market, D.markets[market()]], [S.budget, val('budget')], [S.message, val('message')]]
    .filter((r) => !Array.isArray(r) || r[1]).map((r) => (Array.isArray(r) ? `${r[0]}: ${r[1]}` : r)).join('\n');
  const drawWa = () => { $('wa').href = `https://wa.me/${market() ? '201501030214' : '966592661980'}?text=${encodeURIComponent(text())}`; };

  const latin = (s) => s.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);
  const RULES = { name: () => val('name').length > 1, phone: () => latin(val('phone')).replace(/\D/g, '').length >= 8, message: () => val('message').length > 2 };
  const ERR = { name: 'e-name', phone: 'e-phone', message: 'e-msg' };
  const check = (n) => { const ok = RULES[n](); $(ERR[n]).hidden = ok; f[n].setAttribute('aria-invalid', !ok); return ok; };

  form.addEventListener('change', (e) => { if (e.target.name === 'market') drawBudget(); drawWa(); keep(); });
  form.addEventListener('input', (e) => { drawWa(); keep(); if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  drawWa();
  const lead = (method) => { if (window.fbq) fbq('track', 'Lead'); if (window.gtag) gtag('event', 'generate_lead', { method }); if (window.ttq) ttq.track(method === 'form' ? 'SubmitForm' : 'Contact'); };
  $('wa').addEventListener('click', () => lead('whatsapp'));

  const go = $('go'), label = go.textContent;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (go.disabled) return;
    const bad = Object.keys(RULES).filter((n) => !check(n));
    if (bad.length) { f[bad[0]].focus(); return; }
    go.disabled = true; go.textContent = S.busy; $('fail').hidden = true;
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
        body: JSON.stringify({ ...MAIL, template_params: {
          from_name: val('name'), from_email: '', whatsapp_number: latin(val('phone')), country: D.markets[market()], company_name: val('brand') || S.none, budget: val('budget') || S.none,
          service: types() || S.none, industry: S.none, video_duration: picked('len') || S.none, message: val('message'), to_email: 'toptechcompany51@gmail.com' } }),
      });
      if (!r.ok) throw new Error(r.status);
      lead('form');
      try { sessionStorage.removeItem('tt-brief'); } catch (x) { /* nothing stored */ }
      form.hidden = true; $('done').hidden = false; $('done').focus({ preventScroll: true });
      $('done').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    } catch (err) { $('fail').hidden = false; }
    go.disabled = false; go.textContent = label;
  });
})();
