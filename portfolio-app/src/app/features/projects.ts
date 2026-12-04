import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { caseNotes, categories, projects } from '../content/content';
import { ProjectCard } from '../shared/project-card';
import { RequestTrace } from '../shared/request-trace';
import { ResumeSample } from '../shared/resume-sample';
@Component({imports:[ProjectCard],template:`
<section class="wrap page"><p class="eyebrow">03 / Case studies</p><h1>Projects</h1><p class="lede">Enterprise administration, integrations, and hands-on prototypes. Each case study explains what I built or tested and what the result actually proves.</p>
<div class="filters" aria-label="Filter projects">@for(category of categories;track category){<button type="button" [attr.aria-pressed]="selected()===category" (click)="selected.set(category)">{{category}}</button>}</div>
<p class="result-count" role="status">{{visible().length}} {{visible().length===1 ? 'project' : 'projects'}}</p>
<div class="grid two">@for(project of visible();track project.slug){<app-project-card [project]="project"/>}</div>
<section class="long-section" aria-labelledby="reading-guide"><h2 id="reading-guide">What these projects show</h2><div class="field-notes"><article><h3>Work systems</h3><p>These stories focus on a specific slice of delivery, like confirming an administrative command or connecting a payment provider. Internal diagrams, exact server names, and private source are left out.</p></article><article><h3>Personal prototypes</h3><p>Side projects explore a specific technical question. The resume tracker is about linking opens to a shareable resume; the AI strategy prototype is about working with mock data and validating a provider boundary. A prototype isn’t a production claim.</p></article></div></section>
</section>`})
export class Projects {
  readonly categories=categories; readonly selected=signal('All');
  readonly visible=computed(()=>this.selected()==='All' ? projects : projects.filter(p=>p.category===this.selected()));
}
@Component({imports:[RouterLink,RequestTrace,ResumeSample],template:`
@if(project();as p){
<section class="wrap page case">
<a routerLink="/projects" class="text-link">Back to all projects</a><p class="eyebrow case-kicker">{{p.provenance}}</p><h1>{{p.name}}</h1><p class="lede">{{p.summary}}</p>
<ul class="chips" aria-label="Technologies">@for(tech of p.stack;track tech){<li>{{tech}}</li>}</ul>
@if(p.evidence;as evidence){
  <div class="case-sections">
    <article class="panel"><h2>Problem</h2><p>{{p.problem}}</p></article>
    <article class="panel"><h2>What I owned</h2><p>{{evidence.owned}}</p></article>
    <article class="panel"><h2>Technical decision</h2><p>{{evidence.decision}}</p></article>
    <article class="panel"><h2>What I verified</h2><p>{{evidence.verified}}</p></article>
  </div>
  <section class="long-section" aria-label="Illustrated project walkthrough">
    @if(p.slug==='enterprise-trading-administration'){<app-request-trace/>}
    @if(p.slug==='resume-analytics-saas'){<app-resume-sample/>}
  </section>
} @else {
  <div class="case-sections">
    <article class="panel"><h2>Problem</h2><p>{{p.problem}}</p></article>
    <article class="panel"><h2>Architecture & stack</h2><p>{{p.architecture}}</p></article>
    <article class="panel"><h2>Key challenge</h2><p>{{p.challenge}}</p></article>
    <article class="panel"><h2>Solution</h2><p>{{p.solution}}</p></article>
    <article class="panel wide"><h2>Outcome</h2><p>{{p.outcome}}</p></article>
  </div>
}
<p><a class="text-link" routerLink="/contact">Ask me about this work</a></p>
@if(notes[p.slug]){
<section class="long-section" aria-labelledby="case-engineering-notes"><h2 id="case-engineering-notes">Engineering notes</h2><div class="field-notes">@for(note of notes[p.slug];track note.topic){<article><h3>{{note.topic}}</h3><p>{{note.note}}</p></article>}</div></section>
}
<section class="long-section" aria-labelledby="next-projects"><h2 id="next-projects">Continue exploring</h2><div class="work-index">@for(other of related(p.slug);track other.slug){<article><div><h3><a [routerLink]="['/projects',other.slug]">{{other.name}}</a></h3><p>{{other.summary}}</p></div></article>}</div></section>
</section>
}@else{
<section class="wrap page"><p class="eyebrow">404 / Not found</p><h1>Project not found</h1><p class="lede">This case study may have moved or isn’t published.</p><a class="button primary" routerLink="/projects">Browse projects</a></section>
}`})
export class ProjectDetails {
  private readonly route=inject(ActivatedRoute);
  private readonly params=toSignal(this.route.paramMap,{initialValue:this.route.snapshot.paramMap});
  readonly notes=caseNotes;
  related(slug:string){return projects.filter(item=>item.slug!==slug).slice(0,2);}
  readonly project=computed(()=>projects.find(p=>p.slug===this.params().get('slug')));
}
