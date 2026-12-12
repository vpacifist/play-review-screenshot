"""Original camera/star icon. Standard library only, supersampled PNG output."""
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def rounded(x, y, x0, y0, x1, y1, radius):
    cx = min(max(x, x0 + radius), x1 - radius)
    cy = min(max(y, y0 + radius), y1 - radius)
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2

star = [(64 + (22 if i % 2 == 0 else 10) * math.cos(-math.pi/2 + i*math.pi/5),
         69 + (22 if i % 2 == 0 else 10) * math.sin(-math.pi/2 + i*math.pi/5)) for i in range(10)]

def polygon(x, y):
    inside = False
    for (a, b), (c, d) in zip(star, star[1:] + star[:1]):
        if (b > y) != (d > y) and x < (c-a)*(y-b)/(d-b)+a:
            inside = not inside
    return inside

def sample(x, y):
    if not rounded(x, y, 4, 4, 124, 124, 26): return (0, 0, 0, 0)
    color = (26, 78, 162, 255)
    camera = rounded(x,y,21,41,107,101,10) or rounded(x,y,43,29,79,51,6)
    if camera: color = (255,255,255,255)
    if rounded(x,y,28,48,100,94,5): color = (26,78,162,255)
    if polygon(x,y): color = (255,208,74,255)
    return color

def chunk(kind, data):
    return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)

for size in [16,32,48,128]:
    raw=bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            samples=[sample((x+(a+.5)/4)*128/size,(y+(b+.5)/4)*128/size) for a in range(4) for b in range(4)]
            raw.extend(round(sum(c[k] for c in samples)/16) for k in range(4))
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b'')
    (ROOT/'icons'/f'icon-{size}.png').write_bytes(png)
print('Generated original MIT-licensed icons')
