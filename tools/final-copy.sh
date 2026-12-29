#!/bin/zsh
# The copy for playing, from the committed state only: export, build, pack, take. Nothing uncommitted gets in. Serve it with: node tools/play.mjs serve   (http://127.0.0.1:5200)
#   zsh tools/final-copy.sh          about two minutes, no browser
set -e; cd ${0:A:h:h}; R=$PWD; D=$R/.run/final; rm -rf $D; mkdir -p $D
git archive HEAD -- index.html package.json vite.config.ts tsconfig.json src public tools/pack-dist.mjs tools/heavy.mjs credits | tar -x -C $D
ln -s $R/node_modules $D/node_modules; git rev-parse --short HEAD > $D/COMMIT
node tools/heavy.mjs cpu -- zsh -c "cd $D && npx vite build --logLevel warn"
node tools/heavy.mjs cpu -- zsh -c "cd $D && node tools/pack-dist.mjs dist"
cp $D/COMMIT $D/dist/COMMIT; node tools/play.mjs take $D/dist; echo "copy of $(cat $D/COMMIT) is ready"
