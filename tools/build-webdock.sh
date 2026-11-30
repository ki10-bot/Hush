#!/bin/sh
# Rebuilds js/webdock/dock.js, the web dock content script, from
# js/webdock/entry.js and the modules it shares with Hush. Run after changing
# anything under js/webdock/, js/player/, js/icons.js or js/i18n.js.
set -e
cd "$(dirname "$0")/.."
${ESBUILD:-npx --yes esbuild@0.28.2} js/webdock/entry.js --bundle --format=iife --target=chrome110 \
  --legal-comments=none --charset=utf8 \
  --banner:js='// Built file – edit js/webdock/*.js and run tools/build-webdock.sh.' \
  --outfile=js/webdock/dock.js
