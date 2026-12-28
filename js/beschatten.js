// Blaulicht über Möwenbrück – Beschatten: Jemand geht durch die Stadt, Kim bleibt ihm unbemerkt auf den Fersen.
//
// Hier wird nur gerechnet (ohne three.js, in node testbar: node tools/schleichen.mjs). Das Bild dazu macht main.js.
//
// So geht es:
//   · Die Person geht ihren Weg. An manchen Stellen bleibt sie stehen, horcht kurz (das ist die Warnung!) und dreht sich dann um.
//   · Dreht sie sich um, musst du hinter einer Deckung oder einer Hausecke sein. Sonst füllt sich der Balken oben.
//   · An den Stellen mit id tut sie etwas Wichtiges. Bist du dann nah genug und siehst sie, hast du einen Hinweis.
//   · Ist der Balken voll, hat sie dich bemerkt: Sie wird vorsichtig und lässt die nächste wichtige Stelle aus. Der Fall geht trotzdem weiter.
//   · Bist du weit weg, geht sie langsamer. Verlieren kann man sie nicht ganz.
//
// Die Beschreibung (def) steht im Kapitel (SCHATTEN5 in js/kapitel5.js):
//   { wer: 'id'
//     weg: [{ x, z } oder { x, z, um: Sekunden } oder { x, z, id, text, sek, blick, tut }, …]   der Weg der Person, der erste Punkt ist der Anfang
//     deckung: [[x, z, r], …]           Kisten und Fässer (man kann darüber hinwegschauen, wird dahinter aber nicht gesehen)
//     mauern: [[x0, z0, x1, z1], …] }   Häuser und Wagen (hier sieht keiner durch, auch Kim nicht)
import { gedeckt } from './schleichen.js';

export const SCHATTEN_TEMPO = 3.3;       // so schnell geht Kim dabei (Meter pro Sekunde)
export const SICHT = 26, WINKEL = 0.75;  // so weit und so breit sieht die Person, wenn sie sich umdreht
export const SCHAUT_WEIT = 16;           // so nah musst du sein, damit du erkennst, was sie tut
export const HORCHT = 1.3;               // so lange bleibt sie stehen, bevor sie sich umdreht
const GEHT = 1.7, BUMMELT = 0.9, FERN = 24;       // ihr Tempo, und wenn du weiter weg bist als FERN
const DREHT = 3.2, HOERT = 3.6;          // so schnell dreht sie sich (Bogenmaß pro Sekunde), so nah hört sie deine Schritte
const MERKT = 0.75, VERGISST = 0.3, RUHE = 5;      // wie schnell sie misstrauisch wird, sich beruhigt, und die Schonzeit, nachdem sie dich bemerkt hat
const BEOBACHTET = 1.6;                  // so lange musst du zusehen

const weit = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const dreh = (von, nach) => { let d = nach - von; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

export function neuesBeschatten(def) {
  const [a, b] = def.weg, h = Math.atan2(b.x - a.x, b.z - a.z);
  return { def, stellen: def.weg.filter(p => p.id), zeit: 0, w: { x: a.x, z: a.z, h, blick: h, geht: false }, i: 1, art: 'geht', t: 0, halt: 0,
    sorge: 0, ruhe: 3, sieht: false, gedeckt: false, fern: false, entdeckt: 0, vorsicht: 0, beweise: [], fertig: false };
}

// Liegt eine Mauer zwischen den beiden Stellen?
export function mauer(def, ax, az, bx, bz) {
  return (def.mauern || []).some(([x0, z0, x1, z1]) => {
    let t0 = 0, t1 = 1;
    for (const [p, d, u, o] of [[ax, bx - ax, x0, x1], [az, bz - az, z0, z1]]) {
      if (Math.abs(d) < 1e-9) { if (p < u || p > o) return false; continue; }
      const a = (u - p) / d, b = (o - p) / d; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    }
    return t0 < t1;
  });
}

// Ein Schritt. Zurück kommt eine Liste mit dem, was gerade passiert ist: 'horcht', 'tut' (stelle), 'beweis' (stelle), 'verpasst' (stelle), 'entdeckt', 'fertig'.
export function beschattSchritt(G, dt, kim) {
  const was = [], w = G.w, P = G.def.weg; if (G.fertig) return was;
  G.zeit += dt; G.t += dt;
  const d = weit(kim.x, kim.z, w.x, w.z), p = P[G.i], v = P[G.i - 1];
  G.fern = d > FERN;
  const weiter = () => { G.art = 'geht'; G.t = 0; G.halt = 0; if (++G.i >= P.length) { G.fertig = true; was.push({ art: 'fertig' }); } };
  let soll = w.h; w.geht = false;
  if (G.art === 'geht') {
    const l = weit(w.x, w.z, p.x, p.z), s = (G.fern ? BUMMELT : GEHT) * dt; soll = l > 0.05 ? Math.atan2(p.x - w.x, p.z - w.z) : w.h;
    if (l <= s) { w.x = p.x; w.z = p.z; G.t = 0;
      if (p.id && G.vorsicht) { G.vorsicht--; was.push({ art: 'verpasst', stelle: p }); weiter(); }
      else if (p.id) { G.art = 'tut'; was.push({ art: 'tut', stelle: p }); }
      else if (p.um) { G.art = 'horcht'; was.push({ art: 'horcht' }); }
      else weiter();
    } else if (Math.abs(dreh(w.h, soll)) < 0.8) { w.geht = true; w.x += (p.x - w.x) / l * s; w.z += (p.z - w.z) / l * s; }
  } else if (G.art === 'horcht') { if (G.t > HORCHT) { G.art = 'schaut'; G.t = 0; } }
  else if (G.art === 'schaut') { soll = p.blick ?? Math.atan2(v.x - p.x, v.z - p.z); if (G.t > p.um) weiter(); }
  else if (G.art === 'tut') {
    soll = p.blick ?? w.h;
    if (d < SCHAUT_WEIT && !mauer(G.def, w.x, w.z, kim.x, kim.z)) G.halt += dt;
    if (G.halt >= BEOBACHTET && !G.beweise.includes(p.id)) { G.beweise.push(p.id); was.push({ art: 'beweis', stelle: p }); }
    if (G.t > p.sek) { if (!G.beweise.includes(p.id)) was.push({ art: 'verpasst', stelle: p }); weiter(); }
  }
  w.h += Math.max(-DREHT * dt, Math.min(DREHT * dt, dreh(w.h, soll)));
  w.blick = w.h + (G.art === 'schaut' ? Math.sin(G.t * 2) * 0.35 : 0);
  // Sieht oder hört sie dich?
  G.gedeckt = mauer(G.def, w.x, w.z, kim.x, kim.z) || gedeckt(G, kim);
  G.ruhe = Math.max(0, G.ruhe - dt);
  G.sieht = !G.gedeckt && !G.ruhe && (d < HOERT || (G.art === 'schaut' && d < SICHT && Math.abs(dreh(w.blick, Math.atan2(kim.x - w.x, kim.z - w.z))) < WINKEL));
  G.sorge = Math.max(0, Math.min(1, G.sorge + dt * (G.sieht ? MERKT * (1 - 0.5 * Math.min(1, d / SICHT)) : -VERGISST)));
  if (G.sorge >= 1) { G.entdeckt++; G.sorge = 0; G.ruhe = RUHE; if (P.slice(G.i + (G.art === 'tut' ? 1 : 0)).filter(q => q.id).length > G.vorsicht) G.vorsicht++; was.push({ art: 'entdeckt' }); }
  return was;
}
