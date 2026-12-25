#!/bin/sh
# js/nghe.js cho trang bài 1–3 (lesson.html, intro-bai-03.html): cùng mã với tools/nghe/nghe.js
cd "$(dirname "$0")/../.." && { echo "/* TỰ SINH từ tools/nghe/nghe.js (tools/nghe/build-js.sh) */"; NODE_PATH= /home/claude/phuquoc/node_modules/.bin/esbuild tools/nghe/nghe.js --bundle --format=iife --target=es2015; } > js/nghe.js && sed -i 's/window\.__nghe = Nghe;/window.__nghe = window.Nghe = Nghe;/' js/nghe.js && grep -c "window.Nghe" js/nghe.js
