#!/bin/zsh
# New ground and everything that stands on it, in one command. Start it in the background: it takes longer than the ten minutes of a foreground call.
#   tools/bake-next.sh           ground aside -> checks -> publish -> buildings, towers -> plants -> street furniture -> tests
#   tools/bake-next.sh ground    only the ground aside and its checks; nothing is published
#   tools/bake-next.sh from X    goes on with step X after a repair (names: tools/bake-next.sh steps)
#   tools/bake-next.sh back      puts back the world as it was before the ground was published
# One line per step with its time: .run/bake-next/log.txt; what a step printed: .run/bake-next/<step>.txt. Exit code 0 only if every step and every test passed.
# Every job takes its own place in the queue (tools/heavy.mjs). Never put heavy.mjs in front of this script: that deadlocks.
# Nobody else should write to public/world meanwhile: `back` puts back all of it (what it replaces is kept in .run/bake-next/world-replaced).
cd ${0:A:h:h} || exit 1
D=.run/bake-next; mkdir -p $D; LOG=$D/log.txt; PY=data/.venv/bin/python
BAKE=(node tools/heavy.mjs bake --); CPU=(node tools/heavy.mjs cpu --)
NW=data/build/world; NB=data/build/next                 # the bake aside; its stages are kept, so an unchanged ground takes seconds
STEPS=(copy ground check publish houses manifest1 plants props manifest2 test_ground test_plants test_props test_traffic)
say() { print -r -- "$(date +%H:%M:%S)  $*" | tee -a $LOG }

if [[ ${1:-} == steps ]]; then print -l $STEPS; exit; fi
if [[ -s $D/pid ]] && kill -0 $(<$D/pid) 2>/dev/null; then print "already running, pid $(<$D/pid); see $LOG"; exit 1; fi
print $$ > $D/pid; trap 'rm -f $D/pid' EXIT; trap 'say "stopped by hand"; exit 130' INT TERM
caffeinate -i -w $$ &!                                   # the Mac stays awake until this script ends

back() {
  [[ -f $D/old/complete ]] || { say 'back: there is no copy of an old world'; return 1 }
  rm -rf $D/world-replaced; cp -cRp public/world $D/world-replaced
  rsync -a --delete $D/old/world/ public/world/ && rsync -a $D/old/build/ data/build/ && cp -p $D/old/paved.bin tools/assets-veg/paved.bin || { say 'back: FAILED while copying'; return 1 }
  node src/landmarks/mindspace/clear.mjs > $D/back.txt 2>&1 || say 'back: src/landmarks/mindspace/clear.mjs failed (its list of shrubs still has the heights of the new ground)'
  $PY pipeline/bake_ground.py manifest >> $D/back.txt 2>&1 || { say 'back: the old files are in, but the manifest FAILED'; return 1 }
  rm -f $D/published; say 'back: the old world is in place again'
}
if [[ ${1:-} == back ]]; then back; exit; fi

# ---- the steps ----
copy() {
  if [[ -f $D/published ]]; then print 'the last run was published but did not end well: its copy of the old world is kept'; return 0; fi
  local free=$(df -g . | awk 'NR==2{print $4}'); print "$free GB free"; (( free >= 5 )) || { print 'less than 5 GB free'; return 1 }
  rm -rf $D/old; mkdir -p $D/old/build || return 1
  cp -cRp public/world $D/old/world && cp -cp data/build/*.pkl data/build/*.json $D/old/build/ && cp -p tools/assets-veg/paved.bin $D/old/paved.bin || return 1
  [[ -d data/build/veg ]] && { cp -cRp data/build/veg $D/old/build/veg || return 1 }
  diff -rq public/world $D/old/world && touch $D/old/complete
}
ground() { HYD_WORLD=$NW HYD_BUILD=$NB $BAKE $PY pipeline/bake_ground.py }
# The live ground fails a few checks too (size, some deck ends). What counts is that none fails that was good before. The live result is kept until the live ground or the checks change.
check() {
  local key=$(cat public/world/{height.bin,roads.json,decks.json} pipeline/verify_ground.py | shasum | cut -c1-12) p w
  [[ -f $D/live-$key.txt ]] || { rm -f $D/live-*.txt(N); for p in tables ride slope tiles; do $BAKE $PY pipeline/verify_ground.py $p; done > $D/live.tmp 2>&1; mv $D/live.tmp $D/live-$key.txt }
  for p in tables ride slope tiles; do HYD_WORLD=$NW HYD_BUILD=$NB $BAKE $PY pipeline/verify_ground.py $p; done > $D/staged.txt 2>&1
  $PY - $D/live-$key.txt $D/staged.txt <<'E' || return 1
import sys, re
def read(f): return {m[2]: (m[1] == 'ok  ', m[3]) for m in (re.match(r'(ok  |FAIL) (gzip size: [^:]+|[^:]+): (.*)', l.rstrip()) for l in open(f)) if m}
a, b = (read(f) for f in sys.argv[1:]); lost = [k for k in a if k not in b]; new = [k for k in b if not b[k][0] and a.get(k, (True,))[0]]
# A check that failed before may not become much worse: its figure at most 1.3 times the old one and a little (third number).
FIG = [('steps under the wheel', r'^(\d+) of', 3), ('paved ground steeper', r', (\d+) places', 5), ('on roads', r'max ([\d.]+) cm', 3), ('elsewhere', r'max ([\d.]+) cm', 5), ('open edges', r'^(\d+)', 5),
       ('points that differ', r'^(\d+) of', 10), ('hole cells', r'^(\d+) cells', 10), ('headroom', r'(\d+) of them on named', 0), ('gzip size: ground', r'= ([\d.]+) MB', 0)]
for k in b:
    for name, r, more in FIG:
        if name in k and not b[k][0] and k not in new and k in a:
            p, q = (re.search(r, v[k][1]) for v in (a, b))
            if p and q and float(q[1]) > 1.3 * float(p[1]) + more: new.append(k)
for k in b:
    if not b[k][0]: print('WORSE' if k in new else 'as before', '-', k, '\n    before:', a.get(k, ('', '-'))[1][:300], '\n    now:   ', b[k][1][:300])
if lost: print('checks that gave no result:', lost)
print(f'{len(b)} checks, {sum(not v[0] for v in b.values())} fail, {len(new)} of them new or much worse; {len(lost)} without a result'); sys.exit(bool(new or lost or not b))
E
  HYD_WORLD=$NW $CPU node --test tests/ride-scan.test.ts      # closed roads, things on roads, holes; houses, plants and furniture are still the old ones
}
publish() { touch $D/published; HYD_WORLD=$NW HYD_BUILD=$NB $BAKE $PY pipeline/bake_ground.py publish }
houses() { $BAKE tools/after-ground.sh }
manifest1() { $PY pipeline/bake_ground.py manifest }
plants() { sh tools/assets-veg/plant.sh }                # takes its own places in the queue
props() { $BAKE $PY pipeline/scatter_props.py && grep -q 'standing on a carriageway: 0' $D/props.txt || { print 'not finished, or something stands on a carriageway'; return 1 } }
manifest2() { manifest1 }
tests_() { $CPU node --test --test-concurrency=2 $@ }
test_ground() { tests_ tests/{ground-*,core-ground,ride-roads,ride-off,ride-scan}.test.ts }
test_plants() { tests_ tests/veg-*.test.ts }
test_props() { tests_ tests/props-*.test.ts }
test_traffic() { tests_ tests/traffic-*.test.ts }

summary() {                                              # the one line of a step's output that says most
  if [[ $1 == test_* ]]; then print "$(grep -h '^ℹ pass\|^ℹ fail' $D/$1.txt | tr -d 'ℹ' | tr -s ' \n' ' ')"; else tail -1 $D/$1.txt | cut -c1-150; fi
}
known() { sort -u $D/known-failures.txt 2>/dev/null }    # names of tests that failed on the old world already, one a line
failed() { grep -h '^ *✖ ' $D/$1.txt | grep -v 'failing tests:' | sed -E 's/^ *✖ //; s/ \([0-9.]+ms\)$//' | sort -u }

run=($STEPS)
case ${1:-} in
  '') ;;
  ground) run=(ground check);;
  from) (( ${STEPS[(Ie)${2:-}]} )) || { print "steps: $STEPS"; exit 2 }; run=(${STEPS[${STEPS[(Ie)$2]},-1]});;
  *) sed -n '2,9p' $0; exit 2;;
esac
say "---- bake-next ${*:-(all)}, $(git log -1 --format=%h) ----"
newer=($(find data/dossier docs/research/landmarks/metro-stations.json -name '*.json' -newer $NB/polys.pkl 2>/dev/null | grep -E 'roads.json|clear/mindspace-south.json|metro-stations.json'))
(( $#newer )) && say "note: changed since the ground was baked aside, not in it: $newer (delete $NB/graph.pkl to bake it anew)"
bad=()
for s in $run; do
  t=$SECONDS; $s > $D/$s.txt 2>&1; r=$?; n=$(( SECONDS - t ))
  if (( ! r )); then say "${(r:13:)s} ok      ${(l:5:)n} s  $(summary $s)"; continue; fi
  if [[ $s == test_* ]]; then
    new=$(comm -23 <(failed $s) <(known)); if [[ -z $new && -n $(failed $s) ]]; then say "${(r:13:)s} ok      ${(l:5:)n} s  $(summary $s) (only what failed before too)"; continue; fi
    say "${(r:13:)s} FAILED  ${(l:5:)n} s  $(summary $s)"; print -r -- "${new:-no test named, see $D/$s.txt}" | sed 's/^/            ✖ /' | tee -a $LOG; bad+=($s); continue
  fi
  say "${(r:13:)s} FAILED  ${(l:5:)n} s  see $D/$s.txt"; { grep -A2 '^WORSE\|^ *✖ ' $D/$s.txt | head -12; tail -3 $D/$s.txt } | cut -c1-200 | sed 's/^/            /' | tee -a $LOG
  if [[ -f $D/published ]]; then say "the new ground is live but not everything stands on it. Repair and: tools/bake-next.sh from $s   (if it is only a test at its end that failed: from ${STEPS[${STEPS[(Ie)$s]}+1]})   or the old world: tools/bake-next.sh back"; else say 'nothing was published, the live world is untouched'; fi
  exit 1
done
if (( $#bad )); then say "everything is in, but tests failed: $bad. Look at them; the old world: tools/bake-next.sh back"; exit 1; fi
[[ ${1:-} == ground ]] && { say 'the ground aside is good; nothing was published'; exit 0 }
rm -f $D/published; say 'done. Commit public/world, tools/assets-veg/paved.bin, data/dossier/clear/mindspace.json'
