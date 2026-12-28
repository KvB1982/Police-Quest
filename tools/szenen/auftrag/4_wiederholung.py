#!/usr/bin/env python3
"""Schreibt den letzten Auftrag mit fünf Wiederholungen (4_wiederholung.md): je Bild Vorbilder und Text."""
import os
V, A, N = 'tools/szenen/vorlagen/', 'assets/szenen/', 'tools/szenen/entwurf/'
STIL = ('Edit the first image. Keep its camera angle, place, lighting and the look of a stylized 3D video game with clean, simple materials, not a photo and not a cartoon. '
        'Same characters with the same faces, clothes and realistic proportions. ')
KIM = 'the young police officer Kim (grown man in his twenties, short dark hair, strong jaw, white peaked cap with black band, dark navy short-sleeved uniform, black belt)'
OTTO = 'the old police officer Otto (stout, about sixty, bald, short white full beard, dark navy short-sleeved uniform)'
LOTTE = 'the German shepherd dog Lotte (black and tan, grey fur around the snout, no muzzle)'
TIMO = 'the young man Timo (about twenty, short brown hair, black hooded jacket, blue jeans)'
SVEA = 'the young police officer Svea (woman in her twenties, blond ponytail, white peaked cap, dark navy short-sleeved uniform)'
ENDE = ' No readable text, letters or logos except those already in the first image. No blood, no gun in anyone\'s hand. The important action sits in the middle, the lower fifth stays calm.'
B = [
 ('finkenstieg', [N+'finkenstieg.jpg', N+'timo_hof.jpg'], 'Same place and same crash, but the camera is much closer: the crashed car at the wall fills the middle half of the picture. It is an invented dark blue estate car with a plain smooth closed front, one simple horizontal air slot, no split grille, no badge, no brand. Bent bonnet, white steam, fallen bricks, all doors closed, a shadowy driver inside. At the right edge the front of the police car from the second image (silver, blue and yellow stripes, blue light bar) arrives.'),
 ('tuer_auf', [N+'finkenstieg.jpg', A+'timo_gestaendnis.jpg'], f'Next moment, same place, same camera, same cars: the driver door of the crashed dark blue car is swung wide open, the seat is empty. In the left half, large in the foreground, {TIMO}, with the face of the young man in the second image, flees across the lawn towards the left, limping, looking back over his shoulder, frightened.'),
 ('museum_stoss', [N+'museum_stoss.jpg', N+'otto_feder.jpg'], 'Same dark museum hall, same rain at the window, but a new pose, seen from the side: on the left a big broad man in a brown leather jacket, face in the shadow, has just rammed his shoulder into the young officer and storms past to the left. On the right the young officer (white peaked cap flying off his head, short dark hair, dark navy SHORT-sleeved uniform, bare forearms) is thrown backwards, clear gap between the two men, arms flung out, one foot off the ground, about to fall. His flashlight flies through the air between them, its beam lights both. Bright enough to read the scene.'),
 ('k5_feder_tuete', [N+'k5_feder_tuete.jpg'], 'Only one change: the feather is much too big. Make it a small real bird feather, about as long as a finger, black and white with a green shimmer at the tip, held with tweezers in the gloved fingers just above the opened evidence bag. No other feather in the picture. Everything else stays exactly as it is.'),
 ('k5_brotdose', [N+'k5_brotdose.jpg', N+'timo_hof.jpg'], 'Only one change: all black and white police cars seen through the windscreen are replaced by the silver police car with blue and yellow stripes from the second image. Everything else stays exactly as it is.'),
]
z = ['# Auftrag 4: letzte Wiederholungen', '', 'Freigegeben von Kristian am 28.12.2026: nano-banana-3, höchstens 275 Credits für alle Aufträge zusammen.',
     'Jedes Bild einmal, 16:9, am Ende 1280 × 714 als JPG nach `tools/szenen/entwurf/<name>.jpg`. Bitte in dieser Reihenfolge, weil spätere Bilder frühere als Vorbild nehmen.', '']
for name, vor, text in B:
    z += [f'## {name}', '', 'Vorbilder: ' + ' · '.join(f'{i+1}. `{v}`' for i, v in enumerate(vor)), '', '> ' + STIL + text + ENDE, '']
open(__file__.replace('.py', '.md'), 'w').write('\n'.join(z))
da = set()
for name, vor, _ in B:                       # jedes Vorbild muss es geben oder vorher gemalt werden
    for v in vor:
        if not os.path.exists(v) and v not in da: print('FEHLT', name, v)
    da.add(N + name + '.jpg')
print(len(B), 'Bilder,', len(B) * 4, 'Credits')
