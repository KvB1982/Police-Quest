// Blaulicht über Möwenbrück – die Auszeichnungen (ohne Grafik, in node testbar).
//
// Für besonders gute Leistungen gibt es am Ende des Tages eine Auszeichnung. Verpasst man eine, geht die Geschichte trotzdem weiter.
//   tag  = zu welchem Tag sie gehört · bild = das kleine Bild · name = wie sie heißt · text = wofür es sie gibt (steht auch bei verpassten da)
// Verliehen wird mit S.orden('id') mitten in der Geschichte – oder am Ende des Tages von selbst (vomTag unten).

const ordentlich = tag => ({ id: 'sauber' + tag, tag, bild: '⭐', name: 'Saubere Arbeit', text: 'Hol mindestens neun von zehn Sorgfalts-Punkten' });
const kopf = tag => ({ id: 'kopf' + tag, tag, bild: '💡', name: 'Eigener Kopf', text: 'Löse den Fall, ohne dass Otto dir genau sagt, was zu tun ist' });
export const ORDEN = [
  { id: 'ruhig1', tag: 1, bild: '🚓', name: 'Ruhige Hand', text: 'Verfolge den Kombi, ohne irgendwo anzustoßen' },
  { id: 'beine1', tag: 1, bild: '👟', name: 'Schnelle Beine', text: 'Fang den Taschendieb beim ersten Versuch' },
  ordentlich(1),
  { id: 'nase2', tag: 2, bild: '🐾', name: 'Lottes Freund', text: 'Lies Lottes Fährte, ohne ein einziges Mal falsch abzubiegen' },
  { id: 'griff2', tag: 2, bild: '🔑', name: 'Fester Griff', text: 'Erwische den Jungen mit der roten Mütze, bevor er im Bus ist' },
  kopf(2), ordentlich(2),
  { id: 'beine3', tag: 3, bild: '👟', name: 'Schnelle Beine', text: 'Fang den Jungen mit der roten Mütze beim ersten Versuch' },
  kopf(3), ordentlich(3),
  { id: 'renn4', tag: 4, bild: '👟', name: 'Erster am Steg', text: 'Gewinne den Wettlauf um den See' },
  { id: 'dart4', tag: 4, bild: '🎯', name: 'Ruhige Hand', text: 'Schlag Ben beim Dart' },
  { id: 'auge4', tag: 4, bild: '👀', name: 'Augen auf', text: 'Sieh am Abend am Kai genau hin' },
  { id: 'schatten5', tag: 5, bild: '👥', name: 'Zweiter Schatten', text: 'Folge dem Fremden bis zum Liegeplatz, ohne dass er dich bemerkt' },
  { id: 'nase5', tag: 5, bild: '👀', name: 'Adleraugen', text: 'Beobachte beim Beschatten alle drei Hinweise' },
  kopf(5), ordentlich(5),
  { id: 'schatten6', tag: 6, bild: '👤', name: 'Schatten', text: 'Schleich dich an, ohne dass der Große dich bemerkt' },
  { id: 'nase6', tag: 6, bild: '🔎', name: 'Spürnase', text: 'Finde beim Anschleichen alle drei Beweise' },
  { id: 'ruhig6', tag: 6, bild: '🚗', name: 'Ruhige Hand', text: 'Verfolge den Transporter, ohne irgendwo anzustoßen' },
  { id: 'beine6', tag: 6, bild: '👟', name: 'Schnelle Beine', text: 'Fang den Fahrer beim ersten Versuch' },
  ordentlich(6),
];
export const orden = id => ORDEN.find(o => o.id === id);

// Welcher Tag der Geschichte wird gerade gespielt? (Merker k6, k5 … – ohne einen davon ist es Tag 1)
export const tagNr = flags => [6, 5, 4, 3, 2].find(n => flags['k' + n]) || 1;

// Welche Auszeichnungen gibt es am Ende des Tages von selbst? punkte und max = die Sorgfalts-Punkte dieses Tages
export function vomTag(flags, punkte, max) {
  const tag = tagNr(flags), da = [];
  if (max > 0 && punkte >= max * 0.9) da.push('sauber' + tag);
  if (!Object.keys(flags).some(f => f.startsWith('tipp2_k' + tag))) da.push('kopf' + tag);       // Ottos zweiter Tipp verrät die Lösung
  return da.filter(orden);
}

// Die Liste für die letzte Seite des Tages: { bild, name, text, da }
export const fuerTag = (flags, liste) => ORDEN.filter(o => o.tag === tagNr(flags)).map(o => ({ ...o, da: liste.includes(o.id) }));
