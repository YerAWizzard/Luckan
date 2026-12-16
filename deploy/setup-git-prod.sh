#!/bin/sh
# Engångsinstallation: gör ~/onsdagsluckan/app till en git-klon som hämtar från GitHub med en egen deploy key
# (endast läsning). Körs på servern från din dator:
#   ssh onsdagsluffen 'sh -s' < deploy/setup-git-prod.sh            # steg 1: skapar nyckeln och skriver ut den
#   (lägg in den publika nyckeln i GitHub: repot → Settings → Deploy keys → Add, "Allow write access" AV)
#   ssh onsdagsluffen 'sh -s' < deploy/setup-git-prod.sh            # steg 2: kopplar app/ till git
#
# Befintliga nycklar och värdar i ~/.ssh/config (Onsdagsluffens github_deploy m.fl.) rörs inte: Luckan får en egen
# nyckel och ett eget alias, github-onsdagsluckan. Filerna i app/ skrivs inte över; index sätts till den commit som
# app/ redan motsvarar, och git status visar om något skiljer sig.
set -eu
REPO="${REPO:-YerAWizzard/Luckan}"
APP="${APP:-$HOME/onsdagsluckan/app}"
KEY="$HOME/.ssh/onsdagsluckan_deploy"
ALIAS=github-onsdagsluckan
# REMOTE=<adress> hoppar över nyckel och alias (används bara för att prova omvandlingen lokalt).
REMOTE="${REMOTE:-}"

if [ -z "$REMOTE" ]; then
if [ ! -f "$KEY" ]; then
  ssh-keygen -q -t ed25519 -N '' -C "onsdagsluckan-prod deploy (read-only)" -f "$KEY"
fi
if ! grep -q "^Host $ALIAS\$" "$HOME/.ssh/config" 2>/dev/null; then
  printf '\nHost %s\n    HostName github.com\n    User git\n    IdentityFile %s\n    IdentitiesOnly yes\n' "$ALIAS" "$KEY" >> "$HOME/.ssh/config"
fi

if ! ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -T "$ALIAS" 2>&1 | grep -q "successfully authenticated"; then
  echo "Lägg in den här publika nyckeln som deploy key (endast läsning) i https://github.com/$REPO/settings/keys"
  echo "och kör skriptet igen:"
  cat "$KEY.pub"
  exit 2
fi
fi

cd "$APP"
if [ -d .git ]; then
  echo "app/ är redan en git-klon:"; git log --oneline -1; exit 0
fi
# Vilken commit motsvarar app/ i dag? Versionen i package.json pekar ut release-commiten; ange annars COMMIT=<sha>.
git init -q
git remote add origin "${REMOTE:-git@$ALIAS:$REPO.git}"
git fetch --quiet origin main
COMMIT="${COMMIT:-$(git rev-parse origin/main)}"
git reset --quiet "$COMMIT"            # bara index och HEAD; filerna i app/ rörs inte
echo "app/ är nu en git-klon på $(git log --oneline -1 "$COMMIT")"
echo "Skillnader mot commiten (ska vara tomt; '??' = filer som inte finns i git, t.ex. kvarlämnade från gamla releaser):"
git status --short | head -40
