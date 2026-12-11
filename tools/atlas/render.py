"""Render Cubiomes output using Pillow, from the repository root.

Build sample.c against xpple/cubiomes c46948910da94c7a1cd4747ac1db78474dc1a531
with generator, biomes, biomenoise, noise, layers, util, terrainnoise and sin.
Run the sampler in a temporary folder with stdout redirected to palette.txt,
then run python tools/atlas/render.py <temporary folder>.
"""
import json
import sys
from pathlib import Path
from PIL import Image

work = Path(sys.argv[1])
colors = {
    'ocean': '4979a4', 'deep_ocean': '35577d', 'river': '70b7d5',
    'warm_ocean': '52b8b2', 'lukewarm_ocean': '5496ac',
    'deep_lukewarm_ocean': '37798c', 'cold_ocean': '526c93',
    'deep_cold_ocean': '364d74', 'swamp': '687a50', 'mangrove_swamp': '476e52',
    'desert': 'e7c887', 'beach': 'ece0ac', 'forest': '457847',
    'plains': '97b66b', 'jungle': '39683c', 'dark_forest': '374f38',
}
image = Image.frombytes('P', (2048, 2048), (work / 'ids.bin').read_bytes())
palette = bytearray(768)
names = {}
for row in (work / 'palette.txt').read_text().splitlines():
    index, biome, default = row.split()
    color = colors.get(biome, default)
    assert color not in names
    names[color] = biome.replace('_', ' ').title()
    i = int(index) * 3
    palette[i:i+3] = bytes.fromhex(color)
image.putpalette(palette)
image.save('assets/overworld-2394852046.png', optimize=True)
Path('assets/overworld-biomes.json').write_text(json.dumps(names, indent=2) + '\n')
