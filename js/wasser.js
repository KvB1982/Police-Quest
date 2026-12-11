// Blaulicht über Möwenbrück – das Wasser (Meer, Fleet, See und Teich im Stadtpark).
// Seit 11.12.2026 (Kristian: „See schöner machen“): Das Wasser ist kein blaues Bild mehr, sondern wird von der Grafikkarte
// für jeden Bildpunkt ausgerechnet. Vier Dinge machen es lebendig:
//   1. Wellen: sechs Wellenzüge laufen in verschiedene Richtungen übereinander. Aus ihnen ergibt sich, wohin die Oberfläche gerade kippt.
//   2. Spiegelung: Schaut man flach über das Wasser, spiegelt es den Himmel. Schaut man steil hinein, sieht man die Farbe des Wassers.
//   3. Sonne: Wo eine Welle genau richtig kippt, blitzt die Sonne (oder der Mond) auf.
//   4. Ufer (nur See und Teich): Am Rand ist das Wasser flach und heller, und die Bäume am Ufer spiegeln sich dunkelgrün.
import * as THREE from 'three';

// Farben je Tageszeit: Himmel oben und am Horizont, tiefes und flaches Wasser, Farbe und Stärke des Glitzerns
const LICHT = {
  tag: { oben: '#4f8fd0', unten: '#c9e2f2', tief: '#0e4a63', flach: '#3f9a98', sonne: '#fff6dc', blitz: 1.6, ufer: '#2f5a2c' },
  abend: { oben: '#5a6f9a', unten: '#f2b080', tief: '#1c3a52', flach: '#5a7f86', sonne: '#ffb070', blitz: 1.8, ufer: '#2a3a24' },
  nacht: { oben: '#060c1c', unten: '#1a2744', tief: '#04101c', flach: '#0b2230', sonne: '#b8ccff', blitz: 0.7, ufer: '#060d0a' },
  dunkel: { oben: '#020306', unten: '#080b12', tief: '#02060a', flach: '#06121a', sonne: '#8090b0', blitz: 0.2, ufer: '#020403' },
};
const SONNE = new THREE.Vector3(0.35, 0.62, 0.42).normalize();       // aus dieser Richtung kommt das Glitzern

const U = {       // diese Zahlen teilen sich alle Wasserflächen
  uZeit: { value: 0 }, uOben: { value: new THREE.Color() }, uUnten: { value: new THREE.Color() }, uTief: { value: new THREE.Color() }, uFlach: { value: new THREE.Color() },
  uSonne: { value: new THREE.Color() }, uBlitz: { value: 1 }, uUferFarbe: { value: new THREE.Color() }, uRichtung: { value: SONNE },
};

const ECKEN = `
  attribute float tief;
  varying vec3 vOrt; varying float vTief;
  #include <fog_pars_vertex>
  void main() {
    vec4 ort = modelMatrix * vec4(position, 1.0);
    vOrt = ort.xyz; vTief = tief;
    vec4 mvPosition = viewMatrix * ort;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const PUNKTE = `
  uniform float uZeit, uBlitz, uWelle;
  uniform vec3 uOben, uUnten, uTief, uFlach, uSonne, uUferFarbe, uRichtung;
  varying vec3 vOrt; varying float vTief;
  #include <common>
  #include <fog_pars_fragment>
  // Eine Welle: Richtung r, Länge l (Meter), Höhe h, Tempo t. Zurück kommt, wie stark die Oberfläche dort nach x und z kippt.
  vec2 welle(vec2 p, vec2 r, float l, float h, float t) { float k = 6.2832 / l; return r * (h * k * cos(k * dot(r, p) + t * uZeit)); }
  void main() {
    vec2 p = vOrt.xz;
    vec2 kipp = welle(p, vec2(0.80, 0.60), 5.3, 0.050, 1.1) + welle(p, vec2(-0.55, 0.83), 3.1, 0.030, 1.5) + welle(p, vec2(0.28, -0.96), 1.9, 0.018, 2.1)
              + welle(p, vec2(-0.93, -0.36), 1.17, 0.011, 2.7) + welle(p, vec2(0.60, 0.80), 0.71, 0.006, 3.6) + welle(p, vec2(-0.20, 0.98), 0.43, 0.0035, 4.4);
    float weit = length(cameraPosition - vOrt);
    kipp *= uWelle / (1.0 + weit * 0.012);                      // in der Ferne ruhiger, sonst flimmert es
    #ifdef UFER
      float ruhe = smoothstep(0.0, 0.25, vTief); kipp *= 0.35 + 0.65 * ruhe;       // am Ufer sind die Wellen kleiner
    #endif
    vec3 n = normalize(vec3(-kipp.x, 1.0, -kipp.y));
    vec3 blick = normalize(cameraPosition - vOrt);
    float flachGesehen = pow(1.0 - max(dot(n, blick), 0.0), 4.0);
    float spiegel = 0.10 + 0.82 * flachGesehen;
    vec3 r = reflect(-blick, n);
    vec3 himmel = mix(uUnten, uOben, clamp(r.y * 1.25, 0.0, 1.0));
    #ifdef UFER
      vec3 wasser = mix(uFlach, uTief, smoothstep(0.0, 0.75, vTief));
      himmel = mix(mix(uUferFarbe, himmel, 0.35), himmel, smoothstep(0.05, 0.6, vTief + kipp.x * 0.4));       // Bäume am Ufer spiegeln sich
    #else
      vec3 wasser = mix(uTief, uFlach, 0.18);
    #endif
    wasser *= 0.85 + 0.3 * n.x + 0.2 * n.z;                    // Wellenkämme etwas heller, Täler dunkler
    vec3 farbe = mix(wasser, himmel, spiegel);
    float glanz = pow(max(dot(r, uRichtung), 0.0), 140.0) + 0.25 * pow(max(dot(r, uRichtung), 0.0), 18.0);
    farbe += uSonne * glanz * uBlitz;
    #ifdef UFER
      farbe = mix(farbe, uFlach * 1.5 + 0.08, (1.0 - smoothstep(0.0, 0.05, vTief)) * 0.5);       // ganz am Rand ein heller Saum
    #endif
    gl_FragColor = vec4(farbe, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

const alle = [];
// ufer: true = See oder Teich (die Form braucht dann je Ecke die Zahl "tief": 0 am Ufer, 1 in der Mitte) · welle = wie stark die Wellen sind
export function wasserMaterial({ ufer = false, welle = 1 } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U, uWelle: { value: welle } },
    vertexShader: ECKEN, fragmentShader: PUNKTE, fog: true, defines: ufer ? { UFER: 1 } : {},
  });
  for (const k in U) m.uniforms[k] = U[k];       // wirklich dieselben Zahlen, keine Kopien
  alle.push(m);
  return m;
}
// Tageszeit: 'tag', 'abend', 'nacht', 'dunkel'
export function wasserLicht(name) {
  const l = LICHT[name] || LICHT.tag;
  U.uOben.value.set(l.oben); U.uUnten.value.set(l.unten); U.uTief.value.set(l.tief); U.uFlach.value.set(l.flach);
  U.uSonne.value.set(l.sonne); U.uBlitz.value = l.blitz; U.uUferFarbe.value.set(l.ufer);
}
// jedes Bild: Die Wellen laufen weiter (tempo: bei Wind schneller)
export function wasserSchritt(dt, tempo = 1) { U.uZeit.value += dt * tempo; }
wasserLicht('tag');
