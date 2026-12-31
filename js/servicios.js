// Servicios dentro de la laptop: cada servicio tiene su pantalla animada (1200×750)
// y su texto al lado. Lo maneja el scroll de la portada: window.Svc.render(s, tiempo),
// con s = 0 al terminar el panel y s = 0.5 + i cuando entra el servicio i.
(function () {
  const caps = document.getElementById('svcCaps');
  if (!caps) return;
  const svs = [...document.querySelectorAll('.sv')];
  const capEls = [...caps.querySelectorAll('.cap')];
  const progB = [...caps.querySelectorAll('.svc-prog b')];
  const head = caps.querySelector('.svc-head');
  const box = caps.querySelector('.caps');
  let PH = null; // medidas del texto en celular (con el teléfono)

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const out = t => 1 - (1 - t) ** 3;
  const back = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const money = v => '$' + Motion.num(v, 2);

  // escribe en el DOM solo si el valor cambió
  const memo = new WeakMap();
  function css(el, prop, v) { let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m[prop] !== v) { m[prop] = v; if (prop.charCodeAt(0) === 45) el.style.setProperty(prop, v); else el.style[prop] = v; } }
  function txt(el, v) { let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m.$t !== v) { m.$t = v; el.textContent = v; } }
  function cls(el, c, on) { if (el.classList.contains(c) !== on) el.classList.toggle(c, on); }
  function attr(el, a, v) { let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m['@' + a] !== v) { m['@' + a] = v; el.setAttribute(a, v); } }
  function appear(el, k, dy = 10) { css(el, 'opacity', k.toFixed(3)); css(el, 'transform', `translateY(${((1 - k) * dy).toFixed(1)}px)`); }

  // ---------- 1 · Automatización: el mensaje dispara un flujo ----------
  function s1(root) {
    const msgs = [...root.querySelectorAll('.m')], nodes = [...root.querySelectorAll('.nd')];
    const fg = [...root.querySelectorAll('.fg path')], pulse = root.querySelector('.pulse');
    const hrs = root.querySelector('.s1-h'), tk = root.querySelector('.s1-t'), bars = [...root.querySelectorAll('.s1-bars i')];
    const lens = fg.map(p => { let L = 0; try { L = p.getTotalLength(); } catch (e) {} return L || 130; });
    fg.forEach((p, k) => { p.style.strokeDasharray = lens[k]; p.style.strokeDashoffset = lens[k]; });
    const Q = [0.06, 0.21, 0.36, 0.51, 0.66, 0.81];
    return (q) => {
      nodes.forEach((n, k) => { cls(n, 'done', q >= Q[k] + 0.04); cls(n, 'act', q >= Q[k] - 0.03 && q < Q[k] + 0.04); });
      let pk = -1, pf = 0;
      fg.forEach((p, k) => {
        const f = range(q, Q[k] + 0.03, Q[k + 1] - 0.02);
        css(p, 'strokeDashoffset', (lens[k] * (1 - f)).toFixed(1));
        if (f > 0 && f < 1) { pk = k; pf = f; }
      });
      if (pk >= 0) { const pt = fg[pk].getPointAtLength(lens[pk] * pf); attr(pulse, 'cx', pt.x.toFixed(1)); attr(pulse, 'cy', pt.y.toFixed(1)); }
      else { attr(pulse, 'cx', '-20'); attr(pulse, 'cy', '-20'); }
      msgs.forEach(m => {
        const at = +m.dataset.at, isOut = m.classList.contains('out');
        const start = isOut ? at - 0.1 : at;
        appear(m, out(range(q, start, start + 0.04)));
        if (isOut) cls(m, 'typing', q < at);
      });
      const g = out(range(q, 0.1, 0.95));
      bars.forEach((b, j) => css(b, '--g', out(range(q, 0.18 + j * 0.06, 0.42 + j * 0.06)).toFixed(3)));
    };
  }

  // ---------- 2 · Facturación electrónica: la factura se arma, se firma y se sella ----------
  function s2(root) {
    const scr = [...root.querySelectorAll('.scr')], items = [...root.querySelectorAll('.it')], tv = [...root.querySelectorAll('.tv')];
    const sig = root.querySelector('.sig'), stamp = root.querySelector('.stamp'), steps = [...root.querySelectorAll('.st')], state = root.querySelector('.s2-state');
    let L = 400; try { L = sig.getTotalLength() || 400; } catch (e) {}
    sig.style.strokeDasharray = L; sig.style.strokeDashoffset = L;
    const HEX = '0123456789ABCDEF';
    return (q, t) => {
      scr.forEach(c => {
        const fin = c.dataset.final, a = +c.dataset.a, b = +c.dataset.b, r = range(q, a, b);
        if (r <= 0) { txt(c, '—'); return; }
        if (r >= 1) { txt(c, fin); return; }
        const n = Math.floor(fin.length * r), seed = Math.floor(t / 60);
        let s = fin.slice(0, n);
        for (let i = n; i < fin.length; i++) s += /[-·]/.test(fin[i]) ? fin[i] : HEX[(i * 7 + seed * 13) % 16];
        txt(c, s);
      });
      items.forEach(it => { const k = out(range(q, +it.dataset.at, +it.dataset.at + 0.04)); css(it, 'opacity', k.toFixed(3)); css(it, 'transform', `translateX(${((1 - k) * -10).toFixed(1)}px)`); });
      const g = out(range(q, 0.34, 0.44));
      tv.forEach(b => css(b, 'opacity', g.toFixed(3))); // el total aparece cuando la factura ya tiene sus productos
      css(sig, 'strokeDashoffset', (L * (1 - range(q, 0.44, 0.58))).toFixed(1));
      const k = range(q, 0.76, 0.81);
      css(stamp, 'opacity', k > 0 ? '1' : '0');
      css(stamp, 'transform', `rotate(-9deg) scale(${(1.6 - 0.6 * back(k)).toFixed(3)})`);
      steps.forEach(st => { const a = +st.dataset.a, b = +st.dataset.b; cls(st, 'done', q >= b); cls(st, 'act', q >= a && q < b); });
      const ok = q >= 0.8; Motion.swap(state, ok ? 'Aceptado' : 'Procesando'); cls(state, 'ok', ok);
    };
  }

  // ---------- 3 · Sistemas: compra en la tienda → aparece en el panel ----------
  function s3(root) {
    const shop = root.querySelector('.shop'), cur = root.querySelector('.cursor'), add = root.querySelector('.add');
    const badge = root.querySelector('.badge'), chk = root.querySelector('.checkout'), pay = root.querySelector('.pay'), toast = root.querySelector('.toast');
    const rows = [...root.querySelectorAll('.or')], nw = root.querySelector('.or.new');
    const sales = root.querySelector('.s3-sales'), ords = root.querySelector('.s3-ord');
    const c1 = root.querySelector('.iv1 .bar i'), c1n = root.querySelector('.s3-c'), restock = root.querySelector('.restock');
    let P = null;
    const pos = el => { let x = 0, y = 0; while (el && el !== shop) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; };
    const lerp = (a, b, k) => a + (b - a) * k;
    return (q) => {
      if (!P) { const [ax, ay] = pos(add), [px, py] = pos(pay); P = { s: [430, 560], a: [ax + add.offsetWidth * 0.55, ay + add.offsetHeight * 0.6], p: [px + pay.offsetWidth * 0.5, py + pay.offsetHeight * 0.6] }; }
      let x, y;
      const m1 = smooth(range(q, 0.05, 0.22)), m2 = smooth(range(q, 0.34, 0.44));
      if (q < 0.3) { x = lerp(P.s[0], P.a[0], m1); y = lerp(P.s[1], P.a[1], m1); }
      else { x = lerp(P.a[0], P.p[0], m2); y = lerp(P.a[1], P.p[1], m2); }
      const press = (q > 0.235 && q < 0.27) || (q > 0.45 && q < 0.48);
      css(cur, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${press ? 0.82 : 1})`);
      css(cur, 'opacity', (range(q, 0.02, 0.06) * (1 - range(q, 0.56, 0.62))).toFixed(3));
      const added = q >= 0.26; cls(add, 'added', added); Motion.swap(add, added ? 'Agregado' : 'Agregar');
      Motion.roll(badge, '0', '1', smooth(range(q, 0.26, 0.3))); css(badge, '--bp', back(range(q, 0.26, 0.31)).toFixed(3));
      const ck = out(range(q, 0.29, 0.35)); css(chk, 'opacity', ck.toFixed(3)); css(chk, 'transform', `translateY(${((1 - ck) * 20).toFixed(1)}px)`);
      const tt = out(range(q, 0.47, 0.52)); css(toast, 'opacity', tt.toFixed(3)); css(toast, 'transform', `translate(-50%,${((1 - tt) * -10).toFixed(1)}px)`);
      const k = smooth(range(q, 0.5, 0.6));
      rows.forEach(r => css(r, 'transform', `translateY(${((1 - k) * -50).toFixed(1)}px)`));
      css(nw, 'opacity', k.toFixed(3));
      Motion.roll(sales, money(1248), money(1256.5), range(q, 0.52, 0.62)); Motion.roll(ords, '37', '38', range(q, 0.53, 0.57));
      const v = range(q, 0.6, 0.68); css(c1, '--w', (0.46 - 0.02 * v).toFixed(3)); Motion.roll(c1n, '23', '22', v);
      const rs = out(range(q, 0.72, 0.78)); css(restock, 'opacity', rs.toFixed(3)); css(restock, 'transform', `translateY(-50%) scale(${(0.9 + 0.1 * rs).toFixed(3)})`);
    };
  }

  // ---------- 4 · IA para tu equipo: el pedido y la respuesta del asistente ----------
  function s4(root) {
    const ut = root.querySelector('.ut'), caret = root.querySelector('.caret'), am = root.querySelector('.amsg');
    const think = root.querySelector('.think'), at = root.querySelector('.at'), acts = root.querySelector('.acts'), saved = root.querySelector('.saved');
    const U = 'Redacta una respuesta amable para una clienta que pide descuento por comprar 50 unidades.';
    at.innerHTML = at.dataset.text.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
    const words = [...at.querySelectorAll('.w')];
    return (q) => {
      txt(ut, U.slice(0, Math.round(U.length * range(q, 0.05, 0.3))));
      css(caret, 'display', q < 0.33 ? '' : 'none');
      css(am, 'opacity', range(q, 0.31, 0.35).toFixed(3));
      css(think, 'display', q < 0.4 ? 'flex' : 'none');
      const n = Math.round(words.length * range(q, 0.4, 0.82));
      words.forEach((w, i) => cls(w, 'v', i < n));
      appear(acts, out(range(q, 0.84, 0.88)), 6);
      const sv = out(range(q, 0.88, 0.92)); css(saved, 'opacity', sv.toFixed(3)); css(saved, 'transform', `scale(${(0.9 + 0.1 * sv).toFixed(3)})`);
    };
  }

  // ---------- 5 · Protección de datos: los datos se cifran (ceros y unos) y se cierra el candado ----------
  function s5(root) {
    const rows = [...root.querySelectorAll('.tr:not(.th)')];
    const cells = rows.map((r, ri) => [...r.querySelectorAll('.enc')].map((c, ci) => ({ c, a: 0.06 + ri * 0.07 + ci * 0.025, raw: c.dataset.raw, mask: c.dataset.mask })));
    const pz = rows.map(r => r.querySelector('.pz'));
    const lockp = root.querySelector('.lockp'), lk = root.querySelector('.s5-lk'), sh = root.querySelector('.lock .sh');
    const tgs = [...root.querySelectorAll('.tg')], cks = [...root.querySelectorAll('.ck')], law = root.querySelector('.law');
    return (q, t) => {
      const seed = Math.floor(t / 70);
      cells.forEach((row, ri) => {
        row.forEach(({ c, a, raw, mask }, ci) => {
          const b = a + 0.12, r = range(q, a, b);
          if (r <= 0) { txt(c, raw); cls(c, 'x', false); cls(c, 'm', false); }
          else if (r >= 1) { txt(c, mask); cls(c, 'x', false); cls(c, 'm', true); }
          else {
            let s = '';
            for (let i = 0; i < raw.length; i++) s += (i / raw.length) < r * 1.4 ? (((i + seed + ri + ci) % 3) ? '1' : '0') : raw[i];
            txt(c, s); cls(c, 'x', true); cls(c, 'm', false);
          }
        });
        const end = row[row.length - 1].a + 0.12;
        css(pz[ri], 'opacity', range(q, end, end + 0.03).toFixed(3));
      });
      const locked = q >= 0.48;
      cls(lockp, 'on', locked); Motion.swap(lk, locked ? 'Cifrado activo' : 'Sin cifrar');
      css(sh, 'transform', `translateY(${locked ? 0 : -3}px)`);
      tgs.forEach((g, k) => cls(g, 'on', g.dataset.on === '1' && q >= 0.55 + k * 0.022));
      cks.forEach((c, k) => cls(c, 'on', q >= 0.62 + k * 0.06));
      appear(law, out(range(q, 0.88, 0.93)), 6);
    };
  }

  const R = [s1, s2, s3, s4, s5].map((f, i) => svs[i] ? f(svs[i]) : () => {});
  // del panel al primer servicio (la portada usa la misma curva para sacar el panel)
  const GAP = 104; // % del ancho: deja una franja oscura entre pantallas, como al cambiar de escritorio en una Mac
  const slide = s => smooth(range(s, 0.3, 0.56));

  // En celular la pantalla es muy pequeña para leerla entera: una "cámara" se acerca a lo que está pasando
  // en cada momento y se mueve con suavidad. Cuadros clave: [avance q, centro x, centro y, acercamiento] (px de la pantalla 1200×750)
  // Cada toma es un recuadro de la pantalla (1200×750): [momento, x desde, x hasta, y desde]. El alto sale de la proporción.
  // Los recuadros se eligieron para que el contenido enfocado quede completo y con margen, y que los cortes caigan en espacios vacíos.
  const SHOTS = [
    [[0, 0, 420, 126], [.34, 0, 420, 126], [.44, 400, 1090, 67], [.84, 400, 1090, 67], [.93, 400, 1200, 230]], // chat → flujo → horas ahorradas
    [[0, 45, 555, 139], [.3, 45, 555, 139], [.4, 45, 555, 335], [.84, 45, 555, 335], [.94, 600, 1200, 66]],      // factura → firma y sello → envío a Hacienda
    [[0, 6, 554, 0], [.26, 6, 554, 0], [.34, 6, 554, 407.5], [.47, 6, 554, 407.5], [.56, 573, 1188, 46]],        // tienda → pago → ventas y pedidos
    [[0, 504, 1164, 56], [.3, 504, 1164, 56], [.39, 306, 1164, 68]],                                             // pedido → respuesta
    [[0, 6, 506, 47], [.47, 6, 506, 47], [.55, 0, 632, 337], [.66, 0, 632, 337], [.75, 630, 1200, 336]],         // clientes → roles → servidor
  ];
  const CAM = SHOTS.map(k => k.map(([q, x0, x1, y0]) => { const z = 1200 / (x1 - x0); return [q, (x0 + x1) / 2, y0 + 375 / z, z]; }));
  function camAt(i, q) {
    const k = CAM[i]; let c = k[k.length - 1];
    if (q <= k[0][0]) c = k[0];
    else for (let j = 0; j < k.length - 1; j++) {
      const a = k[j], b = k[j + 1];
      if (q <= b[0]) { const t = smooth((q - a[0]) / (b[0] - a[0])); c = [q, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; break; }
    }
    const z = c[3], hx = 600 / z, hy = 375 / z; // que nunca se salga de la pantalla
    return [clamp(c[1], hx, 1200 - hx), clamp(c[2], hy, 750 - hy), z];
  }
  const phoneMQ = matchMedia('(max-width:760px)');

  // Ritmo natural: el scroll elige el servicio, pero su demo corre a su propio paso (como en las páginas de producto
  // que fijan la sección y reproducen cada paso al llegar). Así un scroll rápido no la acelera y, si la persona se
  // detiene, la demo sigue hasta el final y se queda ahí. Al salir del servicio se reinicia para verse otra vez al volver.
  const DUR = 6.5;                 // segundos que dura cada demo
  const PL = [null, null, null, null, null];
  function play(i, active, t) {
    if (!active) { PL[i] = null; return 0; }
    if (PL[i] == null) PL[i] = t;
    return (t - PL[i]) / 1000 / DUR; // 0 → 1 a lo largo de la demo
  }
  const busy = t => PL.some(v => v != null && (t - v) / 1000 < DUR + 0.4);

  window.Svc = {
    slide, GAP, play, busy,
    capH: 0, capVis: 0,
    // en celular (con el teléfono) el texto va abajo: mide cuánto ocupa cada servicio con y sin su descripción
    layout(tel) {
      PH = null;
      capEls.forEach(ce => { ce.style.height = ''; ce.style.removeProperty('--cf'); ce.classList.remove('clp'); memo.delete(ce); });
      memo.delete(box);
      box.style.height = '';
      if (!tel) return;
      const He = capEls.map(ce => ce.offsetHeight);
      const Hc = capEls.map(ce => { const h = ce.querySelector('h3'); return h ? h.offsetTop + h.offsetHeight + 2 : ce.offsetHeight; });
      const pr = caps.querySelector('.svc-prog'), cs = getComputedStyle(caps);
      const progH = pr ? pr.offsetHeight + (parseFloat(getComputedStyle(pr).marginBottom) || 0) : 0;
      PH = { He, Hc, progH, bottom: parseFloat(cs.bottom) || 16 };
    },
    render(s, t) {
      const tel = !!PH && window.Tel && window.Tel.active();
      // encabezado de la sección
      const hIn = smooth(range(s, 0.3, 0.55)); // entra cuando la laptop ya dejó libre la columna
      css(caps, 'opacity', hIn.toFixed(3));
      cls(caps, 'on', hIn > 0.5);
      appear(head, out(hIn), 18);
      const hNow = [];
      for (let i = 0; i < 5; i++) {
        const u = s - (0.5 + i);
        // pantalla: cambia como los escritorios de una Mac, la nueva entra por la derecha y empuja a la anterior
        const sv = tel ? null : svs[i];
        if (sv) {
          const kin = i === 0 ? slide(s) : smooth(range(u, -0.12, 0.08));
          const kout = i === 4 ? 0 : smooth(range(u, 0.88, 1.08));
          const on = kin > 0.001 && kout < 0.999;
          css(sv, 'visibility', on ? 'visible' : 'hidden'); css(sv, 'opacity', on ? '1' : '0');
          const q = clamp(play(i, on && u > -0.04 && u < 0.96, t));
          let tf = `translateX(${(((1 - kin) - kout) * GAP).toFixed(2)}%)`;
          if (phoneMQ.matches) { const [cx, cy, z] = camAt(i, q); tf += ` translate(600px,375px) scale(${z.toFixed(3)}) translate(${(-cx).toFixed(1)}px,${(-cy).toFixed(1)}px)`; }
          css(sv, 'transform', tf);
          if (on) R[i](q, t);
        }
        // texto: sale el anterior y luego entra el siguiente (sin encimarse)
        const cIn = i === 0 ? range(s, 0.46, 0.68) : range(u, -0.01, 0.1), cOut = i === 4 ? 0 : range(u, 0.86, 0.95);
        const co = out(cIn) * (1 - cOut), ce = capEls[i];
        if (ce) {
          css(ce, 'opacity', co.toFixed(3)); cls(ce, 'on', co > 0.5); // las ocultas siguen en el árbol de accesibilidad
          css(ce, 'transform', `translateY(${((1 - out(cIn)) * 22 - cOut * 22).toFixed(1)}px)`);
          if (tel) {
            // con el teléfono: después de leerlo, el texto se recoge (queda el título) y el teléfono gana espacio para la demo
            const cf = smooth(range(u, 0.4, 0.5)), h = PH.He[i] + (PH.Hc[i] - PH.He[i]) * cf;
            css(ce, 'height', h.toFixed(1) + 'px'); css(ce, '--cf', cf.toFixed(3)); cls(ce, 'clp', cf > 0.5);
            hNow[i] = h;
          }
        }
        if (progB[i]) css(progB[i], 'transform', `scaleX(${range(u, 0, i === 4 ? 0.9 : 1).toFixed(3)})`);
      }
      if (tel) {
        const i0 = clamp(Math.floor(s - 0.5), 0, 4), tt = i0 < 4 ? smooth(range(s - (0.5 + i0), 0.86, 1.1)) : 0;
        const ch = i0 < 4 ? hNow[i0] + (hNow[i0 + 1] - hNow[i0]) * tt : hNow[4];
        css(box, 'height', ch.toFixed(1) + 'px');
        this.capH = PH.bottom + PH.progH + ch; this.capVis = hIn;
      }
    },
  };
})();
