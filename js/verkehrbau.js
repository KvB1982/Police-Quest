// Blaulicht über Möwenbrück – zeichnet Verkehr und Fußgänger (die Regeln dazu stehen in verkehr.js).
// Jede Auto-Sorte ist EINE Form, die viele Male hingestellt wird ("Instanzen"). Die Fußgänger bestehen aus fünf Formen
// (Beine, Arme, Bauch, Kopf, Haare) – alle Beine aller Leute zusammen sind auch nur eine Instanzen-Form.

import * as THREE from 'three';
import * as MOD from './modelle.js';
import * as BILD from './bilder.js';
import { autoForm, AUTO_FARBEN, radForm, RAD_BREIT } from './stadtbau.js';
import { AUTOS, LEUTE } from './verkehr.js';
import { AUTO_ARTEN } from './stadtplan.js';
import { ladePolizist, polizistBewegen } from './polizist.js';
import { autoModell, autoRaeder } from './welt.js';
import { ladeFiguren, besucherMaterial, MENSCH_GROSS, OHNE_FARBE } from './marktbau.js';

// Die Fußgänger weiter weg sind die gebackenen Menschen vom Wochenmarkt (b1 … b6, je 13 Haltungen, wenige Dreiecke).
// Bild 0 bis 7 = Schritte, 8 = stehen. Erst wenn die Dateien nicht laden, bleiben es Figuren aus Kästen.
const FERN_FIG = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], FERN_STEH = 8, FERN_SCHRITTE = 8;

// Die Passanten in der Nähe sind richtige Menschen (acht ausgedachte Leute aus MakeHuman, gebaut mit tools/figur/leute.py).
// Weil so eine Figur viele Dreiecke hat, gibt es nur NAH_LEUTE davon: Wer näher als NAH_BIS Meter kommt, bekommt eine,
// wer weiter als NAH_WEG weg ist, gibt sie wieder ab. Ganz in der Ferne bleiben es die einfachen Figuren aus Kästen.
const MENSCHEN = [['p1', 'frau'], ['p2', 'mann'], ['p3', 'frau'], ['p4', 'mann'], ['p5', 'frau'], ['p6', 'mann'], ['p7', 'frau'], ['p8', 'mann']];
const NAH_LEUTE = 12, NAH_BIS = 46, NAH_WEG = 58;
// Autos im Verkehr: näher als FERN_AB Meter das große Modell, weiter weg das einfache (seit 05.12.2026, damit das Spiel flüssig bleibt)
const FERN_AB = 42, FERN_PUFFER = 8;

const ARTEN = AUTO_ARTEN.map(a => a.name);

export function baueVerkehr(verkehr) {
  const gruppe = new THREE.Group(), o = new THREE.Object3D(), f = new THREE.Color();
  // ---- Autos: erst die einfache Kisten-Form, dann das geladene Modell
  const autoMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2 });
  const sorten = ARTEN.map((name, k) => {
    const s = { im: null, fern: null, modell: false, k, raeder: null };
    const neu = (geo, mat, modell) => { if (s.im) gruppe.remove(s.im); s.im = new THREE.InstancedMesh(geo, mat, AUTOS); s.im.castShadow = true; s.im.frustumCulled = false; s.im.count = 0; s.modell = modell; gruppe.add(s.im); };
    neu(autoForm(), autoMat, false);
    MOD.lade(name).then(m => { if (m) { neu(m.geo, m.mat, true); s.raeder = m.raeder || null; if (!m.geo.boundingBox) m.geo.computeBoundingBox(); const b = m.geo.boundingBox; s.heck = { z: b.min.z, breit: (b.max.x - b.min.x) / 2, hoch: b.max.y }; } });
    // Weiter weg als FERN_AB reicht die vereinfachte Fassung (etwa 1.600 statt 6.000 Dreiecke, gleiches Bild, gleiche Lackfarbe) – das spart Rechenzeit
    MOD.ladeFern(name).then(m => { if (!m) return; s.fern = new THREE.InstancedMesh(m.geo, m.mat, AUTOS); s.fern.castShadow = true; s.fern.frustumCulled = false; s.fern.count = 0; gruppe.add(s.fern); });
    return s;
  });
  // Räder, die sich drehen: eine Form, viermal je Auto hingestellt (vor die gemalten Räder des Modells)
  const raeder = new THREE.InstancedMesh(radForm(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), AUTOS * 4);
  raeder.frustumCulled = false; raeder.count = 0; raeder.castShadow = true; gruppe.add(raeder);
  const rad4 = new THREE.Matrix4(), radQ = new THREE.Quaternion(), radE = new THREE.Euler(), radP = new THREE.Vector3(), radS = new THREE.Vector3();
  // Streifenwagen der Kollegen: Sie fahren im Verkehr mit wie alle anderen, sehen aber aus wie dein Wagen (ohne eigene Lampen, das spart Rechenzeit).
  for (const c of verkehr.autos) if (c.polizei) { c.wagen = autoModell('#f4f4f4', true, 'auto_kombi', true); c.wagen.visible = false; gruppe.add(c.wagen); }
  // Scheinwerfer-Licht auf der Straße (nur abends und nachts)
  const licht = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.4, 9).rotateX(-Math.PI / 2).translate(0, 0.07, 6.6),
    new THREE.MeshBasicMaterial({ map: BILD.schein('rgba(255,240,200,1)', 'rgba(255,240,200,0)'), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), AUTOS);
  licht.frustumCulled = false; licht.visible = false; licht.renderOrder = 2; gruppe.add(licht);
  // Rücklichter (nur abends und nachts): zwei rote Lichtflecke hinten am Auto. Wer bremst, leuchtet heller.
  // Die Form ist für ein Auto gebaut, das 2 m breit und 1 m hoch ist – jedes Auto zieht sie auf seine Maße (HECK = Maße, solange das Modell noch lädt).
  const HECK = { z: -2.3, breit: 0.95, hoch: 1.66 }, RUECK_HOCH = 0.55, RUECK_AUSSEN = 0.72;       // HECK passt zum Streifenwagen der Kollegen (seine Lampen sitzen höher)
  const fleck = x => new THREE.PlaneGeometry(0.5, 0.34).rotateY(Math.PI).translate(x, RUECK_HOCH, -0.04);
  const rueckGeo = new THREE.BufferGeometry();       // beide Flecke in einer Form: die Ecken hintereinander
  { const a = fleck(RUECK_AUSSEN).toNonIndexed(), b = fleck(-RUECK_AUSSEN).toNonIndexed();
    for (const n of ['position', 'uv']) { const A = a.attributes[n], B = b.attributes[n], alle = new Float32Array(A.array.length + B.array.length); alle.set(A.array); alle.set(B.array, A.array.length); rueckGeo.setAttribute(n, new THREE.BufferAttribute(alle, A.itemSize)); } }
  const rueck = new THREE.InstancedMesh(rueckGeo, new THREE.MeshBasicMaterial({ map: BILD.schein('rgba(255,40,30,1)', 'rgba(255,0,0,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), AUTOS);
  rueck.frustumCulled = false; rueck.visible = false; rueck.count = 0; rueck.renderOrder = 3; rueck.setColorAt(0, f.set('#ffffff')); gruppe.add(rueck);
  const heck4 = new THREE.Matrix4(), heckF = new THREE.Color();
  const rueckSetzen = (c, h, nr) => {
    heck4.makeScale(h.breit, h.hoch, 1).setPosition(0, 0, h.z); m4.multiplyMatrices(o.matrix, heck4); rueck.setMatrixAt(nr, m4);
    // bremst das Auto gerade? (es wird langsamer oder steht) – dann hell, sonst gedimmt
    const bremst = c.v < 0.3 || c.v < (c.vAlt ?? c.v) - 0.004; c.vAlt = c.v; c.brems = bremst ? 0.25 : Math.max(0, (c.brems || 0) - 1 / 60);
    rueck.setColorAt(nr, heckF.setScalar(c.brems > 0 ? 1 : 0.42));
  };

  // ---- Fußgänger
  const lam = () => new THREE.MeshLambertMaterial();
  const teil = (geo, n) => { const im = new THREE.InstancedMesh(geo, lam(), n); im.castShadow = true; im.frustumCulled = false; im.count = 0; gruppe.add(im); return im; };
  const beine = teil(new THREE.BoxGeometry(0.2, 0.8, 0.22).translate(0, -0.4, 0), LEUTE * 2), arme = teil(new THREE.BoxGeometry(0.15, 0.64, 0.17).translate(0, -0.3, 0), LEUTE * 2);
  const baeuche = teil(new THREE.BoxGeometry(0.5, 0.68, 0.3).translate(0, 1.14, 0), LEUTE), koepfe = teil(new THREE.SphereGeometry(0.19, 10, 8).translate(0, 1.68, 0), LEUTE);
  const haare = teil(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, 1.71, -0.02), LEUTE);
  const m4 = new THREE.Matrix4(), glied = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();

  // Fußgänger in der Ferne als gebackene Menschen (wie auf dem Markt)
  let fern = null;
  ladeFiguren().then(M => {
    if (!M) return;
    fern = FERN_FIG.map(name => { const mat = besucherMaterial(M[name].map);
      return M[name].bilder.map(geo => { const im = new THREE.InstancedMesh(geo, mat, LEUTE); im.setColorAt(0, f.set('#ffffff')); im.count = 0; im.frustumCulled = false; im.castShadow = true; gruppe.add(im); return im; }); });
    for (const im of [beine, arme, baeuche, koepfe, haare]) im.visible = false;
  });

  const nah = [];
  // Klappt das Laden einer Figur nicht, versuchen wir es eine halbe Minute später noch einmal.
  const ladeNah = (g, i) => ladePolizist(g, ...MENSCHEN[i % MENSCHEN.length]).catch(() => setTimeout(() => ladeNah(g, i), 30000));
  for (let i = 0; i < NAH_LEUTE; i++) { const g = new THREE.Group(); g.visible = false; gruppe.add(g); ladeNah(g, i); nah.push({ g, m: null }); }

  return {
    gruppe,
    licht(name) { licht.visible = rueck.visible = name === 'abend' || name === 'nacht'; },
    // jedes Bild: alle Autos und Leute an ihre Stelle setzen
    schritt(dt = 1 / 60, sx = 0, sz = 0) {
      const n = ARTEN.map(() => 0), nf = ARTEN.map(() => 0); let l = 0, w = 0;
      for (const c of verkehr.autos) if (c.wagen && !c.da) c.wagen.visible = false;
      for (const c of verkehr.autos) {
        if (!c.da) continue;
        const s = sorten[c.art];
        o.position.set(c.x, 0, c.z); o.rotation.set(0, c.h, 0); o.scale.set(1, 1, 1); o.updateMatrix();
        if (c.wagen) {       // Streifenwagen: ein eigenes Modell statt einer Instanz
          const weit = Math.hypot(c.x - (c.bx ?? c.x), c.z - (c.bz ?? c.z)); c.bx = c.x; c.bz = c.z; if (weit < 3) c.roll = (c.roll || 0) + weit;
          c.wagen.visible = true; c.wagen.position.set(c.x, 0, c.z); c.wagen.rotation.y = c.h; autoRaeder(c.wagen, c.roll, 0);
          if (rueck.visible) rueckSetzen(c, HECK, l); licht.setMatrixAt(l++, o.matrix); continue;
        }
        // nah das große Modell, weiter weg das einfache (mit etwas Abstand zwischen den Grenzen, damit ein Auto nicht hin und her springt)
        const weg = Math.hypot(c.x - sx, c.z - sz); if (weg < FERN_AB) c.nahBild = true; else if (weg > FERN_AB + FERN_PUFFER) c.nahBild = false;
        if (s.fern && s.modell && !c.nahBild) { s.fern.setMatrixAt(nf[c.art], o.matrix); s.fern.setColorAt(nf[c.art], f.set(AUTO_FARBEN[c.farbe])); nf[c.art]++; }
        else { s.im.setMatrixAt(n[c.art], o.matrix); s.im.setColorAt(n[c.art], f.set(AUTO_FARBEN[c.farbe])); n[c.art]++; }
        if (rueck.visible) rueckSetzen(c, s.modell && s.heck ? s.heck : HECK, l);
        licht.setMatrixAt(l++, o.matrix);
        // wie weit ist das Auto seit dem letzten Bild gerollt? (ein Sprung an eine neue Stelle zählt nicht)
        const weit = Math.hypot(c.x - (c.bx ?? c.x), c.z - (c.bz ?? c.z)); c.bx = c.x; c.bz = c.z; if (weit < 3) c.roll = (c.roll || 0) + weit;
        const R = s.raeder;
        if (R) for (const [seite, z] of [[1, R.vorn], [-1, R.vorn], [1, R.hinten], [-1, R.hinten]]) {
          const r = R.r * 1.03;
          rad4.compose(radP.set(seite * (R.x - RAD_BREIT / 2 - 0.02), r, z), radQ.setFromEuler(radE.set(c.roll / R.r, 0, 0)), radS.set(RAD_BREIT, r, r));
          m4.multiplyMatrices(o.matrix, rad4); raeder.setMatrixAt(w++, m4);
        }
      }
      sorten.forEach((s, k) => { s.im.count = n[k]; s.im.instanceMatrix.needsUpdate = true; if (s.im.instanceColor) s.im.instanceColor.needsUpdate = true; });
      sorten.forEach((s, k) => { if (!s.fern) return; s.fern.count = nf[k]; s.fern.instanceMatrix.needsUpdate = true; if (s.fern.instanceColor) s.fern.instanceColor.needsUpdate = true; });
      licht.count = l; licht.instanceMatrix.needsUpdate = true; rueck.count = l; rueck.instanceMatrix.needsUpdate = true; if (rueck.instanceColor) rueck.instanceColor.needsUpdate = true; raeder.count = w; raeder.instanceMatrix.needsUpdate = true;
      // Menschen-Figuren verteilen: erst abgeben, wer weg ist, dann bekommen die Nächsten eine freie Figur
      for (const n of nah) if (n.m && (!n.m.da || Math.hypot(n.m.x - sx, n.m.z - sz) > NAH_WEG)) { n.m.figur = null; n.m = null; n.g.visible = false; }
      for (const n of nah) {
        if (n.m || !n.g.userData.mixer) continue;
        let best = null, bd = NAH_BIS;
        for (const m of verkehr.leute) { if (!m.da || m.figur) continue; const d = Math.hypot(m.x - sx, m.z - sz); if (d < bd) { bd = d; best = m; } }
        if (!best) break;
        n.m = best; best.figur = n; n.g.visible = true;
      }
      for (const n of nah) if (n.m) { const m = n.m; n.g.position.set(m.x, 0, m.z); n.g.rotation.y = m.h; polizistBewegen(n.g, dt, m.geht || 0); }
      if (fern) {       // gebackene Menschen: je Figur und Haltung eine Instanzen-Form
        for (const reihe of fern) for (const im of reihe) im.count = 0;
        let k = 0;
        for (const m of verkehr.leute) {
          k++; if (!m.da || m.figur) continue;
          const wer = (k - 1) % FERN_FIG.length, bild = m.geht ? Math.floor((((m.schritt / 6.283) % 1) + 1) % 1 * FERN_SCHRITTE) % FERN_SCHRITTE : FERN_STEH;
          const im = fern[wer][bild], gr = m.gross * 1.75 * MENSCH_GROSS;
          o.position.set(m.x, 0, m.z); o.rotation.set(0, m.h, 0); o.scale.setScalar(gr); o.updateMatrix();
          im.setMatrixAt(im.count, o.matrix); im.setColorAt(im.count, OHNE_FARBE.includes(FERN_FIG[wer]) ? f.set('#ffffff') : f.set(m.hemd)); im.count++;
        }
        for (const reihe of fern) for (const im of reihe) { im.visible = im.count > 0; if (im.visible) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
        return;
      }
      let i = 0;
      for (const m of verkehr.leute) {
        if (!m.da || m.figur) continue;
        o.position.set(m.x, 0, m.z); o.rotation.set(0, m.h, 0); o.scale.setScalar(m.gross); o.updateMatrix();
        const wink = m.geht ? Math.sin(m.schritt) * 0.6 : 0;
        const setze = (im, k, x, y, w) => { glied.makeRotationFromQuaternion(q.setFromEuler(e.set(w, 0, 0))).setPosition(x, y, 0); m4.multiplyMatrices(o.matrix, glied); im.setMatrixAt(k, m4); };
        setze(beine, i * 2, -0.13, 0.8, wink); setze(beine, i * 2 + 1, 0.13, 0.8, -wink); beine.setColorAt(i * 2, f.set(m.hose)); beine.setColorAt(i * 2 + 1, f);
        setze(arme, i * 2, -0.33, 1.42, -wink * 0.8); setze(arme, i * 2 + 1, 0.33, 1.42, wink * 0.8); arme.setColorAt(i * 2, f.set(m.hemd)); arme.setColorAt(i * 2 + 1, f);
        baeuche.setMatrixAt(i, o.matrix); baeuche.setColorAt(i, f); koepfe.setMatrixAt(i, o.matrix); koepfe.setColorAt(i, f.set(m.haut)); haare.setMatrixAt(i, o.matrix); haare.setColorAt(i, f.set(m.haar));
        i++;
      }
      for (const [im, mal] of [[beine, 2], [arme, 2], [baeuche, 1], [koepfe, 1], [haare, 1]]) { im.count = i * mal; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    },
  };
}
