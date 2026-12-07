#!/bin/bash
# bau.sh name '{json}' [Bildgröße] – Mensch bauen (ohne Bewegungen) und für das Spiel verkleinern.
# GT = Ordner mit node_modules/.bin/gltf-transform (npm i @gltf-transform/cli), ROH = Ordner für Zwischenstände.
HIER=$(cd "$(dirname "$0")" && pwd); ROH=${ROH:-/tmp/mh}; GT=${GT:-$ROH/gt}; mkdir -p $ROH
cd $HIER && python3 mensch.py $ROH/$1.glb "$2" 2>&1 | grep "TEIL\|Maße\|gespeichert\|nicht gefunden\|Error\|Traceback\|gefärbt"
cd $GT && npx gltf-transform resize $ROH/$1.glb $ROH/k1_$1.glb --width ${3:-1024} --height ${3:-1024} 2>&1 | tail -1 && npx gltf-transform webp $ROH/k1_$1.glb $HIER/../../assets/modelle/$1.glb --quality 80 2>&1 | tail -1
