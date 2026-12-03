import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {pages} from '../src/pages.mjs';
import {layout,logo} from '../src/components.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out=path.join(root,'dist');
const basePath=(process.env.PUBLIC_BASE_PATH||'').replace(/\/$/,'');
const preview=process.env.SITE_PREVIEW==='1';
const assetVersions=new Map();
for(const name of await fs.readdir(path.join(root,'public/assets'))){
 if(!/\.(css|js|svg)$/.test(name))continue;
 const bytes=await fs.readFile(path.join(root,'public/assets',name));
 assetVersions.set('/assets/'+name,createHash('sha256').update(bytes).digest('hex').slice(0,12));
}
if(basePath&&!/^\/[A-Za-z0-9_-]+$/.test(basePath))throw Error('Invalid PUBLIC_BASE_PATH');
function render(p){
 let html=layout({...p,noindex:p.noindex||preview});
 html=html.replace(/\b(href|src)="(\/assets\/[^"?#]+)"/g,(match,attribute,url)=>assetVersions.has(url)?`${attribute}="${url}?v=${assetVersions.get(url)}"`:match);
 if(!basePath)return html;
 html=html.replace('<html lang="ru">',`<html lang="ru" data-base-path="${basePath}">`);
 html=html.replace(/\b(href|src)="\/(?!\/)([^"]*)"/g,(_,attribute,value)=>`${attribute}="${basePath}/${value}"`);
 html=html.replace(/\bsrcset="([^"]*)"/g,(_,value)=>`srcset="${value.replace(/(^|,\s*)\//g,`$1${basePath}/`)}"`);
 return html;
}
// Remove only this project's generated output, after verifying the resolved target.
if(path.dirname(path.resolve(out))!==path.resolve(root)||path.basename(out)!=='dist')throw Error('Unsafe output directory');
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
await fs.cp(path.join(root,'public'),out,{recursive:true});
const seen=new Set();
for(const p of pages){
 if(seen.has(p.path))throw Error('Duplicate route '+p.path);seen.add(p.path);
 const dir=path.join(out,p.path);await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(path.join(dir,'index.html'),render(p));
}
await fs.copyFile(path.join(out,'404/index.html'),path.join(out,'404.html'));
const indexable=preview?[]:pages.filter(p=>!p.noindex);
await fs.writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(p=>`  <url><loc>https://balticair.ru${p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
await fs.writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\n'+(preview?'':'Sitemap: https://balticair.ru/sitemap.xml\n'));
await fs.writeFile(path.join(out,'.nojekyll'),'');
const migration=JSON.parse(await fs.readFile(path.join(root,'src/redirects.json'),'utf8'));
const accepted=migration.filter(r=>r.action==='301');
const redirects=accepted.filter(r=>!r.from.includes('?')).map(r=>`${r.from} ${r.to} 301`).join('\n');
await fs.writeFile(path.join(out,'_redirects'),'# Query-aware Joomla migration requires the supplied Node server or Apache rules.\n'+redirects+'\n');
const reEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const apache=`# Enable only on the canonical production host after verifying the migration.\nOptions -Indexes\nDirectoryIndex index.html\nErrorDocument 404 /404.html\nRewriteEngine On\n# Host and HTTPS normalization must be configured at the TLS terminator.\n${accepted.map(r=>{
 const u=new URL('https://balticair.ru'+r.from);
 const conditions=r.from.includes('?')?[...u.searchParams].map(([k,v])=>`RewriteCond %{QUERY_STRING} (^|&)${reEscape(k)}=${reEscape(v)}(&|$)`).join('\n'):'RewriteCond %{QUERY_STRING} !(^|&)(start|showall|format|tmpl|print)=';
 return conditions+'\n'+`RewriteRule ^${reEscape(decodeURIComponent(u.pathname).slice(1))}$ ${r.to} [R=301,L,NE,QSD]`;
}).join('\n')}\n`;
await fs.writeFile(path.join(out,'.htaccess'),apache);
await fs.writeFile(path.join(out,'route-manifest.json'),JSON.stringify(pages.map(({path,title,noindex})=>({path,title,noindex:!!noindex})),null,2));
console.log(`Built ${pages.length} pages (${indexable.length} indexable), ${accepted.length} redirects. Output: ${out}`);
