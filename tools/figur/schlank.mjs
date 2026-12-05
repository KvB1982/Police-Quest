// Oberarme und Schultern einer fertigen Kim-Figur schlanker machen (in der T-Pose, um die Arm-Achse herum)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mat4, vec3 } from 'gl-matrix';
const [,, ein, aus, ober = '0.22', unter = '0.1', schulter = '0.1'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ein), root = doc.getRoot(), skin = root.listSkins()[0];
const J = skin.listJoints(), ibm = skin.getInverseBindMatrices(), ort = {}, nr = {};
J.forEach((j, i) => { const m = mat4.invert(mat4.create(), ibm.getElement(i, [])); ort[j.getName()] = [m[12], m[13], m[14]]; nr[j.getName()] = i; });
console.log(Object.keys(nr).filter(n => /Arm|Shoulder|Hand$/.test(n)).map(n => n + ' ' + ort[n].map(x => x.toFixed(1))).join(' | '));
const naechst = (p, a, b) => { const ab = vec3.sub([], b, a), t = Math.max(0, Math.min(1, vec3.dot(vec3.sub([], p, a), ab) / vec3.dot(ab, ab))); return vec3.scaleAndAdd([], a, ab, t); };
let n = 0;
for (const me of root.listMeshes()) for (const pr of me.listPrimitives()) {
  const pos = pr.getAttribute('POSITION'), jo = pr.getAttribute('JOINTS_0'), we = pr.getAttribute('WEIGHTS_0');
  for (let i = 0; i < pos.getCount(); i++) {
    const p = pos.getElement(i, []), j = jo.getElement(i, []), w = we.getElement(i, []); const sum = w[0] + w[1] + w[2] + w[3] || 1;
    for (const S of ['Left', 'Right']) {
      let wa = 0, wf = 0, ws = 0; for (let k = 0; k < 4; k++) { if (j[k] === nr[S + 'Arm']) wa += w[k] / sum; if (j[k] === nr[S + 'ForeArm']) wf += w[k] / sum; if (j[k] === nr[S + 'Shoulder']) ws += w[k] / sum; }
      const s = wa * +ober + wf * +unter + ws * +schulter; if (s <= 0) continue;
      const A = ort[S + 'Arm'], F = ort[S + 'ForeArm'], H = ort[S + 'Hand'];
      const q1 = naechst(p, A, F), q2 = naechst(p, F, H), q = vec3.dist(p, q1) < vec3.dist(p, q2) ? q1 : q2;
      // Schulter: nicht zur Achse, sondern nur nach unten/innen zum Schultergelenk hin
      vec3.lerp(p, p, q, s); n++;
    }
    pos.setElement(i, p);
  }
}
console.log('verschoben', n);
await io.write(aus, doc);
