#!/usr/bin/env bash
set -euo pipefail

shared_paths=(
  .github/scripts/select-browser-coverage.sh .github/workflows/ci.yml playwright.config.ts
  # Specs can mix multiple detail tags and import shared test helpers.
  e2e scripts/chromium-shard.mjs scripts/chromium-seconds.json
  scripts/portfolio-icons.ts scripts/public-aliases.ts
  src/App.tsx src/main.tsx src/index.css src/config.ts src/store.ts src/types.ts src/math.ts src/hooks
  ':(glob)src/**/*.css' index.html package.json package-lock.json vite.config.ts tsconfig.json
)

garage_paths=(
  garage src/garagePage scripts/garage-preload.ts src/garageExhibits src/garageStudio src/garageStudy src/lineup src/three
  src/cars.ts src/lighting.ts src/paint.ts src/sceneLink.ts
  ':(glob)src/ui/[Cc]ar*' ':(glob)src/ui/*[Ss]tudio*' ':(glob)src/ui/*[Ss]howroom*'
  src/ui/ControlIcon.tsx src/ui/commands.ts src/ui/photo src/ui/CommandMenu.tsx
  src/ui/useDialogFocus.ts src/ui/usePageScrollLock.ts src/ui/sections/Intro.tsx
  public/cars public/models public/showroom public/textures studio-art wing-art
)

intro_paths=(
  "${garage_paths[@]}"
  classic src/dusk public/dusk src/ui/Brand.tsx src/ui/NavigationLinks.tsx src/ui/PortfolioHeader.tsx src/ui/OpeningPoster.tsx
  src/ui/OpeningLoopControl.tsx src/ui/ScrollBody.tsx
)

portfolio_paths=(
  "${intro_paths[@]}"
  src/ui src/data src/signal work scripts/case-metadata.ts scripts/case-previews.ts scripts/project-pages.ts public/projects
)

skipped=()
skip_if_unchanged() {
  local detail=$1
  shift
  if git diff --quiet --no-renames "$base" HEAD -- "${shared_paths[@]}" "$@"; then
    skipped+=("$detail")
  fi
}

base=${BASE_SHA:-}
if [[ $base =~ ^[0-9a-f]{40}$ && $base != 0000000000000000000000000000000000000000 ]]; then
  # A missing comparison leaves every detailed group enabled.
  if git cat-file -e "$base^{commit}" 2>/dev/null || git fetch --quiet --no-tags --depth=1 origin "$base"; then
    skip_if_unchanged garage "${garage_paths[@]}"
    skip_if_unchanged intro "${intro_paths[@]}"
    skip_if_unchanged portfolio "${portfolio_paths[@]}"
  fi
fi

printf 'PORTFOLIO_BROWSER_SKIP_DETAILS=%s\n' "${skipped[*]-}" >> "$GITHUB_ENV"
printf 'Detailed browser groups skipped: %s\n' "${skipped[*]:-none}"
