// Prüft, ob die Kollegen an der Unfallstelle Marktstraße den Verkehr regeln:  node tools/sperre.mjs   (mit "laut" zeigt es jedes Wenden)
//   - ohne Kollegen: Die Autos stauen sich vor der Unfallstelle (so war es früher immer)
//   - mit Kollegen: Kein Auto bleibt lange stehen, Autos wenden vor dem Posten, an der Kreuzung biegt keiner mehr ein,
//     niemand fährt durch die Sperre oder über einen Kollegen, und die Wege der Kollegen gehen nicht durch ein Haus.
import { PLAN, imHindernis } from '../js/stadtplan.js';
import { UNFALL_REGELN as U } from '../js/daten.js';
import { neuerVerkehr } from '../js/verkehr.js';

const laut = process.argv.includes('laut');
let fehler = 0;
const pruefe = (ok, text) => { console.log((ok ? '  ok      ' : '  FEHLER  ') + text); if (!ok) fehler++; };

// Was auf der Straße steht, und wo Kim steht (neben dem Kombi). Dein Streifenwagen steht hinter der Unfallstelle.
const imWeg = U.punkte.map(([x, z]) => ({ x, z, r: 1.3 })).concat([{ x: -83.6, z: 88, r: 1.3 }]);
const ich = { x: -88.5, z: 101, r: 0.4 };
// Das Stück Marktstraße zwischen den beiden Posten (hier darf nach dem Anfang keiner mehr hineinfahren)
const W = PLAN.wege.find(W => W.name === 'Marktstraße');
const imStueck = (x, z) => z > 74 && z < 126 && Math.abs(x - (-81.2 - (z - 70) * 0.123)) < 6.5;

// spaet = so viele Sekunden staut es sich erst ohne Kollegen (wie im Spiel: Möwe 12 muss erst ankommen)
function lauf(mitKollegen, sekunden, saat, spaet = 0) {
  const v = neuerVerkehr(saat), S1 = mitKollegen ? [{ punkte: U.punkte, posten: U.posten.map(p => [p.x, p.z]) }] : [];
  const steht = new Map(); let lange = 0, hinein = 0, ueberfahren = 0, maxStau = 0;
  const drin = new Set(); let kreisen = 0;
  for (let i = 0; i < 60 * sekunden; i++) {
    const sperren = i < 60 * spaet ? [] : S1;
    v.schritt(1 / 60, ich, false, imWeg, sperren);
    if (i % 15 || i < 60 * spaet) continue;
    let stau = 0;
    for (const a of v.autos) { if (!a.da) continue;
      const t = a.v < 0.1 ? (steht.get(a) || 0) + 0.25 : 0; steht.set(a, t);
      if (t > 0 && Math.hypot(a.x - (-85), a.z - 100) < 110) stau++;
      if (i > 60 * (40 + spaet) && t > 30 && Math.hypot(a.x - (-85), a.z - 100) < 110) lange++;
      const innen = imStueck(a.x, a.z);
      if (innen && !drin.has(a) && i > 60 * (40 + spaet)) { hinein++; if (laut) console.log(`    ${(i / 60).toFixed(0)} s: Auto fährt in die Sperre bei ${a.x.toFixed(0)}/${a.z.toFixed(0)}`); }
      if (innen) drin.add(a); else drin.delete(a);
      if (innen && i > 60 * (75 + spaet)) kreisen++;       // nach einer Minute soll das Stück zwischen den Posten leer sein (früher drehten Autos dort Runde um Runde)
      if (i > 60 * (spaet ? spaet + 15 : 0)) for (const p of U.posten) if (Math.hypot(a.x - p.x, a.z - p.z) < 1.6) ueberfahren++;       // (kommen die Kollegen später, löst sich der Stau an ihrem Posten erst in den ersten Sekunden auf)
    }
    maxStau = Math.max(maxStau, stau);
  }
  const wenden = v.autos.reduce((n, a) => n + (a.wendet || 0), 0);
  return { lange, hinein, ueberfahren, maxStau, wenden, kreisen };
}

console.log('Unfallstelle Marktstraße, je 4 Minuten Verkehr:');
let ohne = { lange: 0, maxStau: 0 }, mit = { lange: 0, hinein: 0, ueberfahren: 0, maxStau: 0, wenden: 0, kreisen: 0 };
for (const saat of [5, 11, 23]) {
  const a = lauf(false, 240, saat), b = lauf(true, 240, saat);
  console.log(`  Saat ${saat}: ohne Kollegen ${a.maxStau} Autos im Stau (${a.lange}-mal länger als 30 s) · mit Kollegen ${b.maxStau} stehen höchstens, ${b.wenden}-mal gewendet, ${b.lange}-mal länger als 30 s`);
  ohne.lange += a.lange; ohne.maxStau = Math.max(ohne.maxStau, a.maxStau);
  for (const k of Object.keys(mit)) mit[k] = k === 'maxStau' ? Math.max(mit[k], b[k]) : mit[k] + b[k];
}
for (const saat of [5, 11, 23]) { const b = lauf(true, 300, saat, 60); console.log(`  Saat ${saat}, Kollegen kommen erst nach 60 s: ${b.maxStau} stehen höchstens, ${b.wenden}-mal gewendet, ${b.lange}-mal länger als 30 s, ${b.kreisen} Messungen zwischen den Posten`); for (const k of Object.keys(mit)) mit[k] = k === 'maxStau' ? Math.max(mit[k], b[k]) : mit[k] + b[k]; }
pruefe(ohne.lange > 0, `ohne Kollegen staut es sich wirklich (zum Vergleich: ${ohne.lange}-mal stand ein Auto länger als 30 s)`);
pruefe(mit.lange === 0, `mit Kollegen steht kein Auto länger als 30 s (${mit.lange})`);
pruefe(mit.wenden >= 6, `Autos wenden vor den Kollegen (${mit.wenden}-mal)`);
pruefe(mit.hinein === 0, `nach den ersten 40 s fährt kein Auto mehr in die gesperrte Straße (${mit.hinein})`);
pruefe(mit.kreisen === 0, `nach 75 s ist kein Auto mehr zwischen den Posten unterwegs (${mit.kreisen} Messungen)`);
pruefe(mit.ueberfahren === 0, `kein Auto fährt über einen Kollegen (${mit.ueberfahren})`);

// Die Wege der Kollegen zu ihrem Posten: nicht durch ein Haus, einen Baum oder die Unfallwagen
for (const [i, p] of U.posten.entries()) {
  const weg = [U.wagen, ...(p.weg || []), [p.x, p.z]];
  let zu = null;
  for (let k = 0; k + 1 < weg.length; k++) for (let t = 0; t <= 1; t += 0.05) {
    const x = weg[k][0] + (weg[k + 1][0] - weg[k][0]) * t, z = weg[k][1] + (weg[k + 1][1] - weg[k][1]) * t;
    if (!zu && PLAN.fest.some(q => Math.abs(q[0] - x) < 40 && imHindernis(x, z, q, 0.25))) zu = `Haus/Baum bei ${x.toFixed(1)}/${z.toFixed(1)}`;
    if (!zu && U.punkte.slice(0, 3).some(q => Math.hypot(q[0] - x, q[1] - z) < 2.6)) zu = `Unfallwagen bei ${x.toFixed(1)}/${z.toFixed(1)}`;
  }
  pruefe(!zu, `Posten ${i + 1} (${p.x.toFixed(1)}/${p.z.toFixed(1)}): Weg dorthin ist frei${zu ? ' – ' + zu : ''}`);
}
console.log(fehler ? `${fehler} Fehler` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
