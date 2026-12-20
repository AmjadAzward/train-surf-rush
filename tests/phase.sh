set -e
npm run build >/tmp/train-build.log || { cat /tmp/train-build.log; exit 1; }
node tests/check.mjs "$1"
