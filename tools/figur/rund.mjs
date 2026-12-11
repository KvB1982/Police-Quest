// Schulter runder: alles nah am Schultergelenk rückt in der T-Pose ein Stück zum Gelenk hin (nimmt die abstehende Kante bei hängendem Arm)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mat4, vec3 } from 'gl-matrix';
const [,, ein, aus, R = '14', F = '0.5'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const doc = await io.read(ein), root = doc.getRoot(), skin = root.listSkins()[0];
const J = skin.listJoints(), ibm = skin.getInverseBindMatrices(), ort = {};
J.forEach((j, i) => { const m = mat4.invert(mat4.create(), ibm.getElement(i, [])); ort[j.getName()] = [m[12], m[13], m[14]]; });
let n = 0;
for (const me of root.listMeshes()) for (const pr of me.listPrimitives()) { const pos = pr.getAttribute('POSITION');
  for (let i = 0; i < pos.getCount(); i++) { const p = pos.getElement(i, []);
    for (const S of ['Left', 'Right']) { const A = ort[S + 'Arm'], d = vec3.dist(p, A); if (d >= +R) continue; const k = 1 - (d / +R) ** 2; vec3.lerp(p, p, A, +F * k * k * (3 - 2 * k)); n++; }
    pos.setElement(i, p); } }
console.log('rund', n); await io.write(aus, doc);
