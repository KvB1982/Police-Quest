// Prüft das Löschen an Tag 8 (js/loeschen.js) ohne Bildschirm: node tools/loeschen.mjs [laut]
//   · Ein kluger Löscher (Windseite zuerst, Abstand, der Reihe nach) schafft es mit Zeit übrig, aber nicht mit einem Löscher allein.
//   · Wer in der Mitte anfängt, dem zündet der Nachbar die Tür wieder an.
//   · Wer zu dicht herangeht oder im Rauch steht, schafft es nicht.
//   · Im leichten Modus (dritter Versuch) reicht auch die falsche Reihenfolge.
import { neuesLoeschen, loeschSchritt, naechsteStation, imRauch, REICH, ZU_NAH } from '../js/loeschen.js';
import { LOESCH8 } from '../js/kapitel8.js';

const laut = process.argv.includes('laut'), DT = 1 / 30, TEMPO = 4.6;
let fehler = 0; const melde = t => { fehler++; console.log('✗ ' + t); };

// Ein künstlicher Spieler: geht der Reihe nach die Herde ab (reihe = Kennungen), stellt sich "ab" Meter davor (dx, dz = aus welcher Richtung) und holt sich einen Löscher, wenn er keinen hat.
function spiele(def, reihe, { ab = 2.8, seite = [0, 1], reaktion = 0.35, tempo = TEMPO } = {}) {
  const G = neuesLoeschen(def), sp = { x: def.start[0], z: def.start[1], tempo: 0 }, log = [];
  let warte = 0, stand = true;
  const geh = (x, z) => { const dx = x - sp.x, dz = z - sp.z, d = Math.hypot(dx, dz); if (d < 0.08) { sp.tempo = 0; stand = true; return true; } if (stand) { stand = false; warte = reaktion; sp.tempo = 0; return false; } const s = Math.min(d, tempo * DT); sp.x += dx / d * s; sp.z += dz / d * s; sp.tempo = tempo; return false; };       // vor jedem Loslaufen überlegt der Spieler kurz
  for (let i = 0; i < 200 / DT && !G.fertig && !G.vorbei; i++) {
    if (warte > 0) { warte -= DT; sp.tempo = 0; }
    else if (G.tank <= 0) { const s = naechsteStation(G, sp); if (s) geh(s.x, s.z); else sp.tempo = 0; }
    else { const h = reihe.map(id => G.herde.find(q => q.id === id)).find(q => q.kraft > 0) || G.herde.find(q => q.kraft > 0); if (h) geh(h.x + seite[0] * ab, h.z + seite[1] * ab); }
    for (const e of loeschSchritt(G, DT, sp)) { log.push(`${G.t.toFixed(1)}s ${e.art}${e.herd ? ' ' + e.herd.id : ''}${e.station ? ' ' + e.station.name : ''}`); if (e.art === 'heiss') { sp.z += 2.6; warte = 0.8; } }
  }
  if (laut) console.log('   ' + log.join(' · '));
  return G;
}
const zeile = (name, G) => console.log(`${name}: ${G.fertig ? 'geschafft' : 'nicht geschafft (' + G.vorbei + ')'}, ${Math.max(0, G.zeit).toFixed(0)} s übrig, ${G.wieder}-mal neu entzündet, ${G.heiss}-mal zu heiß, Löscher geholt: ${G.stationen.filter(s => s.leer).length}`);

// Die Stellen selbst: Vom Standplatz aus muss jeder Herd in Reichweite sein, ohne zu nah an einem anderen und ohne Rauch
{ const G = neuesLoeschen(LOESCH8);
  for (const h of LOESCH8.herde) { const x = h.x, z = h.z + 2.8;
    for (const q of G.herde) q.kraft = q.x < h.x ? 0 : 1;       // von der Windseite her gelöscht: Was weiter im Westen liegt, ist schon aus
    if (Math.hypot(x - h.x, z - h.z) > REICH) melde(`Herd ${h.id}: vom Standplatz aus nicht in Reichweite`);
    if (LOESCH8.herde.some(q => Math.hypot(x - q.x, z - q.z) < ZU_NAH)) melde(`Herd ${h.id}: der Standplatz ist zu nah an einem Feuer`);
    if (imRauch(G, x, z)) melde(`Herd ${h.id}: der Standplatz liegt im Rauch, auch wenn man von der Windseite her löscht`);
    const naechster = LOESCH8.herde.reduce((a, q) => (Math.hypot(x - q.x, z - q.z) < Math.hypot(x - a.x, z - a.z) ? q : a));
    if (naechster.id !== h.id) melde(`Herd ${h.id}: vom Standplatz aus ist ${naechster.id} näher`);
  }
  for (const q of G.herde) q.kraft = 1;
  for (const s of LOESCH8.stationen) if (imRauch(G, s.x, s.z) || LOESCH8.herde.some(q => Math.hypot(s.x - q.x, s.z - q.z) < 3)) melde(`Feuerlöscher „${s.name}“ hängt im Rauch oder am Feuer`);
}

const klug = spiele(LOESCH8, ['netze', 'tuer', 'teer']); zeile('Windseite zuerst, der Reihe nach', klug);
if (!klug.fertig) melde('Der kluge Löscher schafft es nicht');
else { if (klug.zeit < 30) melde('Der kluge Löscher hat weniger als 30 Sekunden übrig: zu knapp für ein Kind'); if (klug.wieder) melde('Dem klugen Löscher zündet etwas neu'); }
if (klug.stationen.filter(s => s.leer).length < 2) melde('Ein Feuerlöscher allein reicht: Der zweite hat keinen Sinn');
const langsam = spiele(LOESCH8, ['netze', 'tuer', 'teer'], { reaktion: 2.5, tempo: 2.8 }); zeile('Dasselbe, aber gemütlich', langsam);
if (!langsam.fertig || langsam.zeit < 8) melde('Wer richtig löscht, aber langsam ist, schafft es nicht oder nur ganz knapp');
const mitte = spiele(LOESCH8, ['tuer', 'netze', 'teer']); zeile('Die Tür zuerst', mitte);
if (!mitte.wieder) melde('Wer in der Mitte anfängt, dem zündet nichts neu: Die Reihenfolge wäre egal');
const aussen = spiele(LOESCH8, ['teer', 'tuer', 'netze']); zeile('Von der falschen Seite (mit dem Wind im Gesicht)', aussen);
if (aussen.fertig && !aussen.heiss) melde('Wer von der Rauchseite her löscht, merkt nichts davon');
const dicht = spiele(LOESCH8, ['netze', 'tuer', 'teer'], { ab: 1.2 }); zeile('Viel zu dicht dran', dicht);
if (dicht.fertig) melde('Wer zu dicht herangeht, schafft es trotzdem');
const rauch = spiele(LOESCH8, ['netze', 'tuer', 'teer'], { seite: [1, 0.15] }); zeile('Mitten im Rauch (von Osten)', rauch);
if (rauch.fertig && !rauch.heiss) melde('Wer im Rauch steht, merkt nichts davon');
const leicht = spiele({ ...LOESCH8, leicht: true }, ['tuer', 'netze', 'teer'], { reaktion: 2.5, tempo: 2.8 }); zeile('Dritter Versuch (leicht), Tür zuerst, gemütlich', leicht);
if (!leicht.fertig) melde('Im leichten Modus schafft man es nicht');
console.log(fehler ? `${fehler} Fehler.` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
