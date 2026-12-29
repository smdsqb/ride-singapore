#!/bin/zsh
# Logs machine health every 30 s to .run/health.log. Prints a line (an event) only when something needs attention.
cd "${0:A:h}/.." ; mkdir -p .run; last=""; busy=0
while true; do
  free=$(memory_pressure 2>/dev/null | awk '/free percentage/{gsub("%","",$5);print $5}')
  swap=$(sysctl -n vm.swapusage | awk '{gsub("M","",$6);print int($6)}')
  load=$(sysctl -n vm.loadavg | awk '{print $2}')
  disk=$(df -g . | awk 'NR==2{print $4}')
  therm=$(pmset -g therm | awk '/CPU_Speed_Limit/{print $3}'); therm=${therm:-100}
  batt=$(pmset -g batt | grep -Eo '[0-9]+%' | head -1); src=$(pmset -g batt | grep -q "AC Power" && echo AC || echo BATTERY)
  echo "$(date +%H:%M:%S) free=${free}% swap=${swap}MB load=${load} disk=${disk}GB cpu_limit=${therm} batt=${batt} ${src}" >> .run/health.log
  # least urgent first: a later line wins. Load counts only when it stays high for two minutes (bakes taking turns reach 30 for a moment).
  (( ${load%.*} > 26 )) && busy=$((busy+1)) || busy=0
  s=ok
  (( busy >= 4 )) && s="HIGH LOAD for $((busy/2)) min: ${load}"
  # a frame-time run may hold the gate about 5 minutes at most (browsers finish, then it measures)
  g=$(stat -f %m .run/lock-perf-gate 2>/dev/null || echo 0); (( g > 0 && $(date +%s) - g > 330 )) && s="QUEUE STUCK: gate held $(( ($(date +%s) - g) / 60 )) min by pid $(cat .run/lock-perf-gate/pid 2>/dev/null)"
  (( swap > 14000 )) && s="MUCH SWAP ${swap}MB"
  (( free < 15 )) && s="LOW MEMORY free=${free}%"
  (( disk < 20 )) && s="LOW DISK ${disk}GB"
  (( therm < 80 )) && s="HOT cpu_limit=${therm}"
  [[ $src == BATTERY ]] && s="ON BATTERY ${batt}"
  [[ "${s%% *}" != "${last%% *}" ]] && { [[ $s != ok || -n $last ]] && echo "$s (swap ${swap}MB load ${load})"; }
  last="$s"; sleep 30
done
