// Blaulicht über Möwenbrück – Schleichen: Kim schleicht im Dunkeln von Versteck zu Versteck, ein Wächter passt auf.
//
// Hier wird nur gerechnet (ohne three.js, in node testbar: node tools/schleichen.mjs). Das Bild dazu macht main.js.
//
// So geht es:
//   · Der Wächter steht oder geht zwischen seinen Plätzen hin und her und schaut dabei mal hierhin, mal dorthin. Er hat eine Taschenlampe.
//   · Sieht er dich, wird er misstrauisch: Der Balken oben füllt sich – nah schneller, weit weg langsamer.
//   · Hinter einer Deckung (Kisten, Fässer) sieht er dich nicht. Aber nur, wenn sie wirklich zwischen dir und ihm steht.
//   · Ist der Balken voll, hat er dich fast erwischt. Das Spiel ist nie zu Ende: Du bist wieder am letzten Versteck.
//   · An den Lauschplätzen (stellen) bleibst du ein paar Sekunden ruhig stehen. Dann siehst oder hörst du etwas Wichtiges.
//
// Die Beschreibung (def) steht im Kapitel (zum Beispiel SCHLEICH6 in js/kapitel6.js):
//   { waechter: 'id'                         wer aufpasst
//     plaetze: [[x, z, blick, sekunden], …]  seine Plätze der Reihe nach (blick = Winkel, in den er dort schaut)
//     deckung: [[x, z, r], …]                was Schutz gibt (Mitte und Halbmesser)
//     stellen: [{ id, x, z, r, sek, text }]  die Lauschplätze der Reihe nach, der letzte beendet das Schleichen
//     start: [x, z], feld: [x0, z0, x1, z1]  wo es losgeht und wie weit man darf }

export const SCHLEICH_TEMPO = 2.1;     // so schnell schleicht Kim (Meter pro Sekunde)
export const SICHT = 24;               // so weit sieht der Wächter im Nebel
export const WINKEL = 0.52;            // so weit links und rechts von seiner Blickrichtung (Bogenmaß, gut 30 Grad)
export const SCHWENK = 0.38;           // so weit schwenkt er die Lampe hin und her
const MERKT = 2.1, VERGISST = 0.4;    // so schnell wird er misstrauisch (ganz nah), so schnell beruhigt er sich
const GEHT = 1.05, DREHT = 1.7;        // sein Tempo beim Gehen (er hinkt) und beim Umdrehen
const NAH_DRAN = 2.6;                  // so nah merkt er dich auch von hinten
const AN_DECKUNG = 1.9;                // so nah musst du an der Deckung sein, damit sie hilft

const weit = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const dreh = (von, nach) => { let d = nach - von; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

export function neuesSchleichen(def) {
  const p = def.plaetze[0];
  return { def, zeit: 0, w: { x: p[0], z: p[1], h: p[2], blick: p[2], i: 0, warte: p[3], geht: false },
    sorge: 0, sieht: false, gedeckt: false, entdeckt: 0, sicher: [...def.start], beweise: [], i: 0, halt: 0, fertig: false };
}

// Steht eine Deckung zwischen dem Wächter und Kim? Dann hilft sie, aber nur, wenn Kim dicht dahinter ist.
export function gedeckt(G, kim) {
  const w = G.w, dx = kim.x - w.x, dz = kim.z - w.z, l = Math.hypot(dx, dz) || 1;
  return G.def.deckung.some(([x, z, r]) => {
    if (weit(kim.x, kim.z, x, z) > r + AN_DECKUNG) return false;
    const t = ((x - w.x) * dx + (z - w.z) * dz) / l;       // so weit vom Wächter weg liegt die Deckung auf der Linie zu Kim
    if (t < 0 || t > l) return false;
    return Math.abs((x - w.x) * dz - (z - w.z) * dx) / l < r;
  });
}

// Ein Schritt. Zurück kommt eine Liste mit dem, was gerade passiert ist: 'beweis' (mit stelle), 'verpasst' (mit stelle), 'entdeckt', 'fertig'.
export function schleichSchritt(G, dt, kim) {
  const was = [], w = G.w, P = G.def.plaetze;
  if (G.fertig) return was;
  G.zeit += dt;
  // Der Wächter: stehen und schauen, dann zum nächsten Platz
  let soll;
  if (w.warte > 0) {
    w.warte -= dt; w.geht = false; soll = P[w.i][2];
    if (w.warte <= 0) w.i = (w.i + 1) % P.length;
  } else {
    const [x, z, , sek] = P[w.i], d = weit(w.x, w.z, x, z), s = GEHT * dt;
    w.geht = d > s; soll = d > 0.05 ? Math.atan2(x - w.x, z - w.z) : P[w.i][2];
    if (d <= s) { w.x = x; w.z = z; w.warte = sek; }
    else if (Math.abs(dreh(w.h, soll)) < 0.6) { w.x += (x - w.x) / d * s; w.z += (z - w.z) / d * s; }       // erst umdrehen, dann losgehen
  }
  const dh = dreh(w.h, soll); w.h += Math.max(-DREHT * dt, Math.min(DREHT * dt, dh));
  w.blick = w.h + Math.sin(G.zeit * 1.1) * SCHWENK * (w.geht ? 0.5 : 1);
  // Sieht er dich?
  const d = weit(kim.x, kim.z, w.x, w.z), zu = Math.atan2(kim.x - w.x, kim.z - w.z);
  G.gedeckt = gedeckt(G, kim);
  G.sieht = !G.gedeckt && (d < NAH_DRAN || (d < SICHT && Math.abs(dreh(w.blick, zu)) < WINKEL));
  G.sorge = Math.max(0, Math.min(1, G.sorge + dt * (G.sieht ? MERKT * (1 - 0.65 * Math.min(1, d / SICHT)) : -VERGISST)));
  if (G.sorge >= 1) { G.entdeckt++; G.sorge = 0; G.halt = 0; was.push({ art: 'entdeckt' }); return was; }
  // Die Lauschplätze. Wer einen überspringt und schon am nächsten ist, hat ihn verpasst.
  const S = G.def.stellen;
  for (let k = G.i; k < S.length; k++) {
    const s = S[k]; if (weit(kim.x, kim.z, s.x, s.z) > s.r) continue;
    while (G.i < k) was.push({ art: 'verpasst', stelle: S[G.i++] });
    G.sicher = [s.x, s.z];
    if (!G.sieht) G.halt += dt;
    if (G.halt >= s.sek) { G.halt = 0; G.i++; G.beweise.push(s.id); was.push({ art: 'beweis', stelle: s }); if (G.i >= S.length) { G.fertig = true; was.push({ art: 'fertig' }); } }
    return was;
  }
  G.halt = 0;
  return was;
}
