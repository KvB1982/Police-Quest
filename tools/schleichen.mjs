// Prüft das Schleichen (js/schleichen.js und SCHLEICH6 in js/kapitel6.js), ohne Bildschirm:
//   node tools/schleichen.mjs
// Geprüft wird: An jedem Lauschplatz bist du vor allen Plätzen des Wächters versteckt, nichts steht dort im Weg, wer vorsichtig von Deckung zu
// Deckung geht, kommt unbemerkt an, und wer einfach losläuft, wird erwischt.
import * as SCH from '../js/schleichen.js';
import { SCHLEICH6 } from '../js/kapitel6.js';
import { PLAN, imHindernis } from '../js/stadtplan.js';

let fehler = 0; const schlecht = t => { fehler++; console.log('  ✗ ' + t); };
const def = SCHLEICH6, frei = (x, z, r) => !PLAN.fest.some(q => imHindernis(x, z, q, r));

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
console.log(`Vorsichtig: ${lang.map(t => Math.round(t)).join(', ')} s · einfach loslaufen: ${erwischt} von 16-mal entdeckt`);
if (erwischt < 5) schlecht('Zu leicht: Wer einfach losläuft, wird fast nie entdeckt');
console.log(fehler ? `${fehler} Fehler.` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
