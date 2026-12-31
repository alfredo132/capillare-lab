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
print(f'{len(items)} produtos, {len({x["marca"] for x in items})} marcas, {len(local)} fotos locais verificadas.')
PY
sed -i '/<head>/a <meta name="robots" content="noindex,nofollow">' "$out/index.html"
touch "$out/.nojekyll"
printf 'User-agent: *\nDisallow: /\n' > "$out/robots.txt"
