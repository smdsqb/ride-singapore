#!/bin/zsh
# Restarts the shared dev server (the lead only). Holds the exclusive GPU slot meanwhile, so nobody's screenshot is cut off:
#   node tools/heavy.mjs perf -- tools/dev-server.sh
cd "${0:A:h}/.."
pid=$(cat .run/vite.pid 2>/dev/null)
if [[ -n $pid ]] && kill -0 $pid 2>/dev/null; then
  kids=($(pgrep -P $pid)); kill $pid $kids 2>/dev/null; for i in {1..30}; do kill -0 $pid 2>/dev/null || break; sleep .1; done
fi
nohup node node_modules/vite/bin/vite.js --port 5199 --strictPort --host 127.0.0.1 > .run/vite.log 2>&1 &
echo $! > .run/vite.pid
for i in {1..60}; do curl -s -o /dev/null http://127.0.0.1:5199/ && { echo "dev server up, pid $(cat .run/vite.pid)"; exit 0; }; sleep .2; done
echo "dev server did not start"; tail -5 .run/vite.log; exit 1
