# Laptop 3D

El código fuente de la laptop 3D está en `src/laptop3d.src.js` y usa three.js desde `vendor/three/`.
Si se modifica, hay que volver a compilarlo a `js/laptop3d-core.js` (un solo archivo, solo con lo que se usa de three.js):

    npx esbuild src/laptop3d.src.js --bundle --format=esm --minify --target=es2020 --outfile=js/laptop3d-core.js --legal-comments=eof

`js/laptop3d.js` solo decide si cargarlo: en celular no se descarga.
