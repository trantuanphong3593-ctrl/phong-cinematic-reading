#!/bin/bash
# Đóng gói js/online-fb.js. Cần thư mục có `npm i firebase esbuild` (mặc định /home/claude/fbsdk).
D=${1:-/home/claude/fbsdk}; H=$(cd "$(dirname "$0")" && pwd)
cp "$H/fb-src.js" "$D/fb-src.js" && cd "$D" && npx esbuild fb-src.js --bundle --minify --format=iife --target=chrome60 --legal-comments=none --outfile="$H/../../js/online-fb.js" --log-level=warning
sed -i '1s#^#/* Firebase JS SDK (Apache 2.0) + tools/online/fb-src.js — tạo bằng tools/online/build-fb.sh */\n#' "$H/../../js/online-fb.js"; ls -la "$H/../../js/online-fb.js" | awk '{print $5}'
