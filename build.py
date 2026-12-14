from pathlib import Path
import argparse
import base64
import subprocess

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--github', action='store_true', help='Build a standalone GitHub Pages entry with compact backgrounds (requires ImageMagick)')
args = parser.parse_args()
assets = ['atlas.png','reef.png','extra.png','bank.png','shop.png','ice.png','wreck.png','ruins.png','kings.png','localfish.png','friends.png','duo.png','lava.png']
backgrounds = {'reef.png','ice.png','wreck.png','ruins.png','lava.png'}
script = (root/'game.js').read_text('utf8')
html = (root/'index.html').read_text('utf-8-sig').replace('<script src="game.js"></script>', '<script>'+script+'</script>')
for name in assets:
    source = root/name
    if args.github and name in backgrounds:
        data = subprocess.check_output(['magick',str(source),'-quality','94','webp:-'])
        mime = 'image/webp'
    else:
        data = source.read_bytes()
        mime = 'image/png'
    html = html.replace(name, 'data:'+mime+';base64,'+base64.b64encode(data).decode('ascii'))
output = root/'github-upload'/'index.html' if args.github else root/'Fish.html'
data = html.encode('utf8')
if args.github and len(data) >= 25*1024**2:
    raise SystemExit('Page exceeds GitHub browser upload limit')
output.parent.mkdir(exist_ok=True)
output.write_bytes(data)
print(f'{output.name}: {len(data):,} bytes ({len(data)/1024**2:.2f} MiB)')
