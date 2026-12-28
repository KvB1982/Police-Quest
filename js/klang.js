// Blaulicht über Möwenbrück – alle Geräusche.
//
// Jedes Geräusch hat einen Namen (siehe KLAENGE). Liegt dazu eine Aufnahme im Ordner sounds/ und steht ihr
// Dateiname in sounds/liste.json, wird die Aufnahme gespielt. Sonst erzeugt das Spiel einen einfachen Ersatz-Ton
// selbst (oder bleibt bei diesem Geräusch still). So läuft das Spiel auch ganz ohne Sound-Dateien.
// Woher die Aufnahmen stammen, steht in LIZENZEN.md.

export const KLAENGE = {
  sirene: { datei: 'sirene.mp3', laut: 0.35, schleife: true },     // Martinshorn
  motor: { datei: 'motor.mp3', laut: 0.3, schleife: true },        // Motor des Streifenwagens
  markt: { datei: 'markt.mp3', laut: 0.4, schleife: true },        // Stimmen auf dem Marktplatz
  moewen: { datei: 'moewen.mp3', laut: 0.2, schleife: true },      // Möwen und Hafen
  alarm: { datei: 'alarm.mp3', laut: 0.22, schleife: true },        // Alarmanlage am Museum
  funk: { datei: 'funk.mp3', laut: 0.5 },                          // Knacken, wenn der Funk angeht
  schritt: { datei: 'schritt.mp3', laut: 0.25, mal: 0.12 },        // mal: jeder Schritt klingt etwas anders
  tuer: { datei: 'tuer.mp3', laut: 0.5 },
  schloss: { datei: 'schloss.mp3', laut: 0.6 },                    // Spind geht auf
  pling: { datei: 'pling.mp3', laut: 0.4 },                        // Sorgfalts-Punkt bekommen
  hund: { datei: 'hund.mp3', laut: 0.5, mal: 0.06 },
  rumms: { datei: 'rumms.mp3', laut: 0.6 },
  hupe: { datei: 'hupe.mp3', laut: 0.5, schleife: true },          // Hupe (solange man drückt)
  gitarre: { datei: 'gitarre.mp3', laut: 0.5, schleife: true },    // Kim spielt Gitarre (drei Akkorde, immer im Kreis)
  quietschen: { datei: 'quietschen.mp3', laut: 0.5, schleife: true },   // Reifen rutschen (Handbremse, Drift)                        // irgendwo angestoßen
};

let ton = null;                 // die Tonausgabe des Browsers (gibt es erst nach dem ersten Klick oder Tastendruck)
const aufnahmen = {};           // Name → geladene Aufnahme
const laufend = {};             // Name → Schleife, die gerade spielt

// Die Tonausgabe für andere Dateien (wetter.js erzeugt damit Regen, Wind und Donner). null = noch kein Ton erlaubt
export const kontext = () => ton;

// Ist das Spiel nicht zu sehen (Home-Knopf, anderes Programm, Anruf), soll es still sein. iPhone und iPad spielen sonst
// im Hintergrund weiter oder kommen stumm zurück. schlafen(true) = Ton anhalten, schlafen(false) = wieder an.
let still = false;
export function schlafen(ja) {
  still = ja;
  if (!ton) return;
  try { if (ja) ton.suspend(); else ton.resume(); } catch (e) { /* dann eben nicht */ }
}

// Tonausgabe einschalten. Browser erlauben das erst, wenn der Spieler etwas gedrückt hat.
export function an() {
  if (still) return;                // Das Spiel ist gerade nicht zu sehen (anderes Programm, Bildschirm aus): kein Ton
  if (ton) { if (ton.state !== 'running') ton.resume(); return; }
  try { ton = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ton = null; return; }
  laden();
}

async function laden() {
  for (const name of Object.keys(FANFAREN)) musikLaden(name);       // müssen sofort da sein, wenn sie gebraucht werden
  let liste = [];
  try { liste = await (await fetch('sounds/liste.json')).json(); } catch (e) { liste = []; }
  for (const [name, k] of Object.entries(KLAENGE)) {
    if (!liste.includes(k.datei)) continue;
    try { aufnahmen[name] = await ton.decodeAudioData(await (await fetch('sounds/' + k.datei)).arrayBuffer()); } catch (e) { /* Datei fehlt oder ist kaputt: Ersatz-Ton */ }
  }
}

// Ein kurzer selbst erzeugter Ton: Tonhöhe in Hertz, Dauer in Sekunden.
function piep(hz, dauer, laut = 0.06, art = 'sine') {
  const o = ton.createOscillator(), g = ton.createGain();
  o.type = art; o.frequency.value = hz; g.gain.value = laut; g.gain.exponentialRampToValueAtTime(0.001, ton.currentTime + dauer);
  o.connect(g).connect(ton.destination); o.start(); o.stop(ton.currentTime + dauer);
}
const ERSATZ = {
  pling: () => piep(880, 0.12), rumms: () => piep(110, 0.3, 0.12, 'triangle'), funk: () => piep(1400, 0.06, 0.04, 'square'),
  schloss: () => piep(520, 0.08, 0.05, 'square'), tuer: () => piep(180, 0.12, 0.06, 'triangle'),
  nebelhorn,
};
// Das Nebelhorn am Kai (selbst erzeugt): zwei tiefe Töne, die langsam anschwellen und am Ende etwas absinken.
function nebelhorn() {
  const t = ton.currentTime, g = ton.createGain(), f = ton.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.5); g.gain.setValueAtTime(0.16, t + 2.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
  f.connect(g).connect(ton.destination);
  for (const hz of [147, 220]) { const o = ton.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.frequency.setValueAtTime(hz, t + 2.2); o.frequency.linearRampToValueAtTime(hz * 0.93, t + 3.4); o.connect(f); o.start(t); o.stop(t + 3.7); }
}

// Ein Geräusch einmal abspielen.
// Der Blinker tickt: beim Angehen etwas höher als beim Ausgehen (kein eigenes Geräusch, nur zwei kurze Töne)
export function tick(an) { if (ton && !still) piep(an ? 1500 : 1150, 0.025, 0.05, 'square'); }

export function spiel(name, laut = 1) {
  if (!ton) return;
  if (FANFAREN[name]) return fanfareSpielen(name);
  const a = aufnahmen[name];
  if (!a) { if (ERSATZ[name]) ERSATZ[name](); return; }
  const q = ton.createBufferSource(), g = ton.createGain();
  q.buffer = a; g.gain.value = KLAENGE[name].laut * laut; q.connect(g).connect(ton.destination);
  const mal = KLAENGE[name].mal || 0;                      // etwas höher oder tiefer, damit es nicht immer gleich klingt
  if (mal) q.playbackRate.value = 1 + (Math.random() * 2 - 1) * mal;
  q.start();
}

// Herzschlag bei einer Verfolgung zu Fuß (selbst erzeugt: zwei dumpfe Schläge kurz hintereinander). In jedem Bild aufrufen.
// stark = 0…1: je näher du dem Flüchtenden bist, desto schneller und lauter schlägt es.
let herzZeit = 0;
function bumm(wann, laut) {
  const o = ton.createOscillator(), g = ton.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(74, wann); o.frequency.exponentialRampToValueAtTime(38, wann + 0.13);
  g.gain.setValueAtTime(0.0001, wann); g.gain.exponentialRampToValueAtTime(laut, wann + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, wann + 0.2);
  o.connect(g).connect(ton.destination); o.start(wann); o.stop(wann + 0.22);
}
export function herz(dt, stark) {
  if (!ton || still) return;
  if ((herzZeit -= dt) > 0) return;
  herzZeit = 0.95 - stark * 0.5;       // von etwa 60 bis über 130 Schläge in der Minute
  const laut = 0.25 + stark * 0.45; bumm(ton.currentTime + 0.01, laut); bumm(ton.currentTime + 0.17, laut * 0.7);
}

// Solange jemand spricht, werden Musik und Sirene leiser, damit man den Satz versteht. Beide laufen dafür durch einen
// eigenen Regler. Nach dem Satz bleibt es noch kurz leise, sonst würde es zwischen zwei Sätzen auf und ab gehen.
const BEIM_SPRECHEN = { musik: 0.4, sirene: 0.25 };      // auf diesen Teil der Lautstärke
const SPRECH_PAUSE = 0.7;                                // so viele Sekunden nach dem Satz wird es wieder lauter
const regler = {};
function reglerFuer(name) {
  if (!regler[name]) { const g = regler[name] = ton.createGain(); g.gain.value = spricht ? BEIM_SPRECHEN[name] : 1; g.connect(ton.destination); }
  return regler[name];
}
function platzFuerStimme(ja) {
  const t = ton.currentTime + (ja ? 0 : SPRECH_PAUSE);
  for (const [name, g] of Object.entries(regler)) { g.gain.cancelScheduledValues(ton.currentTime); g.gain.setTargetAtTime(ja ? BEIM_SPRECHEN[name] : 1, t, ja ? 0.08 : 0.35); }
}

// Ein Dauer-Geräusch ein- oder ausschalten. laut = 0…1 (0 schaltet es aus), tempo = wie schnell es abgespielt wird.
export function schleife(name, laut, tempo = 1) {
  if (!ton) return;
  let s = laufend[name];
  if (laut <= 0.01) { if (s) { s.q.stop(); delete laufend[name]; } return; }
  if (!s) {
    const g = ton.createGain(); g.connect(name === 'sirene' ? reglerFuer('sirene') : ton.destination);
    let q;
    if (aufnahmen[name]) { q = ton.createBufferSource(); q.buffer = aufnahmen[name]; q.loop = true; }
    else if (name === 'sirene') { q = ton.createOscillator(); q.type = 'square'; }       // Ersatz: zwei Töne im Wechsel
    else if (name === 'motor') { q = ton.createOscillator(); q.type = 'sawtooth'; }      // Ersatz: tiefes Brummen
    else return;
    q.connect(g); q.start(); s = laufend[name] = { q, g, echt: !!aufnahmen[name] };
  }
  const grund = KLAENGE[name].laut * laut;
  if (s.echt) { s.g.gain.value = grund; s.q.playbackRate.value = tempo; }
  else if (name === 'sirene') { s.g.gain.value = 0.02 * laut; s.q.frequency.value = Math.floor(ton.currentTime * 1.4) % 2 ? 440 : 585; }
  else { s.g.gain.value = 0.015 * laut; s.q.frequency.value = 45 * tempo; }
}

// ------------------------------------------------------------------ Hintergrundmusik
//
// Zu jeder Stimmung gibt es ein Musikstück im Ordner musik/ (Schleifen von 80 Sekunden, Quellen in LIZENZEN.md).
// Das Spiel sagt in jedem Bild, welche Stimmung gerade passt: musik('wache'). Bleibt der Wunsch eine Weile gleich,
// blendet die Musik weich hinüber. Geladen wird ein Stück erst, wenn es zum ersten Mal gebraucht wird.
export const MUSIK = {
  // schleife = so viele Sekunden dauert eine Runde (das Stück hat am Ende etwas Überlapp, tools/musik_melodie.mjs). ersatz = falls der Browser die Datei nicht abspielen kann
  titel: { datei: 'melodie_titel.m4a', laut: 0.24, schleife: 68.5714, ersatz: { datei: 'titel.mp3', laut: 0.5 } },       // Startbild: die Erkennungsmelodie
  wache: { datei: 'wache.mp3', laut: 0.4 },          // auf der Wache
  streife: { datei: 'streife.mp3', laut: 0.4 },      // unterwegs in der Stadt
  streife2: { datei: 'streife2.mp3', laut: 0.4 },    // unterwegs in der Stadt, an jedem zweiten Tag (damit es nicht immer dasselbe ist)
  hafen: { datei: 'hafen.mp3', laut: 0.45 },         // zu Fuß am Wasser
  daheim: { datei: 'daheim.mp3', laut: 0.4 },        // in der eigenen Wohnung
  frei: { datei: 'frei.mp3', laut: 0.42 },           // freier Tag oder Feierabend in der Stadt
  park: { datei: 'park.mp3', laut: 0.42 },           // im Stadtpark
  abend: { datei: 'abend.mp3', laut: 0.42 },         // abends privat unterwegs
  jagd: { datei: 'melodie_jagd.m4a', laut: 0.34, schleife: 63.1579, ersatz: { datei: 'jagd.mp3', laut: 0.9 } },          // Verfolgungen: die Erkennungsmelodie, schnell
  museum: { datei: 'museum.mp3', laut: 0.45 },       // im dunklen Museum
  spannung: { datei: 'spannung.mp3', laut: 0.5 },    // nachts im Dienst, Alarm
  raetsel: { datei: 'raetsel.mp3', laut: 0.45 },     // Zahlenschloss
};
// Kurze Stücke aus der Erkennungsmelodie, einmal gespielt: S.klang('festnahme'). Solange sie laufen, macht die Hintergrundmusik Platz.
export const FANFAREN = { festnahme: { datei: 'melodie_festnahme.m4a', laut: 0.38 }, tagesende: { datei: 'melodie_tagesende.m4a', laut: 0.35 } };
const MUSIK_STUFEN = [1, 0.45, 0];      // Schalter 🎵: laut → leise → aus
const MUSIK_WARTEN = 1.2;               // so viele Sekunden muss ein Wunsch gleich bleiben, bevor die Musik wechselt
const MUSIK_BLENDE = 1.8;               // so viele Sekunden dauert das Überblenden
const MUSIK_MERKEN = 'blaulicht.musik.v1';
const stuecke = {};                     // Name → geladenes Stück (oder 'laedt', 'fehlt')
let musikPlatz = null, fanfare = null;        // Regler, der die Hintergrundmusik für eine Fanfare leise macht, und die Fanfare, die gerade läuft
let musikStufe = 0, musikAus = null, wunsch = null, wunschSeit = 0, spielt = null;      // spielt = { name, q, g }
try { musikStufe = Math.min(2, Math.max(0, +localStorage.getItem(MUSIK_MERKEN) || 0)); } catch (e) { musikStufe = 0; }

// Schalter: 0 = laut, 1 = leise, 2 = aus. Ohne Zahl wird eine Stufe weitergeschaltet. Gibt die neue Stufe zurück.
export function musikSchalter(stufe) {
  musikStufe = stufe === undefined ? (musikStufe + 1) % MUSIK_STUFEN.length : stufe;
  try { localStorage.setItem(MUSIK_MERKEN, musikStufe); } catch (e) { /* dann merkt es sich das Spiel eben nicht */ }
  if (musikAus) musikAus.gain.setTargetAtTime(MUSIK_STUFEN[musikStufe], ton.currentTime, 0.15);
  if (fanfare) fanfare.g.gain.setTargetAtTime(FANFAREN[fanfare.name].laut * MUSIK_STUFEN[musikStufe], ton.currentTime, 0.15);
  return musikStufe;
}
export const musikStand = () => ({ regler: Object.fromEntries(Object.entries(regler).map(([n, g]) => [n, +g.gain.value.toFixed(2)])), stufe: musikStufe, wunsch, spielt: spielt && spielt.name, fanfare: fanfare && fanfare.name, platz: musikPlatz && +musikPlatz.gain.value.toFixed(2), ersatz: Object.keys(MUSIK).filter(n => MUSIK[n].ersetzt), geladen: Object.keys(stuecke).filter(n => stuecke[n] && stuecke[n].duration) });

async function musikLaden(name) {
  stuecke[name] = 'laedt';
  const holen = async datei => ton.decodeAudioData(await (await fetch('musik/' + datei)).arrayBuffer()), M = MUSIK[name] || FANFAREN[name];
  try { stuecke[name] = await holen(M.datei); } catch (e) {
    try { if (!M.ersatz) throw e; const a = await holen(M.ersatz.datei); Object.assign(M, M.ersatz, { schleife: 0, ersetzt: true }); stuecke[name] = a; } catch (f) { stuecke[name] = 'fehlt'; }
  }
}
function musikWeg() {       // Musik → Schalter 🎵 → Platz für Fanfaren → Platz für Stimmen → Lautsprecher
  if (musikAus) return;
  musikAus = ton.createGain(); musikAus.gain.value = MUSIK_STUFEN[musikStufe]; musikPlatz = ton.createGain(); musikAus.connect(musikPlatz); musikPlatz.connect(reglerFuer('musik'));
}
function fanfareSpielen(name) {
  const a = stuecke[name];
  if (musikStufe === 2 || !(a && a.duration)) return;
  musikWeg();
  const t = ton.currentTime, q = ton.createBufferSource(), g = ton.createGain();
  if (fanfare) { fanfare.g.gain.setTargetAtTime(0, t, 0.1); fanfare.q.stop(t + 0.6); }
  q.buffer = a; g.gain.value = FANFAREN[name].laut * MUSIK_STUFEN[musikStufe]; q.connect(g).connect(reglerFuer('musik'));
  const p = musikPlatz.gain; p.cancelScheduledValues(t); p.setTargetAtTime(0, t, 0.08); p.setTargetAtTime(1, t + a.duration - 1, 0.6);
  fanfare = { name, q, g }; q.onended = () => { if (fanfare && fanfare.q === q) fanfare = null; }; q.start();
}

// Welche Musik passt gerade? In jedem Bild aufrufen. null = keine Musik.
export function musik(name) {
  if (!ton) return;
  const jetzt = ton.currentTime;
  if (name !== wunsch) { wunsch = name; wunschSeit = jetzt; }
  if (musikStufe === 2) {                                                    // ausgeschaltet: nichts laden, Laufendes ausblenden
    if (spielt) { spielt.g.gain.setTargetAtTime(0, jetzt, 0.2); spielt.q.stop(jetzt + 1.5); spielt = null; }
    return;
  }
  if (name && !stuecke[name]) musikLaden(name);
  const dran = spielt ? spielt.name : null;
  if (name === dran || (dran && jetzt - wunschSeit < MUSIK_WARTEN)) return;  // nicht bei jedem kurzen Wechsel umschalten
  if (name && !(stuecke[name] && stuecke[name].duration)) { if (stuecke[name] !== 'fehlt') return; name = null; if (!dran) return; }
  musikWeg();
  if (spielt) { const alt = spielt; alt.g.gain.setTargetAtTime(0, jetzt, MUSIK_BLENDE / 4); alt.q.stop(jetzt + MUSIK_BLENDE * 1.5); spielt = null; }
  if (!name) return;
  const q = ton.createBufferSource(), g = ton.createGain();
  q.buffer = stuecke[name]; q.loop = true; if (MUSIK[name].schleife) { q.loopStart = 0.5; q.loopEnd = 0.5 + MUSIK[name].schleife; } g.gain.value = 0; g.gain.setTargetAtTime(MUSIK[name].laut, jetzt, MUSIK_BLENDE / 4);
  q.connect(g).connect(musikAus); q.start();
  spielt = { name, q, g };
}

// ------------------------------------------------------------------ Stimmen
//
// Zu den Sätzen in den Sprechblasen gibt es Aufnahmen im Ordner sprache/ (eine feste Stimme je Figur, dazu ein Erzähler).
// sprache/liste.json sagt, welcher Satz welche Datei hat (geschrieben von tools/sprache.mjs). Hat ein Satz keine
// Aufnahme, bleibt es still und man liest wie bisher. Geladen wird eine Aufnahme erst, wenn ihr Satz dran ist.
const STIMME_LAUT = 1;                  // Lautstärke der Stimmen
const STIMME_MERKEN = 'blaulicht.stimme.v1';
let stimmeAn = true, stimmen = null, spricht = null, sprichNr = 0;
try { stimmeAn = localStorage.getItem(STIMME_MERKEN) !== 'aus'; } catch (e) { stimmeAn = true; }
const stimmenListe = () => stimmen || (stimmen = fetch('sprache/liste.json').then(a => a.json()).catch(() => ({})));

// Schalter 🗣: Stimmen an oder aus. Gibt zurück, ob sie jetzt an sind.
export function stimmeSchalter(an) {
  stimmeAn = an === undefined ? !stimmeAn : an;
  try { localStorage.setItem(STIMME_MERKEN, stimmeAn ? 'an' : 'aus'); } catch (e) { /* dann merkt es sich das Spiel eben nicht */ }
  if (!stimmeAn) schweig();
  return stimmeAn;
}
export const stimmeStand = () => ({ an: stimmeAn, spricht: spricht && spricht.datei });

// Was gerade gesprochen wird, hört auf (der Spieler hat weitergeklickt).
export function schweig() {
  sprichNr++;
  if (!spricht) return;
  const s = spricht; spricht = null; platzFuerStimme(false);
  try { s.g.gain.setTargetAtTime(0, ton.currentTime, 0.03); s.q.stop(ton.currentTime + 0.15); } catch (e) { /* war schon zu Ende */ }
}

// Einen Satz sprechen, wenn es eine Aufnahme dazu gibt. wer = Name in der Sprechblase ('' = Erzähler).
// Wer mit await darauf wartet, macht erst weiter, wenn der Satz zu Ende gesprochen ist (ohne Aufnahme: sofort).
export async function sprich(wer, text) {
  schweig();
  if (!ton || !stimmeAn || still) return;
  const nr = sprichNr;
  const datei = (await stimmenListe())[wer + '|' + text];
  if (!datei || nr !== sprichNr) return;
  let a = null;
  try { a = await ton.decodeAudioData(await (await fetch('sprache/' + datei)).arrayBuffer()); } catch (e) { return; }
  if (nr !== sprichNr) return;                    // inzwischen ist schon der nächste Satz dran
  const q = ton.createBufferSource(), g = ton.createGain();
  q.buffer = a; g.gain.value = STIMME_LAUT; q.connect(g).connect(ton.destination); q.start();
  spricht = { q, g, datei }; platzFuerStimme(true);
  // Zurück kommt ein Versprechen, das erfüllt ist, wenn der Satz zu Ende ist (oder abgebrochen wurde).
  return new Promise(fertig => { q.onended = () => { if (spricht && spricht.q === q) { spricht = null; platzFuerStimme(false); } fertig(); }; });
}

export function alleAus() { for (const n of Object.keys(laufend)) schleife(n, 0); }
