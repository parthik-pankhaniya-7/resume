import { afterNextRender, Component, DestroyRef, effect, ElementRef, inject, Injectable, signal, viewChild } from '@angular/core';

@Injectable({providedIn:'root'})
export class MotionPreference {
  readonly paused=signal(false);
  readonly reduced=signal(false);
  readonly available=signal(true);
  toggle(){
    const next=!this.paused();this.paused.set(next);
    try{localStorage.setItem('portfolio-motion',next?'off':'on');}catch{/* session preference still works */}
  }
}

@Component({selector:'app-motion-control',template:`
  @if(!preference.reduced()){
    <button class="motion-control" type="button" (click)="preference.toggle()">{{ preference.available() ? (preference.paused() ? 'Resume background motion' : 'Pause background motion') : (preference.paused() ? 'Resume timeline motion' : 'Pause timeline motion') }}</button>
  }`})
export class MotionControl {readonly preference=inject(MotionPreference);}

@Component({selector:'app-scroll-background',template:`
  <div class="scroll-particles" aria-hidden="true">
    <canvas #surface data-motion="static"></canvas>
  </div>`})
export class ScrollBackground {
  private readonly surface=viewChild.required<ElementRef<HTMLCanvasElement>>('surface');
  private readonly lifetime=inject(DestroyRef);
  private readonly preference=inject(MotionPreference);
  private readonly ready=signal(false);
  constructor(){
    effect((onCleanup)=>{
      if(!this.ready()||this.preference.reduced()||this.preference.paused())return;
      const canvas=this.surface().nativeElement;
      let disposed=false;
      let release:(()=>void)|undefined;
      onCleanup(()=>{disposed=true;release?.();});
      void import('./portfolio-particles').then(({mountPortfolioParticles})=>{
        if(disposed)return;
        release=mountPortfolioParticles(canvas);
        this.preference.available.set(!!release);
      }).catch(()=>{
        if(!disposed){canvas.dataset['motion']='static';this.preference.available.set(false);}
      });
    });
    afterNextRender(()=>{
      const media=matchMedia('(prefers-reduced-motion: reduce)');
      const sync=()=>this.preference.reduced.set(media.matches);
      sync();media.addEventListener('change',sync);
      try{this.preference.paused.set(localStorage.getItem('portfolio-motion')==='off');}catch{/* no storage */}
      this.ready.set(true);
      this.lifetime.onDestroy(()=>media.removeEventListener('change',sync));
    });
  }
}
