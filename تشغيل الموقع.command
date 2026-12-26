#!/bin/bash
# Double-click to open the Top Tech site in the browser. Close the window to stop it.
cd "$(dirname "$0")" || exit 1
PORT=4330
URL="http://localhost:$PORT"
if curl -s "$URL" | grep -q "توب تيك"; then
  open "$URL"; echo "الموقع شغال بالفعل: $URL"; exit 0
fi
echo "الموقع شغال على: $URL"
echo "سيب الشباك ده مفتوح، ولما تخلص اقفله."
(sleep 1; open "$URL") &
exec python3 serve.py "$PORT"
