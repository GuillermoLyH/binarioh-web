// Laptop 3D de la portada: cuerpo en WebGL (three.js) + pantalla en HTML real (CSS3D),
// con la misma cámara para que la pantalla gire pegada a la tapa.
// La animación la controla el script de la portada con window.Lap3D.pose(abrir, camara, acercar, aLado).
import * as THREE from '../vendor/three/three.module.min.js';
import { CSS3DRenderer, CSS3DObject } from '../vendor/three/CSS3DRenderer.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';

const host = document.getElementById('lap3d');
const screenEl = host && host.querySelector('.screen-el');

function fallback() {
  // Sin WebGL: la pantalla se muestra plana dentro de un marco sencillo.
  if (!host) return;
  host.classList.add('no3d');
  window.dispatchEvent(new Event('lap3d:ready'));
}

if (host && screenEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // en celular se usa el teléfono (js/telefono.js): la laptop solo se arma si la pantalla se hace ancha
  const phone = matchMedia('(max-width:760px)');
  const start = () => { try { init(); } catch (e) { console.warn('lap3d', e); fallback(); } };
  if (!phone.matches) start();
  else { const once = () => { if (!phone.matches) { phone.removeEventListener('change', once); start(); } }; phone.addEventListener('change', once); }
}

function init() {
  // ---- Medidas (cm, como una laptop de 13") ----
  const W = 30.4, D = 21.0, TB = 0.68, DL = 20.3, TL = 0.42, R = 1.15;
  const SW = 28.4, SH = SW / 1.6, SZ0 = 1.9; // pantalla 16:10 y su borde inferior

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  // nitidez: hasta 1.75x (a 2x el costo crece mucho y casi no se nota); 1x en modo ligero
  const lite = () => document.documentElement.classList.contains('lite');
  const dprFor = () => Math.min(devicePixelRatio || 1, lite() ? 1 : 1.75);
  renderer.setPixelRatio(dprFor());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'gl';
  host.appendChild(renderer.domElement);

  const css = new CSS3DRenderer();
  css.domElement.className = 'css3d';
  host.appendChild(css.domElement);

  const scene = new THREE.Scene();
  const cssScene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-8, 30, 22); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd2ff, 1.2); rim.position.set(14, 10, -26); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(10, 1, 1, 2000);

  // ---- Materiales ----
  const alu = new THREE.MeshPhysicalMaterial({ color: 0x5b5e66, metalness: 1, roughness: 0.34, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const aluDark = new THREE.MeshPhysicalMaterial({ color: 0x3c3f45, metalness: 1, roughness: 0.42 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x030304, metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, metalness: 0.1, roughness: 0.62 });
  const wellMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, metalness: 0.5, roughness: 0.55 });
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0x4a4d54, metalness: 1, roughness: 0.18, clearcoat: 0.6 });

  // Rectángulo redondeado (planta) extruido con bisel suave
  function slab(w, d, t, r, bevel) {
    const s = new THREE.Shape(), x = -w / 2 + bevel, y = -d / 2 + bevel, ww = w - 2 * bevel, dd = d - 2 * bevel, rr = Math.max(0.01, r - bevel);
    s.moveTo(x + rr, y); s.lineTo(x + ww - rr, y); s.quadraticCurveTo(x + ww, y, x + ww, y + rr);
    s.lineTo(x + ww, y + dd - rr); s.quadraticCurveTo(x + ww, y + dd, x + ww - rr, y + dd);
    s.lineTo(x + rr, y + dd); s.quadraticCurveTo(x, y + dd, x, y + dd - rr);
    s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, t - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24 });
    g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); // queda acostado, de y=0 a y=t
    return g;
  }
  function flatRR(w, d, r) { // plano redondeado mirando hacia +y
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ShapeGeometry(s, 16); g.rotateX(-Math.PI / 2); return g;
  }

  const laptop = new THREE.Group(); scene.add(laptop);

  // ---- Base ----
  const base = new THREE.Mesh(slab(W, D, TB, R, 0.16), alu); laptop.add(base);
  // canto frontal con la muesca para abrir
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.05), aluDark); scoop.position.set(0, TB - 0.08, D / 2 + 0.005); laptop.add(scoop);
  // Teclado
  const KW = 26.2, gap = 0.17, kz0 = -D / 2 + 1.25;
  const rows = [
    { d: 0.8, u: Array(14).fill(1) },
    { d: 1.5, u: [...Array(13).fill(1), 1.55] },
    { d: 1.5, u: [1.55, ...Array(13).fill(1)] },
    { d: 1.5, u: [1.85, ...Array(11).fill(1), 1.85] },
    { d: 1.5, u: [2.4, ...Array(10).fill(1), 2.4] },
    { d: 1.5, u: [1, 1, 1, 1.3, 5.3, 1.3, 1, 1, 1, 1] },
  ];
  const keys = []; let z = kz0;
  rows.forEach(row => {
    const U = row.u.reduce((a, b) => a + b, 0), unit = (KW - gap * (row.u.length - 1)) / U; let x = -KW / 2;
    row.u.forEach(u => { const w = u * unit; keys.push([x + w / 2, z + row.d / 2, w, row.d]); x += w + gap; });
    z += row.d + gap;
  });
  const kDepth = z - kz0 - gap;
  const well = new THREE.Mesh(flatRR(KW + 0.55, kDepth + 0.55, 0.35), wellMat); well.position.set(0, TB + 0.003, kz0 + kDepth / 2); laptop.add(well);
  const keyGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.18);
  const inst = new THREE.InstancedMesh(keyGeo, keyMat, keys.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  keys.forEach(([x, zz, w, d], i) => { m4.compose(new THREE.Vector3(x, TB, zz), q, new THREE.Vector3(w, 0.05, d)); inst.setMatrixAt(i, m4); });
  laptop.add(inst);
  // Trackpad
  const padD = 7.9, padZ = D / 2 - 1.45 - padD / 2;
  const pad = new THREE.Mesh(flatRR(12.6, padD, 0.45), padMat); pad.position.set(0, TB + 0.004, padZ); laptop.add(pad);
  // Bisagra
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, W * 0.78, 24), aluDark);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, TB + 0.12, -D / 2 + 0.32); laptop.add(hinge);

  // ---- Tapa (gira desde la bisagra) ----
  const lid = new THREE.Group(); lid.position.set(0, TB + 0.03, -D / 2 + 0.05); laptop.add(lid);
  const shell = new THREE.Mesh(slab(W, DL, TL, R, 0.14), alu); shell.position.z = DL / 2; lid.add(shell);
  // cara de la pantalla (y=0, mira hacia abajo cuando está cerrada)
  const bez = new THREE.Mesh(flatRR(W - 0.34, DL - 0.34, R - 0.17), glass);
  bez.rotation.x = Math.PI; bez.position.set(0, -0.003, DL / 2); lid.add(bez);
  // Tapa limpia, sin logo (aluminio liso como una laptop de producto)

  // Sombra de contacto
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d'), gr = sx.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.45, D * 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.02; laptop.add(shadow);

  // ---- Pantalla HTML pegada a la tapa ----
  const cssLid = new THREE.Group(); cssScene.add(cssLid);
  const scrObj = new CSS3DObject(screenEl);
  scrObj.rotation.x = Math.PI / 2;
  scrObj.position.set(0, -0.012, SZ0 + SH / 2);
  scrObj.scale.setScalar(SW / 1200);
  cssLid.add(scrObj);

  // ---- Pose: abrir (0 cerrada → 1 abierta) y cámara (0 desde arriba → 1 de frente) ----
  const TILT = 7 * Math.PI / 180;
  let vw = 1, vh = 1, ch = 1, mobile = false, last = '', topR = 0; // vh: alto visible de la portada · ch: alto del lienzo (sigue por debajo)
  const labelB = document.getElementById('labelB');
  const lerp = (a, b, t) => a + (b - a) * t;
  function size() {
    vw = host.clientWidth; ch = host.clientHeight; vh = host.parentElement.clientHeight || ch; mobile = vw <= 760;
    // espacio que ocupa la frase final de arriba (la laptop abierta va debajo)
    topR = labelB ? labelB.offsetTop + labelB.offsetHeight + 22 : vh * 0.2;
    renderer.setSize(vw, ch, false); css.setSize(vw, ch);
    camera.aspect = vw / ch; camera.updateProjectionMatrix(); last = '';
  }
  // distancia para que un ancho (cm) ocupe px en pantalla
  const distFor = (cm, px) => cm * ch / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * px);
  let cur = { lo: 0, cam: 0, zm: 0, sd: 0 };
  // pose "a un lado" (servicios): centro y ancho de la laptop en px dentro de la portada, y cámara un poco elevada
  // tf: inclinación de la tapa (1 natural, 0 recta) · scr: encuadrar por la pantalla en vez del cuerpo (celular)
  let side = { cx: 0, cy: 0, w: 600, el: 8, tf: 1, scr: false };
  function apply(lo, cam, zm = 0, sd = 0) {
    // al acercarse, la tapa queda recta para ver la pantalla de frente; a un lado vuelve a su inclinación natural
    const tilt = TILT * lerp(1 - zm, side.tf, sd);
    const a = -lo * (Math.PI / 2 + tilt);
    lid.rotation.x = a;
    cssLid.position.copy(lid.position); cssLid.rotation.x = a;
    const avail = Math.max(240, vh - topR - 16); // alto libre para la laptop abierta
    const pxOpen = mobile ? vw * 0.92 : Math.min(1180, vw * 0.84, avail / 0.78);
    const dOpen = distFor(W, pxOpen), dClosed = distFor(W, pxOpen * (mobile ? 0.68 : 0.72));
    // cerrada: vista desde arriba (24°) · abierta: cámara a la altura de la base, mirando recto
    const el = THREE.MathUtils.degToRad(24), d = lerp(dClosed, dOpen, cam);
    const tC = new THREE.Vector3(0, TB, 0);
    const pC = new THREE.Vector3(0, TB + dClosed * Math.sin(el), dClosed * Math.cos(el));
    const eyeY = TB + 3.2, tzO = -D / 2 - Math.sin(TILT) * DL * 0.4;
    const tO = new THREE.Vector3(0, eyeY, tzO), pO = new THREE.Vector3(0, eyeY, tzO + dOpen);
    // acercamiento final: la pantalla queda de frente y llena casi toda la vista (debajo del menú)
    const ctr = new THREE.Vector3(0, lid.position.y + Math.cos(tilt) * (SZ0 + SH / 2) * lo, lid.position.z - Math.sin(tilt) * (SZ0 + SH / 2) * lo);
    const navH = mobile ? 76 : 84;
    const dispPx = mobile ? vw * 1.0 : Math.min(vw * 0.94, (vh - navH - 26) * 1.6);
    const dZ = distFor(SW, dispPx);
    // cámara baja (a la altura de la base) y mirando recto: la pantalla se ve de frente y la base como una línea fina
    const pZ = new THREE.Vector3(0, TB + 1.6, ctr.z + dZ), tZ = new THREE.Vector3(0, TB + 1.6, ctr.z);
    const pos = new THREE.Vector3().lerpVectors(pC, pO, cam), tgt = new THREE.Vector3().lerpVectors(tC, tO, cam);
    // a un lado: la laptop completa, más pequeña, vista un poco desde arriba para que se vea el teclado
    const elS = THREE.MathUtils.degToRad(side.el), dS = distFor(W, side.w);
    const pS = new THREE.Vector3(0, ctr.y + dS * Math.sin(elS), ctr.z + dS * Math.cos(elS));
    camera.position.lerpVectors(pos, pZ, zm).lerp(pS, sd);
    camera.lookAt(tgt.lerp(tZ, zm).lerp(ctr, sd));
    // planos de corte ajustados a la distancia: evita rayas (z-fighting) entre el vidrio y la tapa cuando la cámara está lejos
    const cd = camera.position.distanceTo(ctr);
    camera.near = Math.max(1, cd - 60); camera.far = cd + 80;
    camera.clearViewOffset(); camera.updateMatrixWorld();
    // encuadre: el centro vertical de la laptop (de la tapa al frente de la base) cae en el centro del espacio libre;
    // al acercar, manda el centro de la pantalla
    scene.updateMatrixWorld(true);
    const ys = [new THREE.Vector3(0, 0, DL).applyMatrix4(lid.matrixWorld), new THREE.Vector3(0, 0, D / 2),
      new THREE.Vector3(0, TB, D / 2), new THREE.Vector3(0, 0, -D / 2)].map(v => v.project(camera).y);
    const bodyY = (Math.max(...ys) + Math.min(...ys)) / 2, scrY = ctr.clone().project(camera).y;
    const focus = { y: lerp(lerp(bodyY, scrY, zm), side.scr ? scrY : bodyY, sd) };
    const freeTop = lerp(mobile ? 70 : 60, mobile ? topR * 0.6 : topR, cam);
    const want0 = freeTop + (vh - freeTop) / 2;
    const want = lerp(lerp(want0, navH + (vh - navH) / 2 + (mobile ? -40 : 0), zm), side.cy, sd); // px desde arriba
    const fy = (1 - focus.y) / 2 * ch;
    camera.setViewOffset(vw, ch, (vw / 2 - side.cx) * sd, fy - want, vw, ch);
    camera.updateMatrixWorld();
    // la pantalla HTML solo se ve cuando mira hacia la cámara (CSS3D no respeta bien backface-visibility)
    cssScene.updateMatrixWorld(true);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(scrObj.matrixWorld);
    const c = new THREE.Vector3().setFromMatrixPosition(scrObj.matrixWorld);
    const facing = n.dot(camera.position.clone().sub(c)) > 0;
    screenEl.style.visibility = facing ? '' : 'hidden';
  }
  function draw(force) {
    const k = cur.lo.toFixed(4) + cur.cam.toFixed(4) + cur.zm.toFixed(4) + cur.sd.toFixed(4) + vw + 'x' + vh + 'x' + ch;
    if (!force && k === last) return; last = k;
    apply(cur.lo, cur.cam, cur.zm, cur.sd);
    renderer.render(scene, camera); css.render(cssScene, camera);
  }
  size();
  addEventListener('resize', () => { size(); draw(true); });
  addEventListener('perf:lite', () => { renderer.setPixelRatio(dprFor()); size(); draw(true); });

  const api = {
    pose(lo, cam, zm = 0, sd = 0) { cur.lo = lo; cur.cam = cam; cur.zm = zm; cur.sd = sd; draw(false); },
    // dónde va la laptop cuando se pone a un lado (la portada lo calcula junto con el texto de servicios)
    setSide(o) { side = Object.assign({}, side, o); last = ''; draw(true); },
    // mide algo (los huecos del panel) con la laptop abierta y la pantalla ya acercada
    measureOpen(fn) {
      if (host.clientWidth !== vw || host.clientHeight !== ch) size();
      apply(1, 1, 1, 0); css.render(cssScene, camera);
      const out = fn();
      last = ''; draw(true);
      return out;
    },
  };
  // los shaders se compilan en paralelo (si el navegador lo permite) para no congelar la página al cargar
  const ready = () => { window.Lap3D = api; draw(true); window.dispatchEvent(new Event('lap3d:ready')); };
  apply(0, 0);
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(ready, ready);
  else ready();
}
