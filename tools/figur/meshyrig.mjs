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
const NAMEN = { Idle_4: ['stehen', true], Idle_12: ['umsehen', true], Walking_Woman: ['gehen', true], Chair_Sit_Idle_F: ['sitzen', true], Sit_to_Stand_Transition_F: ['aufstehen', false], running: ['laufen', true] };
const io = new NodeIO();

async function lies(datei) { const d = await io.read(datei); for (const n of d.getRoot().listNodes()) if (KNOCHEN[n.getName()]) n.setName(KNOCHEN[n.getName()]); return d; }
// Bewegungen umbenennen, Größen-Spuren weg (ändern nichts), Hüfte festhalten
function bewegungen(d) {
  for (const a of d.getRoot().listAnimations()) {
    const roh = a.getName().replace(/^Armature\|/, '').replace(/\|baselayer$/, ''), neu = NAMEN[roh];
    if (!neu) { console.log('unbekannte Bewegung, bleibt weg:', roh); a.dispose(); continue; }
    a.setName(neu[0]);
    for (const k of a.listChannels()) {
      if (k.getTargetPath() === 'scale') { k.dispose(); continue; }
      if (k.getTargetPath() === 'translation' && k.getTargetNode().getName() !== 'Hips') { k.dispose(); continue; }
      if (k.getTargetPath() === 'translation') { const aus = k.getSampler().getOutput(), feld = aus.getArray().slice(), n = aus.getCount();
        const x0 = feld[0], z0 = feld[2];
        for (let i = 0; i < n; i++) { if (neu[1]) { feld[i * 3] = 0; feld[i * 3 + 2] = 0; } else { feld[i * 3] -= x0; feld[i * 3 + 2] -= z0; } }
        k.getSampler().setOutput(d.createAccessor().setType('VEC3').setArray(feld).setBuffer(d.getRoot().listBuffers()[0])); }
    }
  }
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
