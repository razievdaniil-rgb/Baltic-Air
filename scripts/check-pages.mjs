import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {pages} from '../src/pages.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),dist=path.join(root,'dist');
const prefix='/Baltic-Air';let count=0;
for(const p of pages){
 const html=await fs.readFile(path.join(dist,p.path,'index.html'),'utf8');
 assert(html.includes('data-base-path="'+prefix+'"'),'Base path '+p.path);
 assert(html.includes('name="robots" content="noindex, follow"'),'Preview noindex '+p.path);
 for(const m of html.matchAll(/\b(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)){
  assert(m[1].startsWith(prefix+'/'),'Unscoped URL '+m[1]);
  const url=decodeURI(m[1].slice(prefix.length));await fs.access(path.join(dist,url,url.endsWith('/')?'index.html':''));
 }
 for(const m of html.matchAll(/\bsrcset="([^"]*)"/g))for(const item of m[1].split(',')){
  const url=item.trim().split(/\s/)[0];assert(url.startsWith(prefix+'/'),'Unscoped srcset');await fs.access(path.join(dist,url.slice(prefix.length)));
 }
 count++;
}
for(const name of ['golos.css','plex.css']){
 const css=await fs.readFile(path.join(dist,'assets',name),'utf8');
 for(const m of css.matchAll(/url\(([^)]+)\)/g)){assert(m[1].startsWith('./'),'Relative fonts required');await fs.access(path.join(dist,'assets',m[1]))}
}
console.log(`PASS Pages: ${count} pages, all links/images/srcsets scoped to ${prefix}, relative fonts, preview noindex.`);
