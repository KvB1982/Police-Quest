// Blaulicht über Möwenbrück – die fertigen 3D-Modelle (Ordner assets/modelle/).
// Woher jede Datei kommt, steht in assets/QUELLEN.md (Poly Haven CC0 und Modelle aus dem Schwester-Spiel Powershot).
//
// Jedes Modell wird beim Laden einmal zurechtgerückt: Es steht auf dem Boden (y = 0), seine Mitte liegt bei x = 0 und z = 0,
// und es ist so groß, wie es in der Tabelle steht. Bis ein Modell geladen ist, zeigt das Spiel einfache Formen.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { baumGeo, laubMaterial } from './baeume.js';
import { baumMaterial } from './durchblick.js';

const V = Math.PI / 2;
// name: { h: so hoch in Metern  ODER  l: so lang ist die längste Seite am Boden · dreh: Drehung, damit "vorn" nach +z zeigt }
export const MODELLE = {
  // echt: true = das Material bleibt, wie es aus der Vorlage kommt (mit Glanz und feinen Beulen). Das kostet mehr, deshalb nur beim Streifenwagen.
  streifenwagen: { l: 5.0, dreh: -V, echt: true },
  streifenwagen_modern: { l: 4.8, dreh: -V, mass: [0.9, 0.93] },      // der Streifenwagen im Stil des Spiels: moderner Kombi, 20.000 Dreiecke, nur ein Farbbild
  rettungswagen: { l: 6.4, dreh: -V },            // der Rettungswagen im Stil des Spiels (30.11.2026): Kastenwagen mit Koffer, 20.000 Dreiecke, nur ein Farbbild
  mannschaftswagen: { l: 5.9, dreh: -V },        // der Mannschaftswagen im Stil des Spiels (30.11.2026): Kastenwagen mit Hochdach, 20.000 Dreiecke, nur ein Farbbild
  kims_auto: { l: 4.15, dreh: -V, mass: [0.84, 0.86] },              // Kims eigenes Auto im Stil des Spiels (30.11.2026): dunkelblauer Kleinwagen, 20.000 Dreiecke, nur ein Farbbild. mass: sonst wäre er 1,83 m hoch und 2,2 m breit – jetzt 1,58 m und 1,85 m wie ein echter Kleinwagen
  // Die sieben Autos im Verkehr und am Straßenrand (01.12.2026, im Stil des Spiels, je 6.000 Dreiecke). Ihr Lack ist im Bild
  // knallblau gemalt; lack: true = das Malprogramm tauscht dieses Blau gegen die Farbe des Wagens (lackMaterial weiter unten).
  auto_klein: { l: 3.7, dreh: -V, lack: true }, auto_kompakt: { l: 4.2, dreh: -V, lack: true }, auto_limo: { l: 4.85, dreh: -V, lack: true },
  auto_kombi: { l: 4.75, dreh: -V, lack: true }, auto_suv: { l: 4.6, dreh: -V, lack: true }, auto_van: { l: 4.8, dreh: -V, lack: true },
  auto_liefer: { l: 5.3, dreh: -V, lack: true },
  // dieselben Autos stark vereinfacht für die Ferne (nur die Form; Bild und Lack kommen von der großen Fassung: ladeFern)
  auto_klein_fern: { l: 3.7, dreh: -V }, auto_kompakt_fern: { l: 4.2, dreh: -V }, auto_limo_fern: { l: 4.85, dreh: -V }, auto_kombi_fern: { l: 4.75, dreh: -V },
  auto_suv_fern: { l: 4.6, dreh: -V }, auto_van_fern: { l: 4.8, dreh: -V }, auto_liefer_fern: { l: 5.3, dreh: -V },
  laterne_alt: { h: 4.2 }, laterne_hafen: { h: 1.1 },
pflanzkuebel: { h: 0.9 }, bank: { l: 1.9, dreh: -V }, tafel: { h: 1.1 }, stromkasten: { h: 1.25 },
  kiste_holz: { l: 1.3 }, fass: { h: 0.95 }, holzfass: { h: 0.95 }, fischkiste: { l: 0.8 }, rettungsring: { h: 0.75 },
  boje: { h: 3.2 }, seezeichen: { h: 6 }, stand: { h: 2.7, dreh: -V }, schirmtisch: { h: 2.7 }, absperrgitter: { l: 2 }, bistro: { l: 1.84 },
  // Möbel und Kleinkram für drinnen (Poly Haven)
  schreibtisch: { l: 2.0 }, holzbank: { l: 1.3 }, laptop: { l: 0.42 }, klemmbrett: { l: 0.34 }, erste_hilfe: { l: 0.53 }, sofa: { l: 1.9 }, regal_metall: { h: 2 },
  croissant: { l: 0.2 }, apfel: { h: 0.09 }, bueste: { h: 0.62 }, vase: { h: 0.5 }, bilderrahmen: { l: 1.2 }, kamera_wand: { l: 0.45 },
  // Möbel für Kims Wohnung im Stil des Spiels (11.12.2026, aus Meshy): Sofa, Couchtisch, Bücherregal, Schreibtisch, Gummibaum Horst, Gitarre
  // m_…: Möbel und Museumsstücke aus Meshy (28.12.2026), ihre Maße stehen in js/moebelmodelle.js
  w_sofa: { l: 1.9 }, w_couchtisch: { l: 1.05 }, w_regal: { h: 1.8 }, w_schreibtisch: { l: 1.5 }, w_pflanze: { h: 1.2 }, w_gitarre: { h: 1.05 },
  kutter: { l: 13, dreh: V }, ruderboot: { l: 3.8, dreh: V }, motorboot: { l: 7.5, dreh: V },
  // s_…: Straße und Hafen aus Meshy (28.12.2026). beid = von beiden Seiten zu sehen (dünne Teile wie Speichen, Taue und Geländer)
  s_hafenkran: { h: 30, dreh: -V, beid: true }, s_gueterwagen: { l: 11, dreh: V }, s_kesselwagen: { l: 13, dreh: V, beid: true }, s_bus: { l: 11.8, dreh: V },
  s_segelyacht: { l: 12.5, dreh: V, beid: true }, s_leuchtturm: { h: 36.5, beid: true }, s_papierkorb: { h: 1.15, dreh: V, beid: true }, s_kaese: { l: 0.36, dreh: Math.PI }, s_fahrrad: { l: 1.8, dreh: V, beid: true },
  mal_brunnen: { l: 6.5 }, betonsperre: { l: 1.6 }, reifen: { h: 0.6 }, gully: { l: 0.7 },
};

// Wo sitzen bei einem Auto-Modell die vier Räder, und wie groß sind sie? Das Modell ist aus einem Stück, also suchen wir die Stellen,
// an denen es den Boden berührt: vorn und hinten, links und rechts. Aus der Breite des Reifens in 20 cm Höhe ergibt sich sein Halbmesser.
// Zurück kommt { r, x, vorn, hinten } – das Spiel setzt dort eigene Räder davor, die sich drehen können.
export function raederVon(geo) {
  const p = geo.attributes.position, b = geo.boundingBox, H = 0.2, stellen = [];
  for (const vorn of [1, -1]) {
    let zMin = 1e9, zMax = -1e9, mitteSumme = 0, n = 0, xMax = 0;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i) * vorn; if (y < 0.04 && z > 0.4) { mitteSumme += z; n++; } }
    const mitte = n ? mitteSumme / n : b.max.z * 0.62;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i) * vorn, x = Math.abs(p.getX(i)); if (y < H && Math.abs(z - mitte) < 0.55) { zMin = Math.min(zMin, z); zMax = Math.max(zMax, z); if (y < 0.1) xMax = Math.max(xMax, x); } }
    const sehne = zMax - zMin;
    stellen.push({ z: mitte * vorn, r: Math.max(0.29, Math.min(0.4, (sehne * sehne / 4 + H * H) / (2 * H))), x: xMax });
  }
  return { r: (stellen[0].r + stellen[1].r) / 2, x: Math.max(stellen[0].x, stellen[1].x), vorn: stellen[0].z, hinten: stellen[1].z };
}

const fertig = new Map(), wartet = new Map();
const NOCHMAL = [2000, 6000, 15000];      // so viele Millisekunden warten wir vor dem 2., 3. und 4. Versuch
export const FEHLT = [];                  // Modelle, die auch nach dem letzten Versuch nicht gekommen sind
const lader = new GLTFLoader();

// Lädt ein Modell. Zurück kommt { geo, mat } (eine Form, ein Material) oder null, wenn es die Datei nicht gibt.
export function lade(name) {
  if (fertig.has(name)) return Promise.resolve(fertig.get(name));
  // Bäume kommen nicht aus einer Datei, sie wachsen aus dem Programm (js/baeume.js). Einzelne Bäume (Hof der Wache) sind 8 m hohe Linden.
  if (name === 'baum_laub') { const geo = baumGeo('linde').clone().scale(8, 8, 8); geo.computeBoundingBox(); fertig.set(name, { geo, mat: baumMaterial(laubMaterial()), gr: geo.boundingBox.getSize(new THREE.Vector3()) }); return lade(name); }
  if (wartet.has(name)) return wartet.get(name);
  const p = new Promise(ok => {
    // Klappt das Laden nicht (schlechtes Netz, Zeitüberschreitung), versuchen wir es nach ein paar Sekunden noch einmal –
    // sonst bliebe das Ding für immer eine einfache Kiste.
    let versuch = 0;
    const holen = () => lader.load(`assets/modelle/${name}.glb`, g => {
      let netz = null;
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => { if (o.isMesh && !netz) netz = o; });
      if (!netz) { fertig.set(name, null); return ok(null); }
      const T = MODELLE[name] || {}, geo = netz.geometry.clone();
      // Verkleinerte Dateien speichern Orte als kleine ganze Zahlen. Zum Drehen und Schieben brauchen wir echte Kommazahlen.
      for (const was of ['position', 'normal']) {
        const a = geo.attributes[was]; if (!a) continue;
        const f = new Float32Array(a.count * 3);
        for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); }
        geo.setAttribute(was, new THREE.BufferAttribute(f, 3));
      }
      geo.applyMatrix4(netz.matrixWorld);
      if (T.dreh) geo.rotateY(T.dreh);
      geo.computeBoundingBox();
      const b = geo.boundingBox, gr = new THREE.Vector3(); b.getSize(gr);
      const mal = T.h ? T.h / gr.y : T.l ? T.l / Math.max(gr.x, gr.z) : 1;
      geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
      geo.scale(mal, mal, mal);
      // mass = [breiter/schmaler, höher/flacher]: Manche Autos aus 3D AI Studio sind zu dick und zu hoch geraten.
      // Neben Kim (1,88 m) sah Kims Kleinwagen dann aus wie ein Kleinbus. So bekommen sie echte Maße.
      const [mx, my] = T.mass || [1, 1];
      geo.scale(mx, my, 1);
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const mat = netz.material; if (T.beid) mat.side = THREE.DoubleSide; if (!T.echt) { mat.metalness = 0; mat.roughness = Math.max(0.6, mat.roughness ?? 0.8); }
      const e = { geo, mat, gr: gr.multiplyScalar(mal).multiply(new THREE.Vector3(mx, my, 1)) };
      if (T.lack) { e.basis = mat; e.mat = lackMaterial(mat); e.lack = true; }
      if (/^(auto_|streifenwagen|rettungswagen|mannschaftswagen|kims_auto)/.test(name) && !name.endsWith('_fern')) e.raeder = raederVon(geo);
      fertig.set(name, e); ok(e);
    }, undefined, f => {
      if (++versuch < NOCHMAL.length + 1) { setTimeout(holen, NOCHMAL[versuch - 1]); return; }
      console.warn('Modell fehlt: ' + name, f && f.message); FEHLT.push(name); fertig.set(name, null); ok(null);
    });
    holen();
  });
  wartet.set(name, p);
  return p;
}
export const hat = name => fertig.get(name) || null;

// Ein Auto für die Ferne: die vereinfachte Form aus <name>_fern.glb (etwa 1.600 statt 6.000 Dreiecke, sauber vereinfacht,
// die Form bleibt glatt) mit dem Material der großen Fassung – also dasselbe Bild und derselbe Lack. Zurück kommt { geo, mat } oder null.
export function ladeFern(name) {
  return Promise.all([lade(name + '_fern'), lade(name)]).then(([fern, gross]) => fern && gross ? { geo: fern.geo, mat: gross.mat } : null);
}
export function ladeAlle(namen) { return Promise.all(namen.map(lade)); }
// Zum Testen: welche Modelle sind fertig, welche laden noch?
export const stand = () => ({ fertig: [...fertig.keys()].filter(n => fertig.get(n)), fehlt: [...fertig.keys()].filter(n => !fertig.get(n)), laedt: [...wartet.keys()].filter(n => !fertig.has(n)) });

// Lack tauschen: Die Autos im Verkehr sind im Bild knallblau gemalt (etwa #2050e0). Das Malprogramm der Grafikkarte sucht
// dieses Blau und malt stattdessen die Wagenfarbe – hell und dunkel bleiben so, wie sie gemalt sind (Licht, Kanten, Schatten).
// Bei vielen Autos auf einmal (Instanzen) hat jede Instanz ihre eigene Farbe (setColorAt), sonst gilt farbe.
// Graublaue Scheiben sind viel weniger blau und bleiben, wie sie sind.
export function lackMaterial(basis, farbe = '#ffffff') {
  const m = basis.clone();
  m.color.set('#ffffff');
  const lack = { value: new THREE.Color(farbe) };
  m.userData.lack = lack.value;
  m.onBeforeCompile = sh => {
    sh.uniforms.uLack = lack;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uLack;')
      .replace('#include <color_fragment>', '')
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 lackF = uLack;
        #ifdef USE_COLOR
          lackF *= vColor.rgb;
        #endif
        // wie blau ist diese Stelle? (Anteil, damit auch das dunkle Blau im Schatten an den Kanten zählt)
        float blau = ( diffuseColor.b - max( diffuseColor.r, diffuseColor.g ) ) / max( diffuseColor.b, 0.001 );
        float k = smoothstep( 0.5, 0.7, blau ) * smoothstep( 0.008, 0.03, diffuseColor.b );
        float hell = clamp( diffuseColor.b / 0.75, 0.0, 1.5 );                  // so hell war das Blau an dieser Stelle gemalt
        diffuseColor.rgb = mix( diffuseColor.rgb, lackF * hell, k );
      }`);
  };
  m.customProgramCacheKey = () => 'lack';
  return m;
}
