// Helle Löcher im Mantel-Bild übermalen (Stellen, die das Vorlagen-Bild nie gesehen hat)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import sharp from 'sharp';
const [,, ein, aus, SCHW = '120'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const doc = await io.read(ein), root = doc.getRoot();
const skin = root.listSkins()[0], J = skin.listJoints().map(j => j.getName());
const tex = root.listTextures()[0]; const { data, info } = await sharp(tex.getImage()).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels; const maske = new Uint8Array(W * H), schutz = new Uint8Array(W * H);
let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
for (const me of root.listMeshes()) for (const pr of me.listPrimitives()) { const pos = pr.getAttribute('POSITION'); for (let i = 0; i < pos.getCount(); i++) { const p = pos.getElement(i, []); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } } }
console.log('Kasten', mn.map(x => x.toFixed(2)), mx.map(x => x.toFixed(2)), J.join(' '));
const hoch = mx[1] - mn[1], mitteX = (mn[0] + mx[0]) / 2;
for (const me of root.listMeshes()) for (const pr of me.listPrimitives()) {
  const pos = pr.getAttribute('POSITION'), uv = pr.getAttribute('TEXCOORD_0'), jo = pr.getAttribute('JOINTS_0'), we = pr.getAttribute('WEIGHTS_0'), idx = pr.getIndices();
  const gut = i => { const j = jo.getElement(i, []), w = we.getElement(i, []), p = pos.getElement(i, []); let ok = 0;
    for (let k = 0; k < 4; k++) { if (w[k] < 0.05) continue; const n = J[j[k]]; if (/Hand|Head|Neck|Leg|Foot|Toe/.test(n)) return false; if (/Spine|Arm|Shoulder|Hips/.test(n)) ok = 1; }
    const yr = (p[1] - mn[1]) / hoch, xr = Math.abs(p[0] - mitteX) / hoch; if (yr < 0.5) return false; if (xr < 0.07 && yr > 0.72) return false; return !!ok; };
  const kopf = i => { const j = jo.getElement(i, []), w = we.getElement(i, []); for (let k = 0; k < 4; k++) if (w[k] > 0.05 && /Hand|Head|Neck|Finger|Thumb/.test(J[j[k]])) return true; return false; };
  for (let t = 0; t < idx.getCount(); t += 3) { const a = idx.getScalar(t), b = idx.getScalar(t + 1), c = idx.getScalar(t + 2); const G = gut(a) && gut(b) && gut(c), K = kopf(a) || kopf(b) || kopf(c); if (!G && !K) continue; const ziel = G ? maske : schutz, rand = G ? -0.15 : -0.3;
    const P = [a, b, c].map(i => { const u = uv.getElement(i, []); return [u[0] * W, u[1] * H]; });
    const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0])) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])) + 1), y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1])) - 1), y1 = Math.min(H - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])) + 1);
    const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]); if (Math.abs(d) < 1e-9) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const l1 = ((P[1][1] - P[2][1]) * (x - P[2][0]) + (P[2][0] - P[1][0]) * (y - P[2][1])) / d, l2 = ((P[2][1] - P[0][1]) * (x - P[2][0]) + (P[0][0] - P[2][0]) * (y - P[2][1])) / d, l3 = 1 - l1 - l2; if (l1 > rand && l2 > rand && l3 > rand) ziel[y * W + x] = 1; } }
}
for (let i = 0; i < W * H; i++) if (schutz[i]) maske[i] = 0;
// mittlere Mantelfarbe = dunkle Punkte in der Maske
let s = [0, 0, 0], n = 0, hell = 0; const L = i => 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
for (let i = 0; i < W * H; i++) if (maske[i]) { const l = L(i * C); if (l < +SCHW) { s[0] += data[i * C]; s[1] += data[i * C + 1]; s[2] += data[i * C + 2]; n++; } else hell++; }
const f = s.map(x => x / n); console.log('Maske', maske.reduce((a, b) => a + b, 0), 'hell', hell, 'Farbe', f.map(x => x.toFixed(0)));
// helle Punkte ersetzen, dazu zwei Punkte Rand
const treffer = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) if (maske[i] && L(i * C) >= +SCHW) treffer[i] = 1;
const weit = new Uint8Array(treffer); for (let r = 0; r < 3; r++) { const alt = new Uint8Array(weit); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (maske[i] && !alt[i] && (alt[i - 1] || alt[i + 1] || alt[i - W] || alt[i + W])) weit[i] = 1; } }
for (let i = 0; i < W * H; i++) if (weit[i]) { const r = (Math.random() - 0.5) * 14; for (let k = 0; k < 3; k++) data[i * C + k] = Math.max(0, Math.min(255, f[k] + r)); }
tex.setImage(await sharp(data, { raw: { width: W, height: H, channels: C } }).jpeg({ quality: 90 }).toBuffer()).setMimeType('image/jpeg');
await io.write(aus, doc);
