/* Pelo suelto del maniquí. Las líneas guía vienen peinadas de Blender (assets/luna): acá cada una se vuelve una cinta
   fina con hebras dibujadas, oscura en la raíz y miel en las puntas. Medidas en metros. */
window.peloSuelto = function (THREE, guias, capas, gorro) {
  var semilla = 7;
  function az() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }
  function entre(a, b) { return a + (b - a) * az(); }
  var K = 22, n = capas.length, pos = [], nor = [], uv = [], col = [], tan = [], idx = [];
  var RAIZ = [0.24, 0.185, 0.16], MEDIO = [0.72, 0.56, 0.42], MIEL = [2.3, 2.1, 1.7];
  function vaiven(a, y) { return Math.sin(a * 7 + y * 9) * 0.5 + Math.sin(a * 17.3 + 1.7) * 0.3 + Math.sin(a * 31.1 + y * 23) * 0.2; }
  // base del color del pelo sobre el cuero cabelludo: en la raya no se ve la piel
  for (var q = 0; q < gorro.length; q += 6) { idx.push(q / 6); pos.push(gorro[q], gorro[q + 1], gorro[q + 2]); nor.push(gorro[q + 3], gorro[q + 4], gorro[q + 5]); tan.push(gorro[q] < 0.02 ? -1 : 1, -0.4, 0); uv.push(0.125 + gorro[q + 2] * 0.6, 0.3 + gorro[q] * 2); col.push(0.46, 0.35, 0.27); }
  for (var g = 0; g < n; g++) for (var copia = 0; copia < (capas[g] > 125 ? 2 : 1); copia++) {
    var P = [], capa = capas[g] / 255, i, dx = 0, dz = 0;
    if (copia) { dx = entre(-0.006, 0.006); dz = entre(-0.006, 0.006); }
    for (i = 0; i < K; i++) { var o = (g * K + i) * 3, ab = Math.min(1, i / 5); P.push(new THREE.Vector3(guias[o] / 65535 - 0.3 + dx * ab, guias[o + 1] / 65535 + 1, guias[o + 2] / 65535 - 0.3 + dz * ab)); }
    var fondo = capa < 0.35, ancho = fondo ? entre(0.014, 0.02) : entre(0.009, 0.016), tira = fondo ? 0 : 1 + Math.floor(az() * 3), tono = entre(0.98, 1.02) * (0.74 + 0.26 * Math.min(1, capa * 1.8)), giro = entre(-0.2, 0.2), base = pos.length / 3, azar = entre(-0.035, 0.035), da = az() < 0.5 ? 0 : 1, largo = entre(0.93, 1);
    for (i = 0; i < K; i++) {
      var u = i / (K - 1), t = P[Math.min(K - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
      var r = new THREE.Vector3(P[i].x, P[i].y > 1.58 ? (P[i].y - 1.58) * 1.6 : 0, P[i].z - 0.035).normalize();
      var luz = Math.max(0, Math.min(1, 0.36 + 0.55 * vaiven(Math.atan2(P[i].x, P[i].z - 0.035), P[i].y) + azar)) * (0.65 + 0.35 * capa);
      var an = new THREE.Vector3().crossVectors(t, r).normalize().applyAxisAngle(t, giro * u), w = ancho * 0.5 * (0.7 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * (u > 0.7 ? 1 - (u - 0.7) * 1.9 : 1);
      for (var l = -1; l <= 1; l += 2) {
        pos.push(P[i].x + an.x * l * w, P[i].y + an.y * l * w, P[i].z + an.z * l * w);
        var m = r.clone().addScaledVector(an, l * 0.1).normalize(); nor.push(m.x, m.y, m.z); tan.push(t.x, t.y, t.z);
        uv.push((tira + ((l < 0) === !da ? 0.03 : 0.97)) / 4, 0.02 + u * 0.97 * largo);
        for (var c = 0; c < 3; c++) { var a = RAIZ[c] + (MEDIO[c] - RAIZ[c]) * Math.min(1, u * 1.5); col.push((a + (MIEL[c] - a) * luz * Math.min(1, Math.max(0, u - 0.05) * 2)) * tono * (1 + 0.3 * u)); }
      }
      if (i < K - 1) { var z = base + i * 2; idx.push(z, z + 1, z + 2, z + 1, z + 3, z + 2); }
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("hebra", new THREE.Float32BufferAttribute(tan, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);

  // cuatro tiras de hebras: una tupida para la base y tres más sueltas
  var W = 1024, H = 1024, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x2 = cv.getContext("2d"), ca = document.createElement("canvas"); ca.width = W; ca.height = H; var xa = ca.getContext("2d");
  x2.fillStyle = "rgb(140,140,140)"; x2.fillRect(0, 0, W, H); xa.fillStyle = "#000"; xa.fillRect(0, 0, W, H); xa.strokeStyle = "#fff"; xa.lineCap = "round";
  for (var t = 0; t < 4; t++) {
    var x0 = (t * W) / 4, an = W / 4, hebras = t ? 150 : 360;
    [x2, xa].forEach(function (c) { c.save(); c.beginPath(); c.rect(x0 + 2, 0, an - 4, H); c.clip(); });
    if (!t) { x2.fillStyle = "rgb(105,105,105)"; x2.fillRect(x0 + an * 0.06, 0, an * 0.88, H * 0.8); xa.fillStyle = "#fff"; xa.fillRect(x0 + an * 0.06, 0, an * 0.88, H * 0.8); }
    for (var k = 0; k < hebras; k++) {
      var c0 = x0 + an * (t ? 0.5 + 0.44 * (az() + az() - 1) : 0.06 + 0.88 * az()), v0 = (az() - 0.5) * an * 0.1, luz = Math.round(60 + 195 * Math.pow(az(), 1.2)), ini = H * 0.05 * az(), fin2 = H * (t ? entre(0.86, 1) : entre(0.8, 0.98));
      x2.strokeStyle = "rgb(" + luz + "," + luz + "," + luz + ")"; x2.lineCap = "round";
      for (var seg = 0; seg < 10; seg++) {
        var de = t ? ini : 0, ya = de + (seg / 10) * (fin2 - de), yb = de + ((seg + 1) / 10) * (fin2 - de), f = function (yy) { return c0 + v0 * Math.sin((yy / H) * 3 + k) - (c0 - x0 - an / 2) * 0.35 * Math.pow(yy / H, 3); };
        x2.lineWidth = entre(1.1, 2.1) * (1 - 0.6 * (seg / 10)); x2.beginPath(); x2.moveTo(f(ya), ya); x2.lineTo(f(yb), yb); x2.stroke(); xa.lineWidth = x2.lineWidth; xa.beginPath(); xa.moveTo(f(ya), ya); xa.lineTo(f(yb), yb); xa.stroke();
      }
    }
    x2.restore(); xa.restore();
  }
  var tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
  var ta = new THREE.CanvasTexture(ca); ta.flipY = false; ta.anisotropy = 8;
  var mat = new THREE.MeshStandardMaterial({ map: tx, alphaMap: ta, vertexColors: true, roughness: 0.75, metalness: 0, envMapIntensity: 0.4, side: THREE.DoubleSide, alphaTest: 0.25, alphaToCoverage: true });
  mat.blending = THREE.CustomBlending; mat.blendSrc = THREE.OneFactor; mat.blendDst = THREE.ZeroFactor; mat.blendSrcAlpha = THREE.OneFactor; mat.blendDstAlpha = THREE.OneFactor;
  // hebras nítidas y el brillo en franja que tiene el pelo
  mat.onBeforeCompile = function (sh) {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 hebra;varying vec3 vHebra;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHebra=normalize(normalMatrix*hebra);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHebra;")
      .replace("#include <alphatest_fragment>", "diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);\n#include <alphatest_fragment>")
      .replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;")
      .replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );", "{vec3 T=normalize(vHebra),V=normalize(vViewPosition),Lu=normalize((viewMatrix*vec4(2.5,3.5,4.,0.)).xyz),Ha=normalize(Lu+V);float td=dot(T,Ha),se=sqrt(max(0.,1.-td*td)),fr=max(0.,dot(normal,Lu)*.7+.3);float hb=.35+.65*smoothstep(.2,.9,texture2D(map,vUv).r);outgoingLight+=(vec3(1.,.86,.66)*pow(se,90.)*.10+diffuseColor.rgb*pow(se,18.)*.55)*fr*hb;}\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );");
  };
  var mesh = new THREE.Mesh(geo, mat); mesh.userData.propio = true; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  return mesh;
};
