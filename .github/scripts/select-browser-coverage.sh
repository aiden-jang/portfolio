#!/usr/bin/env bash
set -euo pipefail

garage_paths=(
  src/garageExhibits src/garageStudio src/garageStudy src/lineup src/three
  src/App.tsx src/cars.ts src/config.ts src/index.css src/lighting.ts
  src/math.ts src/paint.ts src/sceneLink.ts src/store.ts src/types.ts
  ':(glob)src/hooks/useShowroom*' ':(glob)src/ui/[Cc]ar*'
  ':(glob)src/ui/*[Ss]tudio*' ':(glob)src/ui/*[Ss]howroom*'
  src/ui/ControlIcon.tsx src/ui/all-controls.css src/ui/commands.ts src/ui/photo
  src/ui/garage-responsive.css src/ui/sections/Intro.tsx src/ui/sections/intro.css
  public/cars public/models public/showroom public/textures studio-art wing-art
  package.json package-lock.json vite.config.ts
)

base=${BASE_SHA:-}
if [[ $base =~ ^[0-9a-f]{40}$ && $base != 000000000000000000000000000000000000 ]]; then
  # CI checks out one commit. The two trees suffice for pushes and PR merge commits.
  if git cat-file -e "$base^{commit}" 2>/dev/null || git fetch --quiet --no-tags --depth=1 origin "$base"; then
    if git diff --quiet --no-renames "$base" HEAD -- "${garage_paths[@]}"; then
      printf '%s\n' 'PORTFOLIO_BROWSER_CORE_ONLY=1' >> "$GITHUB_ENV"
      printf '%s\n' 'Running the core browser suite.'
      exit 0
    fi
  fi
fi

# An unavailable comparison must not silently exclude coverage.
printf '%s\n' 'PORTFOLIO_BROWSER_CORE_ONLY=0' >> "$GITHUB_ENV"
printf '%s\n' 'Running the core browser suite and detailed Garage checks.'
