#!/bin/zsh
# Bakes all bodies, packs them, tests the pack and only then leaves it in public/assets/people. Not on battery.
#   zsh tools/assets-people/bake-all.sh            everything
#   zsh tools/assets-people/bake-all.sh kurti ...  only these bodies, then pack and test
#   DRY=1 zsh tools/assets-people/bake-all.sh      prints the commands
# Two bodies at a time, 20 to 30 s each. A failed body stops everything before the pack; a failed test or a folder over 7 MB puts the old files back.
cd ${0:A:h}/../..; PY=data/raw/people/venv/bin/python; B=data/raw/people/build; P=public/assets/people; LOG=$B/bake.log; : > $LOG
ALL=(tee_jeans jeans_f office_m office_heavy formal_f kurta_m kurti salwar saree_silk saree_cotton elder vendor delivery guard police builder sweeper abaya school_g8 casual_b8 school_b12 casual_g12); (( $# )) && ALL=($@)
run() { if [[ -n ${DRY:-} ]]; then echo "node tools/heavy.mjs cpu -- $@"; else node tools/heavy.mjs cpu -- "$@" >> $LOG 2>&1; fi }
START=$B/.bake-start; touch $START; sleep 1
chain() { local n; for n in $@; do run $PY tools/assets-people/people.py $n; done }
A1=(); A2=(); for (( i = 1; i <= $#ALL; i++ )); do (( i % 2 )) && A1+=($ALL[i]) || A2+=($ALL[i]); done
chain $A1 & chain $A2 & wait
[[ -n ${DRY:-} ]] || for n in $ALL; do [[ $B/mesh/$n.npz -nt $START && $B/tex/$n.png -nt $START ]] || { echo "NOT BAKED: $n (see $LOG); nothing packed"; exit 1 }; done
rm -rf $B/pack $B/pack-old; mkdir -p $B/pack $B/pack-old; run env PEOPLE_OUT=$PWD/$B/pack $PY tools/assets-people/pack.py people
[[ -n ${DRY:-} ]] && { echo "then: copy to $P, node --test tests/people-*.test.ts tests/bike-*.test.ts, check 7 MB"; exit 0 }
F=(people.json people-mesh.bin.gz people-anim.bin.gz people-color.webp); for f in $F; do [[ -s $B/pack/$f ]] || { echo "PACK FAILED: $f (see $LOG); the old pack is still in place"; exit 1 }; done
for f in $F; do cp $P/$f $B/pack-old/ && cp $B/pack/$f $P/$f; done
back() { for f in $F; do cp $B/pack-old/$f $P/$f; done; echo "$1; the old pack is back in place"; exit 1 }
S=$(cat $P/* | wc -c); (( S <= 7340032 )) || back "TOO BIG: $S bytes"
node --test tests/people-*.test.ts tests/bike-*.test.ts > $B/tests.log 2>&1 || back "TESTS FAILED (see $B/tests.log)"
grep "baked" $LOG | cut -c1-90; echo "OK: $S bytes in $P, tests pass. Now look at it in the game, then commit: git add $P && git commit -m '...' -- $P"
