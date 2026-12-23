# APD-80: Vergleichsbilder aus den Bildschirmfotos (bilder.mjs). Aufruf: python3 zusammensetzen.py <ordner der fotos>
import sys, os
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]; Z = os.path.dirname(os.path.abspath(__file__))
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
N = {'heute': 'Heute', 'a': 'A – Hellere Kante', 'b': 'B – Hellere Kachel', 'c': 'C – Dunkelgraue Seite', 'd': 'D – Halbe Stufe und Kante'}
SZ = ['Liste', 'Reiselogbuch', 'Fenster des Tages', 'Menü']; GR = (120, 120, 126)
foto = lambda g, i, v, m='': Image.open(f'{S}/{g}-{i}-{v}{m}.png').convert('RGB')
def brett(zellen, breite, ziel, spalten):
    ims = [(t, im.resize((breite, round(im.height * breite / im.width)), Image.LANCZOS)) for t, im in zellen]
    h = ims[0][1].height; r = -(-len(ims) // spalten); a = 24
    b = Image.new('RGB', (spalten * (breite + a) + a, r * (h + 62) + a), GR); d = ImageDraw.Draw(b)
    for n, (t, im) in enumerate(ims):
        x = a + n % spalten * (breite + a); y = n // spalten * (h + 62)
        d.text((x, y + 18), t, font=F(24), fill=(255, 255, 255)); b.paste(im, (x, y + 56))
    b.save(f'{Z}/{ziel}.png', optimize=True)
for v in 'abcd':
    brett([(f'{N[w]} · {SZ[i-1]}', foto('iPhone', i, w)) for i in range(1, 5) for w in ('heute', v)], 480, f'Variante {v.upper()} iPhone hoch', 4)
    brett([(f'{N[w]} · {SZ[i-1]}', foto('iPad', i, w)) for i in range(1, 5) for w in ('heute', v)], 1194, f'Variante {v.upper()} iPad quer', 2)
brett([(N[v], foto('iPhone', i, v)) for i in (2, 3) for v in N], 420, 'Übersicht iPhone hoch', 5)
# Ausschnitt in Originalgröße der Bildpunkte: Ecke von Kachel und Menü
brett([(N[v].split(' – ')[0], foto('iPhone', 2, v).crop((0, 930, 600, 1530))) for v in N] + [(N[v].split(' – ')[0] + ' · Menü', foto('iPhone', 4, v).crop((60, 780, 660, 1380))) for v in N], 480, 'Ausschnitt Kanten', 5)
brett([(N[v].split(' – ')[0] + ' · Kontrast erhöhen', foto('iPhone', i, v, '-more')) for v in ('heute', 'd') for i in (2, 3)], 480, 'Kontrast erhöhen heute und D', 4)
