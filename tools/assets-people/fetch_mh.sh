#!/bin/zsh
# Fetches the MakeHuman data files listed in mh/missing.txt one by one (run inside data/raw/people).
get() { local d="mh/repo/makehuman-master/$1"; [[ -s $d ]] && return; mkdir -p ${d:h}; curl -sf -m 100 --retry 3 -o $d "https://raw.githubusercontent.com/makehumancommunity/makehuman/master/$1" || echo "FAIL $1" }
i=0; while read -r p; do get "$p" & (( ++i % 10 == 0 )) && wait; done < mh/missing.txt; wait; echo done
