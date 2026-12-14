from pathlib import Path
import base64
s=Path('game.js').read_text('utf8')
html=Path('index.html').read_text('utf-8-sig').replace('<script src="game.js"></script>','<script>'+s+'</script>')
for f in ['atlas.png','reef.png','extra.png','bank.png','shop.png','ice.png','wreck.png','ruins.png','kings.png','localfish.png','friends.png','duo.png','lava.png']:
 html=html.replace(f,'data:image/png;base64,'+base64.b64encode(Path(f).read_bytes()).decode())
Path('Fish.html').write_text(html,'utf8')

