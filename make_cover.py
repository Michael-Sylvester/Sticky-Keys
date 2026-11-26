from PIL import Image, ImageDraw, ImageFont

W, H = 630, 500
img = Image.new('RGB', (W, H), (239, 233, 220))
d = ImageDraw.Draw(img, 'RGBA')

for y in range(56, H, 26):
    d.line([(0, y), (W, y)], fill=(27, 24, 21, 16), width=1)
d.line([(84, 0), (84, H)], fill=(192, 36, 24, 80), width=2)

def font(p, s):
    try:
        return ImageFont.truetype(p, s)
    except Exception:
        return ImageFont.load_default()

gb = 'C:/Windows/Fonts/georgiab.ttf'
gi = 'C:/Windows/Fonts/georgiai.ttf'

# the villain, large and cropped by the right edge
d.text((296, 128), 'CAPS', font=font(gb, 168), fill=(192, 36, 24, 236))

# three letters coming loose below it
for i, (ch, x, y) in enumerate([('a', 402, 314), ('p', 468, 340), ('s', 530, 360)]):
    d.text((x, y), ch, font=font(gb, 44), fill=(192, 36, 24, 110))

# the hero, sitting on a rule
d.text((120, 332), 'i', font=font(gb, 112), fill=(28, 95, 216))
d.line([(112, 452), (170, 452)], fill=(28, 95, 216, 90), width=2)

# an ink drop between them
d.ellipse([232, 404, 248, 420], fill=(27, 24, 21))
d.polygon([(240, 388), (233, 408), (247, 408)], fill=(27, 24, 21))

# title, top left, clear of everything
d.text((112, 44), 'STICKY KEYS', font=font(gb, 42), fill=(27, 24, 21))
d.text((114, 96), 'hold SHIFT to become capital', font=font(gi, 18), fill=(27, 24, 21, 150))

img.save('cover.png')
print('cover.png', img.size)
