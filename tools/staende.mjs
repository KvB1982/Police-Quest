// Prüft die Spielstände (js/staende.js) mit einem nachgemachten Speicher:
//   node tools/staende.mjs
import * as ST from '../js/staende.js';
import { KAPITEL } from '../js/kalender.js';
let fehler = 0, zahl = 0;
const pruefe = (ok, was) => { zahl++; if (!ok) { fehler++; console.log('FEHLER: ' + was); } };
let platz = Infinity; const m = new Map();
ST.speicherSetzen({ getItem: k => m.has(k) ? m.get(k) : null, setItem(k, v) { if (v.length > platz) throw new Error('voll'); m.set(k, v); } });
const stand = (flags = {}, punkte = 0) => ({ fassung: 3, flags, punkte, sachen: ['funk'], notizen: ['a', 'b'], uhr: '14:20', sp: { x: 1, z: 2 }, ziel: { text: 'Geh los' } });

pruefe(ST.laufend() === null && ST.liste().length === 0, 'leerer Speicher');
pruefe(ST.aufheben() && ST.liste().length === 0, 'ohne laufendes Spiel gibt es nichts aufzuheben');
const A = stand({ k2: true, k3: true }, 12), a = ST.speichern(A, '');
pruefe(a.ok && a.name === 'Tag 3 · Die Falle im Stadtarchiv', 'Name von selbst: ' + a.name);
pruefe(ST.speichern(A, '').name.endsWith('(2)'), 'zweiter Name bekommt eine Nummer');
A.punkte = 99; pruefe(ST.finde(a.id).Z.punkte === 12, 'der gespeicherte Stand ist eine Kopie');
pruefe(ST.umbenennen(a.id, '  Vor   der Falle ').name === 'Vor der Falle', 'umbenennen putzt den Namen');
pruefe(!ST.umbenennen(a.id, '   ').ok && ST.finde(a.id).name === 'Vor der Falle', 'leerer Name wird abgelehnt');
pruefe(ST.umbenennen(a.id, 'x'.repeat(99)).name.length === ST.NAME_LANG, 'langer Name wird gekürzt');
pruefe(ST.ueberschreiben(a.id, stand({ k2: true }, 5)).ok && ST.finde(a.id).Z.punkte === 5 && ST.finde(a.id).name.startsWith('xx'), 'überschreiben behält den Namen');
// Laden hebt das laufende Spiel auf
ST.laufendSetzen(stand({}, 1)); pruefe(ST.laden(a.id).ok && ST.laufend().punkte === 5, 'laden');
pruefe(ST.aufgehobene().length === 1 && ST.aufgehobene()[0].Z.punkte === 1, 'das alte Spiel ist aufgehoben');
ST.laden(a.id); pruefe(ST.aufgehobene().length === 1, 'was schon in der Liste liegt, wird nicht noch einmal aufgehoben');
const spaet = stand({ k2: true }, 5); spaet.uhr = '15:00'; spaet.sp.x = 9; ST.laufendSetzen(spaet); ST.aufheben(); pruefe(ST.aufgehobene().length === 1, 'nur Uhr und Standort anders: nicht noch einmal aufheben');
for (let i = 10; i < 16; i++) { ST.laufendSetzen(stand({}, i)); ST.aufheben(); }
pruefe(ST.aufgehobene().length === ST.AUTO_ZAHL && ST.aufgehobene().some(e => e.Z.punkte === 15) && !ST.aufgehobene().some(e => e.Z.punkte === 1), 'nur die letzten bleiben liegen');
const b = ST.aufgehobene()[0]; pruefe(ST.umbenennen(b.id, 'Behalten').ok && ST.eigene().some(e => e.id === b.id) && ST.aufgehobene().length === ST.AUTO_ZAHL - 1, 'wer einen Namen gibt, behält ihn');
pruefe(ST.loeschen(b.id).ok && !ST.finde(b.id) && !ST.loeschen(b.id).ok, 'löschen');
// Voll
while (ST.eigene().length < ST.HOECHSTENS) ST.speichern(stand(), 'n'); pruefe(!ST.speichern(stand(), 'zu viel').ok && ST.eigene().length === ST.HOECHSTENS, 'die Liste hat eine Grenze');
ST.loeschen(ST.eigene()[0].id); const vorher = m.get(ST.LISTE), lauf = m.get(ST.LAUFEND); platz = 10;
pruefe(!ST.speichern(stand(), 'x').ok && m.get(ST.LISTE) === vorher, 'Speicher voll: nichts geht verloren');
ST.laufend(); m.set(ST.LAUFEND, JSON.stringify(stand({}, 77))); pruefe(!ST.laden(a.id).ok && ST.laufend().punkte === 77, 'Speicher voll: laden wirft das laufende Spiel nicht weg');
platz = Infinity; m.set(ST.LISTE, '{kaputt'); pruefe(ST.liste().length === 0, 'kaputte Liste stürzt nicht ab');
m.set(ST.LAUFEND, '{"x":1}'); pruefe(ST.laufend() === null, 'kaputter laufender Stand zählt nicht');
// Jeder Tag der Geschichte hat einen Namen
for (const [k] of KAPITEL) pruefe(!!ST.TAG_NAMEN[+k.slice(1)], `Tag ${k} fehlt in TAG_NAMEN`);
const g = ST.angaben(stand({ k2: true }, 7)); pruefe(g.tag === 2 && g.wann === 'Dienstag, 6. Oktober, 14:20 Uhr' && g.ziel === 'Geh los', 'Angaben: ' + JSON.stringify(g));
const t = new Date(2026, 11, 29, 0, 5).getTime(); pruefe(ST.wannText(t - 600000, t) === 'gestern, 23:55' && ST.wannText(t, t) === 'heute, 0:05', 'Datum');
console.log(fehler ? `${fehler} von ${zahl} Prüfungen gingen schief.` : `Alles in Ordnung: ${zahl} Prüfungen.`); process.exit(fehler ? 1 : 0);
