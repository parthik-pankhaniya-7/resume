import { DOCUMENT, isPlatformServer } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, makeStateKey, PLATFORM_ID, signal, TransferState } from '@angular/core';
import { RouterLink } from '@angular/router';
import { careerStart, experienceAsOf, untilNextIndiaDate } from '../core/career-calendar';
type Day=ReturnType<typeof experienceAsOf>;
const KEY=makeStateKey<Day>('career-experience-date');

@Component({selector:'app-experience-counter',imports:[RouterLink],template:`
<div class="experience-line" aria-label="Professional experience">
  <span class="experience-label">Professional experience</span>
  <a routerLink="/experience" aria-label="See my full work experience">
    <strong data-experience-count [attr.data-as-of]="elapsed().isoDate">{{elapsed().years}} {{elapsed().years===1?'year':'years'}} · {{elapsed().months}} {{elapsed().months===1?'month':'months'}} · {{elapsed().days}} {{elapsed().days===1?'day':'days'}}</strong>
  </a>
  <span class="experience-start">Since <time [attr.datetime]="start">1 February 2023</time></span>
</div>`})
export class ExperienceCounter {
  readonly start=careerStart;
  private readonly state=inject(TransferState);
  readonly elapsed=signal(this.state.get(KEY,experienceAsOf(new Date())));
  constructor(){
    if(isPlatformServer(inject(PLATFORM_ID)))this.state.set(KEY,this.elapsed());
    const destroy=inject(DestroyRef), doc=inject(DOCUMENT);
    afterNextRender(()=>{
      let timer:ReturnType<typeof setTimeout>;
      const refresh=()=>{
        clearTimeout(timer);
        const now=new Date();this.elapsed.set(experienceAsOf(now));
        timer=setTimeout(refresh,untilNextIndiaDate(now));
      };
      const restore=()=>{if(!doc.hidden)refresh();};
      this.state.remove(KEY);refresh();doc.addEventListener('visibilitychange',restore);
      window.addEventListener('pageshow',refresh);
      destroy.onDestroy(()=>{clearTimeout(timer);doc.removeEventListener('visibilitychange',restore);window.removeEventListener('pageshow',refresh);});
    });
  }
}
