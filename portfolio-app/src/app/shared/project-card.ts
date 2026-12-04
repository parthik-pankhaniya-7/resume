import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../content/content';
@Component({selector:'app-project-card',imports:[RouterLink],template:`
<article class="panel project-card">
  <p class="eyebrow">{{project().provenance}}</p>
  <h2><a [routerLink]="['/projects',project().slug]">{{project().name}}</a></h2>
  <p>{{project().summary}}</p>
  <ul class="chips" aria-label="Technologies">@for (tech of project().stack; track tech) {<li>{{tech}}</li>}</ul>
  <a class="text-link" [routerLink]="['/projects',project().slug]" [attr.aria-label]="'Read case study: ' + project().name">Read case study</a>
</article>`})
export class ProjectCard { readonly project = input.required<Project>(); }
