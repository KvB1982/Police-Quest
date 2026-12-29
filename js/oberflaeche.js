// Blaulicht über Möwenbrück – alles, was über dem 3D-Bild liegt: Sprechblasen, Auswahl, Knöpfe, Notizbuch, Funk.
// Die Kästen selbst stehen in index.html, ihr Aussehen in css/style.css.

import * as DART from './dart.js';
const $ = id => document.getElementById(id);

let weiter = null;          // wird aufgerufen, wenn der Spieler in einer Sprechblase "Weiter" drückt
let wahlFertig = null;      // wird aufgerufen, wenn der Spieler eine Antwort gewählt hat
let wahlZahl = 0;

export function offen() { return !!(weiter || wahlFertig) || !$('fenster').hidden || !$('schloss').hidden || !$('dart').hidden || !$('rucksack').hidden || !$('staende').hidden; }

// Eine Sprechblase zeigen und warten, bis der Spieler weiterklickt.
export function dialog(wer, text) {
  return new Promise(fertig => {
    $('dialog').hidden = false; $('optionen').innerHTML = '';
    $('wer').textContent = wer; $('wer').hidden = !wer;
    $('text').textContent = text; $('weiter').hidden = false;
    weiter = () => { weiter = null; $('dialog').hidden = true; fertig(); };
  });
}

// Eine Frage mit mehreren Antworten. Zurück kommt die Nummer der Antwort (0 = die erste).
export function wahl(wer, frage, antworten) {
  return new Promise(fertig => {
    $('dialog').hidden = false; $('weiter').hidden = true;
    $('wer').textContent = wer; $('wer').hidden = !wer;
    $('text').textContent = frage;
    const o = $('optionen'); o.innerHTML = '';
    wahlZahl = antworten.length;
    wahlFertig = i => { wahlFertig = null; $('dialog').hidden = true; o.innerHTML = ''; fertig(i); };
    antworten.forEach((a, i) => {
      const b = document.createElement('button');
      b.textContent = `${i + 1}  ${a}`; b.onclick = () => wahlFertig && wahlFertig(i);
      o.appendChild(b);
    });
  });
}

// Tasten für Sprechblasen: Leertaste/Enter = weiter, 1 2 3 = Antwort wählen. Gibt true zurück, wenn die Taste verbraucht ist.
export function taste(k) {
  if (!$('dart').hidden) return true;       // beim Dart hört das Fenster selbst auf die Tasten
  if (!$('schloss').hidden) return schlossTaste(k);
  if (!$('fenster').hidden) { if (k === 'Escape' || k === 'Enter' || k === ' ') fensterZu(); return true; }
  if (weiter && (k === ' ' || k === 'Enter' || k === 'e')) { weiter(); return true; }
  if (wahlFertig) { const n = parseInt(k, 10); if (n >= 1 && n <= wahlZahl) wahlFertig(n - 1); return true; }
  return false;
}

// ----------------------------------------------------------------------------- Zahlenschloss
let schlossFertig = null, getippt = '';
function schlossZeigen() { $('schlossZahl').textContent = (getippt + '____').slice(0, 4).split('').join(' '); }
function schlossDruck(z) {
  if (z === 'x') { $('schloss').hidden = true; schlossFertig(null); return; }
  if (z === '<') getippt = getippt.slice(0, -1); else if (getippt.length < 4) getippt += z;
  schlossZeigen();
  if (getippt.length === 4) { $('schloss').hidden = true; schlossFertig(getippt); }
}
function schlossTaste(k) {
  if (/^[0-9]$/.test(k)) schlossDruck(k); else if (k === 'Backspace') schlossDruck('<'); else if (k === 'Escape') schlossDruck('x');
  return true;
}
export function schloss(titel) {
  return new Promise(fertig => {
    getippt = ''; schlossFertig = fertig; $('schlossTitel').textContent = titel; $('schloss').hidden = false; schlossZeigen();
    const t = $('schlossTasten');
    if (!t.children.length) for (const z of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'x']) {
      const b = document.createElement('button'); b.textContent = z === '<' ? '⌫' : z === 'x' ? '✕' : z; b.onclick = () => schlossDruck(z); t.appendChild(b);
    }
  });
}

// ----------------------------------------------------------------------------- Dart (die Regeln stehen in js/dart.js)
// Halten = zielen, loslassen = werfen. Du und der Gegner werft abwechselnd. Zurück kommt { ich, ben, bull }.
export function dart(gegner, klang = () => {}) {
  const c = $('dartBild'), g = c.getContext('2d'), G = 600, R = 245, M = G / 2, name = gegner.split(' ')[0];
  let ich = [], er = [], t = 0, halt = -1, ziel = [0, 0], dran = 'ich', flug = null, warte = 0, text = '', bull = false, letzte = 0, aus = false;
  const summe = l => l.reduce((s, w) => s + w.punkte, 0), taste = {};
  const FARBEN = ['#20201f', '#efe6cd', '#b3261e', '#1f7a3d'];
  const ring = (r0, r1, farbe) => { for (let i = 0; i < 20; i++) { const a = (i - 0.5) * Math.PI / 10 - Math.PI / 2; g.beginPath(); g.arc(M, M, r1 * R, a, a + Math.PI / 10); g.arc(M, M, r0 * R, a + Math.PI / 10, a, true); g.fillStyle = farbe[i % 2]; g.fill(); } };
  const pfeil = ([x, y], farbe, gross = 1) => { const px = M + x * R, py = M + y * R; g.lineWidth = 4 * gross; g.strokeStyle = '#c9ced2'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 15 * gross, py + 22 * gross); g.stroke();
    g.fillStyle = farbe; g.beginPath(); g.moveTo(px + 13 * gross, py + 19 * gross); g.lineTo(px + 32 * gross, py + 30 * gross); g.lineTo(px + 28 * gross, py + 38 * gross); g.lineTo(px + 14 * gross, py + 34 * gross); g.fill(); };
  const hand = () => { const [dx, dy] = DART.schwankt(t, Math.max(0, halt)); return [ziel[0] + dx, ziel[1] + dy]; };
  function malen() {
    g.clearRect(0, 0, G, G);
    g.fillStyle = '#161616'; g.beginPath(); g.arc(M, M, R * 1.21, 0, 7); g.fill();
    ring(DART.RINGE.halb, 1, [FARBEN[0], FARBEN[1]]); ring(DART.RINGE.drei0, DART.RINGE.drei1, [FARBEN[2], FARBEN[3]]); ring(DART.RINGE.zwei0, 1, [FARBEN[2], FARBEN[3]]);
    for (const [r, f] of [[DART.RINGE.halb, FARBEN[3]], [DART.RINGE.bull, FARBEN[2]]]) { g.fillStyle = f; g.beginPath(); g.arc(M, M, r * R, 0, 7); g.fill(); }
    g.fillStyle = '#f4f0e2'; g.font = '700 26px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    DART.ZAHLEN.forEach((n, i) => { const a = i * Math.PI / 10; g.fillText(n, M + Math.sin(a) * R * 1.11, M - Math.cos(a) * R * 1.11); });
    for (const w of er) pfeil(w.ort, '#2f7fd6'); for (const w of ich) pfeil(w.ort, '#ffd23a');
    if (flug) { const k = Math.min(1, flug.t / 0.28); pfeil(flug.ort.map((v, i) => v + (i ? 0.9 : 0.35) * (1 - k)), flug.wer === 'ich' ? '#ffd23a' : '#2f7fd6', 1 + (1 - k) * 1.6); }
    else if (dran === 'ich' && !warte) { const [x, y] = hand(), px = M + x * R, py = M + y * R, r = halt < 0 ? 26 : 14; g.strokeStyle = halt < 0 ? '#ffffffb0' : '#ffd23a'; g.lineWidth = 5;
      g.beginPath(); g.arc(px, py, r, 0, 7); g.moveTo(px - r - 12, py); g.lineTo(px - r + 6, py); g.moveTo(px + r - 6, py); g.lineTo(px + r + 12, py); g.moveTo(px, py - r - 12); g.lineTo(px, py - r + 6); g.moveTo(px, py + r - 6); g.lineTo(px, py + r + 12); g.stroke(); }
    $('dartStand').textContent = `Du ${summe(ich)}  :  ${summe(er)} ${name}`;
    $('dartText').textContent = text || (dran === 'ich' ? (halt < 0 ? 'Finger oder Maus halten: zielen. Loslassen: werfen!' : halt > 2.2 ? 'Der Arm zittert. Wirf!' : 'Ruhig … und loslassen') : `${name} wirft …`);
  }
  const wirf = (wer, ort) => { flug = { wer, ort, t: 0 }; halt = -1; text = ''; };
  return new Promise(fertig => {
    const stelle = e => { const b = c.getBoundingClientRect(), s = G / b.width; ziel = [((e.clientX - b.left) * s - M) / R, ((e.clientY - b.top) * s - M) / R - (e.pointerType === 'mouse' ? 0 : 0.3)]; };       // am Finger etwas höher, damit man das Ziel sieht
    const darf = () => dran === 'ich' && !flug && !warte && !aus;
    c.onpointerdown = e => { e.preventDefault(); if (!darf()) return; try { c.setPointerCapture(e.pointerId); } catch (x) { /* geht auch ohne */ } stelle(e); halt = 0; };
    c.onpointermove = e => { if (darf() && (halt >= 0 || e.pointerType === 'mouse')) stelle(e); };
    c.onpointerup = () => { if (darf() && halt >= 0) wirf('ich', hand()); };
    c.onpointercancel = () => { halt = -1; };
    const runter = e => { taste[e.key] = true; if (e.key === ' ') { e.preventDefault(); if (darf() && halt < 0 && !e.repeat) halt = 0; } if (e.key === 'Enter' && aus) schluss(); };
    const hoch = e => { taste[e.key] = false; if (e.key === ' ' && darf() && halt >= 0) wirf('ich', hand()); };
    addEventListener('keydown', runter); addEventListener('keyup', hoch);
    function schluss() { if ($('dart').hidden) return; $('dart').hidden = true; removeEventListener('keydown', runter); removeEventListener('keyup', hoch); fertig({ ich: summe(ich), ben: summe(er), bull }); }
    $('dartZu').onclick = schluss; $('dartZu').hidden = true; $('dart').hidden = false; letzte = performance.now();
    function bild(jetzt) {
      if ($('dart').hidden) return;
      const dt = Math.min(0.05, (jetzt - letzte) / 1000); letzte = jetzt; t += dt; if (halt >= 0) halt += dt;
      for (const [k, i, v] of [['ArrowLeft', 0, -1], ['ArrowRight', 0, 1], ['ArrowUp', 1, -1], ['ArrowDown', 1, 1]]) if (taste[k]) ziel[i] = Math.max(-1.1, Math.min(1.1, ziel[i] + v * dt * 0.7));
      if (flug && (flug.t += dt) > 0.28) { const w = { ort: flug.ort, ...DART.wertung(...flug.ort) }; (flug.wer === 'ich' ? ich : er).push(w); if (flug.wer === 'ich' && w.punkte === 50) bull = true;
        text = (flug.wer === 'ich' ? 'Du: ' : name + ': ') + w.text; klang(); dran = flug.wer === 'ich' ? 'er' : 'ich'; flug = null; warte = 1.1;
        if (er.length >= DART.WUERFE) { aus = true; const a = summe(ich), b = summe(er); text = a > b ? `Gewonnen! ${a} zu ${b}` : a < b ? `${name} gewinnt, ${b} zu ${a}` : `Unentschieden, ${a} zu ${b}`; $('dartZu').hidden = false; } }
      if (warte && !aus && (warte -= dt) <= 0) { warte = 0; text = ''; if (dran === 'er') wirf('er', DART.benWirft()); }
      malen(); requestAnimationFrame(bild);
    }
    requestAnimationFrame(bild);
  });
}

// ----------------------------------------------------------------------------- Fenster (Notizbuch, Tasche, Funk)
let fensterWahl = null;
function fensterZu() { $('fenster').hidden = true; if (fensterWahl) { const f = fensterWahl; fensterWahl = null; f(-1); } }
export function fenster(titel, zeilen, leer = '') {
  $('fensterTitel').textContent = titel;
  $('fenster').classList.remove('breit');
  const i = $('fensterInhalt'); i.innerHTML = '';
  if (!zeilen.length) { const p = document.createElement('p'); p.textContent = leer; i.appendChild(p); }
  for (const z of zeilen) {
    if (z.kopf) { const h = document.createElement('h3'); h.textContent = z.kopf; i.appendChild(h); continue; }       // eine Überschrift (in der Fallakte)
    const p = document.createElement('p'); if (z.art) p.className = z.art;
    if (z.fett) { const b = document.createElement('b'); b.textContent = z.fett + ' '; p.appendChild(b); } p.appendChild(document.createTextNode(z.text)); i.appendChild(p);
  }
  $('fenster').hidden = false;
}
// Der Kalender (js/kalender.js): zwei Wochen als Raster. tage = Liste aus blatt(), unten = ein Satz darunter.
// Zurück kommt ein Versprechen, das erfüllt ist, sobald das Fenster zu ist.
export function kalender(titel, tage, unten = '') {
  return new Promise(fertig => {
    fenster(titel, [{ text: '' }]);
    $('fenster').classList.add('breit');       // der Kalender braucht Platz für sieben Spalten
    const i = $('fensterInhalt'); i.innerHTML = '';
    const r = document.createElement('div'); r.className = 'kalender';
    for (const t of tage) {
      const k = document.createElement('div'); k.className = 'kTag ' + t.dienst + (t.heute ? ' heute' : '') + (t.vorbei ? ' vorbei' : '');
      const kopf = document.createElement('b'); kopf.textContent = `${t.kurz} ${t.tag}.`; k.appendChild(kopf);
      const d = document.createElement('i'); d.textContent = t.dienstText; k.appendChild(d);
      for (const z of t.zeilen) { const p = document.createElement('span'); if (z.art) p.className = z.art; p.textContent = z.text; k.appendChild(p); }
      r.appendChild(k);
    }
    i.appendChild(r);
    if (unten) { const p = document.createElement('p'); p.textContent = unten; i.appendChild(p); }
    fensterWahl = () => fertig();
  });
}
// Ein Fenster mit Knöpfen zum Auswählen (für den Funk). Zurück kommt die Nummer oder -1 bei "Schließen".
// zeilen = Text wie bei fenster(); dann stehen die Knöpfe oben, damit man nicht erst hinunterscrollen muss (Fallakte, Tasche).
export function auswahlFenster(titel, texte, leer, zeilen = []) {
  return new Promise(fertig => {
    fenster(titel, zeilen, texte.length ? '' : leer);
    fensterWahl = fertig;
    const ort = $('fensterInhalt'), vorn = zeilen.length ? ort.firstChild : null;
    texte.forEach((t, n) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { fensterWahl = null; $('fenster').hidden = true; fertig(n); }; ort.insertBefore(b, vorn); });
  });
}

// ----------------------------------------------------------------------------- Anzeige oben und Knöpfe unten
export function anzeige({ ziel, punkte, uhr, ort }) {
  $('ziel').textContent = ziel ? '➜ ' + ziel : ''; $('punkte').textContent = `⭐ ${punkte}`; $('uhr').textContent = `🕐 ${uhr}`; $('ortName').textContent = ort;
}
export function tacho(kmh) { $('tacho').hidden = kmh === null; if (kmh !== null) $('tacho').textContent = `${Math.round(kmh)} km/h`; }

// Der Wegweiser-Pfeil: winkel in Bogenmaß (0 = geradeaus), weit = Meter bis zum Ziel. null = kein Pfeil.
export function pfeil(winkel, weit) {
  $('pfeil').hidden = winkel === null;
  if (winkel === null) return;
  $('pfeilBild').style.transform = `rotate(${winkel}rad)`; $('pfeilWeit').textContent = `${Math.round(weit)} m`;
}

let alteKnoepfe = '';
// Knöpfe für das, was man gerade tun kann (in der Nähe ansprechen, einsteigen …).
export function knoepfe(liste, druck) {
  const neu = liste.map(l => l.text).join('|');
  if (neu === alteKnoepfe) return;
  alteKnoepfe = neu;
  const k = $('knoepfe'); k.innerHTML = '';
  const finger = document.body.classList.contains('finger');       // "E" ist die Taste für den ersten Knopf – ohne Tastatur lassen wir sie weg
  liste.forEach((l, i) => { const b = document.createElement('button'); b.textContent = (i === 0 && !finger ? 'E  ' : '') + l.text; b.onclick = () => druck(l); k.appendChild(b); });
}

// ----------------------------------------------------------------------------- Bild zur Geschichte
// Zeigt ein Bild über dem ganzen Spiel (die Sprechblase liegt darüber). Ohne Namen verschwindet es wieder.
// Die Bilder liegen in assets/szenen/. Fehlt eines, sieht man einfach weiter das Spiel.
// Bei diesen Bildern ist oben etwas Wichtiges (Gesicht, Mond, Leuchtturm): Auf flachen Bildschirmen wird dort nichts abgeschnitten.
const OBEN_WICHTIG = ['k3_hand', 'k3_heim', 'k5_heim', 'otto_feder'];
export function bild(name) {
  const s = $('szene'), b = $('szeneBild');
  if (!name) { s.hidden = true; return; }
  b.onerror = () => { s.hidden = true; };
  b.onload = () => { s.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; };
  b.style.objectPosition = OBEN_WICHTIG.includes(name) ? '50% 0%' : '';
  b.src = `assets/szenen/${name}.jpg`;
}
export const bildOffen = () => !$('szene').hidden;

// ----------------------------------------------------------------------------- Verfolgung zu Fuß
// Oben der Abstand zum Flüchtenden, am Rand ein rotes Pochen (je näher, desto stärker). null = Anzeige weg.
export function hatz(stand) {
  $('hatz').hidden = !stand; $('hatzRand').hidden = !stand;
  if (!stand) return;
  $('hatzText').textContent = stand.text; $('hatz').classList.toggle('nah', !!stand.nah);
  $('hatzStand').style.width = `${Math.round(Math.max(0.04, Math.min(1, stand.anteil)) * 100)}%`;
  $('hatzRand').style.opacity = stand.rand.toFixed(2);
}
// Der große Knopf zum Zugreifen. text = null: weg. druck wird beim Drücken aufgerufen (schon beim Berühren, nicht erst beim Loslassen).
let griffDruck = null, griffText = null;
export function griff(text, druck) {
  griffDruck = druck || null;
  if (text === griffText) return;
  griffText = text; const b = $('kGriff'); b.hidden = !text; if (text) b.textContent = text;
}
// Der Knopf "Verstärkung": an = zu sehen, da = die Kollegen sind schon gerufen
export function verst(an, da) { const b = $('kVerst'); if (b.hidden === an) b.hidden = !an; b.classList.toggle('da', !!da); b.textContent = da ? '📻 Verstärkung kommt' : '📻 Verstärkung'; }

let toastZeit = null;
export function toast(text) {
  const t = $('toast'); t.textContent = text; t.hidden = false; t.classList.remove('weg'); void t.offsetWidth; t.classList.add('weg');
  clearTimeout(toastZeit); toastZeit = setTimeout(() => { t.hidden = true; }, 2600);
}

// Im Auto: Knöpfe zum Fahren und das Blaulicht. Zu Fuß: die Leiste mit den vier Tätigkeiten.
export function fahrKnoepfe(an, blau = true) { $('kamKnoepfe').hidden = false; $('fahren').hidden = !an; $('neigLeiste').hidden = !an; $('blaulicht').hidden = !an || !blau; $('verben').hidden = an; if (an) $('satz').hidden = true; document.body.classList.toggle('imAuto', an); }

// Die zwei Blinker-Knöpfe: seite 1 = links, −1 = rechts, 0 = aus · hell = leuchtet gerade
export function blinker(seite, hell) {
  for (const [id, s] of [['blinkL', 1], ['blinkR', -1]]) { const b = $(id); b.classList.toggle('blinkt', seite === s); b.classList.toggle('hell', seite === s && !!hell); }
}

// Der Blaulicht-Knopf zeigt, welche Stufe gerade läuft: 0 = aus, 1 = nur Blaulicht, 2 = Blaulicht mit Sirene.
export function blaulicht(stufe) {
  const b = $('blaulicht');
  b.textContent = ['🚨 Blaulicht: aus', '🔵 Nur Blaulicht', '🔵🔊 Blaulicht + Sirene'][stufe];
  b.classList.toggle('an', stufe > 0); b.classList.toggle('laut', stufe === 2);
}

// ----------------------------------------------------------------------------- Point and Click
// Welche der vier Tätigkeiten ist gerade gewählt? (geh, sieh, rede, nimm)
export function verb(v) { for (const b of document.querySelectorAll('#verben button[data-v]')) b.classList.toggle('an', b.dataset.v === v); }
// Die Satz-Zeile über der Leiste, wie in alten Adventures: "👁 Ansehen: Dein Spind". Verschwindet nach ein paar Sekunden.
let satzZeit = null, alterSatz = '';
export function satz(text) {
  if (text === alterSatz && !$('satz').hidden) return;
  alterSatz = text; $('satz').textContent = text; $('satz').hidden = false;
  clearTimeout(satzZeit); satzZeit = setTimeout(() => { $('satz').hidden = true; }, 3500);
}
// Namens-Schildchen über allem, was man antippen kann (die Lupe 🔍). liste = [{ x, y, text, bild }] oder null = weg damit.
export function marken(liste) {
  const m = $('marken');
  if (!liste) { m.hidden = true; return; }
  m.hidden = false;
  while (m.children.length < liste.length) m.appendChild(document.createElement('div'));
  [...m.children].forEach((d, i) => {
    const l = liste[i]; d.hidden = !l; if (!l) return;
    d.textContent = `${l.bild} ${l.text}`; d.style.left = `${l.x}px`; d.style.top = `${l.y}px`;
  });
}

// Startbild: Neues Spiel oder Weiterspielen.
export const menueOffen = () => !$('menue').hidden;      // für die Musik: Startbild zu sehen?
export const schlossOffen = () => !$('schloss').hidden;  // … oder das Zahlenschloss?
// gibtStand() = liegt ein laufendes Spiel im Speicher? · geladen = Name des Spielstands, der gerade geladen wurde · staende(fertig) öffnet das Fenster „Spielstände“
export function menue(gibtStand, geladen, staende) {
  return new Promise(fertig => {
    $('menue').hidden = false; $('weiterSpielen').hidden = !gibtStand();
    $('weiterSpielen').textContent = geladen ? `▶ Weiter: ${geladen}` : 'Weiterspielen';
    $('menueStaende').hidden = false;       // immer da: Auf einem neuen Gerät holt man hier seine Spielstände aus einer Datei
    $('menueStaende').onclick = () => staende(() => { $('menue').hidden = true; fertig('weiter'); });
    $('neuesSpiel').onclick = () => { $('menue').hidden = true; fertig('neu'); };
    $('weiterSpielen').onclick = () => { $('menue').hidden = true; fertig('weiter'); };
  });
}

export function ende(titel, text, punkte, max, notizen, knopf = 'Weiter', folgt = '', orden = [], grad = null) {
  return new Promise(fertig => {
    const rang = punkte >= max * 0.9 ? 'Saubere Arbeit. Otto nickt – mehr Lob gibt es von ihm nicht.' : punkte >= max * 0.7 ? 'Ordentlich. Darauf kann man aufbauen, sagt Otto.' : 'Geschafft. Morgen sitzen die Vorschriften besser.';
    $('endeTitel').textContent = titel; $('endeText').textContent = text;
    // max 0 = ein Tag ohne Dienst (Tag 4, der freie Tag): keine Sorgfalts-Punkte
    $('endePunkte').textContent = max > 0 ? `Sorgfalts-Punkte: ${punkte} von ${max}. ${rang}` : 'Heute gab es keine Sorgfalts-Punkte. Heute hattest du frei.';
    const l = $('endeNotizen'); l.innerHTML = '';
    for (const n of notizen) { const li = document.createElement('li'); li.textContent = n; l.appendChild(li); }
    // Die Auszeichnungen des Tages: verdiente in Farbe, verpasste grau – mit dem Hinweis, wofür es sie gegeben hätte
    const O = $('endeOrden'); O.innerHTML = ''; O.hidden = !orden.length;
    for (const o of orden) { const d = document.createElement('div'); d.className = 'orden' + (o.da ? ' da' : '');
      for (const [art, t] of [['b', o.bild], ['strong', o.name], ['span', o.text]]) { const e = document.createElement(art); e.textContent = t; d.appendChild(e); } O.appendChild(d); }
    const G = $('endeGrad'); G.hidden = !grad;
    if (grad) { G.classList.toggle('neu', !!grad.neu); G.textContent = `${grad.neu ? 'Befördert! ' : ''}${grad.bild} ${grad.name} · ${grad.sterne} ${grad.sterne === 1 ? 'Stern' : 'Sterne'}` + (grad.naechster ? ` (noch ${grad.fehlt} bis ${grad.naechster})` : ''); }
    $('endeZu').textContent = knopf; $('endeFolgt').textContent = folgt;
    $('ende').hidden = false;
    $('endeZu').onclick = () => { $('ende').hidden = true; fertig(); };
  });
}

export function verbinde({ notizbuch, tasche, funk, blaulicht, verb: verbWahl, lupe, verstaerkung }) {
  $('kGriff').addEventListener('pointerdown', e => { e.preventDefault(); if (griffDruck) griffDruck(); });
  $('kVerst').onclick = verstaerkung;
  $('weiter').onclick = () => weiter && weiter();
  $('dialog').onclick = e => { if (e.target.tagName !== 'BUTTON' && weiter) weiter(); };
  $('fensterZu').onclick = fensterZu;
  for (const b of document.querySelectorAll('#verben button[data-v]')) b.onclick = () => verbWahl(b.dataset.v);
  $('kLupe').onclick = lupe; verb('geh');
  $('kNotiz').onclick = notizbuch; $('kTasche').onclick = tasche; $('kFunk').onclick = funk; $('blaulicht').onclick = blaulicht;
}
