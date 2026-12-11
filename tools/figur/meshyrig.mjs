// Macht aus einer bei Meshy geriggten Figur die zwei Dateien für das Spiel:
//   <name>.glb              = Figur mit Gerüst, Bilder verkleinert (Farbbild 2048 als JPEG, Normal-Bild 1024), ohne Bewegungen
//   bewegungen_<gerüst>.glb = nur das Gerüst mit den Bewegungen unter den Namen des Spiels (stehen, gehen, laufen …)
// Die Figur selbst wird NICHT verformt – Gerüst und Gewichte bleiben, wie Meshy sie gemacht hat.
// Aufruf: node tools/figur/meshyrig.mjs <Paket-Ordner mit @gltf-transform und sharp> <animation.glb> <weitere.glb,weitere.glb> <ziel-figur.glb> <ziel-bewegungen.glb>
import { createRequire } from 'module';
const [,, PAKETE, EIN, LAUF, ZIEL, ZIEL_BEW] = process.argv;
const req = createRequire(PAKETE + '/'); const { NodeIO } = req('@gltf-transform/core'); const sharp = req('sharp'); const THREE = req('three');
// So heißen die Knochen im Spiel (Meshy zählt den Rücken von unten: Spine02, Spine01, Spine)
const KNOCHEN = { Spine02: 'Spine', Spine01: 'Spine1', Spine: 'Spine2', neck: 'Neck' };
// Bewegung bei Meshy → Name im Spiel. fest = die Hüfte bleibt seitlich und nach vorn an ihrem Platz (das Spiel bewegt die Figur selbst).
const NAMEN = { Idle_4: ['stehen', true], Idle_12: ['umsehen', true], Walking_Woman: ['gehen', true], Quick_Walk: ['gehen', true], Chair_Sit_Idle_F: ['sitzen', true], Sit_to_Stand_Transition_F: ['aufstehen', false], retarget_clip: ['laufen', true] };
// „retarget_clip“ heißt eine Bewegung, die Meshy aus einer Beschreibung gemacht hat (text-to-motion): bei Svea das Joggen.
// Daraus wird hier EIN Doppelschritt herausgeschnitten, der sich nahtlos wiederholen lässt.
const SCHLEIFE = ['laufen', 'gehen'];
// So lang darf ein Doppelschritt höchstens sein (Sekunden): Gehen ist langsamer als Joggen
const SCHRITT_MAX = { gehen: 1.4 };
// Arme richten: Bei Bewegungen aus Meshys Bibliothek hängen die Arme auf diesem Gerüst zu weit hinten und die Hände zeigen nach außen.
// vor = Oberarm nach vorn, innen = Oberarm zum Körper, dreh / drehHand = Unterarm und Hand um die eigene Achse (plus = Handrücken nach vorn bzw. oben, minus = Handfläche nach vorn bzw. oben),
// handInnen = Hand im Handgelenk zum Körper. Alles in Bogenmaß, für beide Arme gespiegelt.
const ARME = {
  stehen: { vor: 0.19, innen: 0.1, dreh: -0.15, drehHand: 0, handInnen: 0.3 },
  umsehen: { vor: 0.19, innen: 0.1, dreh: -0.15, drehHand: 0, handInnen: 0.3 },
  gehen: { vor: 0.05, innen: 0.12, dreh: 0.6, drehHand: 0.3, handInnen: 0.15 },
  laufen: { vor: 0.12, innen: 0.05, dreh: 0.45, drehHand: 0.2, handInnen: 0.15 },
};
const io = new NodeIO();

async function lies(datei) { const d = await io.read(datei); for (const n of d.getRoot().listNodes()) if (KNOCHEN[n.getName()]) n.setName(KNOCHEN[n.getName()]); return d; }
// Bewegungen umbenennen, Größen-Spuren weg (ändern nichts), Hüfte festhalten
function bewegungen(d) {
  for (const a of d.getRoot().listAnimations()) {
    const roh = a.getName().replace(/^Armature\|/, '').replace(/\|baselayer$/, ''), neu = NAMEN[roh];
    if (!neu) { console.log('unbekannte Bewegung, bleibt weg:', roh); a.dispose(); continue; }
    a.setName(neu[0]);
    if (SCHLEIFE.includes(neu[0])) schleife(d, a);
    for (const k of a.listChannels()) {
      if (k.getTargetPath() === 'scale') { k.dispose(); continue; }
      if (k.getTargetPath() === 'translation' && k.getTargetNode().getName() !== 'Hips') { k.dispose(); continue; }
      if (k.getTargetPath() === 'translation') { const aus = k.getSampler().getOutput(), feld = aus.getArray().slice(), n = aus.getCount();
        const x0 = feld[0], z0 = feld[2];
        for (let i = 0; i < n; i++) { if (neu[1]) { feld[i * 3] = 0; feld[i * 3 + 2] = 0; } else { feld[i * 3] -= x0; feld[i * 3 + 2] -= z0; } }
        k.getSampler().setOutput(d.createAccessor().setType('VEC3').setArray(feld).setBuffer(d.getRoot().listBuffers()[0])); }
    }
    if (ARME[neu[0]]) armeRichten(d, a, ARME[neu[0]]);
  }
}

// Das Gerüst mit three nachbauen, damit man ausrechnen kann, wo ein Knochen in der Welt ist
function geruest(d) {
  const dinge = new Map(), baue = n => { const o = new THREE.Object3D(); o.name = n.getName(); o.position.fromArray(n.getTranslation()); o.quaternion.fromArray(n.getRotation()); o.scale.fromArray(n.getScale()); dinge.set(n, o); for (const c of n.listChildren()) o.add(baue(c)); return o; };
  const wurzel = new THREE.Group(); for (const n of d.getRoot().listScenes()[0].listChildren()) wurzel.add(baue(n));
  const kn = {}; for (const o of dinge.values()) kn[o.name] = o;
  return { dinge, wurzel, kn };
}
// Einen Knochen in der Welt um eine Achse drehen (die Figur schaut nach +z, links ist +x, oben +y)
const P = new THREE.Quaternion(), R = new THREE.Quaternion(), ACHSE = new THREE.Vector3();
function weltDrehen(o, achse, winkel) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(P); R.setFromAxisAngle(ACHSE.fromArray(achse), winkel); o.quaternion.premultiply(P.clone().invert().multiply(R).multiply(P)); }
function selbstDrehen(o, winkel) { o.quaternion.multiply(R.setFromAxisAngle(ACHSE.set(0, 1, 0), winkel)); }
// Eine Bewegung Bild für Bild durchgehen: stellt das Gerüst hin und ruft tu(i, spur) – spur[Knochenname] = Feld mit den Drehungen
function jedesBild(g, a, tu) {
  const kan = a.listChannels().filter(k => k.getTargetPath() !== 'scale'), n = kan[0].getSampler().getInput().getCount(), spur = {};
  for (const k of kan) if (k.getTargetPath() === 'rotation') spur[k.getTargetNode().getName()] = k.getSampler().getOutput().getArray();
  for (let i = 0; i < n; i++) { for (const k of kan) { const o = g.dinge.get(k.getTargetNode()), aus = k.getSampler().getOutput(), j = Math.min(i, aus.getCount() - 1);
      if (k.getTargetPath() === 'rotation') o.quaternion.fromArray(aus.getElement(j, [])); else o.position.fromArray(aus.getElement(j, [])); }
    g.wurzel.updateMatrixWorld(true); tu(i, spur); }
}
function armeRichten(d, a, K) {
  const g = geruest(d), BEIDE = [['Left', 1], ['Right', -1]];
  jedesBild(g, a, (i, spur) => { for (const [S, v] of BEIDE) { const arm = g.kn[S + 'Arm'], unter = g.kn[S + 'ForeArm'], hand = g.kn[S + 'Hand'];
      weltDrehen(arm, [1, 0, 0], -(K.vor || 0)); weltDrehen(arm, [0, 0, 1], -v * (K.innen || 0)); selbstDrehen(unter, v * (K.dreh || 0)); selbstDrehen(hand, v * (K.drehHand || 0));
      arm.updateMatrixWorld(true); if (K.handInnen) weltDrehen(hand, [0, 0, 1], -v * K.handInnen);
      for (const o of [arm, unter, hand]) if (spur[o.name]) o.quaternion.toArray(spur[o.name], i * 4); } });
  console.log(a.getName() + ': Arme gerichtet');
}
// Aus einer langen Lauf-Bewegung einen Doppelschritt schneiden, dessen Ende genau in den Anfang übergeht
function schleife(d, a) {
  const kan = a.listChannels().filter(k => k.getTargetPath() !== 'scale'), zeit = kan[0].getSampler().getInput().getArray(), n = zeit.length, bps = (n - 1) / (zeit[n - 1] - zeit[0]);
  const dreh = kan.filter(k => k.getTargetPath() === 'rotation' && k.getSampler().getOutput().getCount() >= n).map(k => k.getSampler().getOutput().getArray());
  const hk = kan.find(k => k.getTargetPath() === 'translation' && k.getTargetNode().getName() === 'Hips'), hf = hk.getSampler().getOutput().getArray();
  const fest = hf.length < n * 3; // Bewegung auf der Stelle: die Hüfte hat nur einen einzigen Ort
  const fern = (i, j) => { let s = 0; for (const f of dreh) { const p = f[i * 4] * f[j * 4] + f[i * 4 + 1] * f[j * 4 + 1] + f[i * 4 + 2] * f[j * 4 + 2] + f[i * 4 + 3] * f[j * 4 + 3]; s += 1 - p * p; } return s + (fest ? 0 : ((hf[i * 3 + 1] - hf[j * 3 + 1]) / 10) ** 2); };
  let best = [Infinity, 0, 0]; const UEBER = 5;
  for (let i = Math.round(0.6 * bps); i < n - 4; i++) for (let j = i + Math.round(0.5 * bps); j <= Math.min(n - 4, i + Math.round((SCHRITT_MAX[a.getName()] || 1.0) * bps)); j++) { const f = fern(i, j) + fern(i + 2, j + 2) + fern(i - 2, j - 2); if (f < best[0]) best = [f, i, j]; }
  const [, i0, j0] = best, m = j0 - i0 + 1, dauer = zeit[j0] - zeit[i0];
  const g0 = geruest(d), mal0 = g0.kn.Hips.parent.getWorldScale(new THREE.Vector3()).y;
  let dx = fest ? 0 : hf[j0 * 3] - hf[i0 * 3], dz = fest ? 0 : hf[j0 * 3 + 2] - hf[i0 * 3 + 2];
  const steht = fest || Math.hypot(dx, dz) * mal0 < 0.1; if (steht) { dx = 0; dz = 0; } // kommt die Hüfte nicht vom Fleck, ist es eine Bewegung auf der Stelle
  const richtung = steht ? 0 : Math.atan2(dx, dz);
  const puffer = d.getRoot().listBuffers()[0], ein = d.createAccessor().setType('SCALAR').setArray(Float32Array.from({ length: m }, (_, k) => zeit[i0 + k] - zeit[i0])).setBuffer(puffer);
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  for (const k of kan) { const alt = k.getSampler().getOutput(), f = alt.getArray(), w = k.getTargetPath() === 'rotation' ? 4 : 3, neu = new Float32Array(m * w);
    for (let b = 0; b < m; b++) { const von = (i0 + b) * w, t = b - (m - 1 - UEBER); // die letzten Bilder gleiten in die Bilder vor dem Anfang hinein
      if (t <= 0) { for (let c = 0; c < w; c++) neu[b * w + c] = f[von + c]; continue; }
      const vor = (i0 - UEBER + t) * w, g = t / UEBER;
      if (w === 4) { qa.fromArray(f, von).slerp(qb.fromArray(f, vor), g).toArray(neu, b * w); } else for (let c = 0; c < 3; c++) neu[b * w + c] = c === 1 ? f[von + c] * (1 - g) + f[vor + c] * g : f[von + c]; }
    // Spur mit nur einem Wert: Der Wert bleibt, aber ihre Zeit wird auf die Länge der Schleife gekürzt – sonst wäre die Bewegung länger als die Schleife und bliebe am Ende stehen
    if (alt.getCount() < n) { const c = alt.getCount(); k.getSampler().setInput(d.createAccessor().setType('SCALAR').setArray(Float32Array.from({ length: c }, (_, q) => c > 1 ? dauer * q / (c - 1) : 0)).setBuffer(puffer)); continue; }
    k.getSampler().setInput(ein).setOutput(d.createAccessor().setType(alt.getType()).setArray(neu).setBuffer(puffer)); }
  // Läuft die Figur ein wenig schräg, wird die Hüfte gerade gedreht
  const g = geruest(d); jedesBild(g, a, (i, spur) => { weltDrehen(g.kn.Hips, [0, 1, 0], -richtung); g.kn.Hips.quaternion.toArray(spur.Hips, i * 4); });
  // Auf der Stelle: das Tempo aus dem Weg eines Fußes schätzen (er geht je Doppelschritt einmal vor und einmal zurück)
  let fussWeg = 0; if (steht) { let lo = Infinity, hi = -Infinity; const v = new THREE.Vector3(); jedesBild(g, a, () => { const z = g.kn.LeftFoot.getWorldPosition(v).z; lo = Math.min(lo, z); hi = Math.max(hi, z); }); fussWeg = 2 * (hi - lo); }
  const mal = g.kn.Hips.parent.getWorldScale(new THREE.Vector3()).y;
  console.log(a.getName() + ': Schleife von Bild', i0, 'bis', j0, '(' + dauer.toFixed(2) + ' s), Abstand', best[0].toFixed(4), ', Tempo', (steht ? fussWeg / dauer : Math.hypot(dx, dz) * mal / dauer).toFixed(2), steht ? 'm/s (geschätzt, Bewegung auf der Stelle), schräg' : 'm/s, schräg', (richtung * 57.3).toFixed(1) + '°');
}

// Füße auf den Boden: In manchen Bewegungen steht die Figur ein paar Zentimeter zu tief oder zu hoch. Hier wird das Gerüst nachgebaut,
// jede Bewegung durchgespielt und die Hüfte so verschoben, dass der tiefste Fuß genau so hoch steht wie in der Ruhe-Haltung.
const BODEN = ['stehen', 'umsehen', 'gehen', 'laufen'];
function fuesseAufBoden(d) {
  const dinge = new Map(), baue = n => { const o = new THREE.Object3D(); o.name = n.getName(); o.position.fromArray(n.getTranslation()); o.quaternion.fromArray(n.getRotation()); o.scale.fromArray(n.getScale()); dinge.set(n, o); for (const c of n.listChildren()) o.add(baue(c)); return o; };
  const wurzel = new THREE.Group(); for (const n of d.getRoot().listScenes()[0].listChildren()) wurzel.add(baue(n));
  const zehen = [...dinge.values()].filter(o => /ToeBase$/.test(o.name)), v = new THREE.Vector3();
  const tief = () => { wurzel.updateMatrixWorld(true); return Math.min(...zehen.map(z => z.getWorldPosition(v).y)); };
  const ruhe = tief(), start = new Map([...dinge].map(([n, o]) => [o, [o.position.clone(), o.quaternion.clone()]]));
  for (const a of d.getRoot().listAnimations()) { if (!BODEN.includes(a.getName())) continue;
    const kan = a.listChannels(), zeiten = kan[0].getSampler().getInput().getArray(); let unten = Infinity;
    for (const [o, [p, q]] of start) { o.position.copy(p); o.quaternion.copy(q); }
    for (let i = 0; i < zeiten.length; i++) { for (const k of kan) { const o = dinge.get(k.getTargetNode()), aus = k.getSampler().getOutput(), j = Math.min(i, aus.getCount() - 1);
        if (k.getTargetPath() === 'rotation') o.quaternion.fromArray(aus.getElement(j, [])); else if (k.getTargetPath() === 'translation') o.position.fromArray(aus.getElement(j, [])); }
      unten = Math.min(unten, tief()); }
    const hk = kan.find(k => k.getTargetPath() === 'translation'), hueft = dinge.get(hk.getTargetNode()), mal = hueft.parent.getWorldScale(v).y, hoch = (ruhe - unten) / mal;
    const feld = hk.getSampler().getOutput().getArray(); for (let i = 1; i < feld.length; i += 3) feld[i] += hoch;
    console.log(a.getName() + ': Hüfte um', (hoch * mal * 100).toFixed(1), 'cm verschoben'); }
}

// 1) Die Figur
const fig = await lies(EIN);
for (const a of fig.getRoot().listAnimations()) a.dispose();
for (const m of fig.getRoot().listMaterials()) {
  const farbe = m.getBaseColorTexture(), normal = m.getNormalTexture(), mr = m.getMetallicRoughnessTexture();
  if (farbe) { farbe.setImage(await sharp(farbe.getImage()).resize(2048, 2048).jpeg({ quality: 88 }).toBuffer()).setMimeType('image/jpeg'); }
  if (normal) { normal.setImage(await sharp(normal.getImage()).resize(1024, 1024).jpeg({ quality: 85 }).toBuffer()).setMimeType('image/jpeg'); }
  if (mr) { mr.setImage(await sharp(mr.getImage()).resize(512, 512).jpeg({ quality: 80 }).toBuffer()).setMimeType('image/jpeg'); }
  for (const t of [m.getEmissiveTexture(), m.getOcclusionTexture()]) if (t && t !== mr) t.dispose();
}
const { prune } = req('@gltf-transform/functions'); await fig.transform(prune());
await io.write(ZIEL, fig);

// 2) Die Bewegungen: alle Dateien haben dasselbe Gerüst, also die Bewegungen der weiteren Dateien in die erste hinüberkopieren
const bew = await lies(EIN); bewegungen(bew);
const knoten = {}; for (const n of bew.getRoot().listNodes()) knoten[n.getName()] = n;
const puffer = bew.getRoot().listBuffers()[0];
for (const datei of LAUF.split(',')) { const lauf = await lies(datei); bewegungen(lauf);
 for (const a of lauf.getRoot().listAnimations()) { const neu = bew.createAnimation(a.getName());
  for (const k of a.listChannels()) { const s = k.getSampler();
    const ein = bew.createAccessor().setType('SCALAR').setArray(s.getInput().getArray().slice()).setBuffer(puffer);
    const aus = bew.createAccessor().setType(s.getOutput().getType()).setArray(s.getOutput().getArray().slice()).setBuffer(puffer);
    const s2 = bew.createAnimationSampler().setInput(ein).setOutput(aus).setInterpolation(s.getInterpolation());
    neu.addSampler(s2).addChannel(bew.createAnimationChannel().setTargetNode(knoten[k.getTargetNode().getName()]).setTargetPath(k.getTargetPath()).setSampler(s2)); } } }
// Haut, Netz und Bilder braucht diese Datei nicht
for (const n of bew.getRoot().listNodes()) { if (n.getMesh()) n.setMesh(null); if (n.getSkin()) n.setSkin(null); }
for (const x of [...bew.getRoot().listMeshes(), ...bew.getRoot().listSkins(), ...bew.getRoot().listMaterials(), ...bew.getRoot().listTextures()]) x.dispose();
fuesseAufBoden(bew);
await bew.transform(prune({ keepLeaves: true }));
await io.write(ZIEL_BEW, bew);
console.log('fertig:', ZIEL, ZIEL_BEW, bew.getRoot().listAnimations().map(a => a.getName()).join(', '));
