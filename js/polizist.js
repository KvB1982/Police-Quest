// Blaulicht über Möwenbrück – Figuren als fertige 3D-Modelle mit echten Bewegungen.
//
// Es gibt zwei Sorten Figuren:
//   Polizei (Kim, Otto): Modelle aus 3D AI Studio mit eigenem Gerüst aus 30 Knochen (assets/modelle/polizist.glb, otto.glb)
//   Menschen aus MakeHuman (alle anderen): echtes Gesicht, Haare, Kleidung; Gerüst "mixamo" (assets/modelle/<name>.glb)
// Die Bewegungen stecken nicht in jeder Figur, sondern in drei gemeinsamen Dateien (bewegungen_polizei, bewegungen_frau, bewegungen_mann).
// Es sind Bewegungs-Aufnahmen echter Menschen (Mixamo), mit tools/figur/uebertragen.js auf das jeweilige Gerüst umgerechnet:
//   stehen · umsehen · gehen · laufen · ziehen (Dienstwaffe) · zielen · wegstecken · sitzen · aufstehen
// Das Spiel blendet weich zwischen ihnen um.

import * as THREE from 'three';
import { fernFigur } from './fern.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as MOD from './modelle.js';
import { gesichtEinrichten, gesichtSchritt, mundOrt } from './gesicht.js';
import { fingerTeilen, fingerFolgen, handStellen } from './haende.js';
import { clone as kopiere } from 'three/addons/utils/SkeletonUtils.js';      // kopiert eine Figur samt Gerüst – so reicht eine Datei für mehrere Leute

export const GROSS = 1.98;          // so groß ist Kim mit Mütze, in Metern
const MODELL_HOCH = 1.871;          // so groß ist sie in der Datei
const MENSCH_MAL = 1.14;            // Menschen aus MakeHuman werden um so viel größer gemalt (alle Figuren im Spiel sind ein Stück größer als echte Menschen)
const TEMPO_GEHEN = 0.89, TEMPO_GEHEN_FRAU = 1.5, TEMPO_LAUFEN = 4.56;     // so schnell (Meter pro Sekunde) sind die Aufnahmen – danach richtet sich, wie schnell die Beine laufen
const AB_LAUFEN = 2.2;              // ab diesem Tempo wird gelaufen statt gegangen
// Seit 28.12.2026: Zwischen flottem Gehen und Laufen gibt es keine Aufnahme. Früher drehten die Beine dort zu schnell oder die Füße rutschten.
// Jetzt mischt das Spiel beide Bewegungen: bis MISCH[0] nur gehen, ab MISCH[1] nur laufen, dazwischen von beidem etwas (Meter pro Sekunde).
// Damit sich die Beine dabei nicht verheddern, machen beide immer denselben Schritt zur selben Zeit (im Takt).
const MISCH = [1.75, 3.4];
const FIGUR_KUGEL = 2.6;            // Halbmesser der unsichtbaren Kugel um jede Figur (Meter)
// Takt je Bewegungs-Datei: [wie viele Doppelschritte stecken in der Aufnahme, bei welchem Anteil der Aufnahme ist der linke Fuß ganz vorn]
const TAKT = { gehen: { polizei: [2, 0.15], frau: [1, 0.8], mann: [2, 0.15] }, laufen: [1, 0.24] };
// Otto ist kurz vor der Rente: Er trabt, statt zu sprinten (seit 29.12.2026, vorher lief er mit Kims Sprint).
// misch = höchstens so viel vom Laufen (der Rest ist Gehen: kürzere Schritte, Knie und Fersen bleiben unten), lehn = so viel lehnt er sich vor,
// ellbogen = so weit (Bogenmaß) sind die Arme angewinkelt, wanken = so weit schaukelt der Oberkörper bei jedem Schritt zur Seite.
const LAUF_ART = { otto: { misch: 0.5, lehn: 0.1, ellbogen: 0.75, wanken: 0.07 } };
// Hinken (look.hinkt: true, seit 29.12.2026): Der Große zieht das rechte Bein nach. Der Fuß bleibt beim Gehen weit hinten (nach, Meter) und hebt kaum ab (heben),
// die Fußspitze zeigt nach außen (aus, Bogenmaß). Auf dem kranken Bein steht er nur kurz (eile = so viel ungleichmäßiger ist der Takt),
// dabei sackt er ein (sack, Meter) und der Oberkörper kippt zur Seite (kipp). misch = so viel vom Laufen steckt höchstens darin, wenn er rennt.
const HINKT = { nach: 0.12, heben: 0.35, aus: 0.3, eile: 0.32, sack: 0.04, kipp: 0.13, misch: 0.35, flach: 0.6 };
const TAKT_MAX = 1.9;               // schneller als so viele Doppelschritte pro Sekunde trippelt niemand
const WECHSEL = 7;                  // so schnell wird zwischen zwei Bewegungen umgeblendet (größer = schneller)
const HELLER = 1.5;                 // die dunkelblaue Uniform wäre im Spiel fast schwarz – so viel heller wird die Polizei gemalt
// Kim in Zivil und im Schlafanzug (seit 05.12.2026): Figuren aus Meshy, aus dem Uniform-Kim abgeleitet, auf demselben Gerüst wie die Polizei.
// Ihre Bilder sind schon hell gemalt, deshalb werden sie kaum aufgehellt.
// Seit 11.12.2026 genauso gebaut: Kims Laufzeug (kim_sport) und Jacke (kim_jacke), Svea (svea2, svea2_sport, svea2_dienst) und Kommissar Wendt (wendt2).
// mal = so viel kleiner als Kim (Svea ist groß, aber ein Stück kleiner als Kim), hell = eigene Helligkeit (die dunkle Uniform braucht mehr).
// zier = im Stehen die Beine und Arme näher an den Körper nehmen (Winkel im Bogenmaß): Die Aufnahme "stehen" ist der breite Stand eines Polizisten.
const MESHY = { kim_zivil2: {}, kim_schlaf: {}, kim_sport: {}, kim_jacke: {}, wendt2: { mal: 0.97, hell: 1.2 },
  // Seit 11.12.2026 (abends): Figuren, die Meshy selbst geriggt hat. Sie bringen ihr eigenes Gerüst und eigene Bewegungen mit (bew = Datei mit den Bewegungen),
  // werden also nicht mehr auf Kims Gerüst umgebaut. gross = so groß im Spiel (Meter), tempo = so schnell (m/s) sind ihr Gehen und ihr Laufen aufgenommen.
  // Svea im Laufzeug (seit 12.12.2026): Körper und Bewegungen vom Stand 11.12. 17:50 (den fand Kristian am besten), darauf der Kopf mit Pferdeschwanz.
  // Deshalb hat sie eigene Bewegungen (bewegungen_svea_sport), die zu diesem Körper gehören.
  svea3_sport: { bew: 'bewegungen_svea_sport', gross: 1.85, hell: 1.0, tempo: [1.46, 2.3] },
  // Svea am Abend (svea3: Jeans, weinrotes Shirt): dieselbe Figur wie im Laufzeug vor dem 12.12.2026, das Farbbild der Kleidung ist neu gemalt.
  svea3: { bew: 'bewegungen_svea', gross: 1.85, hell: 1.0, tempo: [1.44, 2.58] },
  // Svea im Dienst (seit 28.12.2026): lockere Uniform mit Gürtel, Stiefeln und Mütze wie bei Kim, dazu Kopf und Arme der Läuferin. Die Mütze steckt im Modell.
  // zier mit Minus = Beine und Arme ein Stück vom Körper weg (sonst stehen die Stiefel ineinander und das Holster steckt im Arm).
  // kopf = so weit (Bogenmaß) hebt sie im Stehen den Kopf: In der Aufnahme schaut sie nach unten, dann verdeckt der Schirm die Augen.
  svea4_dienst: { bew: 'bewegungen_svea', gross: 1.865, hell: 1.0, tempo: [1.44, 2.58], zier: { bein: -0.05, arm: -0.055 }, kopf: 0.18 } };
const ZIER_G = new THREE.Quaternion(), ZIER_P = new THREE.Quaternion(), ZIER_D = new THREE.Quaternion(), ZIER_A = new THREE.Vector3();
const EXTRA = ['LeftUpLeg', 'RightUpLeg', 'LeftArm', 'RightArm', 'Neck', 'Head'];       // diese Knochen drehen zier und kopf zusätzlich zur Aufnahme
const NEUER_KIM = Object.keys(MESHY), HELLER_KIM = 1.12, LIEG_HOCH_KIM = 0.08;
const HELLER_MENSCH = 1.15;
const UMSEHEN = [9, 24];            // wer herumsteht, sieht sich alle 9 bis 24 Sekunden einmal um
const SCHLEIFEN = ['stehen', 'gehen', 'laufen', 'zielen', 'sitzen'];      // diese Bewegungen laufen im Kreis, alle anderen genau einmal
const WAFFE_ORT = [-0.045, 0.03, 0.0];   // wo der Griff der Pistole in der rechten Hand liegt, gemessen vom ersten Finger-Gelenk: zurück zum Handgelenk, in die Handfläche hinein, zum Daumen hin (Meter)
const WAFFE_DA = { ziehen: [1.0, 99], zielen: [0, 99], wegstecken: [0, 2.0] };      // in welchen Sekunden einer Bewegung die Pistole in der Hand ist

// Zusätzliche Bewegungen, die es nur für manche Gerüste gibt: 'fallen' = nach vorn zu Boden gehen (wer bei einer Verfolgung gestoßen wird)
const ZUSATZ = { mann: 'bewegungen_mann_plus' };
const lader = new GLTFLoader(), lager = {};
// Eine Datei laden. Klappt es nicht (schlechtes Netz), noch bis zu dreimal versuchen; danach vergessen wir den Fehlschlag,
// damit ein späterer Aufruf es wieder probieren kann (sonst bliebe die Figur für immer ein Klotz).
const hole = datei => lager[datei] || (lager[datei] = new Promise((ok, nein) => {
  let versuch = 0;
  const los = () => lader.load(`assets/modelle/${datei}.glb`, g => { if (!datei.startsWith('bewegungen')) fingerTeilen(g.scene); ok(g); }, undefined, f => {
    if (++versuch <= 3) setTimeout(los, [2000, 6000, 15000][versuch - 1]);
    else { delete lager[datei]; nein(f); }
  });
  los();
}));

// Die Dienstpistole für die Hand: ein Umriss von der Seite (Schlitten, schräger Griff, Abzugsbügel), 2,8 cm dick ausgestanzt.
// Lauf zeigt nach +x, oben ist +z, der Nullpunkt liegt mitten im Griff – dort, wo die Hand zufasst. Sie ist nur zu sehen, solange die Waffe gezogen ist.
function pistole() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#17191d', roughness: 0.45, metalness: 0.5 });
  const u = new THREE.Shape([[-0.052, 0.058], [0.128, 0.058], [0.128, 0.03], [0.062, 0.03], [0.062, 0.022], [0.05, 0.004], [0.022, 0.0], [0.016, 0.022], [0.006, -0.058], [-0.03, -0.062], [-0.046, 0.016], [-0.056, 0.03]].map(p => new THREE.Vector2(p[0], p[1])));
  u.holes.push(new THREE.Path([[0.022, 0.024], [0.054, 0.024], [0.045, 0.009], [0.026, 0.006]].map(p => new THREE.Vector2(p[0], p[1]))));
  const form = new THREE.ExtrudeGeometry(u, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 });
  form.translate(0, 0, -0.014); form.rotateX(Math.PI / 2);
  const k = new THREE.Mesh(form, m); k.castShadow = true; g.add(k);
  g.visible = false; return g;
}

// Tauscht die Kisten-Figur in "gruppe" gegen das Modell aus, sobald es geladen ist. Klappt das Laden nicht, bleibt die Kisten-Figur.
// datei = welche Figur ('polizist' = Kim, 'otto', 'thomsen' …), art = welches Gerüst: 'polizei', 'frau' oder 'mann'
const WESTE = [0.205, 0.165];      // Schutzweste: halbe Breite und halbe Tiefe in Metern
let schriftBild = null;
function polizeiSchrift() {       // weiße Schrift POLIZEI als Bild (einmal gemalt, für alle Westen)
  if (schriftBild) return schriftBild;
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.font = 'bold 54px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 128, 39, 248);
  schriftBild = new THREE.CanvasTexture(c); schriftBild.colorSpace = THREE.SRGBColorSpace; return schriftBild;
}
// stoff = 'schlafanzug': Kims Zivil-Kleidung wird als gestreifter Schlafanzug gemalt, die Schuhe als dunkle Hausschuhe
// Zurück kommt ein Versprechen: true = die neue Figur ist zu sehen, false = hat nicht geklappt oder ist schon überholt.
const MUETZE = [0.114, 0.165, 0.0];       // Wollmütze: Halbmesser, so hoch über dem Kopf-Gelenk, so weit nach vorn (Meter bei einer Figur von 1,80 m)
export function ladePolizist(gruppe, datei = 'polizist', art = 'polizei', haltung = null, rucksack = null, stoff = null, muetze = null, toenen = null) {
  // Jede Figur merkt sich, welches Laden das neueste ist. Kommt ein älteres später an (z. B. die Uniform vom Spielstart nach dem Schlafanzug),
  // wird es weggeworfen – sonst gewinnt die Datei, die zufällig zuletzt fertig wird.
  const nr = (gruppe.userData.ladeNr || 0) + 1; gruppe.userData.ladeNr = nr;
  const eigen = (MESHY[datei] || {}).bew ? MESHY[datei] : null;       // Figur mit eigenem Gerüst und eigenen Bewegungen (von Meshy geriggt)
  return Promise.all([hole(datei), hole(eigen ? eigen.bew : 'bewegungen_' + art), ZUSATZ[art] ? hole(ZUSATZ[art]).catch(() => null) : null]).then(([gltf, bew, plus]) => {
    if (gruppe.userData.ladeNr !== nr) return false;       // inzwischen wurde schon etwas anderes bestellt
    const modell = kopiere(gltf.scene), polizei = art === 'polizei';
    let hoch = MODELL_HOCH, gross = GROSS;
    if (!polizei) { const kasten = new THREE.Box3().setFromObject(modell); hoch = kasten.max.y - kasten.min.y; gross = hoch * MENSCH_MAL; }
    if (eigen) { modell.updateMatrixWorld(true); const kasten = new THREE.Box3().setFromObject(modell, true); hoch = kasten.max.y - kasten.min.y; gross = eigen.gross; }       // genau messen (mit Gerüst), dann auf die gewünschte Größe bringen
    modell.scale.multiplyScalar(gross / hoch * ((MESHY[datei] || {}).mal || 1));
    gruppe.userData.zier = (MESHY[datei] || {}).zier || null; gruppe.userData.kopf = (MESHY[datei] || {}).kopf || 0;
    modell.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
      o.material = o.material.clone(); o.material.color.multiplyScalar(MESHY[datei] ? MESHY[datei].hell || HELLER_KIM : polizei ? HELLER : HELLER_MENSCH);
      // Einzelne Teile umfärben (look.toenen = { ponytail: '#c8502a' }): der Name des Materials entscheidet, die Farbe wird über das Bild gelegt
      if (toenen) for (const [teil, farbe] of Object.entries(toenen)) if (o.material.name.toLowerCase().includes(teil)) { if (farbe[0] === '=') neuFaerben(o.material, farbe.slice(1)); else o.material.color.multiply(new THREE.Color(farbe)); }
      if (o.material.transparent) { o.material.transparent = false; o.material.alphaTest = 0.3; o.material.depthWrite = true; o.material.side = THREE.DoubleSide; } });      // Haare und Brauen: hart ausschneiden, sonst flimmern sie
    for (const kind of [...gruppe.children]) gruppe.remove(kind);
    gruppe.add(modell); gruppe.userData.sohle = null;
    // Wer nicht im Bild ist, wird nicht gemalt (seit 29.12.2026). Dafür bekommt jede Figur eine großzügige unsichtbare Kugel (FIGUR_KUGEL), in die sie auch liegend passt.
    gruppe.updateWorldMatrix(true, true); const zuG = gruppe.matrixWorld.clone().invert();
    const haeute = [], mass = new THREE.Vector3(); let lang = 0;
    modell.traverse(o => { if (!o.isSkinnedMesh) return; haeute.push({ netz: o, mass: 1 }); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(mass); lang = Math.max(lang, mass.x, mass.y, mass.z); const zurueck = zuG.clone().multiply(o.matrixWorld).invert(); o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), FIGUR_KUGEL).applyMatrix4(zurueck); o.frustumCulled = true; });
    for (const h of haeute) h.mass = 1.8 / lang;       // so viele Meter ist eine Einheit im Modell (an der Form gemessen, denn bei Svea sagen die Gelenke etwas anderes)
    gruppe.userData.haeute = haeute;       // für die ferne Fassung (fern.js)
    // Rucksack: ein Kasten mit Trägern, der am Rücken festhängt (am Knochen der Brust, damit er jede Bewegung mitmacht)
    // Schutzweste der Kollegen: ein dunkler Mantel um die Brust mit der Schrift POLIZEI vorn und hinten (hängt wie der Rucksack am Brust-Knochen)
    if (rucksack === 'weste') { let brust; modell.traverse(o => { if (o.isBone && /Spine2$/.test(o.name)) brust = o; });
      const weste = new THREE.Group(), stoff = new THREE.MeshStandardMaterial({ color: '#141a2c', roughness: 0.85 });
      const mantel = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.93, 0.36, 20), stoff); mantel.scale.set(WESTE[0], 1, WESTE[1]);
      const kragen = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1, 0.07, 20), stoff); kragen.scale.set(WESTE[0], 1, WESTE[1]); kragen.position.y = 0.215;
      weste.add(mantel, kragen);
      const schrift = new THREE.MeshBasicMaterial({ map: polizeiSchrift(), transparent: true, alphaTest: 0.4 });
      const hinten = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.056), schrift); hinten.position.set(0, 0.07, -WESTE[1] - 0.003); hinten.rotation.y = Math.PI;
      const vorn = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.034), schrift); vorn.position.set(0.085, 0.09, WESTE[1] - 0.006); vorn.rotation.x = -0.04;
      const funk = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.1, 0.035), new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.6 })); funk.position.set(-0.1, 0.06, WESTE[1] - 0.004);
      weste.add(hinten, vorn, funk); weste.traverse(o => { o.castShadow = true; });
      gruppe.add(weste); gruppe.userData.sackOffen = brust; gruppe.userData.sack = weste; gruppe.userData.sackOrt = [0.02, -0.012]; }
    else if (rucksack) { let brust; modell.traverse(o => { if (o.isBone && /Spine2$/.test(o.name)) brust = o; });
      const m = new THREE.MeshStandardMaterial({ color: rucksack, roughness: 0.9 }), sack = new THREE.Group();
      const koerper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.15), m), fach = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.05), m);
      fach.position.set(0, -0.08, -0.09); sack.add(koerper, fach);
      for (const x of [-0.11, 0.11]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.3), m); t.position.set(x, 0.03, 0.13); sack.add(t); }
      sack.traverse(o => { o.castShadow = true; });
      gruppe.add(sack); gruppe.userData.sackOffen = brust; gruppe.userData.sack = sack; }      // angehängt wird er im ersten Bild, wenn die Figur schon richtig steht
    // Wollmütze (Rico an Tag 3): eine halbe Kugel mit Bündchen, hängt am Kopf-Knochen und macht jede Bewegung mit
    if (muetze) { let kopf; modell.traverse(o => { if (o.isBone && /Head$/.test(o.name)) kopf = o; });
      const m = new THREE.MeshStandardMaterial({ color: muetze, roughness: 0.95 }), hut = new THREE.Group();
      const kappe = new THREE.Mesh(new THREE.SphereGeometry(MUETZE[0], 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), m); kappe.scale.set(1, 1.08, 1.12);
      const rand = new THREE.Mesh(new THREE.CylinderGeometry(MUETZE[0] * 1.03, MUETZE[0] * 1.03, 0.045, 18), m); rand.scale.set(1, 1, 1.12); rand.position.y = -0.012;
      const bommel = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), m); bommel.position.y = MUETZE[0] * 1.08 + 0.015;
      hut.add(kappe, rand, bommel);
      hut.traverse(o => { o.castShadow = true; });
      if (kopf) { gruppe.add(hut); gruppe.userData.hutOffen = kopf; gruppe.userData.hut = hut; } }
    gruppe.userData.liegHoch = NEUER_KIM.includes(datei) ? LIEG_HOCH_KIM : 0;       // die neuen Kim-Figuren haben einen tieferen Brustkorb: im Bett etwas höher liegen, sonst versinkt der Kopf im Kissen
    // Die Hüfte wandert in den Aufnahmen auf und ab. Wie weit, hängt von der Größe der Figur ab: auf diese Figur umrechnen.
    let huefte, vorbild; modell.traverse(o => { if (o.isBone && /Hips$/.test(o.name)) huefte = o; }); bew.scene.traverse(o => { if (/Hips$/.test(o.name)) vorbild = o; });
    const mal = polizei || eigen ? 1 : huefte.position.length() / vorbild.position.length();
    const mixer = new THREE.AnimationMixer(modell), teile = {};
    for (const vorlage of bew.animations.concat(plus ? plus.animations : [])) {
      const clip = vorlage.clone(); if (mal !== 1) for (const s of clip.tracks) if (s.name.endsWith('.position')) for (let i = 0; i < s.values.length; i++) s.values[i] *= mal;
      const a = mixer.clipAction(clip), name = clip.name, kreis = SCHLEIFEN.includes(name);
      if (!kreis) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      a.play(); a.setEffectiveWeight(0); if (!kreis) a.paused = true;
      if (name === 'stehen') a.time = Math.random() * clip.duration;       // jeder fängt an einer anderen Stelle an, sonst atmen alle im Gleichtakt
      teile[name] = { a, stark: 0, lang: clip.duration };
    }
    // Die Pistole hängt an der rechten Hand: Lauf in Richtung der Finger, Oberseite zur Daumen-Seite
    let haut; modell.traverse(o => { if (o.isSkinnedMesh && !haut) haut = o; });
    const knochen = n => haut.skeleton.bones.findIndex(b => b.name.replace(/^mixamorig\d*:?_?/, '') === n), ih = knochen('RightHand');
    let waffe = null;
    if (polizei && !eigen && ih >= 0) { const sk = haut.skeleton, ruhe = i => new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert());
      // Die Handfläche liegt vor dem ersten Finger-Gelenk (das Hand-Gelenk selbst sitzt bei dieser Figur neben dem Arm und taugt nicht zum Messen).
      const hand = ruhe(ih), f1 = ruhe(knochen('RightFinger1')), f3 = ruhe(knochen('RightFinger3')), x = f3.clone().sub(f1).normalize();
      const z = new THREE.Vector3(0, 0, 1); z.addScaledVector(x, -z.dot(x)).normalize(); const y = z.clone().cross(x).normalize();
      const einheit = hand.y > 10 ? 100 : 1, ort = f1.clone().addScaledVector(x, WAFFE_ORT[0] * einheit).addScaledVector(y, WAFFE_ORT[1] * einheit).addScaledVector(z, WAFFE_ORT[2] * einheit);
      const soll = new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(einheit, einheit, einheit)).setPosition(ort);
      waffe = pistole(); waffe.matrix.copy(sk.boneInverses[ih].clone().multiply(soll)); waffe.matrixAutoUpdate = false; sk.bones[ih].add(waffe); }
    if (stoff === 'frottee' || stoff === 'sport') frottee(modell, stoff);
    if (stoff === 'schlafanzug' || stoff === 'bademantel') umbemalen(modell, stoff);
    if (gruppe.userData.ding) { gruppe.add(gruppe.userData.ding); }       // was die Figur gerade in der Hand hält, bleibt in der Hand
    if (!polizei && teile.stehen) aufDenBoden(gruppe, modell, mixer, teile, datei);
    const gesicht = gesichtEinrichten(gruppe, modell, datei);
    gruppe.userData = { ...gruppe.userData, mixer, teile, waffe, gesicht, haende: null, laufArt: LAUF_ART[datei] || null, takt: eigen ? null : TAKT.gehen[art] || null, phase: Math.random() * 2, tempoGeh: eigen ? eigen.tempo[0] : art === 'frau' ? TEMPO_GEHEN_FRAU : TEMPO_GEHEN, tempoLauf: eigen ? eigen.tempo[1] : TEMPO_LAUFEN, einmal: null, haltung, warten: UMSEHEN[0] * Math.random() + 3, al: null, bl: null, kn: null, hueftY: null };
    teile[haltung || 'stehen'].stark = 1;
    return true;
  }).catch(() => false);
}
// Die Menschen aus MakeHuman steckten mit den Schuhen 4 bis 7 cm im Boden (die Aufnahmen kennen nur die Fußknochen, nicht die Sohle).
// Deshalb: einmal hinstellen, den tiefsten Punkt der Schuhe suchen und die Figur um so viel anheben. Gehen und Laufen sitzen etwas anders
// als Stehen, also für jede Bewegung einzeln messen. Je Datei wird nur einmal gemessen.
const SOHLE = {};
const SOHLE_PROBEN = { stehen: 1, gehen: 10, laufen: 10, sitzen: 1 };       // so viele Augenblicke werden je Bewegung angesehen (sitzen = auf dem Boden, dort zählt der ganze Körper)
function aufDenBoden(gruppe, modell, mixer, teile, datei) {
  if (!SOHLE[datei]) {
    const S = SOHLE[datei] = {}, p = new THREE.Vector3(); let schuhe = null;
    gruppe.updateWorldMatrix(true, true); const zurueck = gruppe.matrixWorld.clone().invert();
    const hoehe = (o, i) => o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld).applyMatrix4(zurueck).y;
    for (const [name, zahl] of Object.entries(SOHLE_PROBEN)) { const t = teile[name]; if (!t) continue;
      const merk = t.a.time, tiefen = []; t.a.setEffectiveWeight(1);
      for (let n = 0; n < zahl; n++) { if (zahl > 1) t.a.time = t.lang * n / zahl; mixer.update(0); gruppe.updateWorldMatrix(true, true);
        if (!schuhe) { schuhe = []; const alle = [];      // beim ersten Mal alles ansehen und nur die Punkte ganz unten merken
          modell.traverse(o => { if (o.isSkinnedMesh) for (let e = 0; e < o.geometry.attributes.position.count; e += 3) alle.push([o, e, hoehe(o, e)]); });
          const unten = alle.reduce((m, a) => Math.min(m, a[2]), Infinity); schuhe = alle.filter(a => a[2] < unten + 0.09); if (schuhe.length > 600) { const s = Math.ceil(schuhe.length / 600); schuhe = schuhe.filter((_, k) => k % s === 0); } }
        if (name === 'sitzen') { let tief = Infinity; modell.traverse(o => { if (o.isSkinnedMesh) for (let e = 0; e < o.geometry.attributes.position.count; e += 5) tief = Math.min(tief, hoehe(o, e)); }); tiefen.push(tief); continue; }
        tiefen.push(schuhe.reduce((m, [o, e]) => Math.min(m, hoehe(o, e)), Infinity)); }
      t.a.setEffectiveWeight(0); t.a.time = merk; tiefen.sort((a, b) => a - b);
      const tief = name === 'gehen' ? tiefen[zahl >> 1] : tiefen[0];       // beim Gehen ist immer ein Fuß am Boden (mittlerer Wert), beim Laufen nur der tiefste Augenblick
      S[name] = Number.isFinite(tief) && Math.abs(tief) < 0.15 ? tief : 0; }
  }
  gruppe.userData.sohle = SOHLE[datei]; gruppe.userData.koerper = modell; modell.position.y -= SOHLE[datei].stehen; gruppe.userData.sohleNull = modell.position.y;
}
// Eine Bewegung genau einmal spielen ('umsehen', 'ziehen', 'wegstecken', 'aufstehen'). halten = danach in der letzten Haltung bleiben, bis etwas anderes kommt.
// dann = Haltung, die danach gilt (zum Beispiel null nach 'aufstehen'). Gibt zurück, wie viele Sekunden die Bewegung dauert (0 = Figur hat keine solche).
// mal = so viel schneller als in der Aufnahme (2 = doppelt so schnell)
export function polizistSpiele(gruppe, name, { halten = false, dann, mal = 1 } = {}) {
  const u = gruppe.userData, t = u.teile && u.teile[name]; if (!t) return 0;
  t.a.reset(); t.a.paused = false; t.a.setEffectiveWeight(t.stark); t.a.timeScale = mal;
  if (dann === null) gruppe.userData.haltung = null;
  u.einmal = { name, halten, dann }; return t.lang;
}
// Feste Haltung statt "stehen": 'sitzen', 'zielen' oder null
export function polizistHaltung(gruppe, name) { gruppe.userData.haltung = name; }

// ---------------------------------------------------------------------------------------------
// Auf einem Stuhl sitzen und arbeiten. Dafür gibt es keine Aufnahme – das Spiel biegt die Figur selbst zurecht:
// Es nimmt die Bewegung "stehen" (damit sie weiter atmet), setzt die Hüfte auf den Stuhl und richtet dann Glied für Glied aus
// (Oberschenkel nach vorn, Unterschenkel nach unten, Unterarme zur Tastatur). Das geht für jedes Gerüst gleich.
//   art: 'tippen' = am Rechner schreiben, ab und zu zur Maus greifen und auf den Bildschirm schauen
//        'lesen'  = Unterarme auf dem Tisch, Blick nach unten auf ein Blatt, manchmal umblättern
//        'ruhe'   = Hände auf den Oberschenkeln, zurückgelehnt (Pause, Wartebereich)
// ---------------------------------------------------------------------------------------------
const SITZ_HOCH = 0.6;              // so hoch über dem Boden ist die Hüfte, wenn jemand auf einem Stuhl sitzt (Meter)
const FUSS_HOCH = 0.1;               // so hoch über dem Boden sitzt das Fußgelenk, wenn der Schuh auf dem Boden steht
const SITZ_TEMPO = 2.2;             // so schnell setzt man sich hin und steht wieder auf (größer = schneller)
const SITZ_LEHNEN = 0.5;            // so weit (Bogenmaß) lehnt man sich beim Hinsetzen und Aufstehen nach vorn
const SITZ_ZIEL = new THREE.Vector3(), SITZ_HUEFTE = new THREE.Vector3(), SITZ_FUSS = new THREE.Vector3(), SITZ_KNIE = new THREE.Vector3();       // Merkzettel zum Rechnen
const TIPP_TAKT = 11;               // so schnell hüpfen die Hände beim Tippen
// zurueck = so weit hinter der Stelle der Figur sitzt die Hüfte (auf einer Bettkante: weit, damit die Füße vor dem Bett stehen)
export function polizistSitz(gruppe, art, hoch, zurueck) { const u = gruppe.userData; u.sitzSoll = art || null; if (art) { u.sitzArt = art; u.sitzHoch = hoch || SITZ_HOCH; u.sitzZurueck = zurueck != null ? zurueck : 0.04; } }
// Wohin der Kopf schauen soll (Winkel in der Welt) – oder null für geradeaus
export function polizistBlick(gruppe, winkel) { gruppe.userData.blickZu = winkel; }

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _p = new THREE.Quaternion(), HOCH = new THREE.Vector3(0, 1, 0);
// Einen Knochen so drehen, dass er auf sein Kind zu in die Richtung "ziel" zeigt (k = wie stark, 0 bis 1)
function richte(kn, kind, ziel, k) {
  kn.getWorldPosition(_a); kind.getWorldPosition(_b); _b.sub(_a).normalize();
  _q.setFromUnitVectors(_b, ziel); dreheWelt(kn, _q, k);
}
// Einen Knochen um eine Achse in der Welt drehen
function dreheWelt(kn, q, k = 1) {
  kn.getWorldQuaternion(_w); _w.premultiply(q); kn.parent.getWorldQuaternion(_p); _w.premultiply(_p.invert());
  kn.quaternion.slerp(_w, k); kn.updateMatrixWorld(true);
}
// Die Arme von Hand stellen (dafür gibt es keine Aufnahmen): 'hoch' = Hände hoch (aufgegeben), 'stoss' = beide Arme nach vorn (jemanden stoßen),
// 'griff' = die rechte Hand greift nach vorn (festhalten). null = wieder normal. Der Rest des Körpers macht weiter, was er gerade tut.
const ARM_TEMPO = 9;
const REGEL_WINK = 4.6, REGEL_WECHSEL = 0.55;       // Verkehr regeln: so schnell winkt die linke Hand · so oft zeigt die Kelle zur Seite
export function polizistArme(gruppe, art) { const u = gruppe.userData; u.armSoll = art || null; if (art) u.armArt = art; }
function knochenVon(gruppe, u) { if (!u.kn) { u.kn = {}; gruppe.traverse(o => { if (o.isBone) u.kn[o.name.replace(/^mixamorig\d*:?_?/, '')] = o; }); u.sitzT = Math.random() * 30; } return u.kn; }
function armPose(gruppe, u, k) {
  const K = knochenVon(gruppe, u), dreh = gruppe.rotation.y, art = u.armArt, R = (x, y, z) => _z.set(x, y, z).normalize().applyAxisAngle(HOCH, dreh);
  gruppe.updateMatrixWorld(true);
  // Stoßen und Zupacken macht der ganze Körper mit. Wer dabei noch rennt (danebengegriffen), beugt nur den Oberkörper vor.
  if ((art === 'stoss' || art === 'griff') && K.Spine && K.LeftFoot) { const steht = u.standK || 0;
    if (steht > 0.02) ausfall(gruppe, K, k * steht, art === 'stoss' ? 0.5 : 0.36, art === 'stoss' ? 0.16 : 0.1, art === 'stoss' ? 0.42 : 0.3);
    if (steht < 0.98) { _q.setFromAxisAngle(R(1, 0, 0), 0.25 * k * (1 - steht)); dreheWelt(K.Spine, _q); } }
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    const ober = K[n + 'Arm'], unter = K[n + 'ForeArm'], hand = K[n + 'Hand']; if (!ober || !unter || !hand) continue;
    if (art === 'hoch') { richte(ober, unter, R(s * 0.75, 0.75, 0.15), k); richte(unter, hand, R(s * 0.08, 1, 0.12), k); }
    else if (art === 'stoss') { richte(ober, unter, R(s * 0.22, 0.05, 1), k); richte(unter, hand, R(-s * 0.1, 0.12, 1), k); }
    else if (art === 'griff' && s < 0) { richte(ober, unter, R(s * 0.25, -0.25, 1), k); richte(unter, hand, R(-s * 0.05, 0.05, 1), k); }
    else if (art === 'regeln') {
      // Verkehr regeln: Die rechte Hand hält die Kelle hoch zu den Autos ("Halt!"), die linke winkt sie in einem Bogen zur Seite weg
      // ("Bitte wenden, hier geht es nicht weiter"). Alle paar Sekunden nimmt sie die Kelle kurz herunter und zeigt mit ihr zur Seite.
      const t = u.armT || 0, zeig = Math.max(0, Math.min(1, (Math.sin(t * REGEL_WECHSEL) - 0.55) * 4));
      if (s < 0) { richte(ober, unter, R(-0.45 - zeig * 0.6, 0.38 - zeig * 0.3, 0.8 - zeig * 0.45), k); richte(unter, hand, R(-0.12 - zeig * 0.95, 1 - zeig * 0.85, 0.28 + zeig * 0.1), k); }
      else { const a = 0.35 + 1.0 * (0.5 - 0.5 * Math.cos(t * REGEL_WINK)) * (1 - zeig);
        richte(ober, unter, R(Math.sin(a), 0.12, Math.cos(a)), k); richte(unter, hand, R(Math.sin(a + 0.35), 0.4, Math.cos(a + 0.35)), k); }
    }
  }
}
// Wo sind Unterarm und Hand gerade (in der Welt)? Für Sachen, die jemand in der Hand hält (die Kelle beim Verkehr regeln).
// seite = 'Right' oder 'Left'. Gibt false zurück, solange die Figur noch nicht geladen ist.
export function polizistHand(gruppe, seite, arm, hand) {
  const u = gruppe.userData; if (!u.teile) return false;
  const K = knochenVon(gruppe, u), a = K[seite + 'ForeArm'], h = K[seite + 'Hand']; if (!a || !h) return false;
  a.getWorldPosition(arm); h.getWorldPosition(hand); return true;
}
// Füße bleiben stehen (seit 28.12.2026): Beim Hinsetzen, Hocken und Bücken geht die Hüfte nach unten. Früher sanken die Füße dabei kurz bis zu 20 cm in den Boden.
// Jetzt merkt sich das Spiel vorher, wo jeder Fuß steht (fuesseMerken), und beugt danach das Knie so, dass der Fuß genau dort bleibt
// oder flach über den Boden an seine neue Stelle rückt (fussStellen).
const FUSS = { Left: { p: new THREE.Vector3(), q: new THREE.Quaternion() }, Right: { p: new THREE.Vector3(), q: new THREE.Quaternion() } }, FUSS_Q = new THREE.Quaternion();
function fuesseMerken(K) { for (const n of ['Left', 'Right']) if (K[n + 'Foot']) { K[n + 'Foot'].getWorldPosition(FUSS[n].p); K[n + 'Foot'].getWorldQuaternion(FUSS[n].q); } }
// So hoch über dem Boden sitzt das Fußgelenk dieser Figur im Stehen (Stiefel sind höher als Turnschuhe)
const gelenkHoch = (gruppe, n) => { const h = FUSS[n].p.y - gruppe.position.y; return h > 0.05 && h < 0.2 ? h : FUSS_HOCH; };
function fussStellen(K, n, ende, pol, k) {
  const fest = Math.min(1, k * 6), fuss = K[n + 'Foot'];
  zweiGlieder(K[n + 'UpLeg'], K[n + 'Leg'], fuss, ende.lerpVectors(FUSS[n].p, ende, k), pol, fest);
  fuss.parent.getWorldQuaternion(FUSS_Q).invert().multiply(FUSS[n].q); fuss.quaternion.slerp(FUSS_Q, fest); fuss.updateMatrixWorld(true);       // die Sohle bleibt flach
}
// Hinken: nach der Aufnahme vom Gehen das rechte Bein steif machen. last = 1, wenn das ganze Gewicht auf dem kranken Bein ist.
const HINK_FUSS = new THREE.Vector3(), HINK_POL = new THREE.Vector3(), HINK_Q = new THREE.Quaternion();
function hinkPose(gruppe, u, k) {
  const K = knochenVon(gruppe, u); if (!K.RightFoot || !K.RightToeBase || !K.Spine) return;
  const dreh = gruppe.rotation.y, R = (x, y, z) => _z.set(x, y, z).applyAxisAngle(HOCH, dreh), last = 0.5 + 0.5 * Math.cos((u.phase - 0.8) * 2 * Math.PI), H = HINKT;
  gruppe.updateMatrixWorld(true); fuesseMerken(K);
  // Hüfte sackt ein und schiebt sich über das kranke Bein, der Oberkörper kippt hinterher, der Kopf bleibt fast gerade
  K.Hips.getWorldPosition(_a); _a.y -= H.sack * last * k; _a.addScaledVector(R(-1, 0, 0), 0.03 * last * k); K.Hips.parent.worldToLocal(_a); K.Hips.position.copy(_a); K.Hips.updateMatrixWorld(true);
  _q.setFromAxisAngle(R(0, 0, 1), H.kipp * (last - 0.25) * k); dreheWelt(K.Spine, _q); _q.setFromAxisAngle(R(1, 0, 0), 0.07 * k); dreheWelt(K.Spine, _q);
  if (K.Neck) { _q.setFromAxisAngle(R(0, 0, 1), -H.kipp * 0.7 * (last - 0.25) * k); dreheWelt(K.Neck, _q); }
  // Gesunder Fuß bleibt, wo er ist. Der kranke Fuß kommt nicht so weit nach vorn und schleift fast am Boden, die Sohle bleibt flacher.
  HINK_POL.copy(R(0, 0.1, 1)); fussStellen(K, 'Left', HINK_FUSS.copy(FUSS.Left.p), HINK_POL, k);
  const steh = gruppe.position.y + HINK_HOCH * gruppe.scale.y, F = FUSS.Right;
  K.RightToeBase.getWorldPosition(_b).sub(F.p); const fussLang = _b.length(), neig = Math.asin(Math.max(-1, Math.min(1, _b.y / _b.length())));       // so steil zeigt der Fuß nach unten
  HINK_Q.setFromAxisAngle(R(1, 0, 0), (neig - HINK_FLACH) * H.flach * k); F.q.premultiply(HINK_Q); HINK_Q.setFromAxisAngle(HOCH, -H.aus * k); F.q.premultiply(HINK_Q);
  HINK_FUSS.copy(F.p).addScaledVector(R(0, 0, -1), H.nach).addScaledVector(R(-1, 0, 0), 0.03); if (HINK_FUSS.y > steh) HINK_FUSS.y = steh + (HINK_FUSS.y - steh) * H.heben;
  HINK_FUSS.y = Math.max(HINK_FUSS.y, steh + fussLang * (Math.sin(HINK_FLACH) - Math.sin(neig + (HINK_FLACH - neig) * H.flach)));       // die Fußspitze schleift, aber nicht durch den Boden
  HINK_FUSS.y += 0.026 * Math.pow(Math.max(0, Math.cos((u.phase - 0.06) * 2 * Math.PI)), 4);       // wenn er den Fuß nach vorn zieht, ist die Schuhspitze am tiefsten
  HINK_POL.copy(R(-0.25, 0.1, 1)); fussStellen(K, 'Right', HINK_FUSS, HINK_POL, k);
}
const HINK_FLACH = -0.595, HINK_HOCH = 0.155;       // gemessen bei der Figur w2, wenn sie steht: so steil zeigt der Fuß-Knochen nach unten, so hoch sitzt das Fußgelenk
function sitzPose(gruppe, u, k, dt) {
  knochenVon(gruppe, u);
  const K = u.kn, art = u.sitzArt, dreh = gruppe.rotation.y; if (!K.Hips || !K.LeftUpLeg) return;
  const t = (u.sitzT += dt), R = (x, y, z) => _z.set(x, y, z).normalize().applyAxisAngle(HOCH, dreh);       // eine Richtung, von der Figur aus gesehen: x = nach links, y = hoch, z = nach vorn
  gruppe.updateMatrixWorld(true);
  fuesseMerken(K);
  // Hüfte auf den Sitz
  K.Hips.getWorldPosition(_a); const hin = _b.set(0, u.sitzHoch, -(u.sitzZurueck != null ? u.sitzZurueck : 0.04)).applyAxisAngle(HOCH, dreh); hin.x += gruppe.position.x; hin.z += gruppe.position.z; hin.y += gruppe.position.y;
  SITZ_ZIEL.copy(hin); _a.lerp(hin, k); K.Hips.parent.worldToLocal(_a); K.Hips.position.copy(_a); K.Hips.updateMatrixWorld(true);
  // Rücken: beim Arbeiten leicht nach vorn, in der Pause zurückgelehnt. Alle paar Sekunden wechselt man ein wenig die Haltung.
  const wiege = Math.sin(t * 0.23) * 0.03, vor = art === 'ruhe' ? -0.16 : art === 'lesen' ? 0.2 : 0.07;
  richte(K.Hips, K.Spine, R(0, 1, -0.05), k); richte(K.Spine, K.Neck || K.Spine2, R(wiege, 1, vor + Math.sin(t * 0.31) * 0.025), k);
  // Unterwegs (halb gesetzt, halb aufgestanden) lehnt man sich nach vorn, sonst würde man umkippen. Der Kopf schaut dabei weiter geradeaus.
  const lehn = 4 * k * (1 - k) * SITZ_LEHNEN; if (lehn > 0.01) { _q.setFromAxisAngle(R(1, 0, 0), lehn); dreheWelt(K.Spine, _q); if (K.Neck) { _q.setFromAxisAngle(R(1, 0, 0), -lehn * 0.6); dreheWelt(K.Neck, _q); } }
  K.Hips.getWorldPosition(SITZ_HUEFTE);
  // Beine: Oberschenkel nach vorn, Unterschenkel nach unten. Ein Fuß steht etwas weiter vorn.
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    const weit = art === 'ruhe' ? (s > 0 ? 0.3 : 0.08) : (s > 0 ? 0.02 : 0.2);
    // Wie hoch das Knie sein muss, damit der Fuß genau auf dem Boden steht (lange Beine = Knie höher)
    const ob = K[n + 'UpLeg'], un = K[n + 'Leg'], fu = K[n + 'Foot'];
    ob.getWorldPosition(_a); un.getWorldPosition(_b); const langOb = _a.distanceTo(_b); SITZ_FUSS.copy(_a).sub(SITZ_HUEFTE).add(SITZ_ZIEL); const hueftY = SITZ_FUSS.y - gruppe.position.y; fu.getWorldPosition(_a); const langUn = _a.distanceTo(_b);
    const knie = gelenkHoch(gruppe, n) + langUn / Math.hypot(1, weit, 0.03), steil = Math.max(-0.4, Math.min(0.45, (knie - hueftY) / langOb));
    // Wo steht der Fuß am Ende? Von der Hüfte den Oberschenkel nach vorn, dann den Unterschenkel hinunter. Dorthin rückt er flach über den Boden.
    SITZ_FUSS.addScaledVector(R(s * 0.13, steil / Math.sqrt(1 - steil * steil) * 1.008, 1), langOb).addScaledVector(R(s * 0.03, -1, weit), langUn);
    fussStellen(K, n, SITZ_FUSS, SITZ_KNIE.copy(R(s * 0.13, 0.4, 1)), k);
  }
  // Arme
  const maus = art === 'tippen' ? Math.max(0, Math.min(1, (Math.sin(t * 0.37) - 0.72) * 9)) : 0;       // ab und zu greift die rechte Hand zur Maus
  const blatt = art === 'lesen' ? Math.max(0, Math.min(1, (Math.sin(t * 0.29) - 0.9) * 14)) : 0;       // … oder blättert um
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    const ober = K[n + 'Arm'], unter = K[n + 'ForeArm'], hand = K[n + 'Hand']; if (!ober || !unter || !hand) continue;
    if (art === 'ruhe') { richte(ober, unter, R(s * 0.2, -1, 0.1), k); richte(unter, hand, R(-s * 0.12, -0.5, 1), k); }
    else if (art === 'lesen') { richte(ober, unter, R(s * 0.3, -1, 0.42), k); richte(unter, hand, R(-s * (0.55 - (s < 0 ? blatt * 0.5 : 0)), -0.12 + (s < 0 ? blatt * 0.35 : 0), 1), k); }
    else { const m = s < 0 ? maus : 0, hupf = (1 - m) * (Math.sin(t * TIPP_TAKT + s) * 0.022 + Math.sin(t * TIPP_TAKT * 0.63 + s * 2) * 0.016);
      richte(ober, unter, R(s * (0.24 + m * 0.12), -1, 0.34 + m * 0.1), k); richte(unter, hand, R(-s * (0.3 - m * 0.42), -0.24 + hupf, 1), k); }
    // Handfläche nach unten drehen (im Stehen zeigt sie zum Körper)
    unter.getWorldPosition(_a); hand.getWorldPosition(_b); _b.sub(_a).normalize(); _q.setFromAxisAngle(_b, s * (art === 'ruhe' ? 1.0 : 1.3)); dreheWelt(hand, _q, k);
  }
  // Kopf: beim Tippen meist auf den Bildschirm, manchmal auf die Tasten; beim Lesen nach unten. Kommt jemand, schaut man hin.
  if (K.Head) {
    let seite = 0; if (u.blickZu != null) { seite = u.blickZu - dreh; while (seite > Math.PI) seite -= 2 * Math.PI; while (seite < -Math.PI) seite += 2 * Math.PI; seite = Math.max(-1.2, Math.min(1.2, seite)); }
    u.kopfSeite = (u.kopfSeite || 0) + (seite - (u.kopfSeite || 0)) * Math.min(1, dt * 4);
    const runter = (art === 'lesen' ? 0.42 : art === 'tippen' ? 0.06 + Math.max(0, Math.sin(t * 0.53) - 0.6) * 0.7 : 0.02) * (1 - Math.min(1, Math.abs(u.kopfSeite) * 2));
    const zur = art === 'ruhe' ? Math.sin(t * 0.17) * 0.25 : 0;
    _q.setFromAxisAngle(HOCH, (u.kopfSeite + zur) * 0.5); if (K.Neck) dreheWelt(K.Neck, _q, k); dreheWelt(K.Head, _q, k);
    _q.setFromAxisAngle(R(1, 0, 0), runter); dreheWelt(K.Head, _q, k);
  }
}

// ---------------------------------------------------------------------------------------------
// Drehen auf der Stelle (seit 29.12.2026): Früher drehte sich die Figur wie auf einem Teller, die Füße rutschten mit.
// Jetzt bleibt jeder Fuß stehen, bis er zu weit verdreht ist, und macht dann einen kleinen Schritt. Immer nur einer zur Zeit.
//   w = so weit (Bogenmaß) hängt der Fuß dem Körper gerade hinterher, t = wie weit ist sein Schritt (1 = steht)
// ---------------------------------------------------------------------------------------------
const DREH_AB = 0.5, DREH_MAX = 0.95, DREH_HOCH = 0.07;       // ab dieser Verdrehung ein Schritt · weiter hängt kein Fuß hinterher · so hoch hebt er sich (Meter)
const MIT_BEINEN = ['hocken', 'buecken', 'liegen', 'bauch', 'festnehmen'];       // bei diesen Handlungen stellt die Handlung selbst die Füße
const weich = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
const DREH_P = new THREE.Vector3(), DREH_POL = new THREE.Vector3();
function drehSchritt(gruppe, u, dt, frei) {
  const y = gruppe.rotation.y, D = u.dreh || (u.dreh = { y, rate: 0, Left: { w: 0, t: 1 }, Right: { w: 0, t: 1 } });
  let neu = y - D.y; while (neu > Math.PI) neu -= 2 * Math.PI; while (neu < -Math.PI) neu += 2 * Math.PI; D.y = y;
  if (Math.abs(neu) > 1.2) neu = 0;       // die Geschichte hat die Figur umgestellt: Da dreht sich niemand
  D.rate += (Math.abs(neu) / Math.max(dt, 0.001) - D.rate) * Math.min(1, dt * 14);
  const L = D.Left, F = D.Right;
  if (!frei) { for (const f of [L, F]) { f.w *= Math.max(0, 1 - dt * 10); f.t = 1; } }
  else {
    L.w -= neu; F.w -= neu;
    if (L.t >= 1 && F.t >= 1) { const a = Math.abs(L.w), b = Math.abs(F.w), m = Math.max(a, b);
      // Der Fuß auf der Seite, zu der man sich dreht, geht zuerst. Ist die Drehung zu Ende, rücken beide Füße noch ganz nach.
      if (m > DREH_AB || (D.rate < 0.4 && m > 0.06)) { const f = Math.abs(a - b) < 0.05 ? (L.w < 0 ? L : F) : a > b ? L : F; f.t = 0; } }
    const dauer = Math.max(0.15, 0.32 - D.rate * 0.04);
    for (const f of [L, F]) if (f.t < 1) { const v = weich(f.t, 0, 1); f.t = Math.min(1, f.t + dt / dauer); f.w *= f.t >= 1 ? 0 : (1 - weich(f.t, 0, 1)) / (1 - v); }
    for (const f of [L, F]) f.w = Math.max(-DREH_MAX, Math.min(DREH_MAX, f.w));
  }
  if (Math.abs(L.w) + Math.abs(F.w) < 0.004 && L.t >= 1 && F.t >= 1) return;
  const K = knochenVon(gruppe, u); if (!K.LeftFoot || !K.RightFoot || !K.Hips) return;
  gruppe.updateMatrixWorld(true); fuesseMerken(K);
  // Das Becken bleibt ein Stück bei den Füßen, Brust und Kopf drehen voraus
  const becken = (L.w + F.w) * 0.2; _q.setFromAxisAngle(HOCH, becken); dreheWelt(K.Hips, _q); if (K.Spine1 || K.Spine) { _q.setFromAxisAngle(HOCH, -becken); dreheWelt(K.Spine1 || K.Spine, _q); }
  for (const [n, f] of [['Left', L], ['Right', F]]) {
    DREH_P.copy(FUSS[n].p).sub(gruppe.position).applyAxisAngle(HOCH, f.w).add(gruppe.position); if (f.t < 1) DREH_P.y += Math.sin(f.t * Math.PI) * DREH_HOCH;
    DREH_POL.set(0, 0, 1).applyAxisAngle(HOCH, y + f.w * 0.6);
    zweiGlieder(K[n + 'UpLeg'], K[n + 'Leg'], K[n + 'Foot'], DREH_P, DREH_POL, 1);
    _q.setFromAxisAngle(HOCH, f.w).multiply(FUSS[n].q); K[n + 'Foot'].parent.getWorldQuaternion(FUSS_Q).invert().multiply(_q); K[n + 'Foot'].quaternion.copy(FUSS_Q); K[n + 'Foot'].updateMatrixWorld(true);
  }
}
// Ausfallschritt (Stoßen und Zupacken mit dem ganzen Körper): linker Fuß nach vorn, rechter Fuß drückt hinten ab, Hüfte tiefer, Oberkörper lehnt nach vorn.
function ausfall(gruppe, K, k, vor, tief, lehn) {
  const dreh = gruppe.rotation.y, V = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(HOCH, dreh);
  fuesseMerken(K);
  K.Hips.getWorldPosition(_s).add(V(0, -tief * k, vor * 0.45 * k)); K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
  _q.setFromAxisAngle(V(1, 0, 0), lehn * k); dreheWelt(K.Spine, _q); if (K.Neck) { _q.setFromAxisAngle(V(1, 0, 0), -lehn * 0.6 * k); dreheWelt(K.Neck, _q); }
  for (const [n, z, hoch, kipp] of [['Left', vor, 0, 0], ['Right', -vor * 0.75, 0.08, 0.7]]) {
    fussStellen(K, n, V(n === 'Left' ? 0.12 : -0.14, gelenkHoch(gruppe, n) + hoch, z).add(gruppe.position), V(0, 0.15, 1), k);
    if (kipp) { _q.setFromAxisAngle(V(1, 0, 0), kipp * k); dreheWelt(K[n + 'Foot'], _q); if (K[n + 'ToeBase']) { _q.setFromAxisAngle(V(1, 0, 0), -kipp * k); dreheWelt(K[n + 'ToeBase'], _q); } } }
}
// ---------------------------------------------------------------------------------------------
// Handschellen (seit 29.12.2026): art = 'hinten' (Hände auf dem Rücken), 'vorn' (vor dem Bauch) oder null (ab).
// Die Arme bleiben so, egal ob die Figur steht, geht oder auf dem Bauch liegt. Gerechnet wird deshalb vom Körper aus, nicht vom Boden.
// ---------------------------------------------------------------------------------------------
export function polizistSchellen(gruppe, art) { const u = gruppe.userData; u.schellen = art || null; if (art) u.schellenArt = art; }
const SCHELLE_R = 0.04;       // Halbmesser eines Rings (Meter)
function baueSchellen() {
  const g = new THREE.Group(), stahl = new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.28, metalness: 0.75, emissive: '#30343a' });
  const ring = new THREE.TorusGeometry(SCHELLE_R, 0.0075, 8, 20), glied = new THREE.TorusGeometry(0.013, 0.004, 6, 10);
  g.userData.teile = [new THREE.Mesh(ring, stahl), new THREE.Mesh(ring, stahl), ...[0, 1, 2].map(() => new THREE.Mesh(glied, stahl))];
  for (const t of g.userData.teile) { t.castShadow = true; g.add(t); } return g;
}
const SCH_H = new THREE.Vector3(), SCH_X = new THREE.Vector3(), SCH_Y = new THREE.Vector3(), SCH_Z = new THREE.Vector3(), SCH_ZIEL = new THREE.Vector3(), SCH_POL = new THREE.Vector3(), SCH_A = new THREE.Vector3(), SCH_B = new THREE.Vector3();
function schellenPose(gruppe, u, k) {
  const K = knochenVon(gruppe, u); if (!K.Hips || !K.Neck || !K.LeftUpLeg || !K.LeftHand) return;
  gruppe.updateMatrixWorld(true); K.Hips.getWorldPosition(SCH_H);
  SCH_Y.copy(K.Neck.getWorldPosition(SCH_A)).sub(SCH_H); const lang = SCH_Y.length(); SCH_Y.normalize();
  SCH_X.copy(K.LeftUpLeg.getWorldPosition(SCH_A)).sub(K.RightUpLeg.getWorldPosition(SCH_B)); SCH_X.addScaledVector(SCH_Y, -SCH_X.dot(SCH_Y)).normalize(); SCH_Z.crossVectors(SCH_X, SCH_Y);
  const hinten = u.schellenArt !== 'vorn', m = lang / 0.55;       // m = Größe der Figur
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    SCH_ZIEL.copy(SCH_H).addScaledVector(SCH_X, s * 0.065 * m).addScaledVector(SCH_Y, (hinten ? 0.06 : 0.02) * m).addScaledVector(SCH_Z, (hinten ? -0.2 : 0.25) * m);
    SCH_POL.copy(SCH_X).multiplyScalar(s * (hinten ? 0.9 : 0.8)).addScaledVector(SCH_Z, hinten ? -0.7 : -0.5).addScaledVector(SCH_Y, hinten ? 0 : -0.5);
    zweiGlieder(K[n + 'Arm'], K[n + 'ForeArm'], K[n + 'Hand'], SCH_ZIEL, SCH_POL, k);
  }
  if (!u.schelle) { u.schelle = baueSchellen(); gruppe.add(u.schelle); }
  if (u.schelle.parent !== gruppe) gruppe.add(u.schelle);
  u.schelle.visible = k > 0.97; if (!u.schelle.visible) return;
  // Je ein Ring ums Handgelenk, dazwischen drei Kettenglieder
  const T = u.schelle.userData.teile, orte = [];
  for (const [i, n] of [[0, 'Left'], [1, 'Right']]) { K[n + 'ForeArm'].getWorldPosition(SCH_A); K[n + 'Hand'].getWorldPosition(SCH_B); SCH_ZIEL.copy(SCH_B).sub(SCH_A).normalize(); SCH_B.addScaledVector(SCH_ZIEL, -0.015);
    const ort = gruppe.worldToLocal(SCH_B.clone()); orte.push(ort); T[i].position.copy(ort); T[i].quaternion.setFromUnitVectors(_z.set(0, 0, 1), SCH_ZIEL.applyAxisAngle(HOCH, -gruppe.rotation.y)); T[i].scale.setScalar(hinten ? 1 : 1.5); }       // die beiden mit den Händen vorn tragen dicke Jacken: Der Ring muss über den Ärmel passen
  SCH_A.copy(orte[1]).sub(orte[0]); const weit = SCH_A.length(); SCH_A.normalize();
  for (let i = 0; i < 3; i++) { const t = T[i + 2]; t.position.copy(orte[0]).lerp(orte[1], 0.5).addScaledVector(SCH_A, (i - 1) * Math.max(0.012, (weit - 2 * SCHELLE_R) / 3)); t.quaternion.setFromUnitVectors(_z.set(1, 0, 0), SCH_A); if (i % 2) t.rotateX(Math.PI / 2); }
}
// ---------------------------------------------------------------------------------------------
// Ins Auto einsteigen (seit 29.12.2026): rechter Fuß hinein, Kopf einziehen, auf den Sitz, linkes Bein nachziehen, Hände ans Lenkrad.
//   wie = { dauer, sitz: [x, y, z] der Hüfte auf dem Sitz, fuesse: [[x, y, z] links, rechts], lenkrad: [x, y, z] } – alles Punkte in der Welt. null = fertig.
// ---------------------------------------------------------------------------------------------
export function polizistEinsteigen(gruppe, wie) { gruppe.userData.ein = wie ? { ...wie, t: 0 } : null; }
function einsteigPose(gruppe, u, dt) {
  const K = knochenVon(gruppe, u), E = u.ein; if (!K.Hips || !K.LeftFoot || !K.RightArm) return;
  E.t += dt; const s = Math.min(1, E.t / E.dauer), dreh = gruppe.rotation.y, V = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(HOCH, dreh), W = p => new THREE.Vector3(...p);
  gruppe.updateMatrixWorld(true); fuesseMerken(K);
  const quer = weich(s, 0.12, 0.68), tief = weich(s, 0.2, 0.74), bogen = Math.sin(Math.PI * weich(s, 0.05, 0.95)), sitz = W(E.sitz);
  K.Hips.getWorldPosition(_s); _s.x += (sitz.x - _s.x) * quer; _s.z += (sitz.z - _s.z) * quer; _s.y += (sitz.y - _s.y) * tief; K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
  _q.setFromAxisAngle(V(1, 0, 0), bogen * 0.62 - 0.12 * weich(s, 0.7, 1)); dreheWelt(K.Spine, _q);       // vorbeugen, damit der Kopf unter dem Dach durchpasst; am Ende anlehnen
  _q.setFromAxisAngle(V(0, 0, 1), bogen * -0.22); dreheWelt(K.Spine, _q); if (K.Neck) { _q.setFromAxisAngle(V(1, 0, 0), bogen * 0.18); dreheWelt(K.Neck, _q); }
  for (const [n, i, a, b] of [['Right', 1, 0.02, 0.46], ['Left', 0, 0.5, 0.94]]) { const g = weich(s, a, b), ziel = FUSS[n].p.clone().lerp(W(E.fuesse[i]), g); ziel.y += Math.sin(g * Math.PI) * 0.2;
    zweiGlieder(K[n + 'UpLeg'], K[n + 'Leg'], K[n + 'Foot'], ziel, V(n === 'Left' ? 0.25 : -0.1, 0.5 + g, 1), Math.min(1, s * 12));
    K[n + 'Foot'].parent.getWorldQuaternion(FUSS_Q).invert().multiply(FUSS[n].q); K[n + 'Foot'].quaternion.slerp(FUSS_Q, Math.min(1, s * 12)); K[n + 'Foot'].updateMatrixWorld(true); }
  for (const [n, a, b, x] of [['Right', 0.15, 0.5, -0.14], ['Left', 0.55, 0.9, 0.14]]) zweiGlieder(K[n + 'Arm'], K[n + 'ForeArm'], K[n + 'Hand'], W(E.lenkrad).add(V(x, 0, 0)), V(x * 5, -1, -0.2), weich(s, a, b));
}

// ---------------------------------------------------------------------------------------------
// Handlungen: Was jemand gerade tut, soll man sehen – nicht nur lesen (Wunsch von Kristian, 1.12.2026).
// Dafür gibt es keine Aufnahmen. Das Spiel rechnet Arme, Beine, Rücken und Kopf selbst: Für jede Hand wird ein Ziel-Punkt
// ausgerechnet, und Oberarm und Unterarm werden so gedreht, dass die Hand genau dort ist (wie bei einem Zirkel mit Gelenk).
//   polizistTu(figur, art, wie)   art = was die Figur tut (siehe HANDLUNGEN), null = wieder normal
// Alle Höhen in "wie" sind Meter über dem Boden, alle Punkte [x, y, z] in der Welt.
// ---------------------------------------------------------------------------------------------
export const HANDLUNGEN = ['greifen', 'hocken', 'buecken', 'handy', 'telefon', 'trinken', 'essen', 'zaehne', 'duschen', 'anziehen', 'gitarre',
  'schreiben', 'zeigen', 'funken', 'abtasten', 'klopfen', 'ausweis', 'stuetzen', 'liegen', 'bauch', 'tippen', 'fegen', 'zocken', 'festnehmen'];
const TU_TEMPO = 4.5;               // so schnell geht man in eine Handlung hinein (größer = schneller)
const LIEG_KNOCHEN = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap(s => ['Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map(n => s + n))];
const BAUCH_BRUST = 0.2;             // so steil (Höhe je Meter) liegt der Rücken, wenn man flach auf dem Bauch liegt: Die Brust ist dicker als der Bauch
const TU_LANGSAM = { telefon: 2.6, duschen: 2.6, anziehen: 3 };       // hier hat der Arm einen weiten Weg, das dauert etwas länger
const GREIF_TEMPO = 3.6;             // so schnell greift man im Liegen nach dem Wecker
const LIEG_ARME = -0.04;              // so hoch (Meter, von der Hüfte aus) liegen die Hände beim Liegen
const LIEG_TEMPO = 1.6;             // hinlegen und aufrichten geht langsamer
export function polizistTu(gruppe, art, wie = {}) {
  const u = gruppe.userData;
  if (!art) { u.tuSoll = null; return; }
  u.tuSoll = art; u.tuArt = art; u.tuOpt = wie; u.tuT = 0;
  dingZeigen(gruppe, u, wie.ding || STANDARD_DING[art] || null);
}
export const polizistTutGerade = gruppe => gruppe.userData.tuSoll || null;

// Sachen in der Hand (aus einfachen Formen, nur solange sie gebraucht werden)
const STANDARD_DING = { handy: 'handy', telefon: 'handy', trinken: 'tasse', zaehne: 'zahnbuerste', gitarre: 'gitarre', schreiben: 'block', ausweis: 'ausweis', essen: 'schale', fegen: 'besen', zocken: 'controller' };
function baueDing(art) {
  const g = new THREE.Group(), M = (farbe, extra) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6, ...extra });
  const K = (b, h, t, farbe, x = 0, y = 0, z = 0, extra) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), M(farbe, extra)); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k; };
  const Z = (r, h, farbe, x = 0, y = 0, z = 0, r2 = r) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 14), M(farbe)); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k; };
  if (art === 'handy') { K(0.07, 0.008, 0.145, '#15181c'); K(0.062, 0.002, 0.13, '#3a7bd5', 0, 0.005, 0, { emissive: '#3a7bd5', emissiveIntensity: 0.9 }); }      // flach, Bildschirm oben (+y)
  else if (art === 'tasse') { Z(0.04, 0.095, '#f2f2ee'); Z(0.036, 0.004, '#4a2c17', 0, 0.045, 0); const h = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), M('#f2f2ee')); h.position.set(0.045, 0, 0); g.add(h); }
  else if (art === 'zahnbuerste') { K(0.012, 0.17, 0.012, '#2f9fd6'); K(0.012, 0.025, 0.014, '#ffffff', 0, 0.075, 0.01); }       // lang nach +y, Borsten vorn
  else if (art === 'block') { K(0.11, 0.006, 0.15, '#f4f1e6'); K(0.11, 0.008, 0.02, '#3a2f25', 0, 0.002, -0.07); }
  else if (art === 'ausweis') { K(0.09, 0.003, 0.06, '#2d5fa8'); K(0.05, 0.004, 0.03, '#d9a521', 0, 0.001, 0); }
  else if (art === 'pfeife') { Z(0.017, 0.035, '#4a2a16', 0, 0, 0, 0.02); K(0.008, 0.008, 0.1, '#1d1410', 0, -0.008, -0.05); }       // Kopf der Pfeife, Mundstück nach hinten
  else if (art === 'besen') {       // Stiel geht durch beide Hände (+y = zur linken Hand), unten der Besen
    Z(0.014, 1.42, '#8a6a42', 0, -0.25, 0);
    K(0.34, 0.06, 0.07, '#5a3d22', 0, -0.97, 0); K(0.32, 0.08, 0.05, '#c9a95a', 0, -1.03, 0);
  }
  else if (art === 'controller') { K(0.15, 0.03, 0.07, '#1b1e23'); K(0.04, 0.035, 0.09, '#1b1e23', -0.07, -0.005, 0.02); K(0.04, 0.035, 0.09, '#1b1e23', 0.07, -0.005, 0.02); K(0.02, 0.008, 0.02, '#c0392b', 0.045, 0.018, -0.005); K(0.02, 0.008, 0.02, '#3a7bd5', -0.045, 0.018, -0.005); }       // Spiel-Controller: zwei Griffe, zwei Knöpfe
  else if (art === 'schale') { Z(0.075, 0.06, '#e9e2cf', 0, 0, 0, 0.055); Z(0.068, 0.004, '#d8b56a', 0, 0.026, 0); }
  else if (art === 'gitarre') {       // Korpus vorn am Bauch, Hals nach links oben (+x, +y) – so hält man eine Gitarre
    const holz = '#c98a3a', rund = (r, x, y) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09, 20), M(holz)); k.rotation.x = Math.PI / 2; k.position.set(x, y, 0); k.castShadow = true; g.add(k); };
    rund(0.19, 0, 0); rund(0.15, 0.2, 0.12); Z(0.045, 0.092, '#2a1c10').rotation.x = Math.PI / 2;
    const hals = K(0.05, 0.56, 0.03, '#4a3320', 0.5, 0.33, 0.03); hals.rotation.z = -1.05; const kopf = K(0.075, 0.15, 0.025, '#2a1c10', 0.78, 0.49, 0.03); kopf.rotation.z = -1.05;
    // Das fertige Modell (dieselbe Gitarre wie auf dem Ständer) ersetzt die einfache Form, sobald es geladen ist
    MOD.lade('w_gitarre').then(mo => { if (!mo) return; for (const k of g.children) k.visible = false; const dreh = new THREE.Group(); dreh.rotation.z = -1.05; const n = new THREE.Mesh(mo.geo, mo.mat); n.position.y = -0.2; n.castShadow = true; dreh.add(n); g.add(dreh); });
  }
  else return null;
  g.userData.art = art; return g;
}
function dingZeigen(gruppe, u, art) {
  if (u.ding && u.ding.userData.art === art) return;
  if (u.ding) { gruppe.remove(u.ding); u.ding = null; }
  if (art) { u.ding = baueDing(art); if (u.ding) { u.ding.visible = false; gruppe.add(u.ding); } }
}

// Schlafanzug und Bademantel: Das Bild von Pulli und Jeans wird übermalt (die Falten bleiben, weil die Helligkeit erhalten bleibt).
// 'schlafanzug' = hellblau mit Streifen, 'bademantel' = weißer, flauschiger Frottee (nach dem Duschen).
const STOFF_BILD = {};
// Bademantel für den neuen Kim: Der hellblaue Schlafanzug wird weiß wie Frottee gemalt. Blau ist, was deutlich blauer als rot ist –
// Haut, Haare und die weißen Nähte bleiben, wie sie sind.
// Seit 07.12.2026 auch 'sport': derselbe Schlafanzug als dunkler Trainingsanzug (Tag 4, Joggen im Stadtpark).
// farbe = so wird der Stoff, grund und hell = wie stark die Falten durchscheinen, rauh = Körnchen im Stoff.
const UMMALEN = {
  frottee: { farbe: [248, 246, 240], grund: 0.5, hell: 0.62, rauh: 0.07 },
  sport: { farbe: [62, 72, 92], grund: 0.55, hell: 0.75, rauh: 0.02 },
};
const ummalBild = {};
function frottee(modell, art = 'frottee') {
  const u = UMMALEN[art];
  modell.traverse(o => { if (!o.isMesh || !o.material.map || !o.material.map.image) return;
    if (!ummalBild[art]) { const bild = o.material.map.image, c = document.createElement('canvas'), w = c.width = bild.width, h = c.height = bild.height, x = c.getContext('2d');
      x.drawImage(bild, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (b < r * 1.12 || b < g * 1.03) continue;
        const hell = (r * 0.3 + g * 0.59 + b * 0.11) / 255, f = (u.grund + hell * u.hell) * (1 - u.rauh + Math.random() * u.rauh);
        p[i] = Math.min(255, u.farbe[0] * f); p[i + 1] = Math.min(255, u.farbe[1] * f); p[i + 2] = Math.min(255, u.farbe[2] * f); }
      x.putImageData(d, 0, 0); ummalBild[art] = new THREE.CanvasTexture(c); ummalBild[art].colorSpace = THREE.SRGBColorSpace; ummalBild[art].flipY = o.material.map.flipY; }
    o.material.map = ummalBild[art]; o.material.roughness = 1; o.material.needsUpdate = true; });
}
// Ein Teil einer MakeHuman-Figur ganz neu färben (look.toenen = { worksuit: '=#2f6f8f' }): Anders als beim Malnehmen
// wird das Bild durch die neue Farbe ersetzt, die Falten (Helligkeit) bleiben. So tragen die Kollegen an Tag 4 Freizeitkleidung.
const neuFarbBild = {};
function neuFaerben(material, farbe) {
  const bild = material.map && material.map.image; if (!bild) { material.color.set(farbe); return; }
  const key = (bild.src || bild.currentSrc || material.name) + farbe;
  if (!neuFarbBild[key]) { const c = document.createElement('canvas'), w = c.width = bild.width || 1024, h = c.height = bild.height || 1024, x = c.getContext('2d');
    x.drawImage(bild, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data, ziel = new THREE.Color(farbe);
    let summe = 0, n = 0; for (let i = 0; i < p.length; i += 16) if (p[i + 3] > 30) { summe += p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11; n++; }
    const mitte = Math.max(20, summe / Math.max(1, n));
    for (let i = 0; i < p.length; i += 4) { const f = Math.min(1.6, (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / mitte);
      p[i] = Math.min(255, ziel.r * 255 * f); p[i + 1] = Math.min(255, ziel.g * 255 * f); p[i + 2] = Math.min(255, ziel.b * 255 * f); }
    x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = material.map.flipY; neuFarbBild[key] = t; }
  material.map = neuFarbBild[key]; material.color.setRGB(1, 1, 1).multiplyScalar(HELLER_MENSCH); material.needsUpdate = true;
}
function umbemalen(modell, art) {
  modell.traverse(o => { if (!o.isMesh) return; const n = o.material.name || '';
    if (/casualsuit/.test(n) && o.material.map && o.material.map.image) {
      if (!STOFF_BILD[art]) { const bild = o.material.map.image, c = document.createElement('canvas'), w = c.width = bild.width || 1024, h = c.height = bild.height || 1024, x = c.getContext('2d');
        x.drawImage(bild, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data, streif = Math.max(6, Math.round(w / 64));
        for (let i = 0; i < p.length; i += 4) { const hell = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, px = (i / 4) % w;
          if (art === 'bademantel') { const flausch = 0.9 + Math.random() * 0.1, f = (0.72 + hell * 0.45) * flausch;       // Frottee: weiß mit feinen Körnchen
            p[i] = Math.min(255, 246 * f); p[i + 1] = Math.min(255, 244 * f); p[i + 2] = Math.min(255, 238 * f); continue; }
          const s = Math.floor(px / streif) % 3 === 0, f = 0.55 + hell * 0.9;
          p[i] = Math.min(255, (s ? 70 : 168) * f); p[i + 1] = Math.min(255, (s ? 95 : 196) * f); p[i + 2] = Math.min(255, (s ? 150 : 228) * f); }
        x.putImageData(d, 0, 0); const t = STOFF_BILD[art] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = o.material.map.flipY; }
      o.material.map = STOFF_BILD[art]; o.material.color.setRGB(1, 1, 1); o.material.roughness = 1; o.material.needsUpdate = true; }
    if (/shoes/.test(n)) { o.material.color.set(art === 'bademantel' ? '#d8d4cc' : '#3b3f52'); }       // Hausschuhe
  });
}

// --- Rechen-Hilfen für die Handlungen
const _s = new THREE.Vector3(), _e = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3(), _ziel = new THREE.Vector3(), _ell = new THREE.Vector3(),
  _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _l = new THREE.Vector3(), _f = new THREE.Vector3(), _u2 = new THREE.Vector3();
// Zwei Glieder (Oberarm + Unterarm oder Oberschenkel + Unterschenkel) so drehen, dass das Ende (Hand, Fuß) bei "ziel" ist.
// pol = in welche Richtung der Ellbogen (das Knie) zeigen soll.
function zweiGlieder(a, b, c, ziel, pol, k) {
  a.getWorldPosition(_s); b.getWorldPosition(_e); c.getWorldPosition(_c);
  const la = _s.distanceTo(_e), lb = _e.distanceTo(_c);
  _d.copy(ziel).sub(_s); const d = Math.max(Math.abs(la - lb) + 0.02, Math.min((la + lb) * 0.995, _d.length())); _d.normalize();
  const cosA = Math.max(-1, Math.min(1, (la * la + d * d - lb * lb) / (2 * la * d))), sinA = Math.sqrt(1 - cosA * cosA);
  _n.copy(pol).addScaledVector(_d, -pol.dot(_d)); if (_n.lengthSq() < 1e-6) _n.set(0, -1, 0); _n.normalize();
  _ell.copy(_s).addScaledVector(_d, la * cosA).addScaledVector(_n, la * sinA);
  _ziel.copy(_s).addScaledVector(_d, d);
  richte(a, b, _f.copy(_ell).sub(_s).normalize(), k);
  richte(b, c, _f.copy(_ziel).sub(_ell).normalize(), k);
}
// Eine Achse (Hüfte, Rücken) so drehen, dass der Körper von der Hüfte zum Hals in Richtung "ziel" zeigt
function beuge(K, R, vor, seite, k) { if (K.Spine && (K.Neck || K.Spine2)) richte(K.Spine, K.Neck || K.Spine2, R(seite, Math.cos(vor), Math.sin(vor)), k); }
// Kopf nicken (runter > 0 = nach unten) und drehen (seite > 0 = nach links)
function kopf(K, R, runter, seite, k) { if (!K.Head) return; if (seite) { _q.setFromAxisAngle(HOCH, seite); dreheWelt(K.Head, _q, k); } if (runter) { _q.setFromAxisAngle(R(1, 0, 0), runter); dreheWelt(K.Head, _q, k); } }

// Auf dem rechten Knie, der linke Fuß steht vorn. lehn = so weit beugt sich der Rücken vor
function knien(gruppe, K, hY, k, lehn) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(HOCH, gruppe.rotation.y);
  fuesseMerken(K);
  K.Hips.getWorldPosition(_s); _s.lerp(V(0, hY * 0.52, -0.12).add(gruppe.position), k); K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
  fussStellen(K, 'Left', V(0.17, gelenkHoch(gruppe, 'Left'), 0.26).add(gruppe.position), V(0.3, 0.3, 1), k);
  fussStellen(K, 'Right', V(-0.14, gelenkHoch(gruppe, 'Right') + 0.05, -0.52).add(gruppe.position), V(-0.15, -1, 0.35), k);
  _q.setFromAxisAngle(V(1, 0, 0), 0.9 * k); dreheWelt(K.RightFoot, _q); if (K.RightToeBase) { _q.setFromAxisAngle(V(1, 0, 0), -0.9 * k); dreheWelt(K.RightToeBase, _q); }
  beuge(K, (x, y, z) => V(x, y, z).normalize(), lehn, 0, k);
}

function handlungPose(gruppe, u, k, dt) {
  const K = knochenVon(gruppe, u); if (!K.Hips || !K.RightArm || !K.Head) return;
  const art = u.tuArt, o = u.tuOpt || {}, t = (u.tuT += dt), dreh = gruppe.rotation.y;
  const R = (x, y, z) => new THREE.Vector3(x, y, z).normalize().applyAxisAngle(HOCH, dreh);
  const V = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(HOCH, dreh);                     // eine Strecke in Figur-Richtungen (ohne normalisieren)
  const P = (x, y, z) => V(x, y, z).add(gruppe.position);                                           // ein Punkt neben der Figur: x = links, y = Höhe über dem Boden, z = vorn
  const welt = p => new THREE.Vector3(p[0], p[1], p[2]);
  gruppe.updateMatrixWorld(true);
  if (u.hueftY == null && !u.sitzK) { K.Hips.getWorldPosition(_s); u.hueftY = _s.y - gruppe.position.y; }
  const hY = u.hueftY || 1.0;
  const arm = (n, ziel, pol) => { const s = n === 'Left' ? 1 : -1; if (K[n + 'Arm'] && K[n + 'ForeArm'] && K[n + 'Hand']) zweiGlieder(K[n + 'Arm'], K[n + 'ForeArm'], K[n + 'Hand'], ziel, pol || R(s * 0.7, -1, -0.35), k); };
  // Eine Hand richtig hinstellen (js/haende.js): Handfläche an die Stelle ziel, Finger nach F, Handfläche schaut nach I. Zurück kommt, wo sie wirklich ist –
  // daran wird die Sache in der Hand ausgerichtet. Hat die Figur keine Finger-Knochen (Svea), geht nur der Arm dorthin.
  const hand = (n, ziel, F, I, mehr = {}) => { const pol = mehr.pol || R(n === 'Left' ? 0.7 : -0.7, -1, -0.35);
    const h = handStellen(gruppe, u, K, n, { ziel, F, P: I, ...mehr, pol }, (stelle, gelenk, ell) => zweiGlieder(K[n + 'Arm'], K[n + 'ForeArm'], gelenk, stelle, ell, 1), k);
    if (!h) arm(n, ziel.clone().addScaledVector(F, -0.08), pol); return h; };
  // Eine Sache in eine Hand legen: vor (Meter) aus der Handfläche heraus, lang nach den Fingern, dau zum Daumen; oben = wohin ihre y-Achse zeigt, quer = ungefähr ihre x-Achse
  const lege = (h, vor, lang, dau, oben, quer) => { if (!h || !u.ding) return null; const y = oben(h).clone().normalize(), x = quer(h).clone(); x.addScaledVector(y, -x.dot(y)).normalize();
    return { ort: h.ort.clone().addScaledVector(h.P, vor).addScaledVector(h.F, lang).addScaledVector(h.D, dau), q: new THREE.Quaternion().setFromRotationMatrix(_m1.makeBasis(x, y, x.clone().cross(y))) }; };
  const kopfPunkt = (x, y, z) => { K.Head.getWorldPosition(_c); return _c.clone().add(V(x, y, z)); };
  const mund = (x, y, z) => u.gesicht ? mundOrt(u.gesicht, new THREE.Vector3()).add(V(x, y, z)) : kopfPunkt(x, y, z + 0.13);       // vor den Lippen
  const brust = (x, y, z) => { (K.Spine2 || K.Spine).getWorldPosition(_c); return _c.clone().add(V(x, y, z)); };
  const wackel = (f, a) => Math.sin(t * f) * a;
  let ding = null;       // [Hand-Seite, wie halten] für die Sache in der Hand

  if (art === 'liegen') {
    // Liegen: den ganzen Körper um die Hüfte kippen, sodass der Kopf in Richtung "kopf" zeigt und das Gesicht nach oben
    const kr = o.kopf || [0, -1]; _u2.set(kr[0], 0, kr[1]).normalize();
    _f.set(Math.sin(dreh), 0, Math.cos(dreh)); _l.crossVectors(HOCH, _f); _m1.makeBasis(_l, HOCH, _f);
    // Nach etwas greifen (Wecker): Der Arm streckt sich weich hin und kommt weich zurück, dabei dreht man sich ein wenig auf die Seite
    if (o.greif) u.greifZu = { ziel: o.greif, hand: o.hand || 'Right', seite: o.seite || 0 };
    u.greifK = hinZu(u.greifK, o.greif ? 1 : 0, dt * GREIF_TEMPO); const gk = u.greifK * u.greifK * (3 - 2 * u.greifK), G = gk ? u.greifZu : null;
    const seite = G ? G.seite * gk : 0;
    _n.set(0, 1, 0).applyAxisAngle(_u2, seite); _l.crossVectors(_u2, _n); _m2.makeBasis(_l, _u2, _n);
    _q1.setFromRotationMatrix(_m1); _q2.setFromRotationMatrix(_m2); _q2.multiply(_q1.invert());
    // Kommt man vom Sitzen (Bettkante, Sofa), legt sich erst der Rücken ab, dann werden die Beine nachgezogen und gestreckt
    if (u.steh) for (const [n, q] of Object.entries(u.steh)) { const w = /Leg|Foot|Toe/.test(n) ? Math.max(0, k - 0.3) / 0.7 : Math.min(1, k * 1.3); K[n].quaternion.slerp(q, w * w * (3 - 2 * w)); }
    dreheWelt(K.Hips, _q2, k);
    K.Hips.getWorldPosition(_s); _s.lerp(_ziel.set(o.x, (o.y || 0.66) + (u.liegHoch || 0), o.z), k); K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
    // Kopf leicht angehoben (Kissen), Arme neben dem Körper oder eine Hand zum Wecker
    _q.setFromAxisAngle(_l.clone().normalize(), -0.35); if (K.Neck) dreheWelt(K.Neck, _q, k);
    // Die Arme liegen neben dem Körper auf der Matratze (sonst stehen die Finger durch die Bettdecke)
    const oben = _n.clone(), zumKopf = _u2.clone(), mitte = K.Hips.getWorldPosition(new THREE.Vector3()), quer = K.LeftArm && K.RightArm ? K.LeftArm.getWorldPosition(new THREE.Vector3()).sub(K.RightArm.getWorldPosition(new THREE.Vector3())).normalize() : null;
    if (quer) for (const [n, s] of [['Left', 1], ['Right', -1]]) {
      const ziel = mitte.clone().addScaledVector(quer, s * 0.31).addScaledVector(zumKopf, -0.08).addScaledVector(oben, LIEG_ARME), pol = quer.clone().multiplyScalar(s).addScaledVector(oben, -0.2);
      if (G && G.hand === n) { ziel.lerp(welt(G.ziel), gk); ziel.y += Math.sin(gk * Math.PI) * 0.12; pol.lerp(oben.clone().negate().add(zumKopf), gk); }       // auf dem Weg etwas anheben, sonst ginge der Arm durch die Matratze
      arm(n, ziel, pol); }
    // Beim Aufsetzen und Hinlegen stützt sich die Hand auf die Matratze (früher tauchte sie auf dem Weg 13 cm tief hinein)
    const matte = (o.y || 0.66) + (u.liegHoch || 0) + LIEG_ARME - 0.03, stuetz = k < 1 ? THREE.MathUtils.smoothstep(k, 0.03, 0.22) : 0;
    if (stuetz) for (const n of ['Left', 'Right']) { if (!K[n + 'Arm'] || !K[n + 'ForeArm'] || !K[n + 'Hand']) continue;
      const hand = K[n + 'Hand'].getWorldPosition(new THREE.Vector3()), tief = matte - hand.y; if (tief <= 0) continue;
      const pol = K[n + 'ForeArm'].getWorldPosition(new THREE.Vector3()).sub(K[n + 'Arm'].getWorldPosition(_ziel)); hand.y += tief * stuetz;
      zweiGlieder(K[n + 'Arm'], K[n + 'ForeArm'], K[n + 'Hand'], hand, pol, 1); }
    for (const n of ['Left', 'Right']) if (K[n + 'Foot'] && K[n + 'ToeBase']) richte(K[n + 'Foot'], K[n + 'ToeBase'], _z.copy(oben).multiplyScalar(0.6).addScaledVector(zumKopf, -0.8).normalize(), k);       // die Füße liegen locker, die Zehen kippen nach vorn
    return;
  }

  if (art === 'bauch') {
    // Flach auf dem Bauch liegen (zu Boden gestoßen): der ganze Körper kippt nach vorn um, der Kopf zeigt dorthin, wohin die Figur schaute,
    // das Gesicht liegt zur Seite gedreht, die Hände liegen neben dem Kopf auf dem Boden. Keine Aufnahme – von Hand gebaut.
    _f.set(Math.sin(dreh), 0, Math.cos(dreh)); _l.crossVectors(HOCH, _f); _m1.makeBasis(_l, HOCH, _f);
    _u2.copy(_f); _n.set(0, -1, 0); const li = new THREE.Vector3().crossVectors(_u2, _n); _m2.makeBasis(li, _u2, _n);
    _q1.setFromRotationMatrix(_m1); _q2.setFromRotationMatrix(_m2); _q2.multiply(_q1.invert());
    dreheWelt(K.Hips, _q2, k);
    const by = gruppe.position.y + (o.y != null ? o.y : 0.2), hx = gruppe.position.x + _f.x * hY * 0.62, hz = gruppe.position.z + _f.z * hY * 0.62;
    // Die Hüfte sinkt nur so schnell, wie die Beine umkippen – sonst steckten die Füße unterwegs im Boden
    K.Hips.getWorldPosition(_s); const vonY = _s.y; _s.lerp(_ziel.set(hx, by, hz), k); _s.y = by + (vonY - by) * Math.cos(k * Math.PI / 2); K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
    // Brust und Beine flach auf den Boden legen (im Stehen ist der Rücken gebogen, so läge man auf der Schaukel)
    if (K.Spine && K.Neck) richte(K.Spine, K.Neck, _z.copy(_f).setY(BAUCH_BRUST).normalize(), k * k * k);
    for (const n of ['Left', 'Right']) if (K[n + 'UpLeg'] && K[n + 'Foot']) richte(K[n + 'UpLeg'], K[n + 'Foot'], _z.copy(_f).negate().setY(-0.04).normalize(), k * k * k);
    _q.setFromAxisAngle(_f, 1.15); if (K.Neck) dreheWelt(K.Neck, _q, k);       // das Gesicht zur Seite
    const vorn = _f.clone(), links = new THREE.Vector3().crossVectors(HOCH, vorn), hand = s => new THREE.Vector3(hx, by - 0.14, hz).addScaledVector(vorn, 0.78).addScaledVector(links, s * 0.34);
    k = Math.min(1, k * 2.2);       // die Hände strecken sich zuerst zum Boden und fangen den Sturz ab
    arm('Left', hand(1), links.clone().multiplyScalar(1).add(HOCH.clone().multiplyScalar(0.25)));
    arm('Right', hand(-1), links.clone().multiplyScalar(-1).add(HOCH.clone().multiplyScalar(0.25)));
    // Die Handflächen liegen flach auf dem Boden, die Finger zeigen nach vorn
    for (const n of ['Left', 'Right']) { const h = K[n + 'Hand'], finger = h && h.children.find(o => /Middle1|Finger1/.test(o.name)) || h && h.children.find(o => o.isBone); if (finger) richte(h, finger, _z.copy(vorn).setY(-0.12).normalize(), k); }
    return;
  }

  if (art === 'greifen' || art === 'klopfen' || art === 'zeigen' || art === 'ausweis') {
    // Mit einer Hand (oder beiden) nach vorn an etwas: Kaffeemaschine, Schlüsselbrett, Schrank, Tür, Tresen
    const hoch = o.hoch != null ? o.hoch : 1.0, weit = o.weit != null ? o.weit : 0.55, beide = o.beide;
    const nach = hoch < hY * 0.75 ? Math.min(0.9, (hY * 0.75 - hoch) * 1.4) : 0;       // für tiefe Stellen beugt man sich vor
    if (nach) beuge(K, R, nach, 0, k);
    if (art === 'klopfen') { arm('Right', P(-0.1, 1.45 + wackel(14, 0.04) * (Math.sin(t * 1.6) > 0 ? 1 : 0), 0.42), R(-0.6, -1, -0.2)); }
    else if (art === 'zeigen') arm('Right', P(-0.15, 1.5, 0.75), R(-0.5, -1, 0));
    else if (art === 'ausweis') { arm('Right', P(-0.08, 1.3, 0.5), R(-0.7, -1, -0.2)); ding = ['Right', 'flach']; }
    else {
      const ziel = o.punkt ? welt(o.punkt) : P(beide ? -0.17 : -0.1, hoch, weit);
      ziel.add(V(wackel(2.3, 0.025), wackel(3.1, 0.02), wackel(1.7, 0.02)));       // die Hand tut etwas (drückt, dreht, nimmt)
      arm('Right', ziel, R(-0.8, -1, -0.2));
      if (beide) arm('Left', o.punkt2 ? welt(o.punkt2) : P(0.17, hoch + wackel(2.7, 0.02), weit), R(0.8, -1, -0.2));
      if (o.ding) ding = ['Right', 'faust'];
    }
    kopf(K, R, Math.max(-0.2, Math.min(0.6, (1.5 - hoch) * 0.45)), 0, k);
  }
  else if (art === 'hocken' || art === 'buecken') {
    // In die Hocke gehen (etwas vom Boden aufheben, eine Spur ansehen) oder sich tief vorbeugen
    const tief = art === 'hocken' ? 0.52 : 0.82;
    fuesseMerken(K);
    K.Hips.getWorldPosition(_s); _s.lerp(P(0, hY * tief, art === 'hocken' ? -0.18 : -0.08), k); K.Hips.parent.worldToLocal(_s); K.Hips.position.copy(_s); K.Hips.updateMatrixWorld(true);
    for (const [n, s] of [['Left', 1], ['Right', -1]]) if (K[n + 'UpLeg'] && K[n + 'Leg'] && K[n + 'Foot'])
    {
      const hinten = art === 'hocken' && s < 0;       // in der Hocke steht der rechte Fuß weiter hinten auf dem Ballen, die Ferse ist oben
      fussStellen(K, n, P(s * 0.16, gelenkHoch(gruppe, n) + (hinten ? 0.07 : 0), art === 'hocken' ? (s > 0 ? 0.12 : -0.12) : 0.02), R(s * 0.25, 0, 1), k);
      if (hinten) { _q.setFromAxisAngle(R(1, 0, 0), 0.6 * k); dreheWelt(K[n + 'Foot'], _q); if (K[n + 'ToeBase']) { _q.setFromAxisAngle(R(1, 0, 0), -0.6 * k); dreheWelt(K[n + 'ToeBase'], _q); } }
    }
    beuge(K, R, art === 'hocken' ? 0.75 : 1.0, 0, k);
    const hoch = o.hoch != null ? o.hoch : 0.08, ziel = o.punkt ? welt(o.punkt) : P(-0.1, hoch, art === 'hocken' ? 0.48 : 0.42);
    ziel.add(V(wackel(2.1, 0.03), 0, wackel(1.4, 0.03)));
    arm('Right', ziel, R(-0.6, 0.2, -1));
    if (o.beide) arm('Left', P(0.12, hoch + 0.02, 0.45), R(0.6, 0.2, -1)); else arm('Left', P(0.2, hY * tief + 0.05, 0.3), R(0.5, -0.3, -1));       // die linke Hand stützt sich aufs Knie
    kopf(K, R, 0.45, 0, k);
    if (o.ding) ding = ['Right', 'faust'];
  }
  else if (art === 'festnehmen') {
    // Neben jemandem knien, der am Boden liegt: das rechte Knie auf dem Boden, beide Hände an seinen Handgelenken (o.punkt)
    knien(gruppe, K, hY, k, 0.72);
    const ziel = o.punkt ? welt(o.punkt) : P(0, 0.42, 0.5), quer = V(1, 0, 0);
    const zange = { krumm: [0.35, 0.42, 0.5, 0.55], daumen: [0.55, 0.2] };
    hand('Right', ziel.clone().addScaledVector(quer, -0.07 + wackel(3.1, 0.012)).add(V(0, -0.02 + wackel(4.3, 0.01), -0.02)), V(0.25, -0.75, 0.6), V(0.8, -0.35, -0.3), { ...zange, pol: R(-0.9, 0.2, -0.6) });
    hand('Left', ziel.clone().addScaledVector(quer, 0.07 + wackel(2.6, 0.012)).add(V(0, -0.02, -0.02)), V(-0.25, -0.75, 0.6), V(-0.8, -0.35, -0.3), { ...zange, pol: R(0.9, 0.2, -0.6) });
    kopf(K, R, 0.35, 0, k);
  }
  else if (art === 'handy' || art === 'schreiben') {
    // Aufs Handy schauen und tippen · etwas in den Block schreiben
    // Es liegt in der linken Hand, schräg zum Gesicht gekippt. Rechts tippt der Zeigefinger (beim Schreiben halten Daumen und Zeigefinger den Stift).
    kopf(K, R, 0.45, 0, k);
    const n = V(0, 0.72, -0.69), e = V(0, 0.69, 0.72), tipp = art === 'handy';
    const L = hand('Left', brust(0.02, -0.12, 0.3), V(-0.75, 0.42, 0.5), n, { krumm: tipp ? [0.22, 0.28, 0.32, 0.36] : [0.1, 0.1, 0.12, 0.15], daumen: [0.1, 0.1] });
    const da = L ? L.ort : brust(0.02, -0.12, 0.3), stoss = tipp ? Math.max(0, wackel(7, 0.014)) : 0;
    hand('Right', da.clone().addScaledVector(n, 0.085 - stoss).add(V(-0.075 + wackel(tipp ? 2.3 : 5, 0.012), 0, -0.01 + wackel(1.7, 0.01))), V(0.85, -0.42, 0.3), V(0.15, -0.8, 0.45), { krumm: tipp ? [0.12, 0.6, 0.72, 0.8] : [0.5, 0.55, 0.65, 0.7], daumen: [0.5, 0.25] });
    ding = L ? lege(L, tipp ? 0.016 : 0.014, 0.02, 0, () => n, () => V(1, 0, 0)) : ['Left', 'flach'];
  }
  else if (art === 'telefon' || art === 'funken') {
    // Telefonieren: Hand am Ohr. Funken: Hand am Funkgerät an der linken Schulter, Kopf leicht dorthin geneigt
    if (art === 'telefon') { const H = hand('Right', kopfPunkt(-0.125, 0.05, 0.03), V(0.12, 0.93, -0.25), V(1, 0, 0.1), { krumm: [0.3, 0.35, 0.4, 0.45], daumen: [0.35, 0.2], pol: R(-0.6, -1, 0.3) });
      ding = H ? lege(H, 0.022, 0, 0, h => h.P, () => V(0, 0.6, 0.8)) : ['Right', 'ohr']; }
    else { arm('Right', brust(0.1, 0.05, 0.13), R(-0.6, -1, 0.1)); kopf(K, R, 0.25, 0.25, k); }
  }
  else if (art === 'trinken' || art === 'essen') {
    // Tasse oder Löffel zum Mund – und wieder herunter
    const zyklus = art === 'trinken' ? 4.2 : 2.2, ph = (t % zyklus) / zyklus, amMund = Math.max(0, Math.min(1, Math.sin(ph * Math.PI) * 1.6));
    kopf(K, R, art === 'trinken' ? -0.12 * amMund : 0.25, 0, k);
    const kipp = v => art === 'trinken' ? v.applyAxisAngle(R(1, 0, 0), -0.75 * amMund) : v;       // zum Trinken kippt die Tasse zum Gesicht
    if (art === 'trinken') {
      const F = kipp(V(0.62, 0, 0.78)), I = kipp(V(0.78, 0, -0.62)), H = hand('Right', brust(-0.12, -0.2, 0.33).lerp(mund(0, -0.035, 0.045), amMund).addScaledVector(I, -0.045), F, I, { krumm: [0.5, 0.52, 0.55, 0.6], daumen: [0.75, 0.3], pol: R(-0.8, -1, 0) });
      ding = H ? lege(H, 0.045, 0.012, 0, h => h.D, h => h.P.clone().multiplyScalar(0.9).addScaledVector(h.F, -0.5)) : ['Right', 'tasse', amMund];
    } else {
      hand('Right', brust(-0.1, -0.18, 0.33).lerp(mund(-0.07, -0.02, 0.05), amMund), V(0.9, 0.05, -0.1), V(0, -0.5, -0.8), { krumm: [0.5, 0.55, 0.65, 0.7], daumen: [0.55, 0.3], pol: R(-0.8, -1, 0) });
      const H = hand('Left', brust(0.04, -0.26, 0.3), V(-0.6, 0.05, 0.8), V(0, 1, -0.05), { krumm: [0.3, 0.3, 0.32, 0.35], daumen: [0.1, 0.1] });
      ding = H ? lege(H, 0.045, 0.01, 0, () => V(0, 1, 0), () => V(1, 0, 0)) : ['Left', 'schale'];
    }
  }
  else if (art === 'zaehne') {
    // Zähne putzen: Bürste vor dem Mund hin und her, die andere Hand stützt sich ans Waschbecken
    arm('Left', P(0.2, o.hoch || 0.88, 0.42), R(0.7, -1, -0.3));
    beuge(K, R, 0.25, 0, k); kopf(K, R, 0.15, 0, k);
    const H = hand('Right', mund(-0.13 + wackel(13, 0.02), -0.008, 0.0), V(0.1, 0.95, 0.2), V(0.05, -0.2, 0.95), { krumm: [0.75, 0.8, 0.85, 0.9], daumen: [0.6, 0.5], pol: R(-0.9, -0.8, 0.1) });
    ding = H ? lege(H, 0.022, 0.01, 0.06, h => h.D, () => V(0, 1, 0)) : ['Right', 'buerste'];
  }
  else if (art === 'duschen') {
    // Haare waschen: beide Hände auf dem Kopf, kreisend; Kopf leicht nach hinten
    for (const [n, s] of [['Left', 1], ['Right', -1]]) arm(n, kopfPunkt(s * 0.09 + wackel(5 + s, 0.03), 0.15 + wackel(6, 0.02), 0.02 + wackel(4 - s, 0.03)), R(s * 1, -0.3, 0.4));
    kopf(K, R, -0.25, 0, k);
  }
  else if (art === 'anziehen') {
    // Pulli über den Kopf ziehen, dann unten glatt ziehen – immer wieder, solange die Handlung dauert
    const ph = (t % 2.6) / 2.6, hoch = ph < 0.45 ? Math.sin(ph / 0.45 * Math.PI / 2) : Math.cos((ph - 0.45) / 0.55 * Math.PI / 2);
    for (const [n, s] of [['Left', 1], ['Right', -1]]) { const oben = kopfPunkt(s * 0.12, 0.28, 0.06), unten = P(s * 0.17, hY * 0.98, 0.16); arm(n, unten.lerp(oben, hoch), R(s * 1, -0.4, 0.2)); }
    kopf(K, R, 0.2 * (1 - hoch), 0, k);
  }
  else if (art === 'zocken') {
    // Zocken: beide Hände halten den Controller vor dem Bauch, die Daumen drücken, der Blick geht geradeaus zum Fernseher
    const auf = { krumm: [0.35, 0.5, 0.6, 0.65], daumen: [0.55 + wackel(9, 0.12), 0.35] }, y = -0.22 + wackel(1.3, 0.006);
    const L = hand('Left', brust(0.085, y, 0.29), V(-0.25, 0.15, 0.95), V(-0.75, 0.6, 0), auf), H = hand('Right', brust(-0.085, y, 0.29), V(0.25, 0.15, 0.95), V(0.75, 0.6, 0), auf);
    kopf(K, R, 0.02, wackel(0.7, 0.04), k);
    ding = L && H ? { ort: L.ort.clone().add(H.ort).multiplyScalar(0.5).add(V(0, 0.03, 0.01)), q: new THREE.Quaternion().setFromAxisAngle(HOCH, dreh).multiply(_q.setFromAxisAngle(_z.set(1, 0, 0), 0.25)) } : ['Left', 'flach'];
  }
  else if (art === 'gitarre') {
    // Gitarre spielen: links greift die Hand am Hals, rechts schlägt sie die Saiten am Bauch
    // hals = Richtung des Halses, von = Mitte des Bauchs der Gitarre. Die linke Hand wandert ab und zu ein Stück am Hals entlang (anderer Griff), die Finger drücken abwechselnd.
    (K.Spine || K.Hips).getWorldPosition(_s); const von = _s.clone().add(V(0, -0.05, 0.2)), hals = V(0.717, 0.697, 0), quer = V(-0.697, 0.717, 0), griff = Math.sin(t * 0.9) > 0.2 ? 1 : 0;
    u.griffK = hinZu(u.griffK, griff, dt * 6); const g = u.griffK, fi = i => 0.62 + Math.sin(t * 1.8 + i * 2.1) * 0.08 + (i % 2 ? 0.08 : -0.05) * (g * 2 - 1);
    hand('Left', von.clone().addScaledVector(hals, 0.5 + g * 0.07).addScaledVector(quer, -0.045).add(V(0, 0, 0.0)), V(0.05, 0.25, 0.95), quer.clone().add(V(0, 0, -0.15)), { krumm: [fi(0), fi(1), fi(2), fi(3)], daumen: [0.7, 0.3], pol: R(0.7, -1, -0.2) });
    hand('Right', von.clone().addScaledVector(hals, 0.13).add(V(-0.03, 0.02 + wackel(9, 0.045), 0.1)), V(0.8, -0.5, -0.05), V(0, 0.05, -1), { krumm: [0.3, 0.34, 0.38, 0.42], daumen: [0.4, 0.2], pol: R(-0.9, 0.1, -0.3) });
    kopf(K, R, 0.35, 0.25, k); ding = ['brust', 'gitarre'];
  }
  else if (art === 'abtasten') {
    // Jemanden abtasten: beide Hände vor dem Körper, auf und ab
    const y = 1.0 + Math.sin(t * 1.3) * 0.3;
    arm('Right', P(-0.16, y, 0.48), R(-0.7, -1, -0.2)); arm('Left', P(0.16, y + 0.05, 0.48), R(0.7, -1, -0.2));
    beuge(K, R, 0.2 + (1.3 - y) * 0.3, 0, k); kopf(K, R, 0.3, 0, k);
  }
  else if (art === 'stuetzen') {
    // Jemanden stützen: der rechte Arm hält ihn unter dem Arm, der linke an der Schulter (er steht rechts neben dir)
    arm('Right', P(-0.38, 1.05, 0.05), R(-0.3, -1, -0.3)); arm('Left', P(-0.2, 1.4, 0.18), R(0.6, -1, -0.1));
  }
  else if (art === 'fegen') {
    // Fegen: der Besen schräg vor dem Körper, rechts unten, links oben – und hin und her
    const sw = Math.sin(t * 2.4) * 0.15;
    beuge(K, R, 0.3, 0, k); kopf(K, R, 0.5, 0, k);
    const re = P(-0.1 + sw, hY * 0.94, 0.36), li = P(0.02 + sw * 0.4, hY * 1.2, 0.3), stiel = li.clone().sub(re).normalize(), zu = V(1, 0, 0.15); zu.addScaledVector(stiel, -zu.dot(stiel)).normalize();
    const faust = { krumm: [0.85, 0.88, 0.9, 0.92], daumen: [0.7, 0.5] }, H = hand('Right', re.clone().addScaledVector(zu, -0.02), zu.clone().cross(stiel), zu, faust);
    hand('Left', li.clone().addScaledVector(zu, 0.02), zu.clone().cross(stiel), zu.clone().negate(), faust);
    ding = H ? { ort: H.ort.clone().addScaledVector(H.P, 0.02), q: new THREE.Quaternion().setFromUnitVectors(HOCH, li.clone().sub(H.ort.clone().addScaledVector(H.P, 0.02)).normalize()) } : ['Right', 'besen'];
  }
  else if (art === 'tippen') {
    // Im Stehen an einem Gerät tippen (Funkpult, Kasse, Fingerabdruck-Gerät)
    const hoch = o.hoch || 1.0;
    beuge(K, R, 0.15, 0, k);
    const fi = s => ({ krumm: [0, 1, 2, 3].map(i => 0.28 + Math.max(0, wackel(9 + i * 1.7 + s, 0.16))), daumen: [0.3, 0.15] });       // jeder Finger tippt in seinem eigenen Takt
    hand('Right', P(-0.1 + wackel(3, 0.02), hoch + 0.03, 0.47), V(0.12, -0.2, 1), V(0, -1, -0.2), fi(0)); hand('Left', P(0.1, hoch + 0.03, 0.47), V(-0.12, -0.2, 1), V(0, -1, -0.2), fi(0.8)); kopf(K, R, 0.45, 0, k);
  }
  // Die Sache in die Hand legen
  if (u.ding) {
    u.ding.visible = !!ding && k > 0.6;
    if (ding && ding.q) { u.ding.position.copy(gruppe.worldToLocal(ding.ort)); u.ding.quaternion.setFromAxisAngle(HOCH, -dreh).multiply(ding.q); }
    else if (ding) {
      const d = u.ding, [seite, wie, schief] = ding;
      if (seite === 'brust') { (K.Spine || K.Hips).getWorldPosition(_s); _s.add(V(0.0, -0.05, 0.2)); d.position.copy(gruppe.worldToLocal(_s)); d.rotation.set(0, 0, 0.25); }
      else {
        const h = K[seite + 'Hand'], ua = K[seite + 'ForeArm']; ua.getWorldPosition(_s); h.getWorldPosition(_e); _d.copy(_e).sub(_s).normalize();
        _c.copy(_e).addScaledVector(_d, 0.07);       // mitten in der Handfläche
        d.position.copy(gruppe.worldToLocal(_c.clone()));
        const lokal = _d.clone().applyAxisAngle(HOCH, -dreh);       // Richtung des Unterarms, von der Figur aus gesehen
        if (wie === 'tasse') d.rotation.set(-(schief || 0) * 0.9, 0, 0);
        else if (wie === 'buerste') { d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lokal); }
        else if (wie === 'ohr') { d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)); }
        else if (wie === 'flach') d.rotation.set(-0.9, 0, 0);       // schräg zum Gesicht gekippt
        else if (wie === 'schale') d.rotation.set(0, 0, 0);
        else if (wie === 'besen') {       // der Stiel zeigt von der rechten zur linken Hand
          const l = new THREE.Vector3(); K.LeftHand.getWorldPosition(l); l.sub(_c).normalize().applyAxisAngle(HOCH, -dreh);
          d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), l);
        }
        else d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lokal);
      }
    }
  }
}

// Gleichmäßig von 0 nach 1 (oder zurück). Zusammen mit der weichen Kurve k * k * (3 - 2 * k) fängt jede Bewegung sanft an und hört sanft auf.
// Früher ging es am Anfang ruckartig los: Beim Telefonieren sprang die Hand in einem einzigen Bild 20 cm weit.
const hinZu = (wert = 0, ziel, schritt) => wert < ziel ? Math.min(ziel, wert + schritt * 0.5) : Math.max(ziel, wert - schritt * 0.5);
// Jedes Bild: die passende Bewegung wählen und ein Stück weiterspielen. tempo = wie schnell die Figur gerade läuft.
export function polizistBewegen(gruppe, dt, tempo) {
  const u = gruppe.userData, T = u.teile; fernFigur(gruppe);
  if (tempo > 0.1 && u.haltung === 'zielen') u.haltung = null;                   // wer losläuft, nimmt die Waffe herunter
  if (tempo > 0.1 && u.einmal) u.einmal = null;                                   // wer losläuft, bricht ab, was er gerade tat
  if (tempo > 0.1 && u.tuSoll && u.tuSoll !== 'liegen' && u.tuSoll !== 'bauch') u.tuSoll = null;          // … auch eine Handlung
  if (u.einmal) { const t = T[u.einmal.name];
    if (t.a.time >= t.lang - (u.einmal.halten ? 0 : 0.3)) { if (!u.einmal.halten) { if (u.einmal.dann !== undefined) u.haltung = u.einmal.dann; u.einmal = null; } } }
  // Wer nur herumsteht, sieht sich ab und zu um
  if (!u.einmal && !u.haltung && !u.sitzSoll && !u.tuSoll && tempo <= 0.1 && T.umsehen && (u.warten -= dt) < 0) { u.warten = UMSEHEN[0] + Math.random() * (UMSEHEN[1] - UMSEHEN[0]); polizistSpiele(gruppe, 'umsehen'); }
  const misch = u.takt ? Math.max(0, Math.min(u.laufArt ? u.laufArt.misch : u.hinkt ? HINKT.misch : 1, (tempo - MISCH[0]) / (MISCH[1] - MISCH[0]))) : -1;       // 0 = nur gehen, 1 = nur laufen, -1 = Figur mit eigenen Bewegungen (Svea): wie bisher
  const soll = tempo > AB_LAUFEN ? 'laufen' : tempo > 0.1 ? 'gehen' : u.einmal ? u.einmal.name : (u.haltung && T[u.haltung] ? u.haltung : 'stehen');
  let summe = 0;
  for (const [name, t] of Object.entries(T)) { const ziel = misch >= 0 && tempo > 0.1 ? (name === 'gehen' ? 1 - misch : name === 'laufen' ? misch : 0) : name === soll ? 1 : 0;
    t.stark += (ziel - t.stark) * Math.min(1, dt * WECHSEL); if (t.stark < 0.001) t.stark = 0; summe += t.stark; }
  for (const t of Object.values(T)) t.a.setEffectiveWeight(summe ? t.stark / summe : 0);
  if (u.takt) {
    // Gehen und Laufen im selben Takt: phase zählt die Doppelschritte. Die Schrittlänge wächst mit dem Tempo, daraus folgt, wie oft man auftritt.
    const [zahl, vorn] = u.takt, langG = u.tempoGeh * T.gehen.lang / zahl, langL = u.tempoLauf * T.laufen.lang;
    if (tempo > 0.1) u.taktTempo = Math.max(0.45, Math.min(TAKT_MAX, tempo / (langG + (langL - langG) * misch)));
    u.phase = (u.phase + (u.taktTempo || 0.7) * dt) % 2;
    T.gehen.a.timeScale = T.laufen.a.timeScale = 0;
    // Wer hinkt, geht ungleichmäßig: kurz auf dem kranken Bein, lang auf dem gesunden. Damit die Füße dabei nicht rutschen, schwingt der Körper etwas vor und zurück.
    u.hinkK = u.hinkt ? hinZu(u.hinkK, tempo > 0.1 ? 1 : 0, dt * 6) : 0;
    const eile = u.hinkK ? u.hinkK * HINKT.eile / 2 / Math.PI * Math.sin((u.phase - 0.8) * 2 * Math.PI) : 0, ph = u.phase + eile + 2;
    if (u.hinkt && u.koerper) { u.koerperZ ??= u.koerper.position.z; u.koerper.position.z = u.koerperZ + eile * tempo / (u.taktTempo || 1) / gruppe.scale.z; }
    T.gehen.a.time = ((ph / zahl + vorn) % 1) * T.gehen.lang; T.laufen.a.time = ((ph + TAKT.laufen[1]) % 1) * T.laufen.lang;
  } else {
  T.gehen.a.timeScale = Math.max(0.6, tempo / (u.tempoGeh || TEMPO_GEHEN));
  T.laufen.a.timeScale = Math.max(0.7, Math.min(1.3, tempo / (u.tempoLauf || TEMPO_LAUFEN))); }
  // Was wir im letzten Bild selbst dazugedreht haben (zier, kopf), erst zurücknehmen: Der Mixer schreibt einen Knochen nur neu, wenn sich seine Aufnahme gerade ändert –
  // sonst käme die Drehung in jedem Bild noch einmal obendrauf.
  if (u.extra) for (const [b, q] of u.extra) b.quaternion.copy(q);
  u.mixer.update(dt); if (u.zier || u.kopf) u.extra = EXTRA.map(n => knochenVon(gruppe, u)[n]).filter(Boolean).map(b => [b, b.quaternion.clone()]);
  fingerFolgen(gruppe, u, dt); gesichtSchritt(u.gesicht, dt, u.redet, u.schlaeft);
  if (u.sohle && summe) { const w = n => u.sohle[n] == null ? 0 : T[n].stark / summe * (u.sohle.stehen - u.sohle[n]);       // Schuhe auf den Boden (siehe aufDenBoden)
    u.koerper.position.y = u.sohleNull + w('gehen') + w('laufen') + w('sitzen'); }
  // Zierlicher Stand (nur Figuren mit zier, siehe MESHY): Beine und Arme ein Stück zum Körper drehen – je mehr die Figur gerade steht, desto mehr
  if (u.zier && summe && T.stehen && T.stehen.stark / summe > 0.02 && !u.sitzK && !u.tuK) { const k = T.stehen.stark / summe;
    gruppe.getWorldQuaternion(ZIER_G); ZIER_A.set(0, 0, 1).applyQuaternion(ZIER_G);
    for (const [n, w] of [['LeftUpLeg', -u.zier.bein], ['RightUpLeg', u.zier.bein], ['LeftArm', -u.zier.arm], ['RightArm', u.zier.arm]]) { const b = knochenVon(gruppe, u)[n]; if (!b) continue;
      b.parent.getWorldQuaternion(ZIER_P); ZIER_D.setFromAxisAngle(ZIER_A, w * k); b.quaternion.premultiply(ZIER_P.clone().invert().multiply(ZIER_D).multiply(ZIER_P)); } }
  // Kopf heben (nur Figuren mit kopf, siehe MESHY): In Sveas Aufnahme vom Stehen ist der Kopf gesenkt, unter dem Schirm der Dienstmütze sähe man ihre Augen nicht
  if (u.kopf && summe && !u.sitzK && !u.tuK) { const k = T.stehen.stark / summe;
    gruppe.getWorldQuaternion(ZIER_G); ZIER_A.set(1, 0, 0).applyQuaternion(ZIER_G);
    for (const n of ['Neck', 'Head']) { const b = knochenVon(gruppe, u)[n]; if (!b) continue;
      b.parent.getWorldQuaternion(ZIER_P); ZIER_D.setFromAxisAngle(ZIER_A, -u.kopf / 2 * k); b.quaternion.premultiply(ZIER_P.clone().invert().multiply(ZIER_D).multiply(ZIER_P)); } }
  if (u.hinkK) hinkPose(gruppe, u, u.hinkK);
  // Ottos Trab: Oberkörper leicht vor und bei jedem Schritt etwas zur Seite, Arme angewinkelt
  if (u.laufArt && summe && T.laufen.stark / summe > 0.02) { const K = knochenVon(gruppe, u), A = u.laufArt, k = Math.min(1, T.laufen.stark / summe / A.misch);
    gruppe.updateMatrixWorld(true); const R = (x, y, z) => _z.set(x, y, z).applyAxisAngle(HOCH, gruppe.rotation.y);
    _q.setFromAxisAngle(R(1, 0, 0), A.lehn * k); dreheWelt(K.Spine, _q); _q.setFromAxisAngle(R(0, 0, 1), Math.cos(u.phase * 2 * Math.PI) * A.wanken * k); dreheWelt(K.Spine, _q);
    for (const n of ['Left', 'Right']) { K[n + 'Arm'].getWorldPosition(_a); K[n + 'ForeArm'].getWorldPosition(_b); _b.sub(_a).normalize(); _a.copy(R(1, 0, 0)); _a.addScaledVector(_b, -_a.dot(_b)).normalize(); _q.setFromAxisAngle(_a, -A.ellbogen * k); dreheWelt(K[n + 'ForeArm'], _q); } }
  // Drehen auf der Stelle: die Füße machen kleine Schritte (siehe drehSchritt)
  drehSchritt(gruppe, u, dt, tempo <= 0.1 && !u.sitzK && !u.sitzSoll && !u.ein && !u.knieK && !(u.tuK && MIT_BEINEN.includes(u.tuArt)));
  u.standK = hinZu(u.standK, tempo <= 0.1 ? 1 : 0, dt * 12);
  // Sitzt die Figur auf einem Stuhl (oder setzt sich gerade, oder steht auf)? Dann nach der Aufnahme die Sitz-Haltung darüberlegen.
  // Hinlegen und Aufrichten geht immer über das Sitzen: Solange man sich hinlegt, bleibt die Sitz-Haltung darunter bestehen (sonst stünde man dabei kurz auf).
  const insBett = u.tuSoll === 'liegen' && u.sitzK > 0, ausBett = !u.tuSoll && u.tuArt === 'liegen' && u.tuK > 0 && u.sitzSoll;
  u.steh = null;
  if (insBett || ausBett) { const K = knochenVon(gruppe, u); u.steh = {}; for (const n of LIEG_KNOCHEN) if (K[n]) u.steh[n] = K[n].quaternion.clone(); }
  if (insBett) { if (u.tuK > 0.985) u.sitzK = 0; }
  else if (ausBett) u.sitzK = 1;
  else u.sitzK = hinZu(u.sitzK, u.sitzSoll && tempo <= 0.1 ? 1 : 0, dt * SITZ_TEMPO * (tempo > 0.1 ? 2 : 1));
  if (u.sitzK) { const k = u.sitzK; sitzPose(gruppe, u, k * k * (3 - 2 * k), dt); }
  u.armT = (u.armT || 0) + dt;
  u.armK = (u.armK || 0) + ((u.armSoll ? 1 : 0) - (u.armK || 0)) * Math.min(1, dt * ARM_TEMPO); if (u.armK < 0.003) u.armK = 0;
  if (u.armK) armPose(gruppe, u, u.armK);
  // Eine Handlung (siehe polizistTu): weich hinein und wieder heraus
  // Wer auf dem Bauch lag, steht über das Knien auf (früher klappte er hoch wie ein Brett)
  const auf = u.tuArt === 'bauch' && !u.tuSoll && u.tuK > 0;
  u.knieK = auf ? hinZu(u.knieK, 1, dt * 5) : hinZu(u.knieK, 0, dt * (tempo > 0.1 ? 6 : 2.6)); if (u.knieK) { const K = knochenVon(gruppe, u); gruppe.updateMatrixWorld(true); if (K.LeftFoot && K.Spine) knien(gruppe, K, u.hueftY || 1, weich(u.knieK, 0, 1), 0.45); }
  const tuTempo = auf ? 2.2 : u.tuArt === 'liegen' ? LIEG_TEMPO : (u.tuOpt && u.tuOpt.tempo) || TU_LANGSAM[u.tuArt] || TU_TEMPO;
  u.tuK = hinZu(u.tuK, u.tuSoll ? 1 : 0, dt * tuTempo); if (!u.tuK) { if (u.ding && !u.tuSoll) u.ding.visible = false; }
  if (u.tuK) { const k = u.tuK; handlungPose(gruppe, u, k * k * (3 - 2 * k), dt); }
  if (u.ein) einsteigPose(gruppe, u, dt);
  u.schK = hinZu(u.schK, u.schellen ? 1 : 0, dt * 3); if (u.schK) schellenPose(gruppe, u, weich(u.schK, 0, 1)); else if (u.schelle) u.schelle.visible = false;
  if (u.hutOffen) { gruppe.updateMatrixWorld(true);                                  // die Wollmütze: auf den Kopf setzen, dann am Kopf-Knochen festmachen
    const ort = gruppe.worldToLocal(u.hutOffen.getWorldPosition(new THREE.Vector3())), k = ort.y / 1.55;
    u.hut.scale.setScalar(k); u.hut.position.set(ort.x, ort.y + MUETZE[1] * k, ort.z + MUETZE[2] * k); gruppe.updateMatrixWorld(true); u.hutOffen.attach(u.hut); u.hutOffen = null; }
  if (u.sackOffen) { gruppe.updateMatrixWorld(true);                                 // der Rucksack: so groß wie die Figur, auf Höhe der Brust, dann am Knochen festmachen
    const ort = gruppe.worldToLocal(u.sackOffen.getWorldPosition(new THREE.Vector3())), k = ort.y / 1.33;
    const [tief, hinter] = u.sackOrt || [0.06, 0.2]; u.sack.scale.setScalar(k); u.sack.position.set(ort.x, ort.y - tief * k, ort.z - hinter * k); gruppe.updateMatrixWorld(true); u.sackOffen.attach(u.sack); u.sackOffen = null; }
  if (u.waffe) { const da = WAFFE_DA[soll], t = T[soll].a.time; u.waffe.visible = !!da && t >= da[0] && t <= da[1]; }
}
