#!/usr/bin/env node
// light/tools/ripple-apply.mjs — write the ripple section into light/index.html from the records in light/data/. Run after the records change.
//   node light/tools/ripple-apply.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { section } from '../ripple-section.mjs';

const root = new URL('..', import.meta.url);
const J = (p) => JSON.parse(readFileSync(new URL('data/' + p, root), 'utf8'));
export const records = () => ({ c0: J('census-c0.json'), c1: J('census-c1.json'), run: J('ripple-run.json'), shim: J('store-shim-run.json'), phase2: J('phase2-stores.json') });
const START = '<!-- ripple:start -->', END = '<!-- ripple:end -->';
export function apply(html, rec) {
  const block = `${START}\n${section(rec)}\n${END}`;
  let out = html.includes(START) ? html.slice(0, html.indexOf(START)) + block + html.slice(html.indexOf(END) + END.length) : html.replace('<section id="how"', block + '\n\n<section id="how"');
  if (!out.includes('href="#ripple"')) out = out.replace('<a href="#receipts">Receipts</a>', '<a href="#receipts">Receipts</a><a href="#ripple">The ripple</a>');
  return out;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const f = new URL('index.html', root);
  writeFileSync(f, apply(readFileSync(f, 'utf8'), records()));
  console.log('the ripple section is written from light/data/');
}
