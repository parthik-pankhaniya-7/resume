import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { aiTools, capabilityEvidence } from '../content/capabilities';
@Component({selector:'app-capability-showcase',imports:[RouterLink],template:`
<section class="capability-showcase" aria-labelledby="skill-evidence">
  <div class="section-heading"><div><p class="eyebrow">Skills with evidence</p><h2 id="skill-evidence">What I can deliver across the stack</h2></div>
  @if(compact()){<a class="text-link" routerLink="/skills">Full skills profile</a>}</div>
  <dl class="evidence-index">
    @for(cap of capabilities;track cap.name){
      <div><dt><span>{{cap.name}}</span><strong>{{cap.headline}}</strong></dt>
      <dd><p>{{cap.detail}}</p><a class="text-link" [routerLink]="cap.href">{{cap.label}}</a></dd></div>
    }
  </dl>
  <div class="ai-showcase">
    <div><p class="eyebrow">AI-assisted development</p><h3>AI helps draft. The checks decide.</h3><p>AI tools speed up investigation and implementation, but a suggestion still has to pass code review, tests and the actual user workflow.</p></div>
    <dl class="ai-tools">@for(tool of tools;track tool.name){<div><dt>{{tool.name}}</dt><dd>{{tool.description}}</dd></div>}</dl>
  </div>
  @if(!compact()){<p class="skill-market-note">Skill selection is informed by recent employer postings. The projects distinguish production work, UAT, and personal prototypes.</p>}
</section>`})
export class CapabilityShowcase {
 readonly compact=input(false);
 readonly capabilities=capabilityEvidence;
 readonly tools=aiTools;
}
