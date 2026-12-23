#!/bin/bash
# Runs ear.test.js over every song, one process per core, and adds up the results.
cd "$(dirname "$0")"; export QUIET=1
node -e "console.log(require('../songs.js').songs.map(s=>s.id).join('\n'))" | xargs -P "$(nproc)" -I{} node ear.test.js "$1" {} > "${TMPDIR:-/tmp}/ear.$$"
grep -v TOTALS "${TMPDIR:-/tmp}/ear.$$" | sort
grep TOTALS "${TMPDIR:-/tmp}/ear.$$" | node -e "
const t={};for(const l of require('fs').readFileSync(0,'utf8').trim().split('\n')){const o=JSON.parse(l.slice(7));for(const k in o){t[k]??={ok:0,tried:0,wrongs:0};for(const x in t[k])t[k][x]+=o[k][x]}}
console.log('\naccepted / played, flagged wrong');for(const k in t)console.log(k.padEnd(20),(100*t[k].ok/t[k].tried).toFixed(1).padStart(6)+'%',t[k].ok+'/'+t[k].tried,'flagged',t[k].wrongs)"
rm "${TMPDIR:-/tmp}/ear.$$"
