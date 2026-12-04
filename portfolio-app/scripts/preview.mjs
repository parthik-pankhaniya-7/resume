import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist/portfolio/browser');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT||4173);
async function isFile(f){return (await stat(f).catch(()=>null))?.isFile()??false;}
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://localhost');
    let p=decodeURIComponent(u.pathname);
    if(p.startsWith('//')||/[\\\x00-\x1f\x7f]/.test(p)){res.writeHead(400).end();return;}
    const noSlash=p.length>1&&p.endsWith('/')?p.replace(/\/+$/,''):p;
    const clean=noSlash==='/index'?'/':noSlash.endsWith('.html')?noSlash.slice(0,-5).replace(/\/index$/,'')||'/':noSlash;
    if(p!==clean){res.writeHead(301,{location:clean+u.search}).end();return;}
    const file=path.resolve(root,'.'+p);
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(400).end();return;}
    const candidates=p==='/'?[path.join(root,'index.html')]:path.extname(file)?[file]:[file+'.html',path.join(file,'index.html')];
    let match=null;
    for(const f of candidates)if(await isFile(f)){match=f;break;}
    const payload=match||path.join(root,'404.html');
    res.writeHead(match&&p!=='/404'?200:404,{'content-type':types[path.extname(payload)]||'application/octet-stream'});
    res.end(req.method==='HEAD'?undefined:await readFile(payload));
  }catch{if(!res.headersSent)res.writeHead(400);res.end();}
}).listen(port,'127.0.0.1',()=>console.log('Preview available at http://127.0.0.1:'+port));
