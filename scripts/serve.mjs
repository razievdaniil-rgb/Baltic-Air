import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist=path.join(root,'dist');
const redirects=JSON.parse(await fs.readFile(path.join(root,'src/redirects.json'),'utf8')).filter(r=>r.action==='301');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf'};
const port=Number(process.env.PORT)||4173;
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end()}
  const parsed=new URL(req.url,'http://localhost');let url;
  try{url=decodeURIComponent(parsed.pathname)}catch{res.writeHead(400);return res.end('Bad URL')}
  if(url.includes('\0')||url.includes('\\')){res.writeHead(400);return res.end('Bad URL')}
  const redir=redirects.find(r=>{
   const source=new URL(r.from,'https://balticair.ru');
   if(decodeURIComponent(source.pathname)!==url)return false;
   if(source.search)return [...source.searchParams].every(([k,v])=>parsed.searchParams.get(k)===v);
   return !['start','showall','format','tmpl','print'].some(k=>parsed.searchParams.has(k));
  });
  if(redir){res.writeHead(301,{'Location':redir.to});return res.end()}
  const candidate=path.resolve(dist,'.'+url);
  if(!candidate.startsWith(dist+path.sep)&&candidate!==dist){res.writeHead(403);return res.end()}
  let file=candidate;
  try{const stat=await fs.stat(file);if(stat.isDirectory()){if(!url.endsWith('/')){res.writeHead(301,{'Location':url+'/'+parsed.search});return res.end()}file=path.join(file,'index.html')}}catch{}
  let bytes,status=200;
  try{bytes=await fs.readFile(file)}catch{bytes=await fs.readFile(path.join(dist,'404.html'));file='404.html';status=404}
  res.writeHead(status,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-cache'});
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});res.end('Ошибка сервера')}
});
server.listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
