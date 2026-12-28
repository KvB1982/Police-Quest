#!/usr/bin/env python3
"""Schreibt den Auftrag mit Wiederholungen für Tag 3 und dem neuen Wendt (3_wiederholung.md): je Bild Vorbilder und Text."""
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
WENDT = 'the detective inspector Wendt (man about fifty-five, short grey-brown receding hair, lined serious face, dark anthracite suit, white shirt, dark blue tie)'
RICO = 'the slim young man Rico (nineteen, brown fringe, red knitted bobble hat, black jacket, blue jeans, blue shoes)'
B = [
 ('g_wendt', [A+'g_wendt.jpg', V+'wendt_figur.jpg'], f'Only one change: the person with long black hair and striped blouse is replaced by {WENDT}, exactly the man from the second image, but with a well-fitting suit with natural shoulders. He stands in the same place and points at the map in the same way. The walls go up to the ceiling. Everything else stays as it is.'),
 ('g_vernehmung', [A+'g_vernehmung.jpg', N+'g_wendt.jpg'], f'Only one change: the person with long black hair and striped blouse on the right is replaced by {WENDT}, exactly the man from the second image, sitting with folded arms. The walls go up to the ceiling. Everything else stays as it is.'),
 ('k3_wendt_zettel', [N+'g_wendt.jpg', N+'k3_wendt_zettel.jpg'], 'Next moment, pose as in the second image, but with the man in the dark suit from the first image: he holds a clear plastic evidence bag with a sheet of paper up against the light of the window and studies it with narrowed eyes. The sheet is seen from behind, light shines through it. The officer in front watches.'),
 ('k3_muetze', [N+'g_vernehmung.jpg'], 'Closer view of the young man at the table: he has taken off his red knitted hat, his brown hair is flattened and messy. He holds the soft, limp, crumpled wool hat in both hands and kneads it, looks down at it, lost and tired. The detective in the dark suit is visible at the right edge. The recorder on the table. Night, cool lamp light from above.'),
 ('k3_drei_zettel', [N+'g_vernehmung.jpg', N+'k3_drei_zettel.jpg'], 'Next moment, arranged as in the second image: the hand of the officer has laid three clear plastic evidence bags side by side on the table, in each a crumpled piece of paper with only blurred, unreadable angular pencil marks. The young man with the red hat bends forward and stares at them, caught. The detective in the dark suit watches him closely.'),
 ('k3_zeitung', [N+'k3_zeitung.jpg', N+'k3_schnurrbart.jpg'], 'Same picture, but repaint it so that it looks like the 3D video game in the second image: rendered 3D figures, soft light, no black outlines, no comic drawing. Of the young man on the left only the back of the head, ear and hand are visible; his clothing is out of the picture, no uniform. The photo on the phone screen shows two realistic police officers in front of a red brick house, the old one grim, the young one blinking with half-closed eyes.'),
 ('k3_brote', [N+'k3_brote.jpg', N+'k3_warten.jpg'], 'Same room, same table, same light. The man in the brown suit is replaced by the old police officer from the second image (stout, bald, short white full beard, dark navy short-sleeved uniform, his white cap lies on the table), who pushes a plate of sandwiches over to the young officer with a friendly nod. The small folded card is blank.'),
 ('k3_dach', [N+'k3_dach.jpg', N+'k3_gefasst.jpg'], f'Same roof, same night, same camera. The runner is replaced by {RICO}, exactly the young man from the second image with realistic adult proportions, no cartoon child: he runs crouched along the roof ridge, arms spread for balance, a big dark backpack clearly visible on his back, and looks back over his shoulder, frightened. He is large in the middle of the picture. A loose roof tile slides down.'),
 ('k3_rico_wagen', [A+'timo_wagen.jpg', N+'k3_rucksack.jpg'], f'New picture at night on the wet cobbled street from the second image, in front of the sandstone wall. The police car from the first image (silver, blue and yellow stripes, estate car) stands sideways, correctly built, all doors closed, camera about two metres from the rear side window. Through the closed window we clearly see {RICO}, exactly the young man from the second image, sitting on the back seat well below the car roof, his forehead almost at the glass, looking sadly out into the empty dark street. Blue light shimmers on the wet stones. Nobody else in the picture.'),
 ('k3_heim', [V+'heim_nacht.jpg'], 'The flat grey patch at the top right is only a roughly painted roof edge and sky, make it clean. Deep night, dry, clear sky with many stars. All windows of all houses are dark now, not a single one is lit, only the street lamp on the left still shines. A small dark blue car stands on the middle parking space next to the green one. In front of it a tired young man with short dark hair in dark red sweater and jeans walks to the front door, keys in his hand, large enough to recognise him. The long bright beam of a lighthouse sweeps across the sky above the roofs. Keep the picture bright enough to see everything, moonlight blue.'),
]
z = ['# Auftrag 3: Wiederholungen Tag 3 und neuer Wendt', '', 'Freigegeben von Kristian am 28.12.2026: nano-banana-3, höchstens 275 Credits für alle Aufträge zusammen.',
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
