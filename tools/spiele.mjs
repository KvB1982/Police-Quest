// Prüft die kleinen Spiele von Tag 4 ohne Bildschirm:   node tools/spiele.mjs
// Wettlauf (js/wettlauf.js): Der Weg ist frei, wer im Takt bleibt, gewinnt, wer nichts tut oder wild drückt, verliert.
// Dart (js/dart.js): Die Scheibe zählt richtig, wer ruhig zielt, schlägt Ben meistens, wer ohne Zielen wirft, selten.
import * as W from '../js/wettlauf.js';
import * as D from '../js/dart.js';
import { SEERUNDE, imSee } from '../js/parkplan.js';
import { PLAN, imHindernis } from '../js/stadtplan.js';
let fehler = 0; const schlecht = t => { fehler++; console.log('  ✗ ' + t); };
let saat = 7; const wuerfel = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };

for (const [x, z] of SEERUNDE) for (const q of [-0.7, 0.7]) if (imSee(x + q, z, 0.2) || PLAN.fest.some(f => imHindernis(x + q, z, f, 0.3)) || (PLAN.baeume || []).some(b => Math.hypot(b.x - x - q, b.z - z) < 0.7)) { schlecht(`Wettlauf: Bei (${x}, ${z}) steht etwas im Weg`); break; }
// fehlt = so ungenau drückt der gedachte Spieler (Sekunden), null = gar nicht, 'wild' = ständig
function rennen(fehlt) {
  const G = W.neuerWettlauf(SEERUNDE), dt = 1 / 60; let plan = 0;
  while (!G.fertig && G.zeit < 120) { W.wettSchritt(G, dt);
    if (fehlt === 'wild') { if (Math.floor(G.zeit * 5) !== Math.floor((G.zeit - dt) * 5)) W.druck(G); }
    else if (fehlt !== null && G.zeit >= plan) { if (G.zeit > 0) W.druck(G); plan = (Math.round(G.zeit / W.TAKT) + 1) * W.TAKT + (wuerfel() * 2 - 1) * fehlt; } }
  return G;
}
const quote = f => { let n = 0; for (let i = 0; i < 40; i++) if (rennen(f).gewonnen) n++; return n; };
const l = rennen(null), im = quote(0.08), so = quote(0.2), wild = quote('wild'), aus = quote(null);
console.log(`Wettlauf: ${Math.round(l.lang)} m, ${Math.round(l.zeit)} s · gewonnen von 40: im Takt ${im}, mittel ${so}, wild ${wild}, gar nicht ${aus}`);
if (im < 36) schlecht('Wettlauf: Wer im Takt bleibt, gewinnt zu selten'); if (wild > 2 || aus > 0) schlecht('Wettlauf: Man gewinnt, ohne im Takt zu bleiben');

for (const [x, y, p] of [[0, 0, 50], [0.09, 0, 25], [0, -0.6, 60], [0, -0.95, 40], [0, -0.8, 20], [0.8, 0, 6], [0, 0.8, 3], [-0.8, 0, 11], [0, -1.05, 0]]) if (D.wertung(x, y).punkte !== p) schlecht(`Dart: Bei (${x}, ${y}) zählt es ${D.wertung(x, y).punkte} statt ${p}`);
const spiel = (halt, ziel) => { let a = 0, b = 0; for (let i = 0; i < 3; i++) { const s = D.schwankt(wuerfel() * 60, halt); a += D.wertung(ziel[0] + s[0], ziel[1] + s[1]).punkte; b += D.wertung(...D.benWirft(wuerfel)).punkte; } return [a, b]; };
const siege = (halt, ziel) => { let n = 0, a = 0, b = 0; for (let i = 0; i < 400; i++) { const s = spiel(halt, ziel); a += s[0]; b += s[1]; if (s[0] > s[1]) n++; } return { n: Math.round(n / 4), a: Math.round(a / 400), b: Math.round(b / 400) }; };
const r = siege(1.4, [0, 0]), z = siege(1.4, [0, -0.6]), h = siege(0, [0, 0]);
console.log(`Dart: ruhig auf die Mitte ${r.a} zu ${r.b} (${r.n} % Siege), ruhig auf die dreifache 20 ${z.a} zu ${z.b} (${z.n} %), ohne Zielen ${h.a} zu ${h.b} (${h.n} %)`);
if (r.n < 60) schlecht('Dart: zu schwer'); if (h.n > 45) schlecht('Dart: Wer nicht zielt, gewinnt zu oft');
console.log(fehler ? `${fehler} Fehler.` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
