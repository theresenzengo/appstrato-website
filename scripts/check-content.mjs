// Build-time content checks. Run by `npm run build` before Astro.
// 1. Every agent named in a use case must exist in agents.json (drafts included).
// 2. The product is "365SAMPulse": the reversed spelling must not appear in source content.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (p) => readFileSync(join(root, p), 'utf8');
let errors = 0;
const fail = (msg) => { console.error(`  x ${msg}`); errors++; };

for (const locale of readdirSync(join(root, 'src/content'))) {
  const agents = JSON.parse(read(`src/content/${locale}/agents.json`));
  const useCases = JSON.parse(read(`src/content/${locale}/use-cases.json`));
  const known = new Map(agents.map((a) => [a.name.toLowerCase(), a]));
  for (const uc of useCases) {
    for (const raw of uc.agents.split(/,\s*/)) {
      const name = raw.trim().toLowerCase();
      const agent = known.get(name);
      if (!agent) fail(`[${locale}] use case "${uc.title}" names "${raw.trim()}", which is not in agents.json`);
      else if (agent.draft) console.warn(`  ! [${locale}] use case "${uc.title}" names draft agent "${agent.name}" (awaiting approval)`);
    }
  }
}

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const file of walk(join(root, 'src'))) {
  if (/SAMPulse365/.test(readFileSync(file, 'utf8'))) fail(`${file} contains "SAMPulse365"; the product name is "365SAMPulse"`);
}

if (errors) { console.error(`Content check failed (${errors}).`); process.exit(1); }
console.log('Content check passed.');
