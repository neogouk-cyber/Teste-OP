import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const S = {
  W: 0, H: 0, photo: null, lum: null, edgeW: null,
  raw: null, depth: null, mode: 'foto', pts: [], cache: {}, engine: '',
};
const ZSCALE = 3.8;
const M = { auto: false, cine: false, paused: false, t: 0, target: null }; // relevo visual máximo (unidades da cena), independente da unidade física

/* ───────────── utilidades ───────────── */
function status(msg, kind) {
  const el = $('status'); el.textContent = msg; el.className = kind || '';
}
const fmt = (v) => { const r = Math.round(v * 100) / 100; return (r === 0 ? 0 : r).toLocaleString('pt-BR'); };
const hmin = () => parseFloat($('hmin').value) || 0;
const hmax = () => parseFloat($('hmax').value) || 1;
const unit = () => $('unit').value;
const heightOf = (i) => hmin() + S.depth[i] * (hmax() - hmin());

function boxBlur(src, W, H, r) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const cl = (v, m) => (v < 0 ? 0 : v > m ? m : v);
  for (let y = 0; y < H; y++) {
    const o = y * W; let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[o + cl(x, W - 1)];
    for (let x = 0; x < W; x++) {
      tmp[o + x] = acc / (2 * r + 1);
      acc += src[o + cl(x + r + 1, W - 1)] - src[o + cl(x - r, W - 1)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[cl(y, H - 1) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = acc / (2 * r + 1);
      acc += tmp[cl(y + r + 1, H - 1) * W + x] - tmp[cl(y - r, H - 1) * W + x];
    }
  }
  return out;
}
function normalize(a) {
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < a.length; i++) { if (a[i] < mn) mn = a[i]; if (a[i] > mx) mx = a[i]; }
  const k = mx > mn ? 1 / (mx - mn) : 1;
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - mn) * k;
  return a;
}
function sobel(lum, W, H) {
  const g = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const gx = -lum[i - W - 1] - 2 * lum[i - 1] - lum[i + W - 1] + lum[i - W + 1] + 2 * lum[i + 1] + lum[i + W + 1];
    const gy = -lum[i - W - 1] - 2 * lum[i - W] - lum[i - W + 1] + lum[i + W - 1] + 2 * lum[i + W] + lum[i + W + 1];
    g[i] = Math.hypot(gx, gy) / 4;
  }
  return g;
}

/* ───────────── carregar imagem ───────────── */
async function loadImage(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const sc = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(2, Math.round(img.naturalWidth * sc)), H = Math.max(2, Math.round(img.naturalHeight * sc));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').drawImage(img, 0, 0, W, H);
  URL.revokeObjectURL(url);
  S.W = W; S.H = H; S.photo = c; S.pts = []; S.cache = {};
  const d = c.getContext('2d').getImageData(0, 0, W, H).data;
  S.lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) S.lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
  // peso de borda: onde a foto é lisa, a suavização age; nas bordas, preserva o relevo
  const g = boxBlur(sobel(S.lum, W, H), W, H, 1);
  S.edgeW = new Float32Array(W * H);
  for (let i = 0; i < g.length; i++) S.edgeW[i] = Math.exp(-(g[i] * g[i]) / (2 * 0.06 * 0.06));
  $('view').width = W; $('view').height = H;
  $('empty').style.display = 'none';
}

/* ───────────── estimativa de profundidade ───────────── */
function heuristicDepth() {
  // Aproximação SEM IA: prior central + luminância suavizada + densidade de detalhe.
  const { W, H, lum } = S; const n = W * H;
  const r1 = Math.max(2, Math.round(W / 30));
  const lb = boxBlur(boxBlur(lum, W, H, r1), W, H, r1);
  const det = boxBlur(boxBlur(sobel(lum, W, H), W, H, r1), W, H, r1);
  normalize(lb); normalize(det);
  const d = new Float32Array(n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (x / W - 0.5) / 0.38, ny = (y / H - 0.45) / 0.38;
    const prior = Math.exp(-(nx * nx + ny * ny) / 2);
    d[y * W + x] = 0.5 * prior + 0.3 * lb[y * W + x] + 0.2 * det[y * W + x];
  }
  return normalize(d);
}
async function aiDepth() {
  const url = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
  const mod = await import(/* webpackIgnore: true */ url);
  const pipe = await mod.pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small');
  const out = await pipe(S.photo.toDataURL('image/png'));
  const dm = out.depth; // RawImage (1 canal, 0-255)
  const c = document.createElement('canvas'); c.width = dm.width; c.height = dm.height;
  const cx = c.getContext('2d'); const id = cx.createImageData(dm.width, dm.height);
  for (let i = 0; i < dm.width * dm.height; i++) { const v = dm.data[i * dm.channels]; id.data.set([v, v, v, 255], i * 4); }
  cx.putImageData(id, 0, 0);
  return canvasToRaw(c);
}
function canvasToRaw(c) {
  const t = document.createElement('canvas'); t.width = S.W; t.height = S.H;
  const cx = t.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(c, 0, 0, S.W, S.H);
  const d = cx.getImageData(0, 0, S.W, S.H).data; const a = new Float32Array(S.W * S.H);
  for (let i = 0; i < a.length; i++) a[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / (3 * 255);
  return normalize(a);
}
async function analyze() {
  if (!S.photo) return;
  const eng = $('engine').value;
  status('Analisando a profundidade de cada pixel…', 'busy');
  await new Promise((r) => setTimeout(r, 30));
  let raw = null;
  if (eng === 'ia') {
    try { status('Baixando e executando o modelo de IA (Depth Anything V2 small)… pode levar um tempo.', 'busy'); raw = await aiDepth(); S.engine = 'IA (Depth Anything V2)'; }
    catch (e) { console.warn(e); status('Não foi possível carregar o modelo de IA aqui (rede bloqueada). Usando a aproximação sem IA.', 'warn'); await new Promise((r) => setTimeout(r, 900)); }
  }
  if (!raw) { raw = heuristicDepth(); S.engine = 'aproximação sem IA (heurística)'; }
  setRaw(raw);
}
function setRaw(raw) {
  S.raw = raw; refine();
  status('Pronto — motor: ' + S.engine + '. Passe o mouse sobre a imagem ou o modelo para ler a altura de cada pixel.', 'ok');
}

/* ───────────── refino e conversão em altura ───────────── */
function refine() {
  if (!S.raw) return;
  const { W, H } = S; let d = Float32Array.from(S.raw);
  if ($('invert').checked) for (let i = 0; i < d.length; i++) d[i] = 1 - d[i];
  const s = +$('smooth').value;
  if (s > 0) {
    const r = Math.max(1, Math.round((s / 100) * W / 50));
    const b = boxBlur(boxBlur(d, W, H, r), W, H, r);
    for (let i = 0; i < d.length; i++) d[i] = b[i] * S.edgeW[i] + d[i] * (1 - S.edgeW[i]);
  }
  S.depth = normalize(d); S.cache = {};
  rebuildAll();
}

/* ───────────── imagens por modo ───────────── */
function hue(t) { // azul (baixo) → vermelho (alto)
  const h = (1 - t) * 240 / 60; const x = 1 - Math.abs((h % 2) - 1);
  const [r, g, b] = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : [x, 0, 1];
  return [r * 255, g * 255, b * 255];
}
function modeCanvas(mode) {
  if (mode === 'foto') return S.photo;
  if (S.cache[mode]) return S.cache[mode];
  const { W, H } = S; const c = document.createElement('canvas'); c.width = W; c.height = H;
  const cx = c.getContext('2d'); const id = cx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const t = S.depth[i];
    const [r, g, b] = mode === 'calor' ? hue(t) : [t * 255, t * 255, t * 255];
    id.data[i * 4] = r; id.data[i * 4 + 1] = g; id.data[i * 4 + 2] = b; id.data[i * 4 + 3] = 255;
  }
  cx.putImageData(id, 0, 0); return (S.cache[mode] = c);
}

/* ───────────── vista 2D ───────────── */
function draw2D() {
  if (!S.photo) return;
  const cv = $('view'), cx = cv.getContext('2d');
  cx.drawImage(modeCanvas(S.depth ? S.mode : 'foto'), 0, 0);
  const lw = Math.max(2, S.W / 300);
  if (S.pts.length === 2) {
    cx.strokeStyle = '#fff'; cx.lineWidth = lw; cx.setLineDash([lw * 3, lw * 3]);
    cx.beginPath(); cx.moveTo(S.pts[0].x, S.pts[0].y); cx.lineTo(S.pts[1].x, S.pts[1].y); cx.stroke(); cx.setLineDash([]);
  }
  S.pts.forEach((p, k) => {
    cx.beginPath(); cx.arc(p.x, p.y, lw * 3.2, 0, 7); cx.fillStyle = k ? '#ffb020' : '#2fd0a0'; cx.fill();
    cx.lineWidth = lw; cx.strokeStyle = '#000'; cx.stroke();
    cx.fillStyle = '#fff'; cx.font = `bold ${Math.round(lw * 8)}px sans-serif`; cx.fillText(k ? 'B' : 'A', p.x + lw * 5, p.y - lw * 4);
  });
}
function legend() {
  const lg = $('legend');
  const grad = $('grad');
  if (S.mode === 'calor') grad.style.background = 'linear-gradient(90deg,' + [0, .25, .5, .75, 1].map((t) => `rgb(${hue(t).map(Math.round)})`).join(',') + ')';
  else if (S.mode === 'profundidade') grad.style.background = 'linear-gradient(90deg,#000,#fff)';
  else grad.style.background = 'transparent';
  lg.style.visibility = S.mode === 'foto' ? 'hidden' : 'visible';
  $('lgMin').textContent = fmt(hmin()) + ' ' + unit(); $('lgMax').textContent = fmt(hmax()) + ' ' + unit();
}

/* ───────────── leitura por pixel ───────────── */
function readPixel(px, py) {
  px = Math.max(0, Math.min(S.W - 1, px)); py = Math.max(0, Math.min(S.H - 1, py));
  const i = py * S.W + px; const d = S.photo.getContext('2d').getImageData(px, py, 1, 1).data;
  return { x: px, y: py, i, r: d[0], g: d[1], b: d[2], h: heightOf(i), d: S.depth[i] };
}
const tip = $('tip');
function showTip(e, p) {
  tip.style.display = 'block';
  tip.innerHTML = `<b>altura: ${fmt(p.h)} ${unit()}</b><br>pixel (${p.x}, ${p.y}) · profundidade ${(p.d * 100).toFixed(1)}%<br><span class="sw" style="background:rgb(${p.r},${p.g},${p.b})"></span>RGB ${p.r}, ${p.g}, ${p.b}`;
  const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
}
function pickPixel(p) {
  if (S.pts.length >= 2) S.pts = [];
  S.pts.push(p); updateMeasure(); draw2D(); updateMarkers();
}
function updateMeasure() {
  const m = $('measure');
  if (!S.pts.length) { m.innerHTML = 'Clique em dois pontos (na foto ou no 3D) para medir.'; return; }
  const [a, b] = S.pts; let t = `<b>A</b> (${a.x}, ${a.y}) → ${fmt(a.h)} ${unit()}`;
  if (b) {
    const dh = b.h - a.h, dist = Math.hypot(b.x - a.x, b.y - a.y);
    t += `<br><b>B</b> (${b.x}, ${b.y}) → ${fmt(b.h)} ${unit()}<br>Diferença de altura: <b>${fmt(Math.abs(dh))} ${unit()}</b> (${dh >= 0 ? 'B mais alto' : 'A mais alto'})<br>Distância no plano: <b>${fmt(dist)} px</b>`;
  } else t += '<br>Clique em um segundo ponto.';
  m.innerHTML = t;
}
function stats() {
  const n = S.W * S.H; let sum = 0; const bins = new Array(32).fill(0);
  for (let i = 0; i < n; i++) { sum += S.depth[i]; bins[Math.min(31, (S.depth[i] * 32) | 0)]++; }
  $('stats').innerHTML = `mín <b>${fmt(hmin())}</b> · máx <b>${fmt(hmax())}</b> · média <b>${fmt(hmin() + (sum / n) * (hmax() - hmin()))}</b> ${unit()}<br>${S.W}×${S.H} px = ${n.toLocaleString('pt-BR')} alturas`;
  const c = $('hist'), cx = c.getContext('2d'); cx.clearRect(0, 0, c.width, c.height);
  const mx = Math.max(...bins);
  bins.forEach((v, k) => { const h = (v / mx) * (c.height - 4); cx.fillStyle = `rgb(${hue(k / 31).map(Math.round)})`; cx.fillRect(k * (c.width / 32) + 1, c.height - h, c.width / 32 - 2, h); });
}
function calibrate() {
  if (S.pts.length < 2) return status('Marque dois pontos (A e B) antes de calibrar.', 'warn');
  const hA = parseFloat($('calA').value), hB = parseFloat($('calB').value);
  if (isNaN(hA) || isNaN(hB)) return status('Informe a altura real de A e de B.', 'warn');
  const dA = S.depth[S.pts[0].i], dB = S.depth[S.pts[1].i];
  if (Math.abs(dA - dB) < 0.01) return status('Os pontos têm profundidade quase igual; escolha pontos com alturas bem diferentes.', 'warn');
  const a = (hA - hB) / (dA - dB), b = hA - a * dA;
  $('hmin').value = +b.toFixed(3); $('hmax').value = +(a + b).toFixed(3);
  S.pts = S.pts.map((p) => readPixel(p.x, p.y)); updateMeasure(); legend(); stats();
  status('Calibrado: a escala de altura agora passa exatamente pelos dois pontos informados.', 'ok');
}

/* ───────────── cena 3D ───────────── */
const gl = $('gl');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); gl.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1117);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
const amb = new THREE.AmbientLight(0xffffff, 1.0); scene.add(amb);
const sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(-4, 6, 10); scene.add(sun);
const group = new THREE.Group(); scene.add(group);
const markers = new THREE.Group(); scene.add(markers);
let mesh = null, points = null, geom = null, samp = null, pidx = null, Wu = 10, Hu = 10, fullIdx = null;
M.target = new THREE.Vector3();
const backMat = new THREE.MeshBasicMaterial({ color: 0x9a9a9a });
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backMat); backdrop.position.z = -0.35; scene.add(backdrop);
const matMesh = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
const matWire = new THREE.MeshBasicMaterial({ wireframe: true, vertexColors: true });
const matPts = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, sizeAttenuation: true });

function resize() {
  const w = gl.clientWidth, h = gl.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); new ResizeObserver(resize).observe(gl);

function buildMesh() {
  if (!S.depth) return;
  if (mesh) { group.remove(mesh, points); geom.dispose(); }
  Wu = 10; Hu = 10 * S.H / S.W;
  const sx = +$('segs').value, sy = Math.max(1, Math.round(sx * S.H / S.W));
  geom = new THREE.PlaneGeometry(Wu, Hu, sx, sy);
  const n = geom.attributes.position.count; samp = new Float32Array(n); pidx = new Uint32Array(n);
  for (let iy = 0; iy <= sy; iy++) for (let ix = 0; ix <= sx; ix++) {
    const k = iy * (sx + 1) + ix, px = Math.round(ix / sx * (S.W - 1)), py = Math.round(iy / sy * (S.H - 1));
    pidx[k] = py * S.W + px; samp[k] = S.depth[pidx[k]];
  }
  fullIdx = geom.index.array.slice();
  geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  backdrop.scale.set(Hu * 2.6 * 2.4, Hu * 2.6, 1);
  mesh = new THREE.Mesh(geom, matMesh); points = new THREE.Points(geom, matPts);
  group.add(mesh, points);
  applyCull(); applyExag(); applyLook(); applyColors();
}
// remove triângulos "esticados" entre objetos de profundidades muito diferentes; o buraco mostra o fundo desfocado
function applyCull() {
  if (!geom) return; const k = +$('fill').value, thr = 0.01 + (1 - k / 100) * 0.14;
  const out = new Uint32Array(fullIdx.length); let n = 0;
  for (let i = 0; i < fullIdx.length; i += 3) {
    const a = samp[fullIdx[i]], b = samp[fullIdx[i + 1]], c = samp[fullIdx[i + 2]];
    if (Math.max(a, b, c) - Math.min(a, b, c) <= thr) { out[n++] = fullIdx[i]; out[n++] = fullIdx[i + 1]; out[n++] = fullIdx[i + 2]; }
  }
  geom.setIndex(new THREE.BufferAttribute(out.slice(0, n), 1));
}
function applyExag() {
  if (!geom) return; const e = +$('exag').value; const pos = geom.attributes.position;
  for (let k = 0; k < pos.count; k++) pos.setZ(k, samp[k] * ZSCALE * e);
  pos.needsUpdate = true; geom.computeVertexNormals(); geom.computeBoundingSphere(); updateMarkers();
}
function applyColors() {
  if (!geom) return;
  const cv = modeCanvas(S.mode), id = cv.getContext('2d').getImageData(0, 0, S.W, S.H).data;
  const col = geom.attributes.color;
  for (let k = 0; k < col.count; k++) { const i = pidx[k] * 4; col.setXYZ(k, (id[i] / 255) ** 2.2, (id[i + 1] / 255) ** 2.2, (id[i + 2] / 255) ** 2.2); }
  col.needsUpdate = true;
  if (matMesh.map) matMesh.map.dispose();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  matMesh.map = tx; matMesh.needsUpdate = true;
  // fundo: foto esticada para 2,4:1, reduzida e borrada (cobre qualquer proporção de tela)
  const bw = 120, bh = 50, bc = document.createElement('canvas'); bc.width = bw; bc.height = bh;
  const bx = bc.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(cv, 0, 0, bw, bh);
  const bd = bx.getImageData(0, 0, bw, bh), ch = [0, 1, 2].map((c) => { const a = new Float32Array(bw * bh); for (let i = 0; i < a.length; i++) a[i] = bd.data[i * 4 + c]; return boxBlur(boxBlur(boxBlur(a, bw, bh, 5), bw, bh, 5), bw, bh, 5); });
  for (let i = 0; i < bw * bh; i++) { bd.data[i * 4] = ch[0][i]; bd.data[i * 4 + 1] = ch[1][i]; bd.data[i * 4 + 2] = ch[2][i]; }
  bx.putImageData(bd, 0, 0);
  if (backMat.map) backMat.map.dispose();
  backMat.map = new THREE.CanvasTexture(bc); backMat.map.colorSpace = THREE.SRGBColorSpace; backMat.map.magFilter = THREE.LinearFilter; backMat.needsUpdate = true;
}
function applyLook() {
  if (!mesh) return; const r = $('render').value;
  mesh.visible = r !== 'pontos'; points.visible = r === 'pontos'; mesh.material = r === 'wire' ? matWire : matMesh;
  const l = +$('light').value; amb.intensity = 1.25 - l * 0.6; sun.intensity = l * 1.4;
  matPts.size = Math.max(0.02, Wu / +$('segs').value * 0.9);
}
function baseDist() {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const hFit = (Hu / 2) / t, wFit = (Wu / 2) / (t * camera.aspect);
  return M.cine ? Math.min(hFit, wFit) * 0.9 : Math.max(hFit, wFit) * 1.22;
}
function fitCamera() {
  camera.position.set(Wu * 0.22 * (M.cine ? 0 : 1), -Hu * 0.12 * (M.cine ? 0 : 1), baseDist()); controls.target.set(0, 0, ZSCALE * 0.4); controls.update();
}
function updateMarkers() {
  markers.clear(); if (!S.depth) return;
  S.pts.forEach((p, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: k ? 0xffb020 : 0x2fd0a0 }));
    m.position.set((p.x / (S.W - 1) - 0.5) * Wu, (0.5 - p.y / (S.H - 1)) * Hu, S.depth[p.i] * ZSCALE * +$('exag').value + 0.12);
    markers.add(m);
  });
}
let lastT = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (M.auto && mesh) {
    if (!M.paused) M.t += dt * +$('speed').value;
    const a = +$('amp').value, t0 = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const pan = M.cine ? Math.max(0, Hu / 2 - baseDist() * t0) * 0.82 * Math.sin(M.t * 0.28) : 0; // panorâmica vertical quando a foto não cabe na tela
    const tg = M.target.set(0, pan, ZSCALE * +$('exag').value * 0.35);
    const az = a * 0.38 * Math.sin(M.t * 0.9), el = a * 0.16 * Math.sin(M.t * 0.6 + 1.2), dist = baseDist() * (1 - 0.04 * Math.sin(M.t * 0.45));
    camera.position.set(tg.x + dist * Math.sin(az) * Math.cos(el), tg.y + dist * Math.sin(el), tg.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(tg);
  } else controls.update();
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);
window.__cam = camera;

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick3D(e) {
  if (!mesh) return null;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); const hit = ray.intersectObject(mesh)[0];
  if (!hit || !hit.uv) return null;
  return readPixel(Math.round(hit.uv.x * (S.W - 1)), Math.round((1 - hit.uv.y) * (S.H - 1)));
}
let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (M.cine) { down = null; return; }
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) { const p = pick3D(e); if (p) pickPixel(p); }
  down = null;
});
renderer.domElement.addEventListener('pointermove', (e) => { if (M.cine) return; const p = S.depth && pick3D(e); p ? showTip(e, p) : (tip.style.display = 'none'); });
renderer.domElement.addEventListener('pointerleave', () => (tip.style.display = 'none'));

/* eventos da vista 2D */
function px2D(e) {
  const r = $('view').getBoundingClientRect();
  return readPixel(Math.floor((e.clientX - r.left) / r.width * S.W), Math.floor((e.clientY - r.top) / r.height * S.H));
}
$('view').addEventListener('pointermove', (e) => { if (S.depth) showTip(e, px2D(e)); });
$('view').addEventListener('pointerleave', () => (tip.style.display = 'none'));
$('view').addEventListener('click', (e) => { if (S.depth) pickPixel(px2D(e)); });

/* ───────────── atualizações em bloco ───────────── */
function rebuildAll() { buildMesh(); fitCameraOnce(); draw2D(); legend(); stats(); S.pts = S.pts.map((p) => readPixel(p.x, p.y)); updateMeasure(); updateMarkers(); }
let fitted = false; function fitCameraOnce() { if (!fitted) { fitCamera(); fitted = true; } }
function setMode(m) {
  S.mode = m; document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  draw2D(); legend(); applyColors();
}

/* ───────────── exportação ───────────── */
function save(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  status('Exportado: ' + name + ' (se o navegador bloquear downloads aqui, abra a ferramenta como arquivo local).', 'ok');
}
$('expPng').onclick = () => { if (!S.depth) return; modeCanvas('profundidade').toBlob((b) => save('mapa_profundidade.png', b)); };
$('expCsv').onclick = () => {
  if (!S.depth) return; const rows = ['x,y,altura_' + unit()];
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) rows.push(x + ',' + y + ',' + heightOf(y * S.W + x).toFixed(4));
  save('alturas.csv', new Blob([rows.join('\n')], { type: 'text/csv' }));
};
$('expObj').onclick = () => {
  if (!geom) return; const pos = geom.attributes.position, uv = geom.attributes.uv, idx = geom.index.array; const out = ['# malha gerada pela ferramenta Foto → 3D'];
  for (let k = 0; k < pos.count; k++) out.push(`v ${pos.getX(k).toFixed(4)} ${pos.getY(k).toFixed(4)} ${pos.getZ(k).toFixed(4)}`);
  for (let k = 0; k < uv.count; k++) out.push(`vt ${uv.getX(k).toFixed(5)} ${uv.getY(k).toFixed(5)}`);
  for (let k = 0; k < idx.length; k += 3) { const a = idx[k] + 1, b = idx[k + 1] + 1, c = idx[k + 2] + 1; out.push(`f ${a}/${a} ${b}/${b} ${c}/${c}`); }
  save('modelo3d.obj', new Blob([out.join('\n')], { type: 'text/plain' }));
};

/* ───────────── ligações da interface ───────────── */
async function onFile(f) {
  if (!f) return;
  try { await loadImage(f); S.depth = null; await analyze(); }
  catch (e) { console.error(e); status('Não consegui abrir essa imagem.', 'err'); }
}
$('file').onchange = (e) => onFile(e.target.files[0]);
const drop = $('drop');
['dragover', 'dragenter'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('over')));
drop.addEventListener('drop', (e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); });
$('fileDepth').onchange = async (e) => {
  const f = e.target.files[0]; if (!f || !S.photo) return status('Abra a foto primeiro.', 'warn');
  const img = new Image(); img.src = URL.createObjectURL(f); await img.decode();
  S.engine = 'mapa de profundidade importado'; setRaw(canvasToRaw(img));
};
$('btnAnalyze').onclick = analyze;
['hmin', 'hmax', 'unit'].forEach((id) => $(id).addEventListener('input', () => { if (!S.depth) return; legend(); stats(); S.pts = S.pts.map((p) => readPixel(p.x, p.y)); updateMeasure(); }));
$('smooth').oninput = () => { $('smoothV').textContent = $('smooth').value + '%'; };
$('smooth').onchange = refine; $('invert').onchange = refine;
$('exag').oninput = () => { $('exagV').textContent = (+$('exag').value).toFixed(1) + '×'; applyExag(); };
$('segs').onchange = () => { $('segsV').textContent = $('segs').value; buildMesh(); };
$('segs').oninput = () => { $('segsV').textContent = $('segs').value; };
$('light').oninput = applyLook; $('render').onchange = applyLook;
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => S.photo && setMode(b.dataset.mode)));
$('btnCal').onclick = calibrate; $('btnClear').onclick = () => { S.pts = []; updateMeasure(); draw2D(); updateMarkers(); };
$('btnCam').onclick = () => { setAuto(false); fitCamera(); };
$('fill').oninput = () => { applyCull(); };

function setAuto(on) {
  M.auto = on; M.paused = false; controls.enabled = !on; $('auto').checked = on;
  if (!on) { fitCamera(); }
}
$('auto').onchange = () => setAuto($('auto').checked);
let hideT = 0;
function showBar() {
  const p = $('pane3d'); p.classList.remove('idle'); clearTimeout(hideT);
  if (M.cine) hideT = setTimeout(() => p.classList.add('idle'), 2600);
}
function enterCine() {
  if (!S.depth) return status('Abra uma foto primeiro.', 'warn');
  M.cine = true; $('pane3d').classList.add('cine'); document.body.classList.add('cine');
  markers.visible = false; tip.style.display = 'none'; $('exagC').value = $('exag').value; $('fillC').value = $('fill').value; $('render').value = 'solido'; applyLook();
  try { const r = $('pane3d').requestFullscreen && $('pane3d').requestFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
  setAuto(true); M.t = 0; resize(); showBar();
}
function exitCine() {
  if (!M.cine) return; M.cine = false; $('pane3d').classList.remove('cine', 'idle'); document.body.classList.remove('cine');
  markers.visible = true; clearTimeout(hideT);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  setAuto(false); resize();
}
$('btnCine').onclick = enterCine; $('btnExit').onclick = exitCine;
$('btnPause').onclick = () => { M.paused = !M.paused; $('btnPause').textContent = M.paused ? '▶ Retomar' : '⏸ Pausar'; };
$('fillC').oninput = () => { $('fill').value = $('fillC').value; applyCull(); };
$('exagC').oninput = () => { $('exag').value = $('exagC').value; $('exag').dispatchEvent(new Event('input')); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && M.cine) exitCine(); setTimeout(() => { resize(); if (!M.auto) fitCamera(); }, 60); });
document.addEventListener('keydown', (e) => {
  if (!M.cine) return;
  if (e.key === 'Escape') exitCine();
  else if (e.key === ' ') { e.preventDefault(); $('btnPause').click(); }
});
$('pane3d').addEventListener('pointermove', showBar);
resize(); updateMeasure();
window.__S = S; // depuração
