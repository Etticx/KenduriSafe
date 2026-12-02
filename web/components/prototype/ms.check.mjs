// Checks every t('...') in the prototype has a Bahasa Melayu entry with the same {placeholders}.
// Run from web/: node components/prototype/ms.check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { MS } from './ms.js';
import { CHECKS, REVIEWS, STATUS, REASONS } from './data.js';

const dir = new URL('.', import.meta.url);
const keys = new Set([...CHECKS.flat(), ...REVIEWS.map(r => r.text), ...Object.values(STATUS), ...REASONS]); // data shown through t(variable)
const files = [...readdirSync(dir).filter(f => f.endsWith('.jsx')), '../Planner.jsx']; // Planner is shared with the site
for (const f of files) {
  for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'"));
}
const holes = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
const missing = [...keys].filter(k => !(k in MS));
const badVars = [...keys].filter(k => k in MS && holes(k) !== holes(MS[k]));
const unused = Object.keys(MS).filter(k => !keys.has(k));
if (unused.length) console.log(`note: ${unused.length} BM entries not used:\n  ` + unused.join('\n  '));
assert.deepEqual(missing, [], 'English text without a BM translation');
assert.deepEqual(badVars, [], 'BM text with different {placeholders}');
console.log(`BM coverage ok: ${keys.size} strings`);
