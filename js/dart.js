// Blaulicht über Möwenbrück – Dart im Rostigen Anker: die Regeln (ohne Grafik, in node testbar: node tools/spiele.mjs).
// Das Fenster mit der Scheibe zeichnet oberflaeche.js (UI.dart).
//
// Maße: Die Mitte der Scheibe ist 0/0, der äußere Rand vom Doppelring ist 1. y zeigt nach unten.
//   Finger (oder Maus) halten = zielen und ruhig werden, loslassen = werfen. Wer zu lange hält, dem zittert der Arm.
export const ZAHLEN = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];       // im Uhrzeigersinn, oben fängt es an
export const RINGE = { bull: 0.055, halb: 0.12, drei0: 0.55, drei1: 0.65, zwei0: 0.91 };             // etwas breiter als in echt, damit man auch trifft
export const WUERFE = 3;
const RUHIG = 1.0, MUEDE = 2.2;           // nach so vielen Sekunden ist die Hand ruhig, ab hier fängt sie an zu zittern

// Was zählt ein Pfeil an dieser Stelle? { punkte, text }
export function wertung(x, y) {
  const r = Math.hypot(x, y);
  if (r < RINGE.bull) return { punkte: 50, text: 'Bullseye!' };
  if (r < RINGE.halb) return { punkte: 25, text: 'Der grüne Ring: 25' };
  if (r > 1) return { punkte: 0, text: 'Daneben' };
  const n = ZAHLEN[Math.floor(((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * 20 + 0.5) % 20];
  if (r > RINGE.drei0 && r < RINGE.drei1) return { punkte: 3 * n, text: `Dreifache ${n}!` };
  if (r > RINGE.zwei0) return { punkte: 2 * n, text: `Doppelte ${n}` };
  return { punkte: n, text: String(n) };
}
// So weit schwankt die Hand gerade um das Ziel herum. halt = wie lange schon gehalten wird (Sekunden)
export function schwankt(t, halt) {
  const weit = halt < RUHIG ? 0.3 - 0.19 * halt / RUHIG : halt < MUEDE ? 0.11 : Math.min(0.32, 0.11 + (halt - MUEDE) * 0.2);
  return [weit * (Math.sin(t * 2.3) * 0.7 + Math.sin(t * 5.1 + 1) * 0.3), weit * (Math.cos(t * 2.9) * 0.7 + Math.sin(t * 4.3) * 0.3)];
}
// Ben zielt auf die dreifache Zwanzig und trifft sie manchmal.
export function benWirft(zufall = Math.random) {
  const n = () => (zufall() + zufall() + zufall() - 1.5) * 0.27;
  return [n(), -0.6 + n()];
}
