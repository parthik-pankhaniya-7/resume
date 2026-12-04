import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
const site=JSON.parse(readFileSync('src/app/content/site.json','utf8'));
const pages:[string,string][]=[
  ['/','Parthik Pankhaniya.'],['/about','About Parthik'],['/experience','Experience'],['/projects','Projects'],['/skills','Technical skills'],['/contact','Contact'],
  ...site.projects.map((p:{slug:string;name:string})=>['/projects/'+p.slug,p.name] as [string,string])
];
test('prerendered HTML: one H1, per-route title under 60, description, canonical, and social metadata',async({request})=>{
 const titles=new Set<string>(), descs=new Set<string>();
 for(const [path] of pages){
  const response=await request.get(path); expect(response.status(),path).toBe(200);
  const html=await response.text();
  expect((html.match(/<h1[\s>]/gi)||[]).length,path).toBe(1);
  const title=html.match(/<title>(.*?)<\/title>/s)?.[1]?.replace(/&amp;/g,'&')||'';
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1]||'';
  expect(title).toContain('Parthik Pankhaniya'); expect(title.length).toBeLessThan(60);
  expect(description.length).toBeGreaterThan(45); titles.add(title); descs.add(description);
  expect(html).toContain('rel="canonical" href="'+site.origin+path+'"');
  expect(html).toContain('property="og:image" content="'+site.origin+'/og-image.png"');
  expect(html).toContain('name="twitter:card" content="summary_large_image"');
 }
 expect(titles.size).toBe(pages.length); expect(descs.size).toBe(pages.length);
 expect((await request.get('/')).ok()).toBeTruthy();
});
test('share image is valid PNG at 1200 by 630; resume is a PDF',async({request})=>{
 const image=await request.get('/og-image.png'); expect(image.ok()).toBeTruthy(); const png=await image.body();
 expect(png.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
 expect(png.readUInt32BE(16)).toBe(1200); expect(png.readUInt32BE(20)).toBe(630);
 const resume=await request.get(site.resume); expect(resume.ok()).toBeTruthy();
 expect((await resume.body()).subarray(0,5).toString()).toBe('%PDF-');
});
test('canonical URLs and branded HTTP 404',async({request})=>{
 for(const path of ['/about/','/projects/ai-chatbot-platform/','/about.html']){
   const r=await request.get(path,{maxRedirects:0});expect([301,302,307,308],path).toContain(r.status());
   expect(r.headers().location).toMatch(/\/(about|projects\/ai-chatbot-platform)$/);
 }
 for(const path of ['/missing-portfolio-route','/projects/not-a-real-slug']){
   const r=await request.get(path);expect(r.status()).toBe(404); expect(await r.text()).toContain('Page not found');
 }
});
test('sitemap includes published routes only, and robots points to it',async({request})=>{
 const r=await request.get('/sitemap.xml'); expect(r.ok()).toBeTruthy(); const xml=await r.text();
 expect(xml.match(/<loc>/g)?.length).toBe(pages.length); expect(xml).not.toContain('/404');
 for(const [path] of pages)expect(xml).toContain('<loc>'+site.origin+path+'</loc>');
 expect(await (await request.get('/robots.txt')).text()).toContain(site.origin+'/sitemap.xml');
});
for(const fragment of ['about','projects','experience','skills','contact']){
 test('legacy #'+fragment+' reaches its own URL and heading',async({page})=>{
   await page.goto('/?utm_source=legacy#'+fragment);
   await expect(page).toHaveURL(new RegExp('/'+fragment+'\\?utm_source=legacy$'));
   await expect(page.getByRole('heading',{level:1})).toHaveText(pages.find(p=>p[0]==='/'+fragment)![1]);
 });
}
for(const width of [375,768,1440]){
 test(width+'px: every route loads, has a distinct heading, and has no horizontal overflow',async({page})=>{
   await page.setViewportSize({width,height:900}); const errors:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('console',entry=>{if(entry.type()==='error'||entry.type()==='warning')errors.push(entry.text());});
   for(const [path,heading] of pages){
     expect((await page.goto(path))?.status(),path).toBe(200);
     const h1=page.getByRole('heading',{level:1});
     await expect(h1).toHaveCount(1);
     if(path==='/')await expect(h1).toContainText('Pankhaniya');else await expect(h1).toHaveText(heading);
     expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path).toBeTruthy();
   }
   expect(errors).toEqual([]);
 });
}
test('navigation, project filter, deep-link refresh, and Back/Forward',async({page})=>{
 await page.goto('/'); await page.getByRole('link',{name:'View selected work'}).click();
 await expect(page).toHaveURL(/#selected-work$/);
 await page.getByRole('link',{name:'Browse all projects'}).click();
 await expect(page).toHaveURL(/\/projects$/);
 await expect(page.getByRole('navigation').getByRole('link',{name:'Projects'})).toHaveAttribute('aria-current','page');
 await page.getByRole('button',{name:'AI integration'}).click();
 await expect(page.getByRole('status')).toHaveText('2 projects');
 await page.getByRole('link',{name:'Read case study: AI Chatbot Platform'}).click();
 await expect(page).toHaveURL(/\/projects\/ai-chatbot-platform$/);
 await page.reload();await expect(page.getByRole('heading',{name:'AI Chatbot Platform'})).toBeVisible();
 await page.goBack();await expect(page).toHaveURL(/\/projects$/);
 await page.goForward();await expect(page).toHaveURL(/\/projects\/ai-chatbot-platform$/);
});
test('drawer can be closed with Escape and navigates on mobile',async({page})=>{
 await page.setViewportSize({width:375,height:810});await page.goto('/');
 await page.getByRole('button',{name:'Menu'}).click();
 await expect(page.getByRole('navigation').getByRole('link',{name:'About'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Menu'})).toBeFocused();
 await page.getByRole('button',{name:'Menu'}).click();await page.getByRole('navigation').getByRole('link',{name:'About'}).click();
 await expect(page).toHaveURL(/\/about$/);await expect(page.getByRole('button',{name:'Menu'})).toHaveAttribute('aria-expanded','false');
});
test('contact rejects invalid data and prepares an unsent draft',async({page})=>{
 await page.goto('/contact');
 await page.getByRole('button',{name:'Prepare email draft'}).click();
 await expect(page.getByRole('alert')).toHaveText('Please correct the highlighted fields.');
 await page.getByLabel('Name',{exact:true}).fill('Test Sender');
 await page.getByLabel('Email',{exact:true}).fill('test@example.com');
 await page.getByLabel('What are you looking for?').fill('I would like to discuss an Angular project.');
 await page.getByRole('button',{name:'Prepare email draft'}).click();
 await expect(page.getByRole('status')).toContainText('Nothing has been sent.');
 await expect(page.getByRole('link',{name:'Open email draft'})).toHaveAttribute('href',/^mailto:.*Portfolio%20inquiry/);
});
test('unknown URL deep link displays static 404 and its navigation works',async({page})=>{
 await page.setViewportSize({width:375,height:810});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 expect((await page.goto('/projects/not-a-real-slug'))?.status()).toBe(404);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Page not found');
 await page.getByRole('button',{name:'Menu'}).click();
 await expect(page.getByRole('navigation').getByRole('link',{name:'About'})).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('button',{name:'Menu'})).toBeFocused();
 await page.getByRole('link',{name:'Browse projects'}).click();
 await expect(page).toHaveURL(/\/projects$/);expect(errors).toEqual([]);
});
test('existing site’s five particle silhouettes follow scroll progress',async({page})=>{
 test.skip(process.env.CHROMIUM_WEBGL!=='1','Enable CHROMIUM_WEBGL=1 with a WebGL-capable Chromium.');
 await page.setViewportSize({width:1200,height:800});
 await page.goto('/');
 const canvas=page.locator('app-scroll-background canvas');
 await expect(canvas).toHaveAttribute('data-motion','webgl',{timeout:10000});
 expect(await canvas.evaluate(c=>(c as HTMLCanvasElement).width)).toBeGreaterThan(100);
 for(const [fraction,shape] of [[0,'ringed-planet'],[.25,'double-helix'],[.50,'wave-grid'],[.75,'torus-knot'],[1,'spiral-galaxy']] as const){
  await page.evaluate(p=>scrollTo(0,Math.round((document.documentElement.scrollHeight-innerHeight)*p)),fraction);
  await expect(canvas).toHaveAttribute('data-shape',shape,{timeout:6000});
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(canvas).toHaveAttribute('data-motion','static');
 await expect(canvas).toBeHidden();
});
test('reduced-motion visitors get a static page and editorial content',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');await expect(page.locator('app-scroll-background canvas')).toBeHidden();
 await expect(page.getByRole('heading',{name:'What happens after an admin clicks?'})).toBeVisible();
 await page.getByText('What makes a useful project brief?').click();
 await expect(page.getByText('A screenshot, sample input, or expected output',{exact:false})).toBeVisible();
 await page.goto('/projects/enterprise-trading-administration');
 await expect(page.getByRole('list',{name:'Application layers'}).getByRole('listitem')).toHaveCount(4);
});
test('homepage is a substantial long read and the warm palette has readable contrast',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [width,minHeight] of [[375,3000],[1440,2100]]){
  await page.setViewportSize({width,height:850});await page.goto('/');
  await expect(page.getByRole('heading',{name:'Notes from the work'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'What working together looks like'})).toBeVisible();
  const proof=await page.evaluate(()=>{
    const css=getComputedStyle(document.documentElement);
    const color=(key:string)=>css.getPropertyValue(key).trim();
    const luminance=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
    const contrast=(a:string,b:string)=>{const ls=[luminance(color(a)),luminance(color(b))].sort((x,y)=>y-x);return (ls[0]+.05)/(ls[1]+.05);};
    return {height:document.documentElement.scrollHeight,background:color('--surface'),body:contrast('--text','--surface'),secondary:contrast('--muted','--panel'),accent:contrast('--accent','--panel')};
  });
  expect(proof.height).toBeGreaterThan(minHeight);expect(proof.background).toBe('#151216');
  expect(proof.body).toBeGreaterThan(7);expect(proof.secondary).toBeGreaterThan(4.5);expect(proof.accent).toBeGreaterThan(4.5);
 }
});
test('new prototypes are deep-linked and clearly identified as personal work',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/projects/resume-analytics-saas');await expect(page.getByRole('heading',{name:'Resume Analytics SaaS'})).toBeVisible();await expect(page.getByRole('heading',{name:'What counts as an open?'})).toBeVisible();
 await page.goto('/projects/ai-stock-strategy-prototype');await expect(page.getByRole('heading',{name:'AI Stock Strategy Prototype'})).toBeVisible();await expect(page.getByText('It is not a live trading system',{exact:false})).toBeVisible();
});
test('career count uses the requested start date and updates at India midnight without a reload',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-12-04T18:29:42Z')});
 await page.goto('/');
 await expect(page.locator('time[datetime="2023-02-01"]')).toHaveText('1 February 2023');
 const count=page.locator('[data-experience-count]');
 await expect(count).toHaveAttribute('data-as-of','2026-12-04');
 await expect(count).toHaveText('3 years · 10 months · 3 days');
 await page.clock.fastForward(19000);
 await expect(count).toHaveAttribute('data-as-of','2026-12-05');
 await expect(count).toHaveText('3 years · 10 months · 4 days');
 expect(new URL(page.url()).pathname).toBe('/');
});
test('career rail and interactive request trace work from Home',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Where I’ve worked'})).toBeVisible();
 const trace=page.getByRole('group',{name:'Request trace stages'});
 await trace.getByRole('button',{name:'Audit'}).focus();
 await page.keyboard.press('Enter');
 await expect(trace.getByRole('button',{name:'Audit'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('heading',{name:'The operation leaves a record'})).toBeVisible();
 await expect(page.getByText(/No command is sent\./)).toBeVisible();
 await page.getByRole('link',{name:'Multiicon',exact:true}).click();
 await expect(page).toHaveURL(/\/experience#multiicon$/);
 await expect(page.locator('#multiicon')).toContainText('Multiicon');
});
test('particles keep animating when the page is still and preserve manual pause',async({page})=>{
 test.skip(process.env.CHROMIUM_WEBGL!=='1','Enable CHROMIUM_WEBGL=1 with a WebGL-capable Chromium.');
 await page.goto('/');
 const canvas=page.locator('app-scroll-background canvas');
 await expect(canvas).toHaveAttribute('data-shape','ringed-planet');
 await expect(canvas).toHaveAttribute('data-render','active');
 const first=await canvas.screenshot();
 await expect.poll(async()=>!first.equals(await canvas.screenshot()),{timeout:3500}).toBeTruthy();
 await page.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)/2));
 await expect(canvas).toHaveAttribute('data-shape','wave-grid');
 await expect(canvas).toHaveAttribute('data-render','active');
 await page.locator('.motion-settings summary').click();
 await page.getByRole('button',{name:'Pause background motion'}).click();
 await expect(canvas).toBeHidden();
 await page.reload();
 await expect(canvas).toBeHidden();
 await page.locator('.motion-settings summary').click();
 await page.getByRole('button',{name:'Resume background motion'}).click();
 await expect(canvas).toHaveAttribute('data-motion','webgl');
});
test('no WebGL leaves an accessible static site',async({page})=>{
 await page.addInitScript(()=>{
  const base=HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(type:string,...options:unknown[]){
   if(type==='webgl2')return null;
   return Reflect.apply(base,this,[type,...options]);
  }});
 });
 await page.goto('/');
 await expect(page.locator('app-scroll-background canvas')).toBeHidden();
 await expect(page.getByRole('button',{name:'Pause background motion'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'View selected work'})).toBeVisible();
});
test('direct WhatsApp and email drafts are available on Home and Contact',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:375,height:850});
 for(const path of ['/','/contact']){
  await page.goto(path);
  const links=page.getByRole('group',{name:'Direct contact'});
  const whatsapp=links.getByRole('link',{name:'Message me on WhatsApp'});
  const mail=links.getByRole('link',{name:'Email me'});
  await expect(whatsapp).toBeVisible();await expect(mail).toBeVisible();
  await expect(whatsapp).toHaveAttribute('target','_blank');
  const chat=new URL((await whatsapp.getAttribute('href'))!);
  expect(chat.origin).toBe('https://wa.me');expect(chat.pathname).toBe('/918780506484');
  expect(chat.searchParams.get('text')).toContain('Hi Parthik');
  await expect(mail).toHaveAttribute('href','mailto:parthikpk0001@gmail.com?subject=Portfolio%20inquiry');
 }
});
test('homepage chapter navigator keeps working with motion reduced and marks the active chapter',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:375,height:850});
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'On this page'});
 await nav.getByRole('link',{name:'Skills'}).click();
 await expect(page).toHaveURL(/#skill-evidence$/);
 await expect(nav.getByRole('link',{name:'Skills'})).toHaveAttribute('aria-current','location');
 await expect(page.getByRole('heading',{name:'What I can deliver across the stack'})).toBeInViewport();
 await expect(page.locator('.atlas-track')).toBeHidden();
});
test('skills highlight Claude Code, OpenAI Codex and Cursor with an evidence-led workflow',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/skills');
 for(const text of ['Claude Code','OpenAI Codex','Cursor','ASP.NET Core REST APIs','SQL Server and pagination'])await expect(page.getByText(text,{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'See the release verification case study'})).toHaveAttribute('href','/projects/enterprise-trading-administration');
});
test('sample labs are gone from Projects and their old URLs return a true 404',async({page,request})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/projects');
 await expect(page.getByText('Release Readiness Lab',{exact:true})).toHaveCount(0);
 await expect(page.getByText('API Pagination Workbench',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Read case study: Resume Analytics SaaS'})).toBeVisible();
 for(const slug of ['release-readiness-lab','api-pagination-workbench'])expect((await request.get('/projects/'+slug)).status()).toBe(404);
});

test('featured cases use a readable sample and career links land on an employer',async({page})=>{
 await page.setViewportSize({width:375,height:800});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const sample=page.locator('app-resume-sample');
 await expect(sample.locator('.sample-bars li')).toHaveCount(7);
 await expect(sample.locator('.sample-totals dd')).toHaveText(['35','11']);
 await sample.getByRole('button',{name:'3 days'}).click();
 await expect(sample.locator('.sample-totals dd')).toHaveText(['13','9']);
 await expect(sample.locator('.sample-bars li')).toHaveCount(3);
 await expect(page.locator('.career-current')).toContainText('Multiicon');
 expect(await page.locator('.career-current').evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('none');
 await page.getByRole('link',{name:'Infibrain Technologies LLP'}).click();
 await expect(page).toHaveURL(/\/experience#infibrain$/);
 await expect(page.locator('#infibrain')).toContainText('Infibrain Technologies LLP');
});
