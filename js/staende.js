// Blaulicht über Möwenbrück – die Spielstände zum Selber-Verwalten (ohne Grafik, in node testbar: tools/staende.mjs).
//
// Wunsch von Kristian (29.12.2026): „speicherbare Spielstände, die man manuell verwalten kann (löschen, umbenennen, einsehen)“.
//
// Zwei Dinge liegen im Speicher des Geräts:
//   blaulicht.stand.v1    der laufende Stand: Den schreibt das Spiel von selbst weiter („Weiterspielen“). Den gab es schon immer.
//   blaulicht.staende.v1  die Liste hier: Kopien davon, jede mit Namen, Datum, kleinem Bild und dem ganzen Stand Z.
//
// Ein Eintrag: { id, name, zeit, bild, auto, Z }
//   auto = true: nicht selbst gespeichert, sondern vom Spiel aufgehoben, bevor „Neues Spiel“ oder „Laden“ den laufenden Stand überschrieben hat.
import { heute } from './kalender.js';
import { tagNr, dienstgrad } from './orden.js';
import { geschafft } from './einsaetze.js';

export const LAUFEND = 'blaulicht.stand.v1', LISTE = 'blaulicht.staende.v1';
export const HOECHSTENS = 12;       // so viele eigene Spielstände passen in die Liste
export const AUTO_ZAHL = 3;         // so viele aufgehobene Stände bleiben liegen, dann fliegt der älteste raus
export const NAME_LANG = 40;        // so viele Zeichen darf ein Name haben

// Wie heißt welcher Tag? Neuer Tag in der Geschichte: hier eine Zeile dazu.
export const TAG_NAMEN = { 1: 'Die Feder im Museum', 2: 'Die Spur der Feder', 3: 'Die Falle im Stadtarchiv', 4: 'Ein freier Tag', 5: 'Der fünfte Brief',
  6: 'Die Nacht am Kai', 7: 'Morgengrauen an der Mole', 8: 'Feuer am alten Hafen' };

// Zum Testen in node kann man einen nachgemachten Speicher einsetzen.
let speicher = typeof localStorage === 'undefined' ? null : localStorage;
export function speicherSetzen(s) { speicher = s; }

const istStand = Z => !!Z && typeof Z === 'object' && !!Z.flags && !!Z.sp;
function lies(schluessel) { try { return JSON.parse(speicher.getItem(schluessel)); } catch (e) { return null; } }
function schreib(schluessel, wert) { try { speicher.setItem(schluessel, JSON.stringify(wert)); return true; } catch (e) { return false; } }       // false = kein Platz

// ------------------------------------------------------------------ der laufende Stand
export function laufend() { const Z = lies(LAUFEND); return istStand(Z) ? Z : null; }
export const laufendSetzen = Z => schreib(LAUFEND, Z);

// ------------------------------------------------------------------ die Liste
// Der neueste steht oben.
export function liste() { const l = lies(LISTE); return Array.isArray(l) ? l.filter(e => e && e.id && istStand(e.Z)).sort((a, b) => b.zeit - a.zeit) : []; }
export const eigene = () => liste().filter(e => !e.auto);
export const aufgehobene = () => liste().filter(e => e.auto);
export const finde = id => liste().find(e => e.id === id) || null;

const putzen = name => String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_LANG);
let zaehler = 0;
const neueId = () => Date.now().toString(36) + '-' + (++zaehler).toString(36) + Math.random().toString(36).slice(2, 6);
const kopie = Z => JSON.parse(JSON.stringify(Z));
const KEIN_PLATZ = 'Der Speicher auf diesem Gerät ist voll. Lösche einen alten Spielstand und versuch es noch einmal.';

// Vorschlag für den Namen: „Tag 3 · Die Falle im Stadtarchiv“, beim zweiten Mal mit (2)
export function vorschlag(Z) {
  const n = tagNr(Z.flags), grund = `Tag ${n}` + (TAG_NAMEN[n] ? ` · ${TAG_NAMEN[n]}` : ''), da = new Set(eigene().map(e => e.name));
  let name = grund; for (let i = 2; da.has(name); i++) name = `${grund} (${i})`;
  return name;
}

// Alle Funktionen, die etwas ändern, geben { ok, warum } zurück. warum ist ein Satz für den Spieler.
export function speichern(Z, name, bild = '') {
  const l = liste();
  if (l.filter(e => !e.auto).length >= HOECHSTENS) return { ok: false, warum: `Mehr als ${HOECHSTENS} Spielstände passen nicht in die Liste. Lösche einen oder überschreibe ihn.` };
  const e = { id: neueId(), name: putzen(name) || vorschlag(Z), zeit: Date.now(), bild, Z: kopie(Z) };
  return schreib(LISTE, [e, ...l]) ? { ok: true, id: e.id, name: e.name } : { ok: false, warum: KEIN_PLATZ };
}
// Der Name bleibt, alles andere ist danach der neue Stand.
export function ueberschreiben(id, Z, bild = '') {
  const l = liste(), e = l.find(q => q.id === id); if (!e) return { ok: false, warum: 'Diesen Spielstand gibt es nicht mehr.' };
  Object.assign(e, { zeit: Date.now(), bild, Z: kopie(Z) });
  return schreib(LISTE, l) ? { ok: true, name: e.name } : { ok: false, warum: KEIN_PLATZ };
}
// Wer einem aufgehobenen Stand einen Namen gibt, behält ihn: Er zählt dann als eigener.
export function umbenennen(id, name) {
  const l = liste(), e = l.find(q => q.id === id), neu = putzen(name);
  if (!e) return { ok: false, warum: 'Diesen Spielstand gibt es nicht mehr.' };
  if (!neu) return { ok: false, warum: 'Ein Spielstand braucht einen Namen.' };
  if (e.auto && l.filter(q => !q.auto).length >= HOECHSTENS) return { ok: false, warum: `Du hast schon ${HOECHSTENS} eigene Spielstände. Lösche zuerst einen.` };
  e.name = neu; delete e.auto;
  return schreib(LISTE, l) ? { ok: true, name: neu } : { ok: false, warum: KEIN_PLATZ };
}
export function loeschen(id) {
  const l = liste(), rest = l.filter(e => e.id !== id);
  return rest.length < l.length && schreib(LISTE, rest) ? { ok: true } : { ok: false, warum: 'Das Löschen hat nicht geklappt.' };
}

const wieWeit = Z => JSON.stringify([Object.keys(Z.flags).filter(f => Z.flags[f]).sort(), Z.punkte, Z.sachen, Z.notizen, Z.orden || []]);
// Bevor der laufende Stand überschrieben wird, legen wir eine Kopie zur Seite – außer man hat genau so weit
// schon selbst gespeichert (gleiche Merker, Punkte, Sachen und Notizen; nur Uhrzeit und Standort dürfen anders sein).
// Zurück kommt false, wenn dafür kein Platz war (beim Laden bleibt dann alles, wie es ist).
export function aufheben() {
  const Z = laufend(); if (!Z) return true;
  const l = liste(), weit = wieWeit(Z);
  if (l.some(e => wieWeit(e.Z) === weit)) return true;
  const auto = l.filter(e => e.auto).slice(0, AUTO_ZAHL - 1), n = tagNr(Z.flags);
  return schreib(LISTE, [{ id: neueId(), name: `Tag ${n} · ${TAG_NAMEN[n] || ''}`, zeit: Date.now(), bild: '', auto: true, Z }, ...auto, ...l.filter(e => !e.auto)]);
}
// Laden: Der gewählte Stand wird der laufende. Der bisherige laufende wird vorher aufgehoben.
export function laden(id) {
  const e = finde(id); if (!e) return { ok: false, warum: 'Diesen Spielstand gibt es nicht mehr.' };
  if (!aufheben()) return { ok: false, warum: 'Der Speicher ist voll, dein jetziges Spiel ließe sich nicht aufheben. Lösche zuerst einen alten Spielstand.' };
  return laufendSetzen(e.Z) ? { ok: true, name: e.name } : { ok: false, warum: KEIN_PLATZ };
}

// ------------------------------------------------------------------ was man beim Ansehen sieht
export function angaben(Z) {
  const n = tagNr(Z.flags), t = heute(Z.flags, Z.uhr), stern = (Z.orden || []).length + geschafft(Z.flags), g = dienstgrad(stern);
  return { tag: n, titel: TAG_NAMEN[n] || '', wann: `${t.wochentag}, ${t.datum}, ${Z.uhr} Uhr`, punkte: Z.punkte || 0, grad: `${g.bild} ${g.name}`, sterne: stern,
    ziel: Z.ziel && Z.ziel.text || '', sachen: Z.sachen || [], notizen: Z.notizen || [], orden: Z.orden || [] };
}
// Wann wurde gespeichert? „heute, 21:47“, „gestern, 8:05“ oder „27.12.2026, 18:30“
export function wannText(zeit, jetzt = Date.now()) {
  const d = new Date(zeit), tag = q => new Date(q.getFullYear(), q.getMonth(), q.getDate()).getTime();
  const weg = Math.round((tag(new Date(jetzt)) - tag(d)) / 86400000), uhr = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${weg === 0 ? 'heute' : weg === 1 ? 'gestern' : `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`}, ${uhr}`;
}
