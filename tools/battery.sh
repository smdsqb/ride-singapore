#!/bin/zsh
# Battery watch (25 December). Every 15 s: moves calculations that our own agents started (descendants of the process given as $1) to the efficiency cores; touches nothing else.
# Every minute: a line in .run/health.log. Prints an event only when the level falls by 5 %, the source changes, or the draw stays high.
cd "$(dirname "$0")/.."; root=${1:?pid of the parent process}; last=""; n=0; hot=0; done_=" "
while true; do
  b=$(pmset -g batt); src=$(echo "$b" | grep -q 'AC Power' && echo AC || echo BATTERY)
  if [[ $src == BATTERY ]]; then
    for p in $(ps -axo pid=,ppid=,pcpu=,comm= | awk -v r=$root '{par[$1]=$2; cpu[$1]=$3; c[$1]=$4} END{for(i in par){ if(cpu[i]<25||c[i]!~/(node|python|Python|esbuild|sharp)/) continue; j=i; k=0; while(j>1&&j!=r&&k++<30) j=par[j]; if(j==r&&i!=r) print i }}'); do
      [[ $done_ == *" $p "* ]] || { taskpolicy -b -p $p 2>/dev/null; done_="$done_$p "; }
    done
  fi
  if (( n++ % 4 == 0 )); then
    pc=$(echo "$b" | grep -o '[0-9]*%' | tr -d '%'); l=$(sysctl -n vm.loadavg | awk '{print int($2)}')
    w=$(ioreg -rn AppleSmartBattery | awk '/"InstantAmperage" /{a=$NF} /"Voltage" /{v=$NF} END{if(a>9e18)a-=18446744073709551616; printf "%d",-a*v/1e6}')
    echo "$(date '+%H:%M:%S') batt=$pc% watts=$w load=$l $src" >> .run/health.log
    (( w > 16 )) && hot=$((hot+1)) || hot=0
    s="$src $(((pc+4)/5))"; if [[ $s != $last ]]; then echo "$(date '+%H:%M') $src $pc% ${w} W load $l"; last=$s; elif (( hot == 10 )); then echo "$(date '+%H:%M') ten minutes above 16 W: $pc% ${w} W load $l"; hot=0; fi
  fi
  sleep 15
done
