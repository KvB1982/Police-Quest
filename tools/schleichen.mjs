// Prüft das Schleichen (js/schleichen.js und SCHLEICH6 in js/kapitel6.js), ohne Bildschirm:
//   node tools/schleichen.mjs
// Geprüft wird: An jedem Lauschplatz bist du vor allen Plätzen des Wächters versteckt, nichts steht dort im Weg, wer vorsichtig von Deckung zu
// Deckung geht, kommt unbemerkt an, und wer einfach losläuft, wird erwischt.
import * as SCH from '../js/schleichen.js';
import { SCHLEICH6 } from '../js/kapitel6.js';
import { SCHLEICH7 } from '../js/kapitel7.js';
import { PLAN, imHindernis } from '../js/stadtplan.js';
import * as SHA from '../js/beschatten.js';
import { SCHATTEN5, gefolgt5 } from '../js/kapitel5.js';

let fehler = 0; const schlecht = t => { fehler++; console.log('  ✗ ' + t); };
const frei = (x, z, r) => !PLAN.fest.some(q => imHindernis(x, z, q, r));
// Tag 6: an den Großen heranschleichen · Tag 7: Brinkmann von ihm wegbringen (dieselben Kisten, andersherum)
for (const [tag, def] of [['Tag 6', SCHLEICH6], ['Tag 7', SCHLEICH7]]) {

for (const s of [{ id: 'Anfang', x: def.start[0], z: def.start[1] }, ...def.stellen]) {
  if (!frei(s.x, s.z, 0.45)) schlecht(`${s.id}: Hier steht etwas im Weg`);
  for (const [x, z] of def.plaetze) { const G = SCH.neuesSchleichen(def); G.w.x = x; G.w.z = z;
    if (Math.hypot(x - s.x, z - s.z) < SCH.SICHT && !SCH.gedeckt(G, s)) schlecht(`${s.id}: Vom Platz (${x}, ${z}) aus sieht er dich`); }
  for (const [x, z, r] of def.deckung) if (Math.hypot(x - s.x, z - s.z) < r + 0.3) schlecht(`${s.id} liegt in der Deckung (${x}, ${z})`);
}
for (const [x, z] of def.plaetze) if (!frei(x, z, 0.5)) schlecht(`Platz (${x}, ${z}) vom Wächter ist nicht frei`);

// Ein gedachter Kim. vorsichtig = geht erst los, wenn ein vorausgedachter Weg bis zur nächsten Stelle gut ausgeht.
function gang(vorsichtig, versatz) {
  const G = SCH.neuesSchleichen(def), kim = { x: def.start[0], z: def.start[1] }, dt = 1 / 30; let t = 0, los = false;
  for (let i = 0; i < versatz * 30; i++) SCH.schleichSchritt(G, dt, kim);
  const geh = (g, k) => { const s = def.stellen[g.i]; if (!s) return; const dx = s.x - k.x, dz = s.z - k.z, d = Math.hypot(dx, dz); if (d > 0.3) { k.x += dx / d * SCH.SCHLEICH_TEMPO * dt; k.z += dz / d * SCH.SCHLEICH_TEMPO * dt; } };
  const gut = () => { const g = structuredClone(G), k = { ...kim }, i0 = g.i; g.def = def; for (let q = 0; q < 600 && g.i === i0; q++) { geh(g, k); SCH.schleichSchritt(g, dt, k); if (g.sorge > 0.55 || g.entdeckt > G.entdeckt) return false; } return true; };
  let i0 = 0;
  for (; t < 240 && !G.fertig; t += dt) { if (G.i !== i0) { i0 = G.i; los = false; } if (!los) los = !vorsichtig || gut(); if (los) geh(G, kim);
    for (const e of SCH.schleichSchritt(G, dt, kim)) if (e.art === 'entdeckt') { [kim.x, kim.z] = G.sicher; if (!vorsichtig) return { G, t }; } }
  return { G, t };
}
const lang = [];
for (const v of [0, 3, 7, 11]) { const { G, t } = gang(true, v); lang.push(t); if (!G.fertig || G.entdeckt) schlecht(`Vorsichtig (Start nach ${v} s): ${G.fertig ? G.entdeckt + '-mal entdeckt' : 'kommt nicht an'}`); }
let erwischt = 0; for (let v = 0; v < 16; v++) if (gang(false, v).G.entdeckt) erwischt++;
console.log(`${tag} · vorsichtig: ${lang.map(t => Math.round(t)).join(', ')} s · einfach loslaufen: ${erwischt} von 16-mal entdeckt`);
if (erwischt < 5) schlecht('Zu leicht: Wer einfach losläuft, wird fast nie entdeckt');
}

// Beschatten (js/beschatten.js, SCHATTEN5 an Tag 5): Der Weg ist frei, wer von Deckung zu Deckung geht, bleibt unbemerkt und sieht alles,
// wer einfach dicht hinterherläuft, wird bemerkt, und auch wer stehen bleibt, kommt ans Ende.
{
  const D = SCHATTEN5, W = D.weg;
  for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], l = Math.hypot(b.x - a.x, b.z - a.z);
    for (let s = 0; s <= l; s += 0.25) { const x = a.x + (b.x - a.x) * s / l, z = a.z + (b.z - a.z) * s / l;
      if (!frei(x, z, 0.4) || D.deckung.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) || D.mauern.some(m => x > m[0] - 0.3 && x < m[2] + 0.3 && z > m[1] - 0.3 && z < m[3] + 0.3)) { schlecht(`Beschatten: Zwischen Punkt ${i - 1} und ${i} steht etwas im Weg (${x.toFixed(1)}, ${z.toFixed(1)})`); break; } } }
  const lauf = art => { const G = SHA.neuesBeschatten(D), kim = { x: D.start[0], z: D.start[1] }, dt = 1 / 30; let t = 0;
    for (; t < 400 && !G.fertig; t += dt) { const w = G.w; let ziel = null;
      if (art === 'nah') { const d = Math.hypot(w.x - kim.x, w.z - kim.z); if (d > 5) ziel = [w.x, w.z]; }
      if (art === 'gut') {       // die beste Stelle hinter einer Deckung: rund 10 m von ihm weg. Bleibt er stehen, zählt nur noch die nächste.
        const warnt = G.art === 'horcht' || G.art === 'schaut', orte = [...D.deckung.map(([x, z, r]) => { const l = Math.hypot(x - w.x, z - w.z) || 1; return [x + (x - w.x) / l * (r + 0.8), z + (z - w.z) / l * (r + 0.8)]; })];
        const mies = ([x, z]) => Math.abs(Math.hypot(x - w.x, z - w.z) - 10) * (warnt ? 0 : 1) + (warnt ? 1 : 0.15) * Math.hypot(x - kim.x, z - kim.z);
        ziel = orte.sort((a, b) => mies(a) - mies(b))[0]; }
      if (ziel) { const dx = ziel[0] - kim.x, dz = ziel[1] - kim.z, d = Math.hypot(dx, dz), s = Math.min(d, SHA.SCHATTEN_TEMPO * dt); if (d > 0.05) { kim.x += dx / d * s; kim.z += dz / d * s; } }
      for (const e of SHA.beschattSchritt(G, dt, kim)) if (process.argv.includes("laut")) console.log(art, t.toFixed(1), e.art, e.stelle?.id || "", "er", w.x.toFixed(1), w.z.toFixed(1), "Kim", kim.x.toFixed(1), kim.z.toFixed(1)); }
    return { G, t }; };
  const gut = lauf('gut'), nah = lauf('nah'), steh = lauf('steht'), zeig = n => `${Math.round(n.t)} s, ${n.G.entdeckt}-mal bemerkt, ${n.G.beweise.length} Hinweise`;
  console.log(`Beschatten: vorsichtig ${zeig(gut)} · dicht hinterher ${zeig(nah)} · stehen bleiben ${zeig(steh)}`);
  if (!gut.G.fertig || gut.G.entdeckt || gut.G.beweise.length < 3) schlecht('Beschatten: Auch wer vorsichtig ist, schafft es nicht unbemerkt mit allen Hinweisen');
  if (!gefolgt5(gut.G.beweise) || gefolgt5(steh.G.beweise)) schlecht('Beschatten: „Unbemerkt“ zählt falsch, wer nur stehen bleibt, darf es nicht bekommen');
  if (!nah.G.entdeckt) schlecht('Beschatten: zu leicht, wer dicht hinterherläuft, wird nie bemerkt');
  if (!nah.G.fertig || !steh.G.fertig) schlecht('Beschatten: Es kommt nicht immer zum Ende');
}
console.log(fehler ? `${fehler} Fehler.` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
