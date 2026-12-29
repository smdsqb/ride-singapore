#!/bin/sh
# Makes the two self-hosted subsets of Anek Telugu (SIL OFL 1.1, no reserved font name) from the Google Fonts source.
#   sh src/ui/build/fonts.sh <empty work folder>      needs python fonttools + brotli
set -e; W="$1"; O="$(pwd)/public/assets/ui"; mkdir -p "$W" "$O"
G=https://raw.githubusercontent.com/google/fonts/main/ofl/anektelugu
[ -f "$W/src.ttf" ] || curl -sfL -o "$W/src.ttf" "$G/AnekTelugu%5Bwdth,wght%5D.ttf"
curl -sfL -o "$O/anek-OFL.txt" "$G/OFL.txt"
fonttools varLib.instancer "$W/src.ttf" wght=400:700 wdth=75:125 -q -o "$W/latin.ttf"
pyftsubset "$W/latin.ttf" --unicodes="U+0020-007E,U+00A0,U+00A9,U+00B0,U+00B7,U+00D7,U+00E0,U+00E9,U+2009,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+20B9" --layout-features=kern,liga,tnum,ccmp,rvrn,mark --flavor=woff2 --output-file="$O/anek-latin.woff2"
fonttools varLib.instancer "$W/src.ttf" wght=500 wdth=100 -q -o "$W/te.ttf"
pyftsubset "$W/te.ttf" --unicodes="U+0C00-0C7F,U+200C,U+200D,U+25CC,U+0964,U+0965,U+0020,U+0028-002E,U+0030-0039" --layout-features='*' --flavor=woff2 --output-file="$O/anek-telugu.woff2"
ls -l "$O"/anek-*
