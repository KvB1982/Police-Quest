// Der Rucksack (🎒) und die Fallakte (🗂) – wie in einem klassischen Adventure.
// Statt einer Liste aus Text siehst du Bilder deiner Sachen. Tippst du eine an, kannst du sie
//   👁 genau ansehen (große Ansicht: mit dem Finger kippen und drehen, mit zwei Fingern vergrößern, Lupen-Stellen antippen),
//   ✋ benutzen mit … (dann im Spiel etwas antippen), 🤝 jemandem geben, 🧩 mit einer zweiten Sache kombinieren.
// Die Fallakte zeigt die Hinweis-Karten als Bilder. Zwei Karten kombinieren = 🧩 und dann die zweite antippen.
// Diese Datei kennt nur die Anzeige (kein three.js). Was dabei passiert, entscheidet main.js über den Rückruf `tun`.

const $ = id => document.getElementById(id);

// Welche Hinweis-Karten ein eigenes Bild haben (assets/akte/<id>.jpg). Faden und Fahrschein zeigen das Bild der Sache.
const KARTE_BILD = new Set(['feder', 'fuss', 'gildenbuch', 'hinkt', 'riegel', 'register', 'feder2', 'zettel', 'verzeichnis', 'fenster2', 'gips',
  'austernfischer', 'transporter', 'geldband', 'karte4']);
const KARTE_SACHE = { faden: 'faden', fahrschein: 'fahrschein' };
// Text, der IM Bild stehen muss (die Bilder selbst haben keine Schrift): Stelle in Anteilen vom Bild, Drehung in Grad.
const AUFSCHRIFT = {
  zettel: { text: 'Kein Wort zur Polizi.', x: 0.44, y: 0.56, dreh: -11, groesse: 0.042 },
};

export const sacheBild = id => `assets/sachen/${id}.webp`;
// Bild einer Karte. Erkenntnisse haben kein eigenes Bild: Sie zeigen die zwei Karten, aus denen sie entstanden sind.
function karteBilder(id, quellen, tiefe = 0) {
  if (KARTE_BILD.has(id)) return [`assets/akte/${id}.jpg`];
  if (KARTE_SACHE[id]) return [sacheBild(KARTE_SACHE[id])];
  const q = quellen[id];
  if (!q || tiefe > 3) return [];
  return q.map(x => karteBilder(x, quellen, tiefe + 1)[0]).filter(Boolean);
}

// ----------------------------------------------------------------------------- Zustand
let daten = null;          // was main.js beim Öffnen mitgibt
let tun = null;            // Rückruf: tun(art, a, b)
let reiter = 'sachen';
let gewaehlt = null;       // angetippte Kachel: { art: 'sache' | 'karte', id }
let kombi = null;          // erste Hälfte beim Kombinieren
const gesehen = new Set(); // Lupen-Stellen, die schon angesehen wurden ("id:n")

export const offen = () => !$('rucksack').hidden;

// Öffnen. d = { sachen: [{ id, name, text, details, aktion }], akte: null | { fall, fragen, karten, quellen }, notizen: [..], hatNotizbuch }
export function oeffne(d, rueckruf, start) {
  daten = d; tun = rueckruf; gewaehlt = null; kombi = null;
  reiter = start && (start !== 'akte' || d.akte) ? start : 'sachen';
  $('rucksack').hidden = false;
  zeichne();
}
export function zu() {
  $('rucksack').hidden = true; nahZu();
  gewaehlt = null; kombi = null;
}
// Tasten: Esc schließt (erst die große Ansicht, dann den Rucksack). Gibt true zurück, wenn die Taste verbraucht ist.
export function taste(k) {
  if (!offen()) return false;
  if (k === 'Escape') { if (!$('nah').hidden) nahZu(); else if (kombi) { kombi = null; zeichne(); } else zu(); }
  return true;
}

// Erst schließen, dann main.js machen lassen (das Spiel zeigt danach z. B. eine Sprechblase).
function los(art, a, b) { zu(); tun(art, a, b); }

// ----------------------------------------------------------------------------- Zeichnen
function knopf(text, klick, klasse = '') {
  const b = document.createElement('button');
  b.textContent = text; if (klasse) b.className = klasse;
  b.onclick = e => { e.stopPropagation(); klick(); };
  return b;
}
function zeichne() {
  // Reiter oben
  const r = $('rsReiter'); r.innerHTML = '';
  const reiterListe = [['sachen', '🎒 Sachen']];
  if (daten.akte) reiterListe.push(['akte', `🗂 Fallakte (${daten.akte.karten.length})`]);
  reiterListe.push(['notizen', '📝 Notizen']);
  for (const [id, text] of reiterListe) r.appendChild(knopf(text, () => { reiter = id; gewaehlt = null; kombi = null; zeichne(); }, reiter === id ? 'an' : ''));

  const inh = $('rsInhalt'); inh.innerHTML = ''; inh.scrollTop = 0;
  if (reiter === 'sachen') sachenZeichnen(inh);
  else if (reiter === 'akte') akteZeichnen(inh);
  else notizenZeichnen(inh);
  leisteZeichnen();
}

function kachel(art, id, titel, bilder, extra = '') {
  const k = document.createElement('div');
  k.className = 'rsKachel ' + extra;
  if (gewaehlt && gewaehlt.art === art && gewaehlt.id === id) k.classList.add('gewaehlt');
  if (kombi && kombi.art === art && kombi.id === id) k.classList.add('erste');
  const b = document.createElement('div'); b.className = 'rsBild' + (bilder.length > 1 ? ' zwei' : '');
  for (const src of bilder) { const i = document.createElement('img'); i.src = src; i.alt = ''; i.draggable = false; b.appendChild(i); }
  if (!bilder.length) b.textContent = '★';
  if (art === 'karte' && AUFSCHRIFT[id]) b.appendChild(aufschrift(AUFSCHRIFT[id]));
  const t = document.createElement('div'); t.className = 'rsName'; t.textContent = titel;
  k.append(b, t);
  k.onclick = () => kachelTipp(art, id);
  return k;
}

function sachenZeichnen(inh) {
  if (!daten.sachen.length) { inh.innerHTML = '<p class="rsLeer">Der Rucksack ist leer. Deine Ausrüstung liegt im Spind in der Wache.</p>'; return; }
  const g = document.createElement('div'); g.className = 'rsRaster';
  for (const s of daten.sachen) g.appendChild(kachel('sache', s.id, s.name, [sacheBild(s.id)], 'sache'));
  inh.appendChild(g);
}

function akteZeichnen(inh) {
  const A = daten.akte;
  const kopf = document.createElement('div'); kopf.className = 'rsFall';
  const h = document.createElement('h3'); h.textContent = A.fall; kopf.appendChild(h);
  const ul = document.createElement('ul');
  for (const f of A.fragen) { const li = document.createElement('li'); li.textContent = (f.fertig ? '☑ ' : '☐ ') + f.text; if (f.fertig) li.className = 'erledigt'; ul.appendChild(li); }
  kopf.appendChild(ul); inh.appendChild(kopf);
  const spuren = A.karten.filter(k => !k.schluss), schluss = A.karten.filter(k => k.schluss);
  const teil = (titel, liste, extra) => {
    if (!liste.length) return;
    const t = document.createElement('h3'); t.className = 'rsTeil'; t.textContent = titel; inh.appendChild(t);
    const g = document.createElement('div'); g.className = 'rsRaster karten';
    for (const k of liste) g.appendChild(kachel('karte', k.id, k.titel.replace('★ ', ''), karteBilder(k.id, A.quellen), extra));
    inh.appendChild(g);
  };
  teil(`🗂 Hinweise (${spuren.length})`, spuren, 'karte');
  teil('★ Erkenntnisse', schluss, 'karte erkenntnis');
  if (!A.karten.length) inh.insertAdjacentHTML('beforeend', '<p class="rsLeer">Noch keine Hinweise.</p>');
}

function notizenZeichnen(inh) {
  if (!daten.hatNotizbuch) { inh.innerHTML = '<p class="rsLeer">Dein Notizbuch liegt noch im Spind.</p>'; return; }
  if (daten.grad) { const g = document.createElement('p'); g.textContent = `${daten.grad.bild} Ottos Dienstgrad für dich: ${daten.grad.name}` + (daten.grad.naechster ? ` · noch ${daten.grad.fehlt} ${daten.grad.fehlt === 1 ? 'Stern' : 'Sterne'} bis ${daten.grad.naechster}` : ''); inh.appendChild(g); }
  if (daten.orden && daten.orden.length) { const o = document.createElement('p'); o.textContent = '🏅 ' + daten.orden.map(q => `${q.bild} ${q.name} (Tag ${q.tag})`).join(' · '); inh.appendChild(o); }
  else if (!daten.notizen.length) { inh.insertAdjacentHTML('beforeend', '<p class="rsLeer">Noch nichts notiert.</p>'); return; }
  const d = document.createElement('div'); d.className = 'rsNotizen';
  for (const n of daten.notizen) { const p = document.createElement('p'); p.textContent = '• ' + n; d.appendChild(p); }
  inh.appendChild(d);
}

// Unten: was man mit der angetippten Kachel tun kann.
function leisteZeichnen() {
  const l = $('rsLeiste'); l.innerHTML = '';
  if (kombi) {
    const t = document.createElement('div'); t.className = 'rsHilfe';
    t.textContent = `🧩 ${kombi.name} – kombinieren mit … Tippe die zweite ${kombi.art === 'sache' ? 'Sache' : 'Karte'} an.`;
    l.append(t, knopf('Abbrechen', () => { kombi = null; zeichne(); }, 'grau'));
    return;
  }
  if (!gewaehlt) {
    const t = document.createElement('div'); t.className = 'rsHilfe';
    t.textContent = reiter === 'notizen' ? '' : reiter === 'akte' ? 'Tippe eine Karte an: ansehen oder mit einer zweiten kombinieren.' : 'Tippe eine Sache an: ansehen, benutzen, geben oder kombinieren.';
    l.appendChild(t);
    return;
  }
  const g = gewaehlt;
  const t = document.createElement('div'); t.className = 'rsHilfe fett'; t.textContent = g.name; l.appendChild(t);
  l.appendChild(knopf('👁 Ansehen', () => nahAuf(g)));
  if (g.art === 'sache') {
    const s = daten.sachen.find(x => x.id === g.id);
    if (s.aktion) l.appendChild(knopf(s.aktion.text, () => los('eigen', g.id)));
    l.appendChild(knopf('✋ Benutzen mit …', () => los('benutzen', g.id)));
    l.appendChild(knopf('🤝 Geben …', () => los('geben', g.id)));
  }
  l.appendChild(knopf('🧩 Kombinieren mit …', () => { kombi = g; gewaehlt = null; zeichne(); }));
}

function kachelTipp(art, id) {
  const name = art === 'sache' ? daten.sachen.find(s => s.id === id).name : daten.akte.karten.find(k => k.id === id).titel.replace('★ ', '');
  if (kombi) {
    if (kombi.art !== art) return;
    if (kombi.id === id) { kombi = null; zeichne(); return; }
    const a = kombi.id; kombi = null;
    return los(art === 'sache' ? 'kombiSachen' : 'kombiKarten', a, id);
  }
  // Zweimal dieselbe Kachel = gleich groß ansehen
  if (gewaehlt && gewaehlt.art === art && gewaehlt.id === id) return nahAuf(gewaehlt);
  gewaehlt = { art, id, name };
  zeichne();
}

// Schrift auf ein Bild legen. Die Größe richtet sich nach der Breite des Bildes (Container-Einheit cqw).
function aufschrift(auf) {
  const a = document.createElement('div'); a.className = 'nahSchrift'; a.textContent = auf.text;
  a.style.left = auf.x * 100 + '%'; a.style.top = auf.y * 100 + '%';
  a.style.transform = `translate(-50%, -50%) rotate(${auf.dreh}deg)`; a.style.fontSize = auf.groesse * 100 + 'cqw';
  return a;
}

// ----------------------------------------------------------------------------- Große Ansicht
// Ziehen mit einem Finger kippt die Sache (wie in der Hand drehen), zwei Finger oder das Mausrad vergrößern.
// Ist sie vergrößert, verschiebt ein Finger stattdessen das Bild. Doppeltipp = wieder wie am Anfang.
const KIPP_MAX = 38, KIPP_PRO_PUNKT = 0.35, ZOOM_MAX = 3.2;
let nah = null;            // { kipX, kipY, zoom, dx, dy }
const finger = new Map();
let zwei = null, letzterTipp = 0;

function nahAuf(g) {
  const n = $('nah'), buehne = $('nahDing');
  buehne.innerHTML = '';
  let text, details = [], bilder;
  if (g.art === 'sache') {
    const s = daten.sachen.find(x => x.id === g.id);
    text = s.text; details = s.details || []; bilder = [sacheBild(g.id)];
    n.classList.remove('karte');
  } else {
    const k = daten.akte.karten.find(x => x.id === g.id);
    text = k.text; bilder = karteBilder(g.id, daten.akte.quellen);
    n.classList.add('karte');
  }
  n.classList.toggle('zwei', bilder.length > 1);
  for (const src of bilder) { const i = document.createElement('img'); i.src = src; i.alt = ''; i.draggable = false; buehne.appendChild(i); }
  if (AUFSCHRIFT[g.id] && g.art === 'karte') buehne.appendChild(aufschrift(AUFSCHRIFT[g.id]));
  details.forEach((d, i) => {
    const p = document.createElement('button'); p.className = 'nahLupe';
    const schluessel = g.id + ':' + i;
    if (gesehen.has(schluessel)) p.classList.add('gesehen');
    p.style.left = d.x * 100 + '%'; p.style.top = d.y * 100 + '%';
    p.textContent = gesehen.has(schluessel) ? '✓' : '🔍';
    p.onpointerdown = e => e.stopPropagation();
    p.onclick = e => { e.stopPropagation(); gesehen.add(schluessel); p.classList.add('gesehen'); p.textContent = '✓'; nahText(d.titel, d.text, true); };
    buehne.appendChild(p);
  });
  $('nahTitel').textContent = g.name;
  nahText('', text, false);
  $('nahTipp').textContent = details.length ? `Ziehen = drehen · zwei Finger = vergrößern · 🔍 antippen = genau untersuchen (${details.length})` : 'Ziehen = drehen · zwei Finger = vergrößern';
  nah = { kipX: 0, kipY: 0, zoom: 1, dx: 0, dy: 0 };
  n.hidden = false;
  nahStellen(true);
  $('nahZu').onclick = nahZu;
}
function nahText(titel, text, detail) {
  const t = $('nahText'); t.innerHTML = '';
  if (titel) { const b = document.createElement('b'); b.textContent = '🔍 ' + titel + ': '; t.appendChild(b); }
  t.appendChild(document.createTextNode(text));
  t.classList.toggle('detail', detail);
}
function nahZu() { $('nah').hidden = true; finger.clear(); zwei = null; nah = null; }
function nahStellen(weich) {
  const d = $('nahDing');
  d.style.transition = weich ? 'transform 0.35s ease-out' : 'none';
  d.style.transform = `translate(${nah.dx}px, ${nah.dy}px) scale(${nah.zoom}) rotateX(${nah.kipX}deg) rotateY(${nah.kipY}deg)`;
}
const grenze = (v, a, b) => Math.max(a, Math.min(b, v));

function nahEreignisse() {
  const f = $('nahFlaeche');
  f.addEventListener('pointerdown', e => {
    if (!nah) return;
    f.setPointerCapture(e.pointerId);
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (finger.size === 2) {
      const [a, b] = [...finger.values()];
      zwei = { weit: Math.hypot(a.x - b.x, a.y - b.y), zoom: nah.zoom };
    }
    const jetzt = performance.now();
    if (finger.size === 1 && jetzt - letzterTipp < 300) { nah.kipX = nah.kipY = nah.dx = nah.dy = 0; nah.zoom = 1; nahStellen(true); }
    letzterTipp = jetzt;
  });
  f.addEventListener('pointermove', e => {
    if (!nah || !finger.has(e.pointerId)) return;
    const alt = finger.get(e.pointerId), neu = { x: e.clientX, y: e.clientY };
    finger.set(e.pointerId, neu);
    if (finger.size >= 2 && zwei) {
      const [a, b] = [...finger.values()];
      nah.zoom = grenze(zwei.zoom * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(20, zwei.weit), 1, ZOOM_MAX);
      if (nah.zoom === 1) nah.dx = nah.dy = 0;
    } else if (nah.zoom > 1.05) {        // vergrößert: verschieben
      const r = f.clientWidth * (nah.zoom - 1) / 2, h = f.clientHeight * (nah.zoom - 1) / 2;
      nah.dx = grenze(nah.dx + neu.x - alt.x, -r, r); nah.dy = grenze(nah.dy + neu.y - alt.y, -h, h);
    } else {                             // normal: in der Hand kippen und drehen
      nah.kipY = grenze(nah.kipY + (neu.x - alt.x) * KIPP_PRO_PUNKT, -KIPP_MAX, KIPP_MAX);
      nah.kipX = grenze(nah.kipX - (neu.y - alt.y) * KIPP_PRO_PUNKT, -KIPP_MAX, KIPP_MAX);
    }
    nahStellen(false);
  });
  const weg = e => {
    finger.delete(e.pointerId);
    if (finger.size < 2) zwei = null;
    // Losgelassen: Die Sache schwingt sanft zurück, behält aber ein wenig Neigung (wie in der Hand)
    if (nah && finger.size === 0) { nah.kipX *= 0.35; nah.kipY *= 0.35; nahStellen(true); }
  };
  for (const ev of ['pointerup', 'pointercancel']) f.addEventListener(ev, weg);
  f.addEventListener('wheel', e => {
    if (!nah) return; e.preventDefault();
    nah.zoom = grenze(nah.zoom * (e.deltaY < 0 ? 1.12 : 0.89), 1, ZOOM_MAX);
    if (nah.zoom === 1) nah.dx = nah.dy = 0;
    nahStellen(true);
  }, { passive: false });
  $('nahPlus').onclick = () => { nah.zoom = grenze(nah.zoom * 1.35, 1, ZOOM_MAX); nahStellen(true); };
  $('nahMinus').onclick = () => { nah.zoom = grenze(nah.zoom / 1.35, 1, ZOOM_MAX); if (nah.zoom === 1) nah.dx = nah.dy = 0; nahStellen(true); };
}

export function verbinde() {
  $('rsZu').onclick = zu;
  $('rucksack').addEventListener('click', e => { if (e.target.id === 'rucksack') zu(); });
  nahEreignisse();
}
