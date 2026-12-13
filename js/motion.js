// Movimiento fino compartido por la portada (laptop y teléfono) y el formulario.
//  - Motion.roll(el, desde, hasta, g): número que rueda dígito por dígito (como un contador mecánico).
//    `desde` y `hasta` son textos ya formateados ("$0" → "$14,820"); g va de 0 a 1 y lo da el scroll.
//  - Motion.swap(el, texto): cambia un texto con un fundido desenfocado en vez de un salto.
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const isD = c => c >= '0' && c <= '9';

  // alinea los dos textos por la derecha para que unidades con unidades, decenas con decenas, etc.
  function pad(a, b) {
    const n = Math.max(a.length, b.length);
    return [a.padStart(n, ' '), b.padStart(n, ' ')];
  }

  const ROLL = new WeakMap();
  function build(el, from, to) {
    const [A, B] = pad(from, to);
    el.textContent = '';
    el.classList.add('roll');
    el.setAttribute('aria-label', to);
    const cols = [];
    for (let i = 0; i < B.length; i++) {
      const a = A[i], b = B[i];
      if (isD(b) || isD(a)) {
        const c = document.createElement('span'); c.className = 'rc';
        const s = document.createElement('span'); s.className = 'rs';
        s.textContent = '0123456789'.split('').join('\n');
        c.setAttribute('aria-hidden', 'true'); c.appendChild(s); el.appendChild(c);
        cols.push({ s, c, a: isD(a) ? +a : 0, b: isD(b) ? +b : 0, lead: !isD(a), last: null });
      } else {
        const t = document.createElement('span'); t.className = 'rt'; t.textContent = b === ' ' ? '' : b;
        el.appendChild(t);
        // un separador que no existía al inicio (la coma de 14,820) aparece junto con el dígito de su izquierda
        if (a !== b && b !== '\u2007') cols.push({ txt: t, ref: cols.filter(o => !o.txt).slice(-1)[0] });
      }
    }
    // los que no existían al inicio arrancan sin ancho y crecen al aparecer (el número no queda con huecos)
    cols.forEach(o => { const n = o.txt || o.c; if (o.txt || o.lead) { o.w = n.offsetWidth || 0; n.style.overflow = 'hidden'; } });
    // los dígitos de la izquierda arrancan primero, como en un contador real
    const dg = cols.filter(o => !o.txt), n = dg.length, st = n > 1 ? Math.min(0.12, 0.5 / (n - 1)) : 0, span = 1 - st * (n - 1);
    dg.forEach((o, i) => { o.t0 = i * st; o.t1 = o.t0 + span; });
    return { key: from + '>' + to, cols };
  }

  function roll(el, from, to, g) {
    if (!el) return;
    let r = ROLL.get(el);
    if (!r || r.key !== from + '>' + to) { r = build(el, from, to); ROLL.set(el, r); }
    for (const o of r.cols) {
      if (o.txt) { const k = o.ref ? o.ref.k ?? 0 : 1, w = (o.w * k).toFixed(1); if (o.lw !== w) { o.lw = w; if (o.w) o.txt.style.maxWidth = w + 'px'; o.txt.style.opacity = k.toFixed(3); o.txt.style.setProperty('--rm', k.toFixed(3)); } continue; }
      const k = reduced ? (g > 0.5 ? 1 : 0) : smooth(clamp((g - o.t0) / (o.t1 - o.t0), 0, 1));
      const pos = o.a + (o.b - o.a) * k; o.k = k;
      const key = pos.toFixed(3);
      // un poco de desenfoque mientras gira, nada cuando está quieto
      const mv = Math.min(1, Math.abs(pos - (o.p ?? pos)) * 6); o.p = pos;
      const f = mv > 0.05 && !(window.LITE && window.LITE()) ? `blur(${(mv * 1.4).toFixed(2)}px)` : '';
      if (o.last === key && o.f === f) continue;
      o.last = key; o.f = f;
      o.s.style.transform = `translateY(${(-pos * 1.2).toFixed(3)}em)`; // 2D: no crea una capa por dígito
      o.s.style.filter = f;
      // un dígito que aún no existía (p. ej. el "1" de 14,820 cuando vale 0) aparece al empezar a girar
      if (o.lead) { const m = Math.min(1, k * 1.6); o.c.style.opacity = k.toFixed(3); if (o.w) o.c.style.maxWidth = (o.w * m).toFixed(1) + 'px'; o.c.style.setProperty('--rm', m.toFixed(3)); }
    }
  }

  // ---- cambio de texto con desenfoque ----
  function swap(el, text) {
    if (!el) return;
    if (el.dataset.sw === text) return;
    const first = el.dataset.sw === undefined;
    el.dataset.sw = text;
    if (first || reduced) { el.textContent = text; return; }
    el.classList.add('swp');
    [...el.querySelectorAll('.sw-out')].forEach(n => n.remove());
    const old = el.querySelector('.sw-in') || (() => { const s = document.createElement('span'); s.textContent = el.textContent; el.textContent = ''; el.appendChild(s); return s; })();
    old.className = 'sw-out';
    const nu = document.createElement('span'); nu.className = 'sw-in'; nu.textContent = text;
    el.appendChild(nu);
    setTimeout(() => old.remove(), 420);
  }

  // números con separador de miles, sin toLocaleString (su primera llamada es lenta en equipos modestos)
  const num = (v, dec = 0) => { const [i, d] = (+v).toFixed(dec).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : ''); };
  window.Motion = { roll, swap, num };
})();

// ---- Vidrio líquido ----
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  // botones que se inflan bajo el cursor: crecen un poco, se inclinan hacia él y un brillo lo sigue
  if (!reduced) {
    document.querySelectorAll('.btn-primary, .btn-outline, nav .cta, .contact-form button[type="submit"]').forEach(b => {
      b.addEventListener('pointermove', e => {
        if (!fine.matches || e.pointerType !== 'mouse') return;
        const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        b.style.setProperty('--mx', x.toFixed(0) + 'px'); b.style.setProperty('--my', y.toFixed(0) + 'px');
        b.style.translate = `${((x / r.width - 0.5) * 4).toFixed(1)}px ${((y / r.height - 0.5) * 3).toFixed(1)}px`;
        b.classList.add('swell');
      });
      b.addEventListener('pointerleave', () => { b.classList.remove('swell'); b.style.translate = ''; });
    });
  }
  // menú de vidrio que dobla lo de atrás (solo navegadores basados en Chrome lo dibujan)
  const nav = document.querySelector('nav'), wrap = nav && nav.querySelector('.wrap'), map = document.getElementById('lgMap');
  if (!nav || !wrap || !map || !/Chrome\//.test(navigator.userAgent) || reduced) return;
  let lastW = 0, lastH = 0;
  // mapa de desplazamiento: neutro (gris) en el centro y empuja hacia dentro cerca del borde, como un vidrio grueso
  const build = () => {
    const w = Math.round(wrap.offsetWidth), h = Math.round(wrap.offsetHeight);
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h), R = Math.min(18, h / 2), edge = Math.min(14, h / 2.2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // distancia al borde de la cápsula redondeada
      const cx = Math.min(Math.max(x, R), w - R), cy = Math.min(Math.max(y, R), h - R);
      const dx = x - cx, dy = y - cy, dc = Math.hypot(dx, dy);
      let d, nx = 0, ny = 0;
      if (dc > 0) { d = R - dc; nx = dx / dc; ny = dy / dc; }
      else { const l = x, r = w - x, t = y, b = h - y; d = Math.min(l, r, t, b) + R - R; if (d === l) nx = -1; else if (d === r) nx = 1; else if (d === t) ny = -1; else ny = 1; d = Math.min(l, r, t, b); }
      const k = d < edge ? Math.pow(1 - Math.max(0, d) / edge, 2) : 0;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - nx * k * 127; img.data[i + 1] = 128 - ny * k * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    map.setAttribute('href', c.toDataURL());
  };
  const update = () => { const on = nav.classList.contains('scrolled') && innerWidth > 800 && !(window.LITE && window.LITE()); if (on) build(); if (nav.classList.contains('lg-refract') !== on) nav.classList.toggle('lg-refract', on); };
  new MutationObserver(() => setTimeout(update, 650)).observe(nav, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => { lastW = 0; setTimeout(update, 200); });
  addEventListener('perf:lite', update);
  update();
})();

// Vidrio con el dedo (solo pantallas táctiles): al tocar, el botón o la tarjeta se infla
// como vidrio con un brillo justo donde está el dedo, y al soltar vuelve con resorte.
(function () {
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SEL = '.btn-primary, .btn-outline, nav .cta, .contact-form button[type="submit"], .menu-btn, .tile, .arrow';
  let cur = null;
  const off = () => { if (cur) { cur.classList.remove('lg-press'); cur = null; } };
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !touch.matches) return;
    const el = e.target.closest(SEL); if (!el) return;
    off();
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    el.classList.add('lg-press'); cur = el;
  }, { passive: true });
  // al soltar se queda un instante inflado para que se vea, luego se asienta
  const up = () => { const el = cur; if (!el) return; cur = null; setTimeout(() => el.classList.remove('lg-press'), 90); };
  document.addEventListener('pointerup', up, { passive: true });
  document.addEventListener('pointercancel', off, { passive: true }); // el dedo empezó a hacer scroll
  addEventListener('scroll', off, { passive: true });
})();
