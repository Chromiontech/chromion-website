{
const NS = 'http://www.w3.org/2000/svg';
const WL = [
  {nm: 755, c: '#46d9c8', reach: .30, rel: 1},
  {nm: 808, c: '#5b9dff', reach: .48},
  {nm: 1064, c: '#8bd85e', reach: .72}
];
WL.forEach(w => { w.rel = Math.pow(w.nm / 755, -3.5); });

/* Mobile navigation */
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/* Seeded random so the scene is identical on every load */
const rnd = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const f1 = n => Math.round(n * 10) / 10;

/* Home hero: beams entering a cross-section of skin */
const host = document.querySelector('.hero-scene');
if (host) {
  const hero = host.closest('.hero');
  const copy = hero.querySelector('.hero-copy');
  const space = hero.querySelector('.hero-skin');
  const svg = host.querySelector('svg');
  const drawHero = () => {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    const stacked = getComputedStyle(host).position !== 'absolute';
    const hb = hero.getBoundingClientRect();
    const gut = Math.max(W * .05, 16);
    let top, xs;
    if (!stacked) {
      top = space.getBoundingClientRect().top - hb.top;
      const right = copy.getBoundingClientRect().right - hb.left;
      const z0 = Math.max(right + 70, W * .55), z1 = W - Math.max(70, W * .07);
      xs = [.12, .5, .88].map(f => z0 + (z1 - z0) * f);
    } else {
      top = H * .40;
      xs = [.36, .62, .86].map(f => W * f);
    }
    const D = H - top, e = Math.max(9, D * .045), dEnd = top + D * .66;
    const r = rnd(7);
    let o = `<defs>
      <linearGradient id="derm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14306d"/><stop offset="1" stop-color="#0c2152"/></linearGradient>
      ${WL.map((w, i) => `
      <linearGradient id="air${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.c}" stop-opacity="0"/><stop offset="1" stop-color="${w.c}" stop-opacity=".95"/></linearGradient>
      <linearGradient id="halo${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${w.c}" stop-opacity="0"/><stop offset=".5" stop-color="${w.c}" stop-opacity=".22"/><stop offset="1" stop-color="${w.c}" stop-opacity="0"/></linearGradient>
      <linearGradient id="in${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.c}" stop-opacity=".7"/><stop offset="1" stop-color="${w.c}" stop-opacity="0"/></linearGradient>
      <radialGradient id="glow${i}"><stop offset="0" stop-color="${w.c}" stop-opacity=".85"/><stop offset=".45" stop-color="${w.c}" stop-opacity=".25"/><stop offset="1" stop-color="${w.c}" stop-opacity="0"/></radialGradient>`).join('')}
    </defs>`;
    /* layers */
    o += `<rect x="0" y="${top}" width="${W}" height="${D}" fill="#0a1a42"/>`;
    o += `<rect x="0" y="${top}" width="${W}" height="${dEnd - top}" fill="url(#derm)"/>`;
    for (let y = dEnd + 14, row = 0; y < H + 24; y += 30, row++) {
      for (let x = (row % 2) * 18 - 10; x < W + 30; x += 36) {
        const rr = 13 + r() * 6;
        o += `<circle cx="${f1(x + r() * 6)}" cy="${f1(y + r() * 5)}" r="${f1(rr)}" fill="#0c1f4d" stroke="#25499a" stroke-opacity=".55"/>`;
      }
    }
    let fib = '';
    for (let i = 0; i < 16; i++) {
      const y0 = top + e + 10 + r() * (dEnd - top - e - 20), a = 2 + r() * 4, len = 70 + r() * 70, ph = r() * 6;
      let d = `M0 ${f1(y0)}`;
      for (let x = 20; x <= W + 20; x += 20) d += ` L${x} ${f1(y0 + Math.sin(x / len * 6.28 + ph) * a)}`;
      fib += `<path d="${d}"/>`;
    }
    o += `<g fill="none" stroke="#7aa3ff" stroke-opacity=".09" stroke-width="1.4">${fib}</g>`;
    o += `<rect x="0" y="${top}" width="${W}" height="${f1(e)}" fill="#a9d9e3" fill-opacity=".2"/>`;
    o += `<line x1="0" x2="${W}" y1="${top}" y2="${top}" stroke="#d8f3f6" stroke-opacity=".85" stroke-width="1.5"/>`;
    /* follicles: three under the beams, others spaced around them */
    const fol = WL.map((w, i) => ({bx: xs[i], depth: D * w.reach, a: .14, beam: i}));
    const labelZone = stacked ? gut + 80 : gut + 150;
    for (let x = labelZone + 40; x < W - 20; x += 92 + r() * 40) {
      if (fol.some(f => Math.abs(f.bx - x) < 70)) continue;
      fol.push({bx: x, depth: D * (.28 + r() * .34), a: .1 + r() * .12});
    }
    let fo = '';
    fol.forEach(f => {
      const L = f.depth, sx = f.bx - Math.sin(f.a) * L, ex = f.bx, ey = top + Math.cos(f.a) * L;
      const nx = Math.cos(f.a), ny = -Math.sin(f.a);
      const p = (t, w) => [sx + (ex - sx) * t + nx * w, top + (ey - top) * t + ny * w];
      const [a1, a2] = p(0, -5), [b1, b2] = p(.86, -7), [c1, c2] = p(.86, 7), [d1, d2] = p(0, 5);
      fo += `<path d="M${f1(a1)} ${f1(a2)} L${f1(b1)} ${f1(b2)} L${f1(c1)} ${f1(c2)} L${f1(d1)} ${f1(d2)}Z" fill="#1a3a7c" stroke="#3d68c2" stroke-opacity=".55"/>`;
      fo += `<ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="11" ry="13" transform="rotate(${f1(-f.a * 57.3)} ${f1(ex)} ${f1(ey)})" fill="#24489a" stroke="#5c87dc" stroke-opacity=".6"/>`;
      const hx = sx - Math.sin(f.a) * 24, hy = top - Math.cos(f.a) * 24;
      fo += `<path d="M${f1(ex)} ${f1(ey - 4)} L${f1(sx)} ${f1(top)} Q${f1(hx - 2)} ${f1(hy + 8)} ${f1(hx - 8)} ${f1(hy)}" fill="none" stroke="#c9d6f2" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>`;
      f.ey = ey;
    });
    o += fo;
    /* beams */
    WL.forEach((w, i) => {
      const f = fol[i], x = f.bx, by = f.ey;
      o += `<g class="beam b${i + 1}">
        <rect x="${f1(x - 26)}" y="0" width="52" height="${f1(top)}" fill="url(#halo${i})"/>
        <rect x="${f1(x - 2.5)}" y="0" width="5" height="${f1(top)}" fill="url(#air${i})"/>
        <path d="M${f1(x - 6)} ${f1(top)} L${f1(x + 6)} ${f1(top)} L${f1(x + 30)} ${f1(by + 10)} L${f1(x - 30)} ${f1(by + 10)}Z" fill="url(#in${i})"/>
        <circle cx="${f1(x)}" cy="${f1(by)}" r="38" fill="url(#glow${i})"/>
        <ellipse cx="${f1(x)}" cy="${f1(top)}" rx="26" ry="4" fill="#ffffff" fill-opacity=".55"/>
      </g>`;
      if (stacked) o += `<text class="scene-text" x="${f1(x)}" y="22" text-anchor="middle">${w.nm} nm</text>`;
      else o += `<text class="scene-text" x="${f1(x + 14)}" y="${f1(Math.max(24, top - 44))}">${w.nm} nm</text>`;
    });
    /* layer labels */
    const lx = stacked ? gut : gut;
    o += `<text class="scene-layer" x="${f1(lx)}" y="${f1(top + e + 22)}">Epidermis</text>`;
    o += `<text class="scene-layer" x="${f1(lx)}" y="${f1(top + (dEnd - top) * .62)}">Dermis</text>`;
    if (H - dEnd > 34) o += `<text class="scene-layer" x="${f1(lx)}" y="${f1(dEnd + Math.min(40, (H - dEnd) * .6))}">Subcutaneous fat</text>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = o;
  };
  const roHero = new ResizeObserver(drawHero);
  roHero.observe(host);
  if (document.fonts) document.fonts.ready.then(drawHero);
}

/* Wavelength ruler for inner page heroes */
document.querySelectorAll('.ruler').forEach(box => {
  const s = box.querySelector('svg');
  const drawRuler = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const lo = 400, hi = 1100, x = nm => f1((nm - lo) / (hi - lo) * (W - 2) + 1);
    const base = 60, narrow = W < 520;
    let o = `<defs><linearGradient id="vis" x1="0" x2="1"><stop offset="0" stop-color="#7a5cff"/><stop offset=".25" stop-color="#3f8cff"/><stop offset=".45" stop-color="#3fc06a"/><stop offset=".65" stop-color="#f2d23a"/><stop offset=".82" stop-color="#f28a2e"/><stop offset="1" stop-color="#e0403a"/></linearGradient></defs>`;
    o += `<rect x="${x(lo)}" y="${base - 3}" width="${f1(x(700) - x(lo))}" height="6" rx="3" fill="url(#vis)" opacity=".85"/>`;
    o += `<rect x="${x(700)}" y="${base - 1.5}" width="${f1(x(hi) - x(700))}" height="3" rx="1.5" fill="#3a4f80"/>`;
    for (let n = lo; n <= hi; n += 10) {
      const big = n % 100 === 0, mid = n % 50 === 0;
      if (narrow && !mid) continue;
      o += `<line x1="${x(n)}" x2="${x(n)}" y1="${base + 6}" y2="${base + (big ? 16 : mid ? 12 : 9)}" stroke="#6f81aa" stroke-width="1"/>`;
      if (big && (!narrow || n % 200 === 0)) o += `<text x="${x(n)}" y="${base + 32}" text-anchor="${n === lo ? 'start' : n === hi ? 'end' : 'middle'}" fill="#8f9dc0" font-size="13">${n === hi ? n + ' nm' : n}</text>`;
    }
    o += `<text x="${f1((x(lo) + x(700)) / 2)}" y="${base - 12}" text-anchor="middle" fill="#8f9dc0" font-size="13">Visible light</text>`;
    o += `<text x="${x(940)}" y="${base - 12}" text-anchor="middle" fill="#8f9dc0" font-size="13">Near-infrared</text>`;
    const anchors = {755: 'end', 808: 'start', 1064: 'end'};
    WL.forEach(w => {
      const X = x(w.nm), a = anchors[w.nm], dx = a === 'end' ? -8 : 8;
      o += `<line x1="${X}" x2="${X}" y1="6" y2="${base + 4}" stroke="${w.c}" stroke-width="2"/><circle cx="${X}" cy="${base}" r="5" fill="${w.c}"/>`;
      o += `<text x="${f1(X + dx)}" y="18" text-anchor="${a}" fill="#fff" font-size="14" font-weight="600" font-family="Saira, sans-serif">${w.nm}${narrow ? '' : ' nm'}</text>`;
    });
    s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    s.innerHTML = o;
  };
  const roRuler = new ResizeObserver(drawRuler);
  roRuler.observe(box);
});

/* Melanin absorption chart (relative to 755 nm, mu_a proportional to wavelength^-3.5) */
const ab = document.getElementById('absorb');
if (ab) {
  const drawAbs = () => {
    const W = ab.clientWidth, H = ab.clientHeight; if (!W) return;
    const narrow = W < 520;
    const m = {l: 44, r: narrow ? 14 : 24, t: 46, b: 40};
    const lo = 700, hi = 1100, ymax = 1.4;
    const X = nm => m.l + (nm - lo) / (hi - lo) * (W - m.l - m.r);
    const Y = v => H - m.b - v / ymax * (H - m.t - m.b);
    const rel = nm => Math.pow(nm / 755, -3.5);
    let line = '', area = `M${f1(X(lo))} ${f1(Y(0))}`;
    for (let n = lo; n <= hi; n += 5) { const p = `${f1(X(n))} ${f1(Y(rel(n)))}`; line += (n === lo ? 'M' : 'L') + p; area += 'L' + p; }
    area += `L${f1(X(hi))} ${f1(Y(0))}Z`;
    let o = `<defs><linearGradient id="abf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2453c7" stop-opacity=".22"/><stop offset="1" stop-color="#2453c7" stop-opacity="0"/></linearGradient></defs>`;
    [0, .5, 1].forEach(v => {
      o += `<line x1="${m.l}" x2="${f1(W - m.r)}" y1="${f1(Y(v))}" y2="${f1(Y(v))}" stroke="#dfe5ef" ${v ? 'stroke-dasharray="3 4"' : ''}/>`;
      o += `<text x="${m.l - 10}" y="${f1(Y(v) + 5)}" text-anchor="end">${v.toFixed(1)}</text>`;
    });
    for (let n = lo; n <= hi; n += 100) {
      if (narrow && n % 200 !== 100 && n !== hi && n !== lo) continue;
      o += `<text x="${f1(X(n))}" y="${f1(H - m.b + 24)}" text-anchor="${n === hi ? 'end' : 'middle'}">${n === hi ? n + ' nm' : n}</text>`;
    }
    o += `<path d="${area}" fill="url(#abf)"/><path d="${line}" fill="none" stroke="#17337f" stroke-width="3"/>`;
    WL.forEach(w => {
      const x = X(w.nm), y = Y(w.rel), lw = 104;
      const end = x + lw + 10 > W - 4;
      /* the curve falls to the right, so labels sit above-right; near the edge they sit above-left, clear of the curve */
      const by = end ? Math.min(y, Y(rel(lo + (x - lw - m.l) / (W - m.l - m.r) * (hi - lo)))) - 12 : y - 14;
      o += `<line x1="${f1(x)}" x2="${f1(x)}" y1="${f1(Y(0))}" y2="${f1(y)}" stroke="${w.c}" stroke-width="2"/>`;
      o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${w.c}" stroke="#fff" stroke-width="2.5"/>`;
      o += `<text x="${f1(end ? x - 6 : x + 8)}" y="${f1(by)}" text-anchor="${end ? 'end' : 'start'}"><tspan class="lab">${w.nm} nm</tspan> ${w.rel.toFixed(2)}×</text>`;
    });
    ab.querySelector('svg').setAttribute('viewBox', `0 0 ${W} ${H}`);
    ab.querySelector('svg').innerHTML = o;
  };
  const roAbs = new ResizeObserver(drawAbs);
  roAbs.observe(ab);
}

/* Contact form */
const form = document.getElementById('enquiry');
if (form) {
  const status = document.getElementById('form-status');
  const say = (cls, msg) => { status.className = 'form-status ' + cls; status.textContent = msg; };
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (form.querySelector('.hp input').value) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    delete data._honey;
    const live = /chromiontechnologies\.com$/.test(location.hostname);
    const endpoint = form.dataset.endpoint;
    if (!live || !endpoint) {
      say('ok', 'Preview only: this form starts sending enquiries once the site is live on chromiontechnologies.com.');
      return;
    }
    const b = form.querySelector('button[type=submit]');
    b.disabled = true; b.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify({...data, _subject: 'Website enquiry: ' + (data.type || 'General'), _template: 'table'})});
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say('ok', 'Thank you. Your enquiry has been sent and our team will reply by email.');
    } catch (err) {
      say('err', 'Your enquiry could not be sent. Please email us at ' + form.dataset.email + ' instead.');
    } finally {
      b.disabled = false; b.textContent = 'Send enquiry';
    }
  });
}

/* Contact: links such as contact.html#distributor preselect the enquiry type */
const typeSel = document.getElementById('type');
if (typeSel) {
  const pick = () => {
    const h = location.hash.slice(1);
    if (h && [...typeSel.options].some(o => o.value === h)) {
      typeSel.value = h;
      document.getElementById('enquiry').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }
  };
  pick();
  addEventListener('hashchange', pick);
}

/* Footer year */
document.querySelectorAll('[data-year]').forEach(n => { n.textContent = new Date().getFullYear(); });

/* Products mega menu: click or keyboard toggles it; Escape and outside clicks close it */
document.querySelectorAll('.has-mega').forEach(item => {
  const b = item.querySelector('.nav-btn');
  const set = open => { item.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  b.addEventListener('click', () => set(!item.classList.contains('open')));
  item.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } });
  document.addEventListener('click', e => { if (!item.contains(e.target)) set(false); });
});

/* Treatment mode tabs and the console preview */
document.querySelectorAll('[data-modes]').forEach(box => {
  const MODES = {
    stamping: {title: 'Stamping mode', dials: [['Pulse width', 'Preset', '#e879f9'], ['Fluence', 'Preset', '#c4b5fd'], ['Frequency', 'Single', '#67e8f9']]},
    fast: {title: 'Fast mode', dials: [['Pulse width', 'Preset', '#e879f9'], ['Fluence', 'Preset', '#c4b5fd'], ['Frequency', 'High rep.', '#67e8f9']]},
    expert: {title: 'Expert mode', dials: [['Pulse width', 'Manual', '#e879f9'], ['Fluence', 'Manual', '#c4b5fd'], ['Frequency', 'Manual', '#67e8f9']]}
  };
  const tabs = [...box.querySelectorAll('[role=tab]')];
  const show = id => {
    tabs.forEach(t => { const on = t.dataset.mode === id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    box.querySelectorAll('[role=tabpanel]').forEach(pn => { pn.hidden = pn.dataset.mode !== id; });
    const m = MODES[id];
    box.querySelector('.con-title').textContent = m.title;
    box.querySelectorAll('.dial').forEach((d, i) => {
      d.querySelector('small').textContent = m.dials[i][0];
      const v = d.querySelector('.hex b'); v.textContent = m.dials[i][1]; v.style.setProperty('--c', m.dials[i][2]);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.mode));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); show(n.dataset.mode);
    });
  });
  show('stamping');
});

/* Contact: #demo-pro and #demo-destiny also preselect the product */
const prodSel = document.getElementById('product');
if (prodSel) {
  const pickProduct = () => {
    const h = location.hash.slice(1);
    const m = {'demo-pro': 'Destiny Pro', 'demo-destiny': 'Destiny'}[h];
    if (m) { prodSel.value = m; const t = document.getElementById('type'); if (t) t.value = 'demo'; document.getElementById('enquiry').scrollIntoView(); }
  };
  pickProduct();
  addEventListener('hashchange', pickProduct);
}
}
