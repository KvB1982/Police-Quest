// Schultern abfallen lassen: Was innen neben dem Schultergelenk über dem Gelenk liegt, rückt nach unten (je näher am Gelenk, desto mehr)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mat4 } from 'gl-matrix';
const [,, ein, aus, WEIT = '12', F = '0.6'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const doc = await io.read(ein), root = doc.getRoot(), skin = root.listSkins()[0];
const J = skin.listJoints(), ibm = skin.getInverseBindMatrices(), ort = {};
J.forEach((j, i) => { const m = mat4.invert(mat4.create(), ibm.getElement(i, [])); ort[j.getName()] = [m[12], m[13], m[14]]; });
let n = 0; const sm = t => t * t * (3 - 2 * t);
for (const me of root.listMeshes()) for (const pr of me.listPrimitives()) { const pos = pr.getAttribute('POSITION');
  for (let i = 0; i < pos.getCount(); i++) { const p = pos.getElement(i, []);
    for (const S of ['Left', 'Right']) { const A = ort[S + 'Arm'], z = Math.sign(A[0]), d = (p[0] - A[0]) * z; if (d > 0 && d < 20 && Math.hypot(p[1] - A[1], p[2] - A[2]) < 18) { const k = sm(1 - d / 20); p[1] = A[1] + (p[1] - A[1]) * (1 - +F * k); p[2] = A[2] + (p[2] - A[2]) * (1 - +F * k * 0.5); n++; continue; }
      if (p[1] <= A[1] || p[1] > A[1] + 16 || d < -WEIT || d > 0) continue;
      const k = sm(1 + d / +WEIT); p[1] = A[1] + (p[1] - A[1]) * (1 - +F * k); n++; }
    pos.setElement(i, p); } }
console.log('hang', n); await io.write(aus, doc);
