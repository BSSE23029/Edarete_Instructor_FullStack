#!/bin/sh
# Build for GitHub Pages and publish the build (only the build) to the public demo repo.
# The page calls the instructor server on this computer, so run this again when the IP changes.
#   sh scripts/deployPages.sh [api-url]
set -eu
cd "$(dirname "$0")/.."
REPO=BSSE23029/edarete-instructor-demo
API=${1:-http://$(ipconfig getifaddr en0):4010/api}
OUT=$(mktemp -d)

# these override .env.local, so no server keys end up in the public files
VITE_BACKEND=own VITE_API_URL="$API" VITE_PLATFORM_KEY= VITE_SECRET_KEY= \
  npx vite build --base="/${REPO#*/}/" --outDir "$OUT" --emptyOutDir

for name in VITE_PLATFORM_KEY VITE_SECRET_KEY; do
  value=$(sed -n "s/^$name=//p" .env.local 2>/dev/null | tr -d "\"'\r")
  if [ -n "$value" ] && grep -rqF -- "$value" "$OUT"; then
    echo "$name is in the build, not publishing" >&2; exit 1
  fi
done

cp "$OUT/index.html" "$OUT/404.html" # so reloading an inner page still opens the app
touch "$OUT/.nojekyll"
ID=$(gh api user --jq .id)
LOGIN=$(gh api user --jq .login)
gh repo view "$REPO" >/dev/null 2>&1 || gh repo create "$REPO" --public
git -C "$OUT" init -q -b main
git -C "$OUT" add -A
git -C "$OUT" -c user.name="$LOGIN" -c user.email="$ID+$LOGIN@users.noreply.github.com" commit -qm "Deploy"
git -C "$OUT" push -qf "https://github.com/$REPO.git" main
gh api "repos/$REPO/pages" >/dev/null 2>&1 ||
  gh api -X POST "repos/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null
echo "Published: https://$(echo "${REPO%/*}" | tr 'A-Z' 'a-z').github.io/${REPO#*/}/  (API: $API)"
