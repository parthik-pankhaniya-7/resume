import { Component, computed, signal } from '@angular/core';

const stages=[
  {label:'Angular',title:'The operator confirms',detail:'The back office shows what the command will do and asks for a second confirmation. A cancel should never reach the execution path.',check:'Did the operator explicitly confirm?'},
  {label:'.NET API',title:'The API checks the request',detail:'The API owns permission and input checks. A request that doesn’t pass is rejected before any downstream work is attempted.',check:'Was the operator allowed to perform this action?'},
  {label:'Service',title:'The service reports an outcome',detail:'The command reaches the service responsible for executing it. The response or an explicit failure tells the caller how far the action got.',check:'Did the service actually execute it?'},
  {label:'Audit',title:'The operation leaves a record',detail:'The audit trail is checked separately so the result can be reviewed later. A message on the screen is not the only evidence.',check:'Can another person verify what happened?'},
] as const;
@Component({selector:'app-request-trace',template:`
<div class="trace-demo">
  <p class="eyebrow">Explore the request path</p>
  <div class="trace-controls" role="group" aria-label="Request trace stages">
    @for(stage of stages;track stage.label;let i=$index){
      <button type="button" [attr.aria-pressed]="index()===i" aria-controls="trace-detail" (click)="index.set(i)">{{stage.label}}</button>
    }
  </div>
  <div id="trace-detail" class="trace-detail" aria-live="polite" aria-atomic="true">
    <h3>{{current().title}}</h3><p>{{current().detail}}</p>
    <p class="trace-check"><strong>What I check:</strong> {{current().check}}</p>
  </div>
  <p class="trace-caption">Simplified reconstruction of the UAT checks. Not an employer screenshot. No command is sent.</p>
</div>`})
export class RequestTrace {
  readonly stages=stages;
  readonly index=signal(0);
  readonly current=computed(()=>stages[this.index()]);
}
