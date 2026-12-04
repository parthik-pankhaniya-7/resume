import { copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
const root='dist/portfolio/browser';
const site=JSON.parse(await readFile('src/app/content/site.json','utf8'));
const normal=Object.keys(site.pages).filter(p=>p!=='/404');
const publicRoutes=[...normal,...site.projects.map(p=>'/projects/'+p.slug)];
const indexFor=route=>path.join(root,route.replace(/^\//,''),'index.html');
for(const route of [...publicRoutes,'/404']){
  const file=indexFor(route);
  const html=await readFile(file,'utf8');
  if(!/<h1[\s>]/i.test(html))throw new Error('No prerendered heading for '+route);
  if(route!=='/'){
    await copyFile(file,path.join(root,route.replace(/^\//,'')+'.html'));
    await rm(file);
  }
}
const errorPage=path.join(root,'404.html');
const errorHtml=await readFile(errorPage,'utf8');
const errorNav='<script>(()=>{const b=document.querySelector(".nav-toggle"),n=document.getElementById("portfolio-nav");const set=open=>{n.classList.toggle("open",open);b.setAttribute("aria-expanded",String(open));b.textContent=open?"Close":"Menu"};b.addEventListener("click",()=>set(!n.classList.contains("open")));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&n.classList.contains("open")){set(false);b.focus()}})})();</script>';
await writeFile(errorPage,errorHtml.replace(/<script\b[^>]*type="module"[^>]*><\/script>/g,'').replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g,'').replace('</body>',errorNav+'</body>'));
await rm(path.join(root,'index.csr.html'),{force:true});
const home=indexFor('/');
const legacy = '<script>(()=>{const p={about:"/about",projects:"/projects",experience:"/experience",skills:"/skills",contact:"/contact",education:"/about",certifications:"/about"};const h=location.hash.slice(1);if(location.pathname==="/"&&Object.hasOwn(p,h))location.replace(p[h]+location.search)})();</script>';
const html=await readFile(home,'utf8');
await writeFile(home,html.replace('</title>','</title>'+legacy));
const map='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+publicRoutes.map(p=>'  <url><loc>'+site.origin+p+'</loc></url>').join('\n')+'\n</urlset>\n';
await writeFile(path.join(root,'sitemap.xml'),map);
await writeFile(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site.origin+'/sitemap.xml\n');
