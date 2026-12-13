// Teléfono de la portada (solo en celular): en pantallas angostas la laptop se cambia por un teléfono
// con pantallas pensadas para su tamaño. Mismo concepto: aparece, se enciende, las tareas sueltas vuelan
// a su pantalla de inicio y luego cada servicio abre su propia app animada con el scroll.
// La portada (index.html) lo maneja con window.Tel; el texto de servicios lo sigue manejando servicios.js.
(function () {
  const host = document.getElementById('tel');
  if (!host) return;
  const MQ = matchMedia('(max-width:760px)');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const out = t => 1 - (1 - t) ** 3;
  const back = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const money = v => '$' + Motion.num(v, 2);
  const memo = new WeakMap();
  function css(el, prop, v) { if (!el) return; let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m[prop] !== v) { m[prop] = v; if (prop.startsWith('--')) el.style.setProperty(prop, v); else el.style[prop] = v; } }
  function txt(el, v) { if (!el) return; let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m.$t !== v) { m.$t = v; el.textContent = v; } }
  function cls(el, c, on) { if (el && el.classList.contains(c) !== on) el.classList.toggle(c, on); }
  function appear(el, k, dy = 10) { css(el, 'opacity', k.toFixed(3)); css(el, 'transform', `translateY(${((1 - k) * dy).toFixed(1)}px)`); }
  // medidas guardadas: leer offsetTop/offsetHeight en cada cuadro, después de escribir estilos, obliga al navegador
  // a recalcular el diseño (lo más caro en un celular lento). Se miden una vez y se vuelven a medir solo cuando
  // algo cambia de tamaño (ResizeObserver), al cambiar el tamaño de la ventana o al cargar las fuentes.
  let GEN = 0; const GC = new WeakMap();
  const geo = (el, k, f) => { let m = GC.get(el); if (!m || m.$g !== GEN) GC.set(el, m = { $g: GEN }); return k in m ? m[k] : (m[k] = f(el)); };
  const oT = el => geo(el, 't', e => e.offsetTop), oH = el => geo(el, 'h', e => e.offsetHeight), oW = el => geo(el, 'w', e => e.offsetWidth);
  const bump = () => { GEN++; };
  addEventListener('resize', bump);
  if (document.fonts) document.fonts.addEventListener('loadingdone', bump);
  const RO = 'ResizeObserver' in window ? new ResizeObserver(bump) : null;
  // posición de un elemento dentro de otro (sin contar transformaciones)
  const offIn = (el, root) => geo(el, 'in', () => { let x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; });

  const STATUS = `<div class="t-sb" aria-hidden="true"><b>10:30</b><span>
    <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
    <svg viewBox="0 0 16 12"><path d="M8 11.6l2.3-2.7a3.3 3.3 0 0 0-4.6 0zM3.3 6.5a6.8 6.8 0 0 1 9.4 0l-1.6 1.8a4.4 4.4 0 0 0-6.2 0zM.5 3.4a10.9 10.9 0 0 1 15 0l-1.6 1.8a8.5 8.5 0 0 0-11.8 0z"/></svg>
    <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".38"/><rect x="2" y="2" width="17" height="8" rx="1.8"/><path d="M25 4.2v3.6c.8-.3 1.3-1 1.3-1.8s-.5-1.5-1.3-1.8z" opacity=".45"/></svg></span></div>`;
  const I = {
    back: '<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    doc: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 2.5h5l2 2v9h-7z"/><path d="M6.5 7h3M6.5 9.5h3"/></svg>',
    bag: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5.5h9l-.8 8h-7.4z"/><path d="M6 5.5V4.5a2 2 0 0 1 4 0v1"/></svg>',
    chart: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13V8M6.3 13V4.5M9.7 13V9.5M13 13V6"/></svg>',
    spark: '<svg viewBox="0 0 16 16"><path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z" fill="currentColor"/></svg>',
    shield: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2l5 2v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z"/></svg>',
    lock: '<svg class="lk" viewBox="0 0 24 24"><path class="sh" d="M8 11V8a4 4 0 018 0v3"/><rect x="5" y="11" width="14" height="10" rx="2.5"/></svg>',
  };

  function template() {
    // reutiliza los íconos y textos de la laptop para que todo diga lo mismo
    const slotIns = [...document.querySelectorAll('.app .slot .in')].map(n => n.innerHTML);
    const ni = [...document.querySelectorAll('.sv1 .nd .ni')].map(n => n.innerHTML);
    const answer = (document.querySelector('.sv4 .at') || {}).dataset ? document.querySelector('.sv4 .at').dataset.text : '';
    const sig = 'M6 44c14-22 24-34 30-30s-10 34-2 32 16-30 24-28-4 26 4 26 12-18 20-18 6 14 14 14 14-12 22-12 8 10 16 10 18-8 26-14 16-6 30-4';
    const bars = [.62, .78, .55, .88, 1, .72, .84], days = ['L', 'M', 'M', 'J', 'V', 'S', 'Hoy'];
    const nodes = [['Mensaje recibido', 'WhatsApp'], ['Revisar agenda', 'Calendario del negocio'], ['Agendar cita', 'Mañana · 10:00'], ['Confirmar al cliente', 'Mensaje automático'], ['Recordatorio', '24 horas antes'], ['Actualizar reporte', 'Ventas y citas del día']];
    const rows = [['Ana Martínez', '7612-4821', '••••-4821', '04827391-3', '••••••••-3'], ['Luis Hernández', '7055-1937', '••••-1937', '05519204-7', '••••••••-7'], ['Carla Rivas', '7798-2210', '••••-2210', '03311876-0', '••••••••-0'], ['José Portillo', '6123-5506', '••••-5506', '06240518-2', '••••••••-2']];
    const tg = [[1, 1, 1], [1, 1, 0], [0, 1, 1]], roles = ['Administración', 'Ventas', 'Contabilidad'];
    return `<div class="t-dev"><span class="t-bt l1"></span><span class="t-bt l2"></span><span class="t-bt r1"></span>
  <div class="t-scr">
    ${STATUS}<span class="t-isl"></span>
    <!-- 0 · Inicio -->
    <div class="t-pg t-p0"><div class="t-c">
      <div class="t0-h"><div><small>Lunes, 7 de diciembre</small><b>Buenos días.</b><span>Hoy vas por buen camino.</span></div><i>TN</i></div>
      <div class="t-card t0-k"><div><span>Ventas de la semana</span><b data-to="14820" data-pre="$">$0</b><em>12% más que la semana pasada</em></div>
        <div class="t0-b">${bars.map((h, i) => `<i style="--h:${h}"${i === 6 ? ' class="t"' : ''}><s></s><small>${days[i]}</small></i>`).join('')}</div></div>
      <div class="t0-s"><b>Lo que se hizo solo hoy</b><span>8 automatizaciones</span></div>
      <div class="t0-g">${slotIns.map(h => `<div class="tslot"><div class="in">${h}</div></div>`).join('')}</div>
    </div></div>

    <!-- 1 · Automatización: chat de WhatsApp que dispara un flujo -->
    <div class="t-pg t-p1">
      <div class="t-ab wa"><span class="bk">${I.back}</span><b class="av">CN</b><div><b>Cliente nuevo</b><small>WhatsApp · en línea</small></div></div>
      <div class="t-c">
        <div class="t1-chat">
          <p class="m in" data-at="-.36">Hola, ¿tienen espacio mañana a las 10?</p>
          <p class="m out" data-at="-.1"><span class="dots"><i></i><i></i><i></i></span><span class="tx">¡Hola! Sí, mañana a las 10:00 está libre. ¿Te la agendo?</span></p>
          <p class="m in" data-at=".08">Sí, por favor.</p>
          <p class="m out" data-at=".22"><span class="dots"><i></i><i></i><i></i></span><span class="tx">Listo, quedó agendada. Te recordamos un día antes.</span></p>
        </div>
        <div class="t1-fl"><div class="t-sh"><b>Flujo automático</b><span class="t-pill"><i></i>Activo</span></div>
          ${nodes.map((n, k) => `${k ? '<span class="t1-cn"><i></i></span>' : ''}<div class="t1-nd"><span class="ni">${ni[k] || ''}</span><div><b>${n[0]}</b><small>${n[1]}</small></div><em></em></div>`).join('')}
          <div class="t-card t1-st"><span>Horas ahorradas esta semana</span><b class="t1-h">0.0 h</b><small><i></i><span class="t1-t">0</span> tareas hechas solas</small></div>
        </div>
      </div>
    </div>

    <!-- 2 · Facturación electrónica -->
    <div class="t-pg t-p2">
      <div class="t-ab"><span class="ic">${I.doc}</span><div><b>Facturación electrónica</b><small class="t2-state">Generando DTE…</small></div><span class="t2-pr"><i></i></span></div>
      <div class="t-c">
        <div class="t-card t2-doc">
          <div class="t2-h"><div><small>Documento tributario electrónico</small><b>Factura</b></div><span>DTE-01</span></div>
          <div class="t2-kv"><span>Código de generación</span><code class="scr" data-final="7F3A91C2-5B0E-4D8A-9C61-2E4B7D0F18A3" data-a=".02" data-b=".18"></code></div>
          <div class="t2-kv"><span>Número de control</span><code class="scr" data-final="DTE-01-M001P001-000000000000231" data-a=".06" data-b=".22"></code></div>
          <div class="t2-kv"><span>Receptor</span><code>Consumidor final</code></div>
          <div class="t2-it">
            <div class="it" data-at=".2"><span>Café molido 1 lb</span><span>×2</span><b>$17.00</b></div>
            <div class="it" data-at=".25"><span>Taza de cerámica</span><span>×1</span><b>$6.50</b></div>
            <div class="it" data-at=".3"><span>Envío a domicilio</span><span>×1</span><b>$3.00</b></div>
          </div>
          <div class="t2-tot"><div><span>Subtotal</span><b class="tv" data-to="26.5"></b></div><div><span>IVA 13%</span><b class="tv" data-to="3.45"></b></div><div class="g"><span>Total</span><b class="tv" data-to="29.95"></b></div></div>
          <div class="t2-sig"><svg viewBox="0 0 220 60"><path class="sig" d="${sig}"/></svg><small>Firma electrónica</small></div>
          <div class="t2-stamp"><b>Recibido</b><span>Ministerio de Hacienda</span><code>Sello 2026·A1F3·9C0D</code></div>
        </div>
      </div>
    </div>

    <!-- 3 · Sistemas: compra en la tienda y aparece en el panel -->
    <div class="t-pg t-p3">
      <div class="t3-a">
        <div class="t-ab"><b class="t3-logo">Tu tienda</b><span class="t3-cart">${I.bag}<em class="t3-badge">0</em></span></div>
        <div class="t-c"><div class="t3-g">
          <div class="t3-pd"><div class="pimg p1"><i></i></div><b>Café molido 1 lb</b><span>$8.50</span><button class="t3-add" tabindex="-1">Agregar</button></div>
          <div class="t3-pd"><div class="pimg p2"><i></i></div><b>Taza de cerámica</b><span>$6.50</span><button tabindex="-1">Agregar</button></div>
          <div class="t3-pd"><div class="pimg p3"><i></i></div><b>Termo 500 ml</b><span>$14.00</span><button tabindex="-1">Agregar</button></div>
          <div class="t3-pd"><div class="pimg p4"><i></i></div><b>Kit de regalo</b><span>$24.00</span><button tabindex="-1">Agregar</button></div>
        </div></div>
        <div class="t3-ck"><span>1 producto · <b>$8.50</b></span><button class="t3-pay" tabindex="-1">Pagar</button></div>
        <div class="t3-toast">Pago recibido · pedido #1044</div>
        <span class="t3-tap"></span>
      </div>
      <div class="t3-b">
        <div class="t-ab"><span class="ic">${I.chart}</span><div><b>Panel de ventas</b><small>Todo en un solo sistema</small></div></div>
        <div class="t-c">
          <div class="t3-k"><div><span>Ventas de hoy</span><b class="t3-sales">$1,248.00</b></div><div><span>Pedidos</span><b class="t3-ord">37</b></div><div><span>Stock bajo</span><b>1</b></div></div>
          <div class="t-sh"><b>Pedidos recientes</b></div>
          <div class="t-card t3-or"><div class="t3-ow">
            <div class="or2 new"><div><b>Café molido 1 lb</b><small>#1044 · Web · ahora</small></div><div><b>$8.50</b><i>Pagado</i></div></div>
            <div class="or2"><div><b>Kit de regalo</b><small>#1043 · WhatsApp</small></div><div><b>$24.00</b><i>Pagado</i></div></div>
            <div class="or2"><div><b>Taza de cerámica</b><small>#1042 · Tienda</small></div><div><b>$6.50</b><i>Pagado</i></div></div>
            <div class="or2"><div><b>Termo 500 ml</b><small>#1041 · Web</small></div><div><b>$14.00</b><i class="o">Enviado</i></div></div>
          </div></div>
          <div class="t-sh t3-ih"><b>Inventario</b></div>
          <div class="t-card t3-inv">
            <div class="iv2 c1"><span>Café molido 1 lb</span><div class="bar"><i style="--w:.46"></i></div><b class="t3-c">23</b></div>
            <div class="iv2"><span>Taza de cerámica</span><div class="bar"><i style="--w:.82"></i></div><b>41</b></div>
            <div class="iv2 low"><span>Termo 500 ml</span><div class="bar"><i style="--w:.18"></i></div><b>9</b></div>
            <div class="t3-rs">${I.bag}Pedido al proveedor creado</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 4 · IA para tu equipo -->
    <div class="t-pg t-p4">
      <div class="t-ab"><span class="ic dk">${I.spark}</span><div><b>Asistente del equipo</b><small>Taller práctico · sesión 3 de 4</small></div></div>
      <div class="t-c">
        <div class="t4-u"><span class="ut"></span><i class="caret"></i></div>
        <div class="t4-a"><div class="aw"><b>${I.spark}</b>Asistente</div><div class="think"><i></i><i></i><i></i></div>
          <p class="at">${answer.split(' ').map(w => `<span class="w">${w}</span>`).join(' ')}</p>
          <div class="acts"><span>Copiar</span><span>Ajustar el tono</span><span>Enviar por WhatsApp</span></div>
          <div class="saved">Tiempo ahorrado: <b>15 min</b></div></div>
      </div>
    </div>

    <!-- 5 · Protección de datos -->
    <div class="t-pg t-p5">
      <div class="t-ab"><span class="ic">${I.shield}</span><div><b>Seguridad</b><small>Base de clientes</small></div><span class="t-pill t5-lp">${I.lock}<span class="t5-lk">Sin cifrar</span></span></div>
      <div class="t-c">
        <div class="t-card t5-l">${rows.map(r => `<div class="t5-r"><div><b>${r[0]}</b><em class="pz">Protegido</em></div><div><span>Tel.</span><code class="enc" data-raw="${r[1]}" data-mask="${r[2]}">${r[1]}</code><span>DUI</span><code class="enc" data-raw="${r[3]}" data-mask="${r[4]}">${r[3]}</code></div></div>`).join('')}</div>
        <div class="t-sh t5-rh"><b>Roles y accesos</b></div>
        <div class="t-card t5-g"><span></span><small>Clientes</small><small>Facturas</small><small>Reportes</small>
          ${roles.map((r, k) => `<span>${r}</span>${tg[k].map(v => `<i class="tg" data-on="${v}"></i>`).join('')}`).join('')}</div>
        <div class="t-sh t5-sh"><b>Servidor</b></div>
        <div class="t-card t5-s"><div class="ck"><i></i>Cifrado en tránsito · TLS 1.3</div><div class="ck"><i></i>Cifrado en reposo · AES-256</div><div class="ck"><i></i>Firewall y accesos por IP</div><div class="ck"><i></i>Respaldo diario · 2:00 a. m.</div>
          <div class="law">Listo para la Ley de Protección de Datos Personales</div></div>
      </div>
    </div>
    <span class="t-hi"></span><span class="t-off"></span><span class="t-gl"></span>
  </div></div>`;
  }

  // ---------- Animaciones de cada app (q de 0 a 1; vis = alto visible del contenido) ----------
  // Cada una devuelve cuánto se desplaza el contenido (como cuando uno hace scroll en el teléfono).
  function p1(pg) {
    const c = pg.querySelector('.t-c'), msgs = [...pg.querySelectorAll('.m')], nds = [...pg.querySelectorAll('.t1-nd')], cns = [...pg.querySelectorAll('.t1-cn i')];
    const fl = pg.querySelector('.t1-fl'), st = pg.querySelector('.t1-st'), hrs = pg.querySelector('.t1-h'), tk = pg.querySelector('.t1-t');
    const Q = [.38, .45, .52, .59, .66, .72];
    return (q, t, vis) => {
      msgs.forEach(m => {
        const at = +m.dataset.at, isOut = m.classList.contains('out'), a0 = isOut ? at - 0.07 : at;
        appear(m, out(range(q, a0, a0 + 0.035)));
        if (isOut) cls(m, 'typing', q < at);
      });
      nds.forEach((n, k) => { cls(n, 'done', q >= Q[k] + 0.035); cls(n, 'act', q >= Q[k] - 0.025 && q < Q[k] + 0.035); });
      cns.forEach((l, k) => css(l, 'transform', `scaleY(${range(q, Q[k] + 0.03, Q[k + 1] - 0.02).toFixed(3)})`));
      const g = out(range(q, 0.76, 0.88));
      Motion.roll(hrs, '0.0 h', '12.5 h', g); Motion.roll(tk, '0', '248', g);
      const max = Math.max(0, oH(c) - vis), flT = oT(fl) - 6;
      const lastB = oT(nds[5]) + oT(fl) + oH(nds[5]) + 14;
      let y = lerp(0, flT, smooth(range(q, 0.29, 0.36)));
      y = lerp(y, Math.max(flT, lastB - vis), smooth(range(q, 0.45, 0.72)));
      y = lerp(y, oT(st) + oT(fl) + oH(st) + 16 - vis, smooth(range(q, 0.73, 0.79)));
      return clamp(y, 0, max);
    };
  }
  function p2(pg) {
    const c = pg.querySelector('.t-c'), scr = [...pg.querySelectorAll('.scr')], items = [...pg.querySelectorAll('.it')], tv = [...pg.querySelectorAll('.tv')];
    const sig = pg.querySelector('.sig'), stamp = pg.querySelector('.t2-stamp'), state = pg.querySelector('.t2-state'), pr = pg.querySelector('.t2-pr i');
    const tot = pg.querySelector('.t2-tot');
    let L = 400; try { L = sig.getTotalLength() || 400; } catch (e) {}
    sig.style.strokeDasharray = L; sig.style.strokeDashoffset = L;
    const HEX = '0123456789ABCDEF';
    const STEPS = [[0, 'Generando DTE…'], [0.42, 'Firmando electrónicamente…'], [0.6, 'Enviando a Hacienda…'], [0.76, 'Recibido y sellado'], [0.86, 'Enviado al cliente · PDF y JSON']];
    return (q, t, vis) => {
      scr.forEach(el => {
        const fin = el.dataset.final, r = range(q, +el.dataset.a, +el.dataset.b);
        if (r <= 0) { txt(el, '—'); return; }
        if (r >= 1) { txt(el, fin); return; }
        const n = Math.floor(fin.length * r), seed = Math.floor(t / 60);
        let s = fin.slice(0, n);
        for (let i = n; i < fin.length; i++) s += /[-·]/.test(fin[i]) ? fin[i] : HEX[(i * 7 + seed * 13) % 16];
        txt(el, s);
      });
      items.forEach(it => { const k = out(range(q, +it.dataset.at, +it.dataset.at + 0.04)); css(it, 'opacity', k.toFixed(3)); css(it, 'transform', `translateX(${((1 - k) * -10).toFixed(1)}px)`); });
      const g = out(range(q, 0.32, 0.42));
      tv.forEach(b => Motion.roll(b, money(0), money(+b.dataset.to), g));
      css(sig, 'strokeDashoffset', (L * (1 - range(q, 0.44, 0.58))).toFixed(1));
      const k = range(q, 0.76, 0.81);
      css(stamp, 'opacity', k > 0 ? '1' : '0');
      css(stamp, 'transform', `rotate(-8deg) scale(${(1.6 - 0.6 * back(k)).toFixed(3)})`);
      let si = 0; STEPS.forEach((s, j) => { if (q >= s[0]) si = j; });
      Motion.swap(state, STEPS[si][1]); cls(state, 'ok', q >= 0.76);
      css(pr, 'transform', `scaleX(${(0.08 + 0.92 * range(q, 0.02, 0.9)).toFixed(3)})`);
      const max = Math.max(0, oH(c) - vis);
      let y = lerp(0, oT(tot) + oH(tot) + 20 - vis, smooth(range(q, 0.3, 0.38)));
      y = lerp(y, max, smooth(range(q, 0.43, 0.5)));
      return clamp(y, 0, max);
    };
  }
  function p3(pg) {
    const A = pg.querySelector('.t3-a'), B = pg.querySelector('.t3-b'), cB = B.querySelector('.t-c');
    const add = pg.querySelector('.t3-add'), pay = pg.querySelector('.t3-pay'), tap = pg.querySelector('.t3-tap');
    const badge = pg.querySelector('.t3-badge'), ck = pg.querySelector('.t3-ck'), toast = pg.querySelector('.t3-toast');
    const rows = [...pg.querySelectorAll('.or2')], nw = pg.querySelector('.or2.new'), sales = pg.querySelector('.t3-sales'), ords = pg.querySelector('.t3-ord');
    const c1 = pg.querySelector('.iv2.c1 .bar i'), c1n = pg.querySelector('.t3-c'), rs = pg.querySelector('.t3-rs'), ih = pg.querySelector('.t3-ih');
    return (q, t, vis, vb) => {
      // el botón "Pagar" queda pegado abajo, en lo que se alcanza a ver de la pantalla
      css(ck, 'top', (vb - 64).toFixed(1) + 'px');
      const [ax, ay] = offIn(add, A), [px, py] = offIn(pay, A);
      const a = [ax + oW(add) * 0.6, ay + oH(add) * 0.55], p = [px + oW(pay) * 0.5, py + oH(pay) * 0.55];
      const s0 = [oW(A) * 0.72, ay + 120];
      const m1 = smooth(range(q, 0.04, 0.18)), m2 = smooth(range(q, 0.32, 0.42));
      const x = q < 0.28 ? lerp(s0[0], a[0], m1) : lerp(a[0], p[0], m2), y = q < 0.28 ? lerp(s0[1], a[1], m1) : lerp(a[1], p[1], m2);
      const press = (q > 0.2 && q < 0.24) || (q > 0.43 && q < 0.47);
      css(tap, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${press ? 0.72 : 1})`);
      css(tap, 'opacity', (range(q, 0.02, 0.06) * (1 - range(q, 0.5, 0.55))).toFixed(3));
      const added = q >= 0.23; cls(add, 'added', added); Motion.swap(add, added ? 'Agregado' : 'Agregar');
      Motion.roll(badge, '0', '1', smooth(range(q, 0.23, 0.27))); css(badge, '--bp', back(range(q, 0.23, 0.28)).toFixed(3));
      const kc = out(range(q, 0.26, 0.32)); css(ck, 'opacity', kc.toFixed(3)); css(ck, 'transform', `translateY(${((1 - kc) * 20).toFixed(1)}px)`);
      const tt = out(range(q, 0.46, 0.5)) * (1 - range(q, 0.58, 0.62)); css(toast, 'opacity', tt.toFixed(3)); css(toast, 'transform', `translate(-50%,${((1 - out(range(q, 0.46, 0.5))) * -10).toFixed(1)}px)`);
      // del lado del negocio: la venta aparece sola en el panel
      const sw = smooth(range(q, 0.52, 0.6));
      css(A, 'transform', `translateX(${(-sw * 30).toFixed(2)}%)`); css(A, 'opacity', (1 - sw * 0.6).toFixed(3));
      css(B, 'transform', `translateX(${((1 - sw) * 100).toFixed(2)}%)`);
      css(A, 'visibility', sw >= 0.999 ? 'hidden' : ''); css(B, 'visibility', sw <= 0.001 ? 'hidden' : 'visible');
      const k = smooth(range(q, 0.6, 0.68));
      rows.forEach(r => css(r, 'transform', `translateY(${((1 - k) * -100).toFixed(1)}%)`));
      css(nw, 'opacity', k.toFixed(3));
      Motion.roll(sales, money(1248), money(1256.5), range(q, 0.62, 0.7)); Motion.roll(ords, '37', '38', range(q, 0.63, 0.67));
      const v = range(q, 0.72, 0.76); css(c1, '--w', (0.46 - 0.02 * v).toFixed(3)); Motion.roll(c1n, '23', '22', v);
      appear(rs, out(range(q, 0.8, 0.85)), 8);
      const max = Math.max(0, oH(cB) - vis);
      return { b: clamp(lerp(0, oT(ih) - 8, smooth(range(q, 0.72, 0.79))), 0, max) };
    };
  }
  function p4(pg) {
    const c = pg.querySelector('.t-c'), ut = pg.querySelector('.ut'), caret = pg.querySelector('.caret'), am = pg.querySelector('.t4-a');
    const think = pg.querySelector('.think'), acts = pg.querySelector('.acts'), saved = pg.querySelector('.saved');
    const words = [...pg.querySelectorAll('.at .w')];
    const U = 'Redacta una respuesta amable para una clienta que pide descuento por comprar 50 unidades.';
    return (q, t, vis) => {
      txt(ut, U.slice(0, Math.round(U.length * range(q, -0.5, -0.1))));
      css(caret, 'display', q < -0.06 ? '' : 'none');
      css(am, 'opacity', range(q, -0.04, 0).toFixed(3));
      css(think, 'display', q < 0.1 ? 'flex' : 'none');
      const n = Math.round(words.length * range(q, 0.1, 0.6));
      words.forEach((w, i) => cls(w, 'v', i < n));
      appear(acts, out(range(q, 0.63, 0.67)), 6);
      const sv = out(range(q, 0.7, 0.74)); css(saved, 'opacity', sv.toFixed(3)); css(saved, 'transform', `scale(${(0.9 + 0.1 * sv).toFixed(3)})`);
      const max = Math.max(0, oH(c) - vis);
      return clamp(lerp(0, max, smooth(range(q, 0.36, 0.74))), 0, max);
    };
  }
  function p5(pg) {
    const c = pg.querySelector('.t-c'), rows = [...pg.querySelectorAll('.t5-r')];
    const cells = rows.map((r, ri) => [...r.querySelectorAll('.enc')].map((el, ci) => ({ el, a: 0.04 + ri * 0.08 + ci * 0.03, raw: el.dataset.raw, mask: el.dataset.mask })));
    const pz = rows.map(r => r.querySelector('.pz'));
    const lp = pg.querySelector('.t5-lp'), lk = pg.querySelector('.t5-lk'), sh = pg.querySelector('.t5-lp .sh');
    const tgs = [...pg.querySelectorAll('.tg')], cks = [...pg.querySelectorAll('.ck')], law = pg.querySelector('.law');
    const rh = pg.querySelector('.t5-rh'), shh = pg.querySelector('.t5-sh'), sv = pg.querySelector('.t5-s');
    return (q, t, vis) => {
      const seed = Math.floor(t / 70);
      cells.forEach((row, ri) => {
        row.forEach(({ el, a, raw, mask }, ci) => {
          const r = range(q, a, a + 0.1);
          if (r <= 0) { txt(el, raw); cls(el, 'x', false); cls(el, 'm', false); }
          else if (r >= 1) { txt(el, mask); cls(el, 'x', false); cls(el, 'm', true); }
          else {
            let s = '';
            for (let i = 0; i < raw.length; i++) s += (i / raw.length) < r * 1.4 ? (((i + seed + ri + ci) % 3) ? '1' : '0') : raw[i];
            txt(el, s); cls(el, 'x', true); cls(el, 'm', false);
          }
        });
        const end = row[row.length - 1].a + 0.1;
        css(pz[ri], 'opacity', range(q, end, end + 0.03).toFixed(3));
      });
      const locked = q >= 0.44;
      cls(lp, 'on', locked); Motion.swap(lk, locked ? 'Cifrado' : 'Sin cifrar');
      css(sh, 'transform', `translateY(${locked ? 0 : -3}px)`);
      tgs.forEach((g, k) => cls(g, 'on', g.dataset.on === '1' && q >= 0.55 + k * 0.012));
      cks.forEach((el, k) => cls(el, 'on', q >= 0.74 + k * 0.035));
      appear(law, out(range(q, 0.88, 0.92)), 6);
      const max = Math.max(0, oH(c) - vis);
      let y = lerp(0, oT(rh) - 8, smooth(range(q, 0.47, 0.53)));
      y = lerp(y, Math.max(oT(shh) - 8, oT(sv) + oH(sv) + 14 - vis), smooth(range(q, 0.68, 0.74)));
      return clamp(y, 0, max);
    };
  }

  // ---------- Estado ----------
  let built = false, dev, scr, off, pages = [], R = [], home = {}, slots = [];
  const G = { vw: 390, vh: 664, navH: 76, DW: 334, DH: 681, yS: 86, kI: .68, yI: 180 };
  const B = 9, SB = 46; // borde del teléfono y barra de estado

  function build() {
    host.innerHTML = template();
    dev = host.querySelector('.t-dev'); scr = host.querySelector('.t-scr'); off = host.querySelector('.t-off');
    pages = [...host.querySelectorAll('.t-pg')];
    slots = [...host.querySelectorAll('.tslot')];
    home = { kpis: [...pages[0].querySelectorAll('[data-to]')], bars: [...pages[0].querySelectorAll('.t0-b s')] };
    R = [p1, p2, p3, p4, p5].map((f, i) => f(pages[i + 1]));
    if (RO) host.querySelectorAll('.t-c, .t-pg').forEach(el => RO.observe(el));
    built = true;
  }

  window.Tel = {
    on: () => MQ.matches,
    ensure() { if (MQ.matches && !built) build(); return built; },
    active: () => built && MQ.matches,
    slots: () => slots,
    // tamaño del teléfono y sus dos posiciones: chica (cuando aparece) y grande (servicios)
    layout(o) {
      Object.assign(G, o);
      G.DW = Math.round(Math.min(G.vw - 56, 340)); G.DH = Math.round(G.DW * 2.04);
      G.yS = G.navH + 8;
      G.yI = G.navH + Math.min(112, G.vh * 0.17);
      G.kI = Math.min(0.7, (G.vh - G.yI - 18) / G.DH);
      host.style.setProperty('--dw', G.DW + 'px');
      G.last = '';
    },
    // dónde quedan los huecos de la pantalla de inicio cuando el teléfono ya está grande (para que lleguen las tarjetas)
    measureSlots(heroRect) {
      const prev = host.style.transform, prevM = host.style.webkitMaskImage;
      host.style.transform = `translate3d(0,${G.yS}px,0)`;
      const p0 = pages[0], p0t = p0.style.transform; p0.style.transform = '';
      const outR = slots.map(sl => { const r = sl.getBoundingClientRect(); return { x: r.left - heroRect.left, y: r.top - heroRect.top, w: r.width, h: r.height }; });
      host.style.transform = prev; p0.style.transform = p0t; G.last = '';
      return outR;
    },
    render(p, s, t, capH, capVis) {
      if (!built) return;
      // 1) el teléfono aparece de abajo, se endereza, se enciende y luego se acerca
      const rise = out(range(p, 0.32, 0.46)), zm = smooth(range(p, 0.66, 0.8));
      const k = lerp(G.kI, 1, zm), y = lerp(G.yI, G.yS, zm) + (1 - rise) * 80, rx = (1 - rise) * 26;
      const tf = `translate3d(0,${y.toFixed(1)}px,0) perspective(1400px) rotateX(${rx.toFixed(2)}deg) scale(${k.toFixed(4)})`;
      css(host, 'transform', tf);
      css(host, 'opacity', range(p, 0.32, 0.38).toFixed(3));
      css(off, 'opacity', (1 - smooth(range(p, 0.43, 0.52))).toFixed(3));
      // 2) se desvanece abajo: al borde de la pantalla, o justo antes del texto de servicios
      const capTop = G.vh - capH;
      const fyG = lerp(G.vh - 4, capTop - 10, capVis);
      const fy = (fyG - y) / k;
      css(host, '--fy', fy.toFixed(1) + 'px');
      const vb = fy - B - 26; // en px de la pantalla: hasta dónde se ve con claridad
      // 3) pantalla de inicio: cifras y barras
      const g2 = out(range(p, 0.72, 0.96));
      home.kpis.forEach(el => { const to = +el.dataset.to, pre = el.dataset.pre || ''; Motion.roll(el, pre + '0', pre + Motion.num(to), g2); });
      home.bars.forEach((el, i) => css(el, 'transform', `scaleY(${out(range(g2, i * 0.06, 0.55 + i * 0.06)).toFixed(3)})`));
      // 4) apps de servicios: cambian como cuando se pasa de una app a otra
      const GAP = (window.Svc && window.Svc.GAP) || 104, k0 = window.Svc ? window.Svc.slide(s) : smooth(range(s, 0.3, 0.56));
      css(pages[0], 'transform', k0 > 0 ? `translate3d(${(-k0 * GAP).toFixed(2)}%,0,0)` : '');
      css(pages[0], 'visibility', k0 >= 0.999 ? 'hidden' : '');
      for (let i = 0; i < 5; i++) {
        const u = s - (0.5 + i), pg = pages[i + 1];
        const kin = i === 0 ? k0 : smooth(range(u, -0.12, 0.08)), kout = i === 4 ? 0 : smooth(range(u, 0.88, 1.08));
        const on = kin > 0.001 && kout < 0.999;
        css(pg, 'visibility', on ? 'visible' : 'hidden');
        if (!on) continue;
        css(pg, 'transform', `translate3d(${(((1 - kin) - kout) * GAP).toFixed(2)}%,0,0)`);
        const q = Math.min(1, (u - 0.34) / 0.54); // negativo mientras se lee el texto: las apps ya empiezan a moverse
        const tc = pg.$tc || (pg.$tc = pg.querySelector('.t-c')), ct = oT(tc); // dónde empieza el contenido (debajo de la barra de la app)
        const vis = Math.max(120, vb - ct);
        const y2 = R[i](q, t, vis, vb);
        if (typeof y2 === 'number') css(tc, 'transform', `translate3d(0,${(-y2).toFixed(1)}px,0)`);
        else if (y2 && y2.b != null) css(pg.$tb || (pg.$tb = pg.querySelector('.t3-b .t-c')), 'transform', `translate3d(0,${(-y2.b).toFixed(1)}px,0)`);
      }
    },
  };
})();
