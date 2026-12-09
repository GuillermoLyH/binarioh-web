// Carga la laptop 3D solo cuando hace falta: en celular se usa el teléfono y three.js ni se descarga.
// El código de la laptop está en src/laptop3d.src.js y se compila a js/laptop3d-core.js (ver BUILD.md).
const go = () => import('./laptop3d-core.js');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const phone = matchMedia('(max-width:760px)');
  if (!phone.matches) go();
  else { const once = () => { if (!phone.matches) { phone.removeEventListener('change', once); go(); } }; phone.addEventListener('change', once); }
}
