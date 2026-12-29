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

// ---- Als Datei mitnehmen: am iPad und iPhone über „Teilen“ (AirDrop, „In Dateien sichern“ …), sonst als Download.
function herunter(datei) {
  const u = URL.createObjectURL(datei), a = el('a'); a.href = u; a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
async function sichere(id) {
  let bild = '';
  if (!id && d.jetzt) { const n = d.jetzt(); if (!n.warum) bild = n.bild; }       // das laufende Spiel so mitnehmen, wie es gerade ist
  const p = ST.alsDatei(id, bild); if (!p) return sag({ ok: false, warum: 'Es gibt noch keinen Spielstand zum Sichern.' });
  const datei = new File([p.text], p.name, { type: 'application/json' }), finger = matchMedia('(pointer: coarse)').matches;
  const fertig = p.zahl === 1 ? 'Der Spielstand ist als Datei gesichert.' : `${p.zahl} Spielstände sind als Datei gesichert.`;
  if (finger && navigator.canShare && navigator.canShare({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); if (offen()) sag({ ok: true }, fertig); return; }
    catch (e) { if (e.name === 'AbortError') return; }       // abgebrochen ist kein Fehler; ging Teilen nicht, dann eben herunterladen
  }
  herunter(datei); if (offen()) sag({ ok: true }, `${fertig} Sie heißt ${p.name}.`);
}
const viele = n => n === 1 ? 'Ein Spielstand' : `${n} Spielstände`;
async function hole(datei) {
  let text = ''; try { text = await datei.text(); } catch (e) { text = ''; }
  if (!offen()) return;
  const erg = ST.ausDatei(text); if (!erg.ok) return sag(erg);
  const s = [];
  if (erg.neu) s.push(`${viele(erg.neu)} ${erg.neu === 1 ? 'ist' : 'sind'} dazugekommen. Tippe auf „▶ Laden“, um damit weiterzuspielen.`);
  if (erg.da) s.push(erg.neu ? `${viele(erg.da)} hattest du schon.` : 'Diese Spielstände hast du schon alle.');
  if (erg.voll) s.push(`${viele(erg.voll)} ${erg.voll === 1 ? 'passte' : 'passten'} nicht mehr in die Liste. Lösche einen alten und hol die Datei noch einmal.`);
  if (erg.kaputt) s.push(`${viele(erg.kaputt)} in der Datei ${erg.kaputt === 1 ? 'war' : 'waren'} beschädigt.`);
  meldung = { text: s.join(' '), gut: !erg.voll && !erg.kaputt }; sicher = null; malen(); $('staInhalt').scrollTop = 0;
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
  r.append(knopf('📤 Als Datei', 'grau', () => sichere(e.id)));
  const j = !e.auto && d.jetzt && d.jetzt(true);
  if (j && !j.warum) r.append(zweimal(e.id, 'ueber', '💾 Überschreiben', 'Wirklich überschreiben?', () => { const n = d.jetzt(); if (n.warum) return sag({ ok: false, warum: n.warum }); const erg = ST.ueberschreiben(e.id, n.Z, n.bild); sag(erg, `Überschrieben: ${erg.name}`); }));
  r.append(zweimal(e.id, 'weg', '🗑 Löschen', 'Wirklich löschen?', () => { const erg = ST.loeschen(e.id); if (auf === e.id) auf = null; sag(erg, `Gelöscht: ${e.name}`); }));
  k.append(r); return k;
}

function malen() {
  const i = $('staInhalt'), hoch = i.scrollTop; i.textContent = '';
  oben(i);
  const w = el('div', 'staDateien'); w.append(knopf('📤 Alle in eine Datei', 'grau', () => sichere()), knopf('📂 Aus Datei holen', 'grau', () => $('staDatei').click())); i.append(w);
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

export function verbinde() {
  $('staZu').onclick = zu;
  $('staDatei').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) hole(f); };       // leeren, damit man dieselbe Datei noch einmal wählen kann
}
