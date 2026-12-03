import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {pages} from '../src/pages.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const port=String(20000+Math.floor(Math.random()*20000));
const child=spawn(process.execPath,['scripts/serve.mjs'],{cwd:root,env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe'],windowsHide:true});
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.stdout.on('data',d=>{if(d.toString().includes('Local:')){clearTimeout(timeout);resolve()}});child.on('error',reject);child.on('exit',code=>{if(code)reject(Error('Server exited '+code))})});
 const base='http://127.0.0.1:'+port;
 for(const p of pages){const r=await fetch(base+p.path,{redirect:'manual'});assert.equal(r.status,200,p.path);assert((await r.text()).includes('<h1>'),p.path+' HTML')}
 const redirects=JSON.parse(await fs.readFile(path.join(root,'src/redirects.json'),'utf8')).filter(r=>r.action==='301');
 for(const rule of redirects){const r=await fetch(base+rule.from,{redirect:'manual'});assert.equal(r.status,301,rule.from);assert.equal(r.headers.get('location'),rule.to,rule.from)}
 const missing=await fetch(base+'/this-page-does-not-exist/');assert.equal(missing.status,404);assert((await missing.text()).includes('Здесь пока'));
 const slash=await fetch(base+'/uslugi',{redirect:'manual'});assert.equal(slash.status,301);assert.equal(slash.headers.get('location'),'/uslugi/');
 const method=await fetch(base+'/',{method:'POST'});assert.equal(method.status,405);
 console.log(`PASS HTTP: ${pages.length} pages, ${redirects.length} redirects including Joomla parameters, true 404, trailing slash, method handling.`);
}finally{child.kill()}
