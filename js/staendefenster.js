// Blaulicht über Möwenbrück – das Fenster „Spielstände“: speichern, laden, ansehen, umbenennen, überschreiben, löschen.
// Gerechnet und gemerkt wird in js/staende.js, hier ist nur das Aussehen. Der Kasten steht in index.html (#staende).
import * as ST from './staende.js';
const $ = id => document.getElementById(id);

let d = null;          // was main.js mitgibt: { jetzt(): { Z, bild } oder { warum }, geladen(name), sachen, orden, zu() }
let auf = null;        // dieser Eintrag ist gerade aufgeklappt
let nenne = null;      // dieser Eintrag wird gerade umbenannt
let sicher = null;     // „loeschen:<id>“: Der Knopf wurde einmal gedrückt und fragt jetzt nach
let meldung = null;    // { text, gut }

export const offen = () => !$('staende').hidden;
export function oeffne(daten) { d = daten; auf = nenne = sicher = meldung = null; $('staende').hidden = false; malen(); $('staInhalt').scrollTop = 0; }
export function zu() { if (!offen()) return; $('staende').hidden = true; const f = d && d.zu; d = null; if (f) f(); }
// Tasten: Escape schließt. Solange das Fenster offen ist, gehört dem Spiel keine Taste.
export function taste(k) { if (!offen()) return false; if (k === 'Escape') { if (nenne) { nenne = null; malen(); } else zu(); } return true; }

function el(art, klasse, text) { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
function knopf(text, klasse, tun) { const b = el('button', klasse, text); b.onclick = tun; return b; }
function sag(erg, gut) { meldung = erg.ok ? { text: gut, gut: true } : { text: erg.warum }; sicher = null; malen(); if (!erg.ok) $('staInhalt').scrollTop = 0; }
// Ein Knopf, der etwas wegwirft, will zweimal gedrückt werden.
function zweimal(id, art, text, frage, tun) {
  const wer = art + ':' + id;
  return knopf(sicher === wer ? frage : text, sicher === wer ? 'rot' : 'grau', () => { if (sicher !== wer) { sicher = wer; meldung = null; malen(); } else tun(); });
}

// Ein Eingabefeld für einen Namen. Die Tasten bleiben im Feld (sonst liefe Kim beim Tippen los).
function nameFeld(wert, fertig) {
  const f = el('input'); f.type = 'text'; f.value = wert; f.maxLength = ST.NAME_LANG; f.autocomplete = 'off'; f.spellcheck = false; f.setAttribute('aria-label', 'Name des Spielstands');
  f.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); fertig(); } if (e.key === 'Escape') { e.preventDefault(); if (nenne) { nenne = null; malen(); } else f.blur(); } };
  f.onkeyup = e => e.stopPropagation();
  return f;
}

function oben(i) {
  const j = d.jetzt && d.jetzt(true); if (!j) return;       // auf dem Startbild gibt es nichts zu speichern
  const k = el('div', 'staNeu');
  if (j.warum) { k.append(el('p', '', j.warum)); i.append(k); return; }
  const los = () => { const n = d.jetzt(); if (n.warum) return sag({ ok: false, warum: n.warum }); const e = ST.speichern(n.Z, f.value, n.bild); if (e.ok) auf = null; sag(e, `Gespeichert: ${e.name}`); };
  const f = nameFeld(ST.vorschlag(j.Z), los);
  k.append(f, knopf('💾 Speichern', '', los)); i.append(k);
}

function details(e, a) {
  const k = el('div', 'staMehr');
  const zeile = (was, text) => { if (!text) return; const p = el('p'); p.append(el('b', '', was + ' '), document.createTextNode(text)); k.append(p); };
  zeile('Nächstes Ziel:', a.ziel);
  zeile('Dienstgrad:', `${a.grad} · ${a.sterne} ${a.sterne === 1 ? 'Stern' : 'Sterne'}`);
  zeile('Sorgfalts-Punkte:', String(a.punkte));
  zeile('Auszeichnungen:', a.orden.map(d.orden).filter(Boolean).join(', '));
  zeile('Im Rucksack:', a.sachen.map(d.sachen).filter(Boolean).join(', '));
  if (a.notizen.length) { k.append(el('p', 'staNot', 'Zuletzt im Notizbuch:')); const u = el('ul'); for (const n of a.notizen.slice(-4)) u.append(el('li', '', n)); k.append(u); }
  return k;
}

function karte(e) {
  const a = ST.angaben(e.Z), k = el('div', 'staKarte'); k.dataset.id = e.id;
  const kopf = el('div', 'staKopf');
  if (e.bild) { const b = el('img'); b.src = e.bild; b.alt = ''; kopf.append(b); } else kopf.append(el('div', 'staOhne', `Tag ${a.tag}`));
  const t = el('div', 'staText');
  if (nenne === e.id) {
    const los = () => { const erg = ST.umbenennen(e.id, f.value); if (erg.ok) nenne = null; sag(erg, `Heißt jetzt: ${erg.name}`); };
    const f = nameFeld(e.name, los), z = el('div', 'staNenne'); z.append(f, knopf('OK', '', los)); t.append(z);
    setTimeout(() => { f.focus(); f.select(); }, 0);
  } else t.append(el('b', 'staName', e.name));
  t.append(el('span', '', `Tag ${a.tag} · ${a.wann}`), el('span', 'staWann', `${e.auto ? 'Aufgehoben' : 'Gespeichert'}: ${ST.wannText(e.zeit)}`));
  kopf.append(t); k.append(kopf);
  if (auf === e.id) k.append(details(e, a));
  const r = el('div', 'staKnoepfe');
  r.append(knopf('▶ Laden', '', () => { if (d.vorher) d.vorher(); const erg = ST.laden(e.id); if (!erg.ok) return sag(erg); const f = d.geladen; $('staende').hidden = true; f(erg.name); }));
  r.append(knopf(auf === e.id ? '▴ Weniger' : '▾ Ansehen', 'grau', () => { auf = auf === e.id ? null : e.id; sicher = null; malen(); }));
  r.append(knopf(e.auto ? '✎ Behalten' : '✎ Umbenennen', 'grau', () => { nenne = nenne === e.id ? null : e.id; sicher = null; malen(); }));
  const j = !e.auto && d.jetzt && d.jetzt(true);
  if (j && !j.warum) r.append(zweimal(e.id, 'ueber', '💾 Überschreiben', 'Wirklich überschreiben?', () => { const n = d.jetzt(); if (n.warum) return sag({ ok: false, warum: n.warum }); const erg = ST.ueberschreiben(e.id, n.Z, n.bild); sag(erg, `Überschrieben: ${erg.name}`); }));
  r.append(zweimal(e.id, 'weg', '🗑 Löschen', 'Wirklich löschen?', () => { const erg = ST.loeschen(e.id); if (auf === e.id) auf = null; sag(erg, `Gelöscht: ${e.name}`); }));
  k.append(r); return k;
}

function malen() {
  const i = $('staInhalt'), hoch = i.scrollTop; i.textContent = '';
  oben(i);
  if (meldung) { const m = el('p', 'staMeldung' + (meldung.gut ? ' gut' : ''), meldung.text); m.setAttribute('role', 'status'); i.append(m); }
  const eigen = ST.eigene(), auto = ST.aufgehobene();
  i.append(el('h3', '', `Deine Spielstände (${eigen.length} von ${ST.HOECHSTENS})`));
  if (!eigen.length) i.append(el('p', 'staLeer', d.jetzt ? 'Noch keiner. Gib oben einen Namen ein und tippe auf „Speichern“.' : 'Noch keiner. Speichern kannst du im Spiel mit 💾 oben rechts.'));
  for (const e of eigen) i.append(karte(e));
  if (auto.length) {
    i.append(el('h3', '', 'Vom Spiel aufgehoben'), el('p', 'staLeer', `Das war dein laufendes Spiel, bevor du ein neues angefangen oder ein anderes geladen hast. Die letzten ${ST.AUTO_ZAHL} bleiben hier.`));
    for (const e of auto) i.append(karte(e));
  }
  i.scrollTop = hoch;
}

export function verbinde() { $('staZu').onclick = zu; }
