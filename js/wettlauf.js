// Blaulicht über Möwenbrück – Wettlauf: Kim läuft gegen jemanden um die Wette und muss dabei im Takt bleiben.
//
// Hier wird nur gerechnet (ohne three.js, in node testbar: node tools/spiele.mjs). Das Bild dazu macht main.js.
//
// So geht es:
//   · Beide laufen von selbst den Weg entlang. Du drückst im Takt: immer, wenn der Knopf ganz groß ist.
//   · Im Takt gedrückt gibt Schwung. Daneben gedrückt kostet Schwung. Gar nicht gedrückt: Der Schwung lässt langsam nach.
//   · Der andere läuft gleichmäßig und legt auf den letzten Metern zu. Weit vorn wartet er ein bisschen, damit es spannend bleibt.
export const TAKT = 0.72;                 // so viele Sekunden von Schritt zu Schritt
export const GUT = 0.15, KNAPP = 0.24;    // so genau (Sekunden) muss der Druck sein
export const VORLAUF = 4;                 // so viele Takte zählt es vor dem Start
const LANGSAM = 4.1, SCHNELL = 1.9;       // Kims Tempo ohne Schwung und was voller Schwung dazugibt (Meter pro Sekunde)
const GEGNER = 5.6, SPURT = 1.05, SPURT_AB = 25;
const LAESST_NACH = 0.2;

export function neuerWettlauf(weg, tempo = GEGNER) {
  const l = [0]; for (let i = 1; i < weg.length; i++) l.push(l[i - 1] + Math.hypot(weg[i][0] - weg[i - 1][0], weg[i][1] - weg[i - 1][1]));
  return { weg, l, lang: l.at(-1), tempo, zeit: -VORLAUF * TAKT, kim: 0, er: 0, vKim: 0, vEr: 0, schwung: 0.45, reihe: 0, beste: 0, letzter: -99, fertig: false, gewonnen: false };
}
// Die Stelle nach s Metern: { x, z, h }
export function stelle(G, s) {
  let i = 1; while (i < G.l.length - 1 && G.l[i] < s) i++;
  const a = G.weg[i - 1], b = G.weg[i], k = Math.max(0, Math.min(1, (s - G.l[i - 1]) / (G.l[i] - G.l[i - 1] || 1)));
  return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
// Wie weit ist es bis zum nächsten (oder seit dem letzten) Taktschlag? 0 = genau darauf
export const daneben = G => Math.abs(G.zeit - Math.round(G.zeit / TAKT) * TAKT);
// Gedrückt. Zurück kommt 'gut', 'knapp' oder 'daneben' (vor dem Start: null).
export function druck(G) {
  if (G.fertig || G.zeit < -TAKT / 2) return null;
  const schlag = Math.round(G.zeit / TAKT), d = daneben(G), doppelt = schlag === G.letzter; G.letzter = schlag;
  if (doppelt || d > KNAPP) { G.schwung = Math.max(0, G.schwung - 0.25); G.reihe = 0; return 'daneben'; }
  G.schwung = Math.min(1, G.schwung + (d < GUT ? 0.26 : 0.13));
  if (d < GUT) G.beste = Math.max(G.beste, ++G.reihe);
  return d < GUT ? 'gut' : 'knapp';
}
// Ein Schritt. Zurück kommt eine Liste: 'schlag' (Taktschlag), 'los', 'fertig'.
export function wettSchritt(G, dt) {
  const was = [], vor = G.zeit; if (G.fertig) return was; G.zeit += dt;
  if (Math.floor(vor / TAKT) !== Math.floor(G.zeit / TAKT)) was.push('schlag');
  if (vor < 0 && G.zeit >= 0) was.push('los');
  if (G.zeit < 0) return was;
  G.schwung = Math.max(0, G.schwung - LAESST_NACH * dt);
  const ab = G.er - G.kim, mal = ab > 9 ? 0.86 : ab < -9 ? 1.06 : 1, ziel = (v, soll) => v + Math.max(-6 * dt, Math.min(6 * dt, soll - v));
  G.vKim = ziel(G.vKim, LANGSAM + SCHNELL * G.schwung); G.vEr = ziel(G.vEr, G.tempo * mal * (G.lang - G.er < SPURT_AB ? SPURT : 1));
  G.kim = Math.min(G.lang, G.kim + G.vKim * dt); G.er = Math.min(G.lang, G.er + G.vEr * dt);
  if (G.kim >= G.lang || G.er >= G.lang) { G.fertig = true; G.gewonnen = G.kim >= G.er; was.push('fertig'); }
  return was;
}
