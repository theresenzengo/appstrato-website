// Makes a shareable review copy of the built site in preview/ (run `npm run build` first).
// The live site uses root links such as /agents; a preview host serves the site under its own
// path, so links become relative (agents/index.html) and a banner says it is a preview.
import { cpSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync, renameSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';

const SRC = 'dist';
const OUT = 'preview';
const SKIP = new Set(['404.html', 'staticwebapp.config.json']);
const BANNER =
  '<div style="background:#111;color:#f4efec;font:14px/1.4 sans-serif;padding:8px 16px;text-align:center">' +
  'Preview for review, not yet live. The contact form does not send from this preview.</div>';

rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true, filter: (p) => !SKIP.has(relative(SRC, p)) });
// Preview hosts may reserve names starting with "_", so Astro's _astro/ becomes assets/.
renameSync(join(OUT, '_astro'), join(OUT, 'assets'));

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

// "/about" -> "about/index.html", "/" -> "index.html", "/_astro/x.css" stays a file path.
const target = (path) => {
  const [p, hash = ''] = path.split('#');
  const clean = p.replace(/^\/+|\/+$/g, '').replace(/^_astro\//, 'assets/');
  const file = clean === '' ? 'index.html' : /\.[a-z0-9]+$/i.test(clean) ? clean : `${clean}/index.html`;
  return { file, hash: hash ? `#${hash}` : '' };
};

for (const file of walk(OUT)) {
  if (file.endsWith('.html')) {
    const prefix = '../'.repeat(relative(OUT, dirname(file)).split(sep).filter(Boolean).length);
    let html = readFileSync(file, 'utf8').replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, p) => {
      const { file: f, hash } = target('/' + p);
      return `${attr}="${prefix}${f}${hash}"`;
    });
    html = html.replace(/<body([^>]*)>/, `<body$1>${BANNER}`);
    writeFileSync(file, html);
  } else if (file.endsWith('.css')) {
    // CSS sits in assets/, next to the fonts it loads.
    writeFileSync(file, readFileSync(file, 'utf8').replace(/url\(\/_astro\//g, 'url('));
  }
}
console.log(`Preview written to ${OUT}/`);
