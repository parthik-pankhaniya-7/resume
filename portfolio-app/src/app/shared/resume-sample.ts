import { Component, computed, signal } from '@angular/core';

const visits = [
  ['Mon', 4, ['a','b','c']], ['Tue', 7, ['a','b','d','e','f']],
  ['Wed', 3, ['e','g']], ['Thu', 8, ['a','c','d','f','h','i']],
  ['Fri', 6, ['a','e','f','i','j']], ['Sat', 2, ['b','j']], ['Sun', 5, ['a','d','h','k']],
] as const;

@Component({selector:'app-resume-sample',template:`
<figure class="resume-sample">
  <figcaption><p class="eyebrow">Interactive · sample data</p><strong>Résumé link activity</strong></figcaption>
  <div class="sample-range" role="group" aria-label="Sample activity date range">
    @for(days of ranges;track days){<button type="button" [attr.aria-pressed]="range()===days" (click)="range.set(days)">{{days}} days</button>}
  </div>
  <dl class="sample-totals" aria-live="polite" aria-atomic="true">
    <div><dt>Total opens</dt><dd>{{total()}}</dd></div>
    <div><dt>Unique opens</dt><dd>{{unique()}}</dd></div>
  </dl>
  <ul class="sample-bars" aria-label="Total opens by day">
    @for(day of rows();track day[0]){
      <li><span class="sample-bar" aria-hidden="true" [style.--bar-height]="(day[1]*12.5) + '%'"></span>
      <span>{{day[0]}}</span><span class="sample-count">{{day[1]}}<span class="sr-only"> opens</span></span></li>
    }
  </ul>
  <p class="sample-caption">Illustrative dashboard, not a live deployment of the original app. No visitor data is collected by this demo.</p>
</figure>`})
export class ResumeSample {
  readonly ranges = [3, 7] as const;
  readonly range = signal<3|7>(7);
  readonly rows = computed(() => visits.slice(-this.range()));
  readonly total = computed(() => this.rows().reduce((sum,row) => sum+row[1],0));
  readonly unique = computed(() => new Set(this.rows().flatMap(row => row[2])).size);
}
