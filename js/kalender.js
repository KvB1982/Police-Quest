// Blaulicht über Möwenbrück – der feste Kalender der Geschichte (ohne Grafik, in node testbar).
//
// Wunsch von Kristian (11.12.2026): „Irgendwie passt das mit den Tagen nicht so ganz zusammen in der Geschichte,
// bitte alle prüfen und fix im Kalender einbauen, wann was passiert“ und „Kim hat auch irgendwann Geburtstag, fest im Kalender eintragen“.
//
// Hier steht für jeden Tag der Geschichte, welcher Wochentag und welches Datum es ist.
// Die Kapitel selbst nennen nur Wochentage („Montag, 5:10 Uhr …“). Diese Datei ist die eine Stelle, an der alles zusammenpasst:
//
//   Mo  5.10.  Tag 1  Erster Tag im Streifendienst, nachts der Einbruch im Stadtmuseum
//   Di  6.10.  Tag 2  Die Spur der Feder
//   Mi  7.10.  Tag 3  Stadtarchiv, in der Nacht auf Donnerstag die Falle
//   Do  8.10.  Tag 4  Frei (Befehl von Wendt). Jan Dirks wird 30, abends im Rostigen Anker. Kim lernt Svea kennen
//   Fr  9.10.         Frühdienst ohne besondere Vorkommnisse (wird nicht gespielt). Der Große holt den Brief im Pfandhaus
//   Sa 10.10., So 11.10.  Wochenende, frei (wird nicht gespielt)
//   Mo 12.10.  Tag 5  Sveas erster Tag in der Wache. Der fünfte Brief
//   Di 13.10.  Tag 6  Die Nacht am Kai: 23 Uhr, Liegeplatz 9, der Kutter Graureiher (Fall 2 beginnt)
//   Mi 14.10.  Tag 7  Morgengrauen an der Mole: Brinkmann sagt aus
//   Do 15.10.  Tag 8  10 Uhr großer Teich mit Svea, 12 Uhr Bootsübergabe am Fischerkai, Heins Schuppen brennt
//   Sa 17.10.         Kims Geburtstag (kommt noch)
//
// Neuer Tag in der Geschichte? Hier in KAPITEL eintragen (Merker des Kapitels → wie viele Tage nach dem ersten Montag) und in EINTRAEGE, was passiert.

export const MONAT = 'Oktober', MONAT_NR = 10, ERSTER = 5;       // Tag 1 ist Montag, der 5. Oktober
export const WOCHENTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

// Merker eines Kapitels → Tage seit dem ersten Montag (das späteste Kapitel zuerst)
export const KAPITEL = [['k8', 10], ['k7', 9], ['k6', 8], ['k5', 7], ['k4', 3], ['k3', 2], ['k2', 1]];
export const GEBURTSTAG = 12;       // Kims Geburtstag: Samstag, 17. Oktober

// Wie sieht der Dienstplan an einem Tag aus?
const DIENST = { 3: 'frei', 5: 'frei', 6: 'frei', 8: 'nacht', 12: 'frei', 13: 'frei' };
const DIENST_TEXT = { frei: 'frei', nacht: 'Nachtdienst', dienst: 'Frühdienst' };

// Was steht im Kalender? tag = Tage seit dem ersten Montag, wenn = erst zu sehen, wenn Kim es weiß (Merker), art = Farbe im Kalender
export const EINTRAEGE = [
  { tag: 0, text: 'Erster Tag im Streifendienst' },
  { tag: 0, text: 'Nachts: Alarm im Stadtmuseum', wenn: 'alarm' },
  { tag: 1, text: 'Die Spur der Feder', wenn: 'k2' },
  { tag: 2, text: 'Besuch im Stadtarchiv', wenn: 'k3archiv' },
  { tag: 2, text: 'Nacht: die Falle im Archiv', wenn: 'k3nacht' },
  { tag: 3, text: 'Jan wird 30 · 19 Uhr Rostiger Anker', wenn: 'k4handy', art: 'fest' },
  { tag: 6, text: 'Essen bei Mama und Papa', wenn: 'handy', art: 'fest' },
  { tag: 7, text: 'Sveas erster Tag in der Wache', wenn: 'k4kneipe', art: 'fest' },
  { tag: 7, text: 'Der fünfte Brief', wenn: 'k5brief' },
  { tag: 8, text: '23 Uhr Liegeplatz 9: Graureiher', wenn: 'k5deckel' },
  { tag: 8, text: 'Hein Albers’ Kutter fehlt', wenn: 'k6fertig' },
  { tag: 9, text: 'Morgengrauen an der Mole', wenn: 'k7' },
  { tag: 9, text: 'Brinkmann sagt aus · Fahndung nach Bruno Hacke', wenn: 'k7fertig' },
  { tag: 10, text: '10 Uhr großer Teich (Svea)', wenn: 'k4nummer', art: 'fest' },
  { tag: 10, text: '12 Uhr Fischerkai: Übergabe Polizeiboot', wenn: 'k8dienst' },
  { tag: 10, text: 'Heins Netzschuppen brennt', wenn: 'k8brand' },
  { tag: 10, text: '22 Uhr: Nachtwache auf dem Wasser', wenn: 'k8bericht' },
  { tag: GEBURTSTAG, text: '🎂 Dein Geburtstag', art: 'fest' },
];

const minuten = t => { const [h, m] = String(t || '12:00').split(':').map(Number); return h * 60 + m; };

// Welcher Tag ist heute? flags = die Merker des Spielstands, uhr = '05:10'.
// Fast jeder Tag der Geschichte beginnt morgens (Tag 6 erst um 22:40 Uhr). Zeigt die Uhr eine Zeit vor halb fünf, ist es schon nach Mitternacht: der nächste Kalendertag.
export function heute(flags = {}, uhr) {
  let nr = 0;
  for (const [merker, tage] of KAPITEL) if (flags[merker]) { nr = tage; break; }
  // Ein Kapitel beginnt manchmal schon im Bett vor halb fünf? Nein: frühestens 5:10 Uhr. Nach Mitternacht zählt also immer der nächste Tag.
  if (minuten(uhr) < 270) nr++;
  return tagVon(nr);
}

export function tagVon(nr) {
  const w = ((nr % 7) + 7) % 7;
  return { nr, wochentag: WOCHENTAGE[w], kurz: KURZ[w], tag: ERSTER + nr, datum: `${ERSTER + nr}. ${MONAT}`, text: `${KURZ[w]} ${ERSTER + nr}.${MONAT_NR}.`, dienst: DIENST[nr] || 'dienst' };
}

// Die zwei Wochen des Kalenders als Liste von Tagen: { nr, wochentag, tag, dienst, dienstText, heute, vorbei, zeilen: [{ text, art }] }
export function blatt(flags = {}, uhr) {
  const jetzt = heute(flags, uhr).nr, tage = [];
  for (let nr = 0; nr < 14; nr++) {
    const t = tagVon(nr);
    tage.push({ ...t, dienstText: DIENST_TEXT[t.dienst], heute: nr === jetzt, vorbei: nr < jetzt,
      zeilen: EINTRAEGE.filter(e => e.tag === nr && (!e.wenn || flags[e.wenn])).map(e => ({ text: e.text, art: e.art || '' })) });
  }
  return tage;
}

// Ein Satz für die Wand in Kims Wohnung: Was steht als Nächstes an?
export function naechstes(flags = {}, uhr) {
  const jetzt = heute(flags, uhr).nr, kennt = q => !q.wenn || flags[q.wenn];
  const fest = EINTRAEGE.find(q => q.tag === jetzt && q.art === 'fest' && kennt(q));       // eine Verabredung von heute geht vor
  if (fest) return `Heute: ${fest.text}`;
  const e = EINTRAEGE.filter(q => q.tag > jetzt && kennt(q)).sort((a, b) => a.tag - b.tag)[0];
  if (!e) return '';
  const t = tagVon(e.tag);
  return `${t.wochentag}, ${t.datum}: ${e.text}`;
}
