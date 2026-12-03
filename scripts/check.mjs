import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {pages} from '../src/pages.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),dist=path.join(root,'dist');
const titles=new Set(),descriptions=new Set();let checked=0;
const failures=[];
for(const p of pages){
 try{
  const html=await fs.readFile(path.join(dist,p.path,'index.html'),'utf8');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,'One H1: '+p.path);
  assert(!titles.has(p.title),'Unique title: '+p.path);titles.add(p.title);
  assert(!descriptions.has(p.description),'Unique description: '+p.path);descriptions.add(p.description);
  assert(html.includes('name="viewport"'),'Viewport');
  assert(html.includes('rel="canonical" href="https://balticair.ru'+p.path+'"'),'Canonical');
  for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);
  for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)){
   const url=decodeURI(m[1]);const resolved=path.join(dist,url,url.endsWith('/')?'index.html':'');
   await fs.access(resolved).catch(()=>{throw Error('Broken internal URL '+url+' on '+p.path)});
  }
  assert(!html.includes('http://balticair.ru'),'No insecure first-party links');
  checked++;
 }catch(e){failures.push(e.message)}
}
const redirects=JSON.parse(await fs.readFile(path.join(root,'src/redirects.json'),'utf8'));
const from=new Set();
for(const r of redirects.filter(x=>x.action==='301')){
 if(from.has(r.from))failures.push('Duplicate redirect '+r.from);from.add(r.from);
 if(!pages.some(p=>p.path===r.to))failures.push('Missing redirect target '+r.to);
 if(r.from===r.to)failures.push('Redirect loop '+r.from);
}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1}else console.log(`PASS: ${checked} pages, unique metadata, JSON-LD, all local links/assets, ${from.size} redirect targets.`);
