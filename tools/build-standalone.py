from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>').replace('<link rel="manifest" href="manifest.webmanifest">','').replace('<link rel="icon" href="icon.svg">','')
files=['engine/platform.js','engine/core.js','engine/render.js','engine/audio.js','engine/rail.js','abyss/campaign.js','abyss/descent.js','abyss/transmission.js','abyss/leviathan.js','abyss/madness.js','abyss/game.js','abyss/tactical.js','abyss/unknown.js','abyss/rogue.js','abyss/chronicles.js','abyss/cinematic.js','abyss/symphony.js','abyss/art.js','abyss/endgame.js','abyss/polish.js','studio/model.js','main.js']
js='\n'.join((root/'src'/f).read_text() for f in files)
js=re.sub(r'^import\s+[^\n]+?;\s*', '', js, flags=re.M)
js=re.sub(r'^export\s*\{[^}]*\};\s*', '', js, flags=re.M)
js=re.sub(r'^export\s+', '', js, flags=re.M)
html=html.replace('<script type="module" src="src/main.js"></script>','<script type="module">\n'+js+'\n</script>')
(root/'JUGAR.html').write_text(html)

studio=(root/'studio.html').read_text().replace('<link rel="stylesheet" href="studio.css">','<style>'+(root/'studio.css').read_text()+'</style>')
studiofiles=files[:-1]+['studio/ui.js']
studiojs='\n'.join((root/'src'/f).read_text() for f in studiofiles)
studiojs=re.sub(r'^import\s+[^\n]+?;\s*', '', studiojs, flags=re.M)
studiojs=re.sub(r'^export\s*\{[^}]*\};\s*', '', studiojs, flags=re.M)
studiojs=re.sub(r'^export\s+', '', studiojs, flags=re.M)
(root/'STUDIO.html').write_text(studio.replace('<script type="module" src="src/studio/ui.js"></script>','<script type="module">\n'+studiojs+'\n</script>'))
