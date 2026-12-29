// Blaulicht über Möwenbrück – der "Service Worker". Das ist ein kleiner Helfer, den der Browser im Hintergrund laufen lässt.
// Er merkt sich alle Dateien des Spiels in einem Zwischenspeicher (Cache). Dadurch startet das Spiel
// auf iPad und iPhone auch ohne Internet, wenn es vorher einmal mit Internet geladen wurde. (Vorbild: sw.js in Powershot.)
//
// Zwei Regeln:
//   1. Programm-Dateien (HTML, CSS, JavaScript): zuerst im Internet nachsehen, damit Änderungen sofort
//      ankommen. Nur wenn kein Internet da ist, nehmen wir die gemerkte Datei.
//   2. Große Dateien (Modelle, Bodenbilder, Geräusche, Musik, three.js): zuerst die gemerkte Datei nehmen –
//      das spart jedes Mal viele Megabyte Herunterladen.
//
// Wenn du ein Modell, ein Geräusch oder ein Musikstück austauschst (gleicher Dateiname, neuer Inhalt), erhöhe VERSION um 1
// und schreib die geänderten Dateien mit der neuen Versions-Nummer in NEU. Nur die werden frisch geholt; alles andere wandert
// aus dem alten Speicher mit – auch wenn das Gerät ein paar Versionen übersprungen hat.
// (Früher wurde alles weggeworfen, sobald mehr als eine Version dazwischen lag. Dann musste das iPad über 100 MB neu laden,
// und was dabei nicht ankam, blieb eine Kiste. Am 11.12.2026 gab es acht Versionen an einem Tag – und wieder Kisten.)

const VERSION = 24;
const CACHE = 'blaulicht-v' + VERSION;
// Datei → seit welcher Version sie ihren heutigen Inhalt hat. Ein alter Speicher darf sie nur mitbringen, wenn er mindestens so neu ist.
// Einträge bleiben stehen (nur die Nummer ändert sich, wenn die Datei noch einmal getauscht wird).
const NEU = {
  // Version 24: Svea im Laufzeug ohne Risse am Oberteil, Uniform mit glattem Hals und glatten Schulterklappen
  'assets/modelle/svea3_sport.glb': 24, 'assets/modelle/svea4_dienst.glb': 24,
  // Version 23: Bilder neu gemalt, Kommissar Wendt sieht überall aus wie im Spiel
  'assets/szenen/g_wendt.jpg': 23, 'assets/szenen/g_vernehmung.jpg': 23, 'assets/szenen/k3_dach.jpg': 23, 'assets/szenen/k3_schatten.jpg': 23, 'assets/szenen/k5_bericht.jpg': 23,
  'assets/szenen/rtw_brinkmann.jpg': 23, 'assets/szenen/zelle_timo.jpg': 23, 'assets/szenen/tuer_auf.jpg': 23, 'assets/szenen/museum_stoss.jpg': 23,
  // Version 22: lebendiges Stehen für alle, eigener Gang für die Frauen
  'assets/modelle/bewegungen_polizei.glb': 22, 'assets/modelle/bewegungen_frau.glb': 22, 'assets/modelle/bewegungen_mann.glb': 22,
  // Version 21: Svea privat mit lockeren Händen
  'assets/modelle/svea3.glb': 21,
  'assets/szenen/um_sport.jpg': 10,
  'assets/modelle/bewegungen_svea.glb': 18,
  // Version 20: Bewegungen zu Svea im Laufzeug
  'assets/modelle/bewegungen_svea_sport.glb': 20,
  // Version 19: Svea auf allen Bildern mit dem neuen Gesicht und Pferdeschwanz
  'assets/szenen/g_svea_park.jpg': 19, 'assets/szenen/g_svea_kneipe.jpg': 19, 'assets/szenen/g_svea_dienst.jpg': 19, 'assets/szenen/g_kneipe.jpg': 19,
  'assets/szenen/k4_svea_kommt.jpg': 19, 'assets/szenen/k4_zusammen.jpg': 19, 'assets/szenen/k4_anstossen.jpg': 19, 'assets/szenen/k4_geschenk.jpg': 19,
  'assets/szenen/k4_kai.jpg': 19, 'assets/szenen/k4_nummer.jpg': 19,
};
const AELTESTE = 8;       // Speicher von noch älteren Versionen werfen wir ganz weg (damals gab es diese Liste noch nicht)
const seitWann = (adresse) => { const pfad = new URL(adresse).pathname; for (const n in NEU) if (pfad.endsWith('/' + n)) return NEU[n]; return 0; };

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const jetzt = await caches.open(CACHE);
    // Alte Speicher, den neuesten zuerst: Was sich seitdem nicht geändert hat, zieht in den neuen Speicher um.
    const alte = (await caches.keys()).filter(n => n !== CACHE).map(n => ({ name: n, v: /^blaulicht-v\d+$/.test(n) ? +n.slice(11) : -1 })).sort((a, b) => b.v - a.v);
    for (const { name, v } of alte) {
      if (v >= AELTESTE && v < VERSION) try {
        const alt = await caches.open(name);
        for (const req of await alt.keys()) {
          if (/\.json(\?|$)/.test(req.url)) continue;                       // Listen immer frisch holen
          if (seitWann(req.url) > v) continue;                             // diese Datei ist inzwischen getauscht worden
          if (await jetzt.match(req, { ignoreVary: true })) continue;
          const antwort = await alt.match(req); if (antwort) await jetzt.put(req, antwort);
        }
      } catch (e) { /* dann wird eben neu geladen */ }
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// Holt eine Datei aus dem Internet und merkt sie sich (nur wenn sie wirklich ganz angekommen ist)
async function holen(request) {
  const antwort = await fetch(request);
  if (antwort.status === 200) (await caches.open(CACHE)).put(request, antwort.clone());
  return antwort;
}

// Gehört die Adresse zum Spiel? (eigene Dateien und three.js von jsDelivr)
function gehoertDazu(url) {
  return url.origin === self.location.origin || url.hostname === 'cdn.jsdelivr.net';
}

// Beim allerersten Start lädt die Seite ihre Dateien, bevor der Helfer mithören kann.
// Deshalb schickt uns die Seite danach eine Liste dieser Dateien (siehe index.html) und wir holen sie nach.
self.addEventListener('message', (event) => {
  const liste = (event.data && event.data.merken) || [];
  event.waitUntil((async () => {
    for (const adresse of liste) {
      try {
        if (!gehoertDazu(new URL(adresse))) continue;
        if (!(await caches.match(adresse, { ignoreVary: true }))) await holen(new Request(adresse));
      } catch (e) { /* diese Datei klappt nicht – beim nächsten Start wieder versuchen */ }
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!gehoertDazu(url)) return;
  const eigene = url.origin === self.location.origin;

  // Listen (liste.json) zählen als Programm: Sie sagen, welche Geräusche es gibt, und müssen immer frisch sein
  const gross = !eigene || (/\/(assets|sounds|musik|icons)\//.test(url.pathname) && !/\.json$/.test(url.pathname)) || /\/sprache\/.*\.mp3$/.test(url.pathname);
  event.respondWith((async () => {
    // ignoreVary: Die gemerkte Datei passt auch dann, wenn der Browser beim Nachfragen andere Kopfzeilen mitschickt
    // (sonst findet er three.js ohne Internet nicht wieder).
    const gemerkt = await caches.match(request, { ignoreSearch: eigene && !gross, ignoreVary: true });
    if (gross) return gemerkt || holen(request);                 // Regel 2
    try { return await holen(request); }                         // Regel 1
    catch (e) { if (gemerkt) return gemerkt; throw e; }
  })());
});
