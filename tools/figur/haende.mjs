// Lockere Hände für Figuren mit Meshys Gerüst (das hat keine Finger-Knochen, die Finger stehen in der Vorlage steif gerade):
//   PAKETE=<Ordner mit @gltf-transform/core, @gltf-transform/extensions und three> node tools/figur/haende.mjs ein.glb aus.glb [grund] [spitzen]
// Die Finger werden fest ein Stück zur Handfläche gekrümmt: erst am Grundglied (grund, Bogenmaß), dann noch einmal in der Mitte (spitzen).
// Gebraucht für svea3.glb und svea3_sport.glb (28.12.2026). Nur einmal je Figur aufrufen, sonst krümmen sich die Finger doppelt.
import { createRequire } from 'node:module';
const req = createRequire((process.env.PAKETE || process.cwd()) + '/'), { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions'), { Vector3, Matrix4 } = req('three');
const [,, EIN, AUS, GRUND = '0.42', SPITZEN = '0.5'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), dok = await io.read(EIN), wurzel = dok.getRoot(), haut = wurzel.listSkins()[0];
const namen = haut.listJoints().map(j => j.getName()), ruhe = n => new Vector3().setFromMatrixPosition(new Matrix4().fromArray(haut.getInverseBindMatrices().getElement(namen.indexOf(n), [])).invert());
const weich = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
for (const [seite, z] of [['Left', 1], ['Right', -1]]) {
  const hand = ruhe(seite + 'Hand'), arm = ruhe(seite + 'ForeArm'), nr = namen.indexOf(seite + 'Hand'), ecken = [];
  // Alle Ecken, die zur Hand gehören
  for (const m of wurzel.listMeshes()) for (const p of m.listPrimitives()) { const J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), P = p.getAttribute('POSITION');
    for (let i = 0; i < P.getCount(); i++) { const j = J.getElement(i, []), w = W.getElement(i, []); if (j.reduce((s, q, k) => s + (q === nr ? w[k] : 0), 0) > 0.5) ecken.push({ p, i, o: new Vector3(...P.getElement(i, [])).sub(hand) }); } }
  // Richtung der Finger: vom Handgelenk zur Mitte der Fingerspitzen
  let vor = hand.clone().sub(arm).normalize(), lang = Math.max(...ecken.map(e => e.o.dot(vor)));
  const spitzen = ecken.filter(e => e.o.dot(vor) > lang * 0.75), mitte = new Vector3(); for (const e of spitzen) mitte.add(e.o); mitte.divideScalar(spitzen.length);
  vor = mitte.clone().normalize(); lang = Math.max(...ecken.map(e => e.o.dot(vor)));
  // Quer über die Hand: dorthin, wo die Fingerspitzen am weitesten auseinander liegen. Senkrecht darauf steht die Handfläche (sie zeigt zum Körper).
  const u = new Vector3(0, 0, 1).addScaledVector(vor, -vor.z).normalize(), v = vor.clone().cross(u); let quer, breit = 0;
  for (let g = 0; g < Math.PI; g += 0.05) { const d = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g)), l = spitzen.map(e => e.o.dot(d)), b = Math.max(...l) - Math.min(...l); if (b > breit) { breit = b; quer = d; } }
  const flaeche = vor.clone().cross(quer).normalize(); if (flaeche.x * z > 0) flaeche.negate();
  const achse = vor.clone().cross(flaeche).normalize(), k1 = 0.52 * lang, k2 = 0.74 * lang;
  for (const e of ecken) { const N = e.p.getAttribute('NORMAL'), n = new Vector3(...N.getElement(e.i, [])), l = e.o.dot(vor);
    for (const [k, w] of [[k2, SPITZEN * weich(k2 - 0.008, k2 + 0.008, l)], [k1, GRUND * weich(k1 - 0.01, k1 + 0.01, l)]]) { const um = vor.clone().multiplyScalar(k); e.o.sub(um).applyAxisAngle(achse, w).add(um); n.applyAxisAngle(achse, w); }
    e.p.getAttribute('POSITION').setElement(e.i, e.o.add(hand).toArray()); N.setElement(e.i, n.toArray()); }
  console.log(seite, 'Hand', ecken.length, 'Ecken,', (lang * 100).toFixed(1), 'cm lang');
}
await io.write(AUS, dok);
