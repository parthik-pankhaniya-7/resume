import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';

const chapters=[
 {id:'career-in-brief', name:'Career'},
 {id:'selected-work', name:'Work'},
 {id:'skill-evidence', name:'Skills'},
 {id:'start-together', name:'Contact'},
];
@Component({selector:'app-portfolio-atlas',template:`
<nav class="portfolio-atlas" aria-label="On this page" [style.--chapter-progress]="progress()">
  <div class="wrap atlas-inner"><span class="atlas-label">Explore</span>
    @for(chapter of chapters;track chapter.id){
      <a [href]="'#'+chapter.id" [attr.aria-current]="active()===chapter.id?'location':null">{{chapter.name}}</a>
    }
  </div>
  <div class="atlas-track" aria-hidden="true"><span></span></div>
</nav>`})
export class PortfolioAtlas {
 readonly chapters=chapters;
 readonly progress=signal(0);
 readonly active=signal<string|null>(null);
 constructor(){
  const lifetime=inject(DestroyRef);
  afterNextRender(()=>{
   const nodes=chapters.map(chapter=>[chapter.id,document.getElementById(chapter.id)] as const);
   const native=CSS.supports('animation-timeline','scroll(root block)');
   const abort=new AbortController(), options={passive:true,signal:abort.signal};
   let frame=0;
   const refresh=()=>{
    frame=0;
    const scrollMax=document.documentElement.scrollHeight-innerHeight;
    if(!native)this.progress.set(scrollMax>0?Math.min(1,Math.max(0,scrollY/scrollMax)):0);
    const threshold=Math.min(240,innerHeight*.36);
    let current:string|null=null;
    for(const [id,element] of nodes)if(element&&element.getBoundingClientRect().top<=threshold)current=id;
    if(scrollMax>0&&scrollY>=scrollMax-4)current=nodes[nodes.length-1][0];
    this.active.set(current);
   };
   const enqueue=()=>{if(!frame)frame=requestAnimationFrame(refresh);};
   window.addEventListener('scroll',enqueue,options);
   window.addEventListener('resize',enqueue,options);
   window.addEventListener('pageshow',enqueue,options);
   const observer=new ResizeObserver(enqueue);observer.observe(document.body);
   enqueue();
   lifetime.onDestroy(()=>{abort.abort();observer.disconnect();if(frame)cancelAnimationFrame(frame);});
  });
 }
}
