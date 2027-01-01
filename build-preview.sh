#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
out="${1:-_site}"
if [[ -e "$out" ]]; then
  echo "Use um diretório de saída novo: $out" >&2
  exit 1
fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for n in 01 02 03 04 05; do
  name="asset-pack-$n.zip"
  if [[ -f "$name" ]]; then
    cp "$name" "$tmp/$name"
  else
    cat asset-parts/"$name".part-* > "$tmp/$name"
  fi
done
(cd "$tmp" && sha256sum -c "$OLDPWD/asset-packs.sha256")
mkdir -p "$out"
cp index.html styles.css app.js "$out/"
cp -R campaigns "$out/"
for pack in "$tmp"/asset-pack-*.zip; do unzip -oq "$pack" -d "$out"; done
python3 - "$out" <<'PY'
import json,sys
from pathlib import Path
p=Path(sys.argv[1])
items=json.loads((p/'data/produtos.json').read_text())
assert len(items)==len({x['sku'] for x in items})
local=[x for x in items if x.get('foto_local','').startswith('assets/')]
missing=[x['foto_local'] for x in local if not (p/x['foto_local']).is_file()]
assert not missing, f'Fotos ausentes: {missing[:10]}'
assert (p/'assets/capillare-lab-logo.png').is_file()
assert '--store-font:"Helvetica Neue",Helvetica,Arial,sans-serif' in (p/'styles.css').read_text()
from html.parser import HTMLParser
class HeroParser(HTMLParser):
    def __init__(self): super().__init__(); self.slides=[]; self.dots=[]; self.photos=[]; self.campaign_photos=[]; self.in_slide=False; self.rail_ids=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='article' and 'data-slide' in a:
            self.slides.append(a['data-slide']); self.in_slide=True
        if tag=='button' and 'data-dot' in a: self.dots.append(a['data-dot'])
        if tag=='img' and a.get('src','').startswith('campaigns/'):
            self.campaign_photos.append(a['src'])
            if self.in_slide: self.photos.append(a['src'])
        if tag=='div' and 'product-rail' in a.get('class','').split(): self.rail_ids.append(a.get('id'))
    def handle_endtag(self, tag):
        if tag=='article': self.in_slide=False
hero=HeroParser(); hero.feed((p/'index.html').read_text())
assert hero.slides == hero.dots and len(hero.slides)==12
assert len([x for x in hero.photos if x.endswith('-hd.webp')])==5
assert len(hero.photos)==18
assert all((p/x).is_file() for x in hero.campaign_photos), 'Foto de campanha ausente'
assert {'deals-rail','wella-rail','exclusive-rail','kerastase-rail','loreal-rail','asian-rail','featured-rail'} <= set(hero.rail_ids), 'Vitrine ausente'
print(f'{len(hero.slides)} campanhas no carrossel; {len(hero.campaign_photos)} referências de fotos verificadas na home.')
print(f'{len(items)} produtos, {len({x["marca"] for x in items})} marcas, {len(local)} fotos locais verificadas.')
PY
sed -i '/<head>/a <meta name="robots" content="noindex,nofollow">' "$out/index.html"
touch "$out/.nojekyll"
printf 'User-agent: *\nDisallow: /\n' > "$out/robots.txt"
