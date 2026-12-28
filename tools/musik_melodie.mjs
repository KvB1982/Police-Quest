// ============================================================
//  Die Erkennungsmelodie von „Blaulicht über Möwenbrück“ (Melodie A, „Martinshorn“)
//
//  node tools/musik_melodie.mjs <Ordner>     schreibt titel, jagd, festnahme und tagesende als .wav
//  danach je Datei (macOS):  afconvert -f m4af -d aac -b 128000 <Ordner>/jagd.wav musik/melodie_jagd.m4a
//
//  Alles ist selbst komponiert und selbst erzeugt, ohne fremde Aufnahmen. Der Kern ist der Ruf des Martinshorns: A – D – A – D.
//  Noten: [Tonhöhe als MIDI-Zahl (69 = A, 0 = Pause), Länge in Schlägen].
//  titel und jagd sind Schleifen: Der Nachhall vom Ende klingt am Anfang weiter. Am Ende der Datei steht noch einmal
//  die erste Sekunde (UEBERLAPP), damit js/klang.js ohne Lücke zurückspringen kann.
// ============================================================
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const SR = 44100, UEBERLAPP = 1, TAU = Math.PI * 2;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const AKK = { Dm: [50, 57, 62, 65], Bb: [46, 53, 62, 65], A: [45, 57, 61, 64], F: [41, 57, 60, 65], C: [48, 55, 60, 64], Gm: [43, 55, 58, 62], D: [50, 57, 62, 66] };
const RUF = [[69, 1], [74, 1], [69, 1], [74, 1]];
const THEMA = [...RUF, [77, 1.5], [76, 0.5], [74, 2], ...RUF, [76, 1.5], [73, 0.5], [74, 2]];
const THEMA_AKK = [['Dm', 4], ['Bb', 4], ['Dm', 4], ['A', 2], ['Dm', 2]];
// Der Mittelteil: heller, in F-Dur, führt über A zurück zum Thema
const MITTE = [[72, 2], [77, 2], [76, 1.5], [74, 0.5], [72, 2], [74, 1], [76, 1], [77, 2], [74, 4], [81, 2], [79, 1], [77, 1], [76, 2], [79, 2], [77, 1], [76, 1], [74, 1], [70, 1], [73, 2], [76, 2]];
const MITTE_AKK = [['F', 4], ['C', 4], ['Dm', 4], ['Bb', 4], ['F', 4], ['C', 4], ['Gm', 4], ['A', 4]];

// Ein Stück: zwei Kanäle, kreis = es ist eine Schleife (was über das Ende hinausklingt, kommt vorn wieder hinein)
function stueck(dauer, kreis) {
  const n = Math.round(dauer * SR), L = new Float64Array(n), R = new Float64Array(n);
  let samen = 7; const zufall = () => ((samen = (samen * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const hin = (i, a, pan) => { if (i >= n) { if (!kreis) return; i %= n; } L[i] += a * Math.cos((pan + 1) * Math.PI / 4); R[i] += a * Math.sin((pan + 1) * Math.PI / 4); };
  // t = Beginn, d = Dauer (Sekunden), v = Stärke, pan = links -1 … rechts 1
  const ton = (t, d, m, v, art, pan = 0) => {
    if (!m) return;
    const f = hz(m), aus = { klavier: 0.35, streicher: 0.7, blech: 0.16, bass: 0.06, puls: 0.06, horn: 0.35 }[art], len = Math.round((d + aus) * SR), s = Math.round(t * SR);
    const H = Math.min({ bass: 9, puls: 10, horn: 8 }[art] || 14, Math.floor(9500 / f)), stimmen = art === 'streicher' || art === 'blech' ? [0.9965, 1.0035] : [1];
    for (let i = 0; i < len; i++) {
      const x = i / SR; let a = 0, h;
      if (art === 'streicher') { h = Math.min(1, x / 0.3); for (const st of stimmen) for (let k = 1; k <= H; k++) a += Math.sin(TAU * f * k * st * x + k * st * 9) / k ** 1.7 * 0.6; }
      else if (art === 'blech') { h = Math.min(1, x / 0.025); const hell = 1.95 - 0.75 * Math.min(1, x / 0.07), vib = 0.08 * Math.sin(TAU * 5.4 * x) * Math.min(1, x / 0.45); for (const st of stimmen) for (let k = 1; k <= H; k++) a += Math.sin(TAU * f * k * st * x + k * vib) / k ** hell * 0.6; }
      else if (art === 'horn') { h = Math.min(1, x / 0.09); const vib = 0.06 * Math.sin(TAU * 4.8 * x) * Math.min(1, x / 0.5); for (let k = 1; k <= H; k++) a += Math.sin(TAU * f * k * x + k * vib) / k ** 2; }
      else { const ab = { klavier: 1.5, bass: 3, puls: 9 }[art]; h = Math.min(1, x / 0.004); for (let k = 1; k <= H; k++) a += Math.sin(TAU * f * k * x) / k ** (art === 'klavier' ? 1.45 : 1.15) * Math.exp(-x * ab * (1 + k * 0.3)); }
      if (x > d) h *= Math.max(0, 1 - (x - d) / aus);
      hin(s + i, a * h * v, pan);
    }
  };
  const schlag = (t, art, v, pan = 0) => {
    const s = Math.round(t * SR), len = Math.round(SR * { hat: 0.05, snare: 0.22, kick: 0.25, pauke: 1.3, tom: 0.35, becken: 1.8 }[art]); let p = 0, alt = 0;
    for (let i = 0; i < len; i++) {
      const x = i / SR; let a;
      if (art === 'kick' || art === 'pauke' || art === 'tom') { const f = art === 'kick' ? 50 + 95 * Math.exp(-x * 30) : art === 'tom' ? 105 + 50 * Math.exp(-x * 20) : 73.4 + 20 * Math.exp(-x * 25); p += TAU * f / SR; a = (Math.sin(p) + 0.25 * Math.sin(2 * p)) * Math.exp(-x * { kick: 14, pauke: 3.2, tom: 9 }[art]); }
      else { const r = zufall(), hoch = r - alt; alt = r; a = art === 'snare' ? (r * 0.7 + Math.sin(TAU * 190 * x) * 0.5) * Math.exp(-x * 20) : hoch * (art === 'hat' ? Math.exp(-x * 80) : Math.min(1, x / 0.01) * Math.exp(-x * 2.6) * 0.6); }
      hin(s + i, a * v, pan);
    }
  };
  const nachhall = staerke => {       // vier Echo-Schleifen je Seite, rechts etwas andere Längen: Das klingt nach einem Raum
    const quelle = Float64Array.from(L, (a, i) => (a + R[i]) / 2);
    for (const [ziel, plus] of [[L, 0], [R, 23]]) for (const [d0, g] of [[1557, 0.8], [1617, 0.79], [1491, 0.81], [1422, 0.82]]) {
      const d = d0 + plus, c = new Float64Array(n);
      for (let runde = 0; runde < (kreis ? 2 : 1); runde++) for (let i = 0; i < n; i++) { const j = i - d, vor = j >= 0 ? c[j] : kreis ? c[j + n] : 0; c[i] = quelle[i] + vor * g; }
      for (let i = 0; i < n; i++) { const j = i - d; ziel[i] += (j >= 0 ? c[j] : kreis ? c[j + n] : 0) * 0.25 * staerke; }
    }
  };
  return { L, R, n, ton, schlag, nachhall, kreis };
}
const melodie = (t, b, noten, f) => { for (const [m, d] of noten) { if (m) f(t, d * b, m); t += d * b; } return t; };

function schreib(ordner, name, S, pegel) {
  // Auf gleiche Lautheit bringen und Spitzen weich abrunden (sonst knackt es)
  let q = 0; for (let i = 0; i < S.n; i++) q += S.L[i] ** 2 + S.R[i] ** 2;
  const mal = 10 ** (pegel / 20) / Math.sqrt(q / S.n / 2), rund = a => { a *= mal; const b = Math.abs(a); return b < 0.6 ? a : Math.sign(a) * (0.6 + 0.33 * Math.tanh((b - 0.6) / 0.33)); };
  const n = S.n + (S.kreis ? UEBERLAPP * SR : 0), B = Buffer.alloc(44 + n * 4);
  B.write('RIFF'); B.writeUInt32LE(36 + n * 4, 4); B.write('WAVEfmt ', 8); B.writeUInt32LE(16, 16); B.writeUInt16LE(1, 20); B.writeUInt16LE(2, 22); B.writeUInt32LE(SR, 24); B.writeUInt32LE(SR * 4, 28); B.writeUInt16LE(4, 32); B.writeUInt16LE(16, 34); B.write('data', 36); B.writeUInt32LE(n * 4, 40);
  let spitze = 0, summe = 0;
  for (let i = 0; i < n; i++) { const l = rund(S.L[i % S.n]), r = rund(S.R[i % S.n]); spitze = Math.max(spitze, Math.abs(l), Math.abs(r)); summe += (l * l + r * r) / 2; B.writeInt16LE(Math.round(l * 32767), 44 + i * 4); B.writeInt16LE(Math.round(r * 32767), 46 + i * 4); }
  writeFileSync(join(ordner, name + '.wav'), B);
  console.log(`${name}: Schleife/Länge ${(S.n / SR).toFixed(4)} s, Pegel ${(10 * Math.log10(summe / n)).toFixed(1)} dB, Spitze ${spitze.toFixed(2)}`);
}

// ------------------------------------------------------------------ Titel: ruhig, 24 Takte
function titel() {
  const b = 60 / 84, S = stueck(96 * b, true), T = takt => takt * 4 * b;
  const flaeche = (t, akk, v) => { for (const [n, d] of akk) { AKK[n].forEach((m, i) => S.ton(t, d * b, m, i ? v : v * 1.4, 'streicher', [0, -0.5, 0.1, 0.5][i])); t += d * b; } };
  const bass = (t, akk, v) => { for (const [n, d] of akk) { for (let k = 0; k < d; k += 2) S.ton(t + k * b, 1.7 * b, AKK[n][0] - (AKK[n][0] > 45 ? 12 : 0), v, 'bass'); t += d * b; } };
  const zupf = (t, akk, v) => { for (const [n, d] of akk) { for (let k = 0; k < d * 2; k++) S.ton(t + k * b / 2, 0.4 * b, AKK[n][1 + [0, 1, 2, 1][k % 4]] + 12, v, 'puls', k % 2 ? 0.45 : -0.45); t += d * b; } };
  // Vorspiel: Der Ruf kommt von weit her
  flaeche(T(0), [['Dm', 8]], 0.045); melodie(T(0), b, RUF, (t, d, m) => S.ton(t, d, m, 0.05, 'horn', -0.4)); melodie(T(1), b, RUF, (t, d, m) => S.ton(t, d, m, 0.035, 'horn', 0.5));
  // Thema allein am Klavier, dann mit Begleitung
  melodie(T(2), b, THEMA, (t, d, m) => S.ton(t, d, m, 0.2, 'klavier', -0.1)); flaeche(T(2), THEMA_AKK, 0.035);
  melodie(T(6), b, THEMA, (t, d, m) => { S.ton(t, d, m, 0.19, 'klavier', -0.1); S.ton(t, d * 0.95, m - 12, 0.07, 'horn', 0.3); }); flaeche(T(6), THEMA_AKK, 0.04); bass(T(6), THEMA_AKK, 0.16); zupf(T(6), THEMA_AKK, 0.035);
  // Mittelteil: Horn und Streicher
  melodie(T(10), b, MITTE, (t, d, m) => { S.ton(t, d * 0.97, m, 0.13, 'horn', 0.15); S.ton(t, d, m, 0.05, 'streicher', -0.3); }); flaeche(T(10), MITTE_AKK, 0.042); bass(T(10), MITTE_AKK, 0.17); zupf(T(10), MITTE_AKK, 0.045);
  for (let k = 0; k < 32; k++) S.schlag(T(10) + k * b, 'hat', 0.03, 0.3);
  S.schlag(T(17) + 2 * b, 'pauke', 0.16); S.schlag(T(17) + 3 * b, 'pauke', 0.22);
  // Thema groß, mit Blech
  S.schlag(T(18), 'becken', 0.1); melodie(T(18), b, THEMA, (t, d, m) => { S.ton(t, d * 0.93, m, 0.085, 'blech', -0.15); S.ton(t, d * 0.93, m - 12, 0.055, 'blech', 0.25); S.ton(t, d, m, 0.1, 'klavier'); });
  flaeche(T(18), THEMA_AKK, 0.05); bass(T(18), THEMA_AKK, 0.2); zupf(T(18), THEMA_AKK, 0.045); for (let k = 0; k < 4; k++) S.schlag(T(18 + k), 'pauke', 0.24);
  // Ausklang: führt zurück zum Vorspiel
  flaeche(T(22), [['Bb', 4], ['A', 4]], 0.045); melodie(T(22), b, [[77, 2], [74, 2], [76, 2], [73, 2]], (t, d, m) => S.ton(t, d, m, 0.14, 'klavier')); bass(T(22), [['Bb', 4], ['A', 4]], 0.13);
  S.nachhall(0.3); return S;
}

// ------------------------------------------------------------------ Verfolgung: treibend, 40 Takte
function jagd() {
  const b = 60 / 152, S = stueck(160 * b, true), T = takt => takt * 4 * b;
  // Motor des Stücks: Bass in Achteln, Streicher in Sechzehnteln
  const motor = (t, akk, v = 1, sechzehntel = true) => { for (const [n, d] of akk) {
    for (let k = 0; k < d * 2; k++) S.ton(t + k * b / 2, 0.4 * b, AKK[n][0] - (AKK[n][0] > 45 ? 12 : 0) + (k % 4 === 3 ? 12 : 0), 0.2 * v, 'bass');
    if (sechzehntel) for (let k = 0; k < d * 4; k++) S.ton(t + k * b / 4, 0.18 * b, AKK[n][1 + [0, 1, 2, 1, 0, 2, 1, 2][k % 8]], (k % 4 ? 0.05 : 0.085) * v, 'puls', k % 2 ? 0.5 : -0.5);
    AKK[n].slice(1).forEach((m, i) => S.ton(t, d * b, m, 0.018 * v, 'streicher', [-0.4, 0, 0.4][i])); t += d * b; } };
  const trommeln = (von, takte, v = 1) => { for (let q = 0; q < takte; q++) { const t = T(von + q);
    for (const k of [0, 1.5, 2]) S.schlag(t + k * b, 'kick', (k === 1.5 ? 0.24 : 0.38) * v); for (const k of [1, 3]) S.schlag(t + k * b, 'snare', 0.19 * v, 0.1); for (let k = 0; k < 8; k++) S.schlag(t + k * b / 2, 'hat', (k % 2 ? 0.055 : 0.035) * v, 0.35);
    if (q % 4 === 3) for (const k of [3.25, 3.5, 3.75]) S.schlag(t + k * b, 'tom', 0.24 * v, (k - 3.5) * 1.6); } };
  const blech = (takt, noten, v, tief = 0) => melodie(T(takt), b, noten, (t, d, m) => { S.ton(t, d * 0.88, m, v, 'blech', -0.15); if (tief) S.ton(t, d * 0.88, m - 12, tief, 'blech', 0.25); });
  const WEG = [['Dm', 4], ['Dm', 4], ['Bb', 4], ['A', 4]];
  motor(T(0), WEG); trommeln(0, 4); blech(0, [...RUF, [0, 4], ...RUF, [0, 4]], 0.075); S.schlag(T(0), 'becken', 0.12);
  motor(T(4), THEMA_AKK); motor(T(8), THEMA_AKK, 1.1); trommeln(4, 8); blech(4, THEMA, 0.11); blech(8, THEMA, 0.11, 0.07);
  S.schlag(T(12), 'becken', 0.13); motor(T(12), MITTE_AKK, 1.05); trommeln(12, 8); blech(12, MITTE, 0.1, 0.055);
  // Atempause: nur Trommeln, tiefe Töne und der Ruf, der immer höher steigt
  for (let q = 0; q < 4; q++) { const t = T(20 + q), h = [0, 1, 2, 4][q]; for (let k = 0; k < 8; k++) S.ton(t + k * b / 2, 0.4 * b, 38 + h, 0.17, 'bass'); S.schlag(t, 'pauke', 0.4); S.schlag(t + 2.5 * b, 'tom', 0.3, -0.4); S.schlag(t + 3 * b, 'tom', 0.32, 0.4);
    for (let k = 0; k < 8; k++) S.schlag(t + k * b / 2, 'hat', 0.03 + q * 0.012, 0.35); melodie(t, b, RUF, (x, d, m) => S.ton(x, d * 0.85, m + h, 0.05 + q * 0.018, 'blech', q % 2 ? 0.4 : -0.4)); if (q === 3) for (let k = 0; k < 8; k++) S.schlag(t + (2 + k / 4) * b, 'snare', 0.06 + k * 0.02); }
  S.schlag(T(24), 'becken', 0.17); motor(T(24), THEMA_AKK, 1.15); trommeln(24, 4, 1.1); blech(24, THEMA, 0.12, 0.08); melodie(T(24), b, [[77, 4], [74, 4], [77, 4], [76, 2], [77, 2]], (t, d, m) => S.ton(t, d, m, 0.03, 'streicher', 0.3));
  motor(T(28), MITTE_AKK, 1.1); trommeln(28, 8, 1.1); blech(28, MITTE, 0.115, 0.07); melodie(T(28), b, MITTE, (t, d, m) => S.ton(t, d, m + 12, 0.022, 'streicher', -0.3));
  motor(T(36), WEG); trommeln(36, 4); blech(36, [...RUF, [77, 1.5], [76, 0.5], [74, 2], [70, 2], [74, 2], [73, 1], [76, 1], [81, 2]], 0.1, 0.05);
  S.nachhall(0.13); return S;
}

// ------------------------------------------------------------------ Festnahme: der Ruf als Fanfare, endet hell in D-Dur
function festnahme() {
  const S = stueck(5.2, false), b = 0.3; let t = 0.02;
  for (const [m, d] of [[69, 0.5], [74, 0.5], [69, 0.5], [74, 0.5]]) { S.ton(t, d * b * 1.7, m, 0.13, 'blech', -0.15); S.ton(t, d * b * 1.7, m - 12, 0.08, 'blech', 0.25); S.schlag(t, 'pauke', 0.14); t += d * 2 * b; }
  for (const m of [38, 50, 57, 62, 66, 69]) S.ton(t, 2.3, m, 0.055, 'blech', (m % 5 - 2) / 5); S.ton(t, 2.3, 78, 0.12, 'blech'); S.ton(t, 2.3, 74, 0.05, 'streicher');
  S.schlag(t, 'pauke', 0.5); S.schlag(t, 'becken', 0.18); S.nachhall(0.3); return S;
}

// ------------------------------------------------------------------ Tagesende: das Thema ganz ruhig, endet hell in D-Dur
function tagesende() {
  const b = 60 / 76, S = stueck(25 * b, false), noten = [...RUF, [77, 1.5], [76, 0.5], [74, 2], ...RUF, [76, 1.5], [73, 0.5], [74, 1], [78, 6]], akk = [['Dm', 4], ['Bb', 4], ['Dm', 4], ['A', 2], ['D', 8]];
  melodie(0.02, b, noten, (t, d, m) => S.ton(t, d, m, 0.2, 'klavier', -0.1));
  let t = 0.02; for (const [n, d] of akk) { AKK[n].forEach((m, i) => S.ton(t, d * b, m, i ? 0.035 : 0.055, 'streicher', [0, -0.5, 0.1, 0.5][i])); S.ton(t, d * b * 0.9, AKK[n][0] - 12 + (AKK[n][0] < 46 ? 12 : 0), 0.1, 'bass'); t += d * b; }
  melodie(0.02 + 15 * b, b, [[69, 1], [74, 1], [69, 1], [74, 3]], (x, d, m) => S.ton(x, d, m + 12, 0.04, 'horn', 0.4));       // zum Schluss noch einmal der Ruf, ganz weit weg
  S.nachhall(0.35); return S;
}

const ordner = process.argv[2]; if (!ordner) { console.log('Aufruf: node tools/musik_melodie.mjs <Ordner>'); process.exit(1); }
mkdirSync(ordner, { recursive: true });
const nur = process.argv[3], ALLE = { titel: [titel, -19], jagd: [jagd, -16], festnahme: [festnahme, -15], tagesende: [tagesende, -20] };
for (const [name, [f, pegel]] of Object.entries(ALLE)) if (!nur || nur === name) schreib(ordner, name, f(), pegel);
