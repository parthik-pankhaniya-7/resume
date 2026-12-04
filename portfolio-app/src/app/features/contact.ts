import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { site } from '../content/content';
import { DirectContact } from '../shared/direct-contact';
@Component({imports:[ReactiveFormsModule,DirectContact],template:`
<section class="wrap page"><p class="eyebrow">05 / Get in touch</p><h1>Contact</h1><p class="lede">Have a .NET, Angular, or integration project in mind? Tell me what you’re building and what you need help with.</p>
<div class="contact-layout">
<form [formGroup]="form" (ngSubmit)="submit()" class="panel contact-form" novalidate>
  <h2>Project inquiry</h2>
  @if(!online){<p>The form prepares a draft in your email app. You can review it there before sending.</p>}
  <label for="name">Name</label>
  <input id="name" autocomplete="name" formControlName="name" maxlength="100" required [attr.aria-invalid]="bad('name')" aria-describedby="name-error">
  <span id="name-error" class="field-error">{{bad('name') ? 'Please enter your name.' : ''}}</span>
  <label for="email">Email</label>
  <input id="email" type="email" autocomplete="email" formControlName="email" maxlength="254" required [attr.aria-invalid]="bad('email')" aria-describedby="email-error">
  <span id="email-error" class="field-error">{{bad('email') ? 'Enter a valid email address.' : ''}}</span>
  <label for="message">What are you looking for?</label>
  <textarea id="message" formControlName="message" rows="6" maxlength="1500" required [attr.aria-invalid]="bad('message')" aria-describedby="message-error"></textarea>
  <span id="message-error" class="field-error">{{bad('message') ? 'Enter at least 10 characters about your inquiry.' : ''}}</span>
  <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" formControlName="website" tabindex="-1" autocomplete="off"></div>
  <button class="button primary" type="submit" [disabled]="state()==='pending'">{{state()==='pending' ? 'Sending…' : online ? 'Send inquiry' : 'Prepare email draft'}}</button>
  @switch(state()){
    @case('invalid'){<p role="alert">Please correct the highlighted fields.</p>}
    @case('draft'){<p role="status">Your draft is ready. Nothing has been sent.</p><a class="text-link" [href]="draft()">Open email draft</a>}
    @case('sent'){<p role="status">Your inquiry was accepted. Thank you.</p>}
    @case('error'){<p role="alert">Couldn’t confirm delivery. Your message is still here.</p>@if(draft()){<a class="text-link" [href]="draft()">Open email draft instead</a>}}
  }
</form>
<aside class="panel contact-info"><h2>Contact me directly</h2><p>Open a WhatsApp or email draft. You can edit it before you send.</p><app-direct-contact/><ul class="clean-list"><li>{{site.email}}</li><li><a class="text-link" [href]="site.linkedin">LinkedIn</a></li><li><a class="text-link" [href]="site.github">GitHub</a></li></ul><p>{{site.location}}</p><p>Get in touch to discuss availability.</p></aside>
</div>
<section class="long-section" aria-labelledby="inquiry-guide"><h2 id="inquiry-guide">What to include in your message</h2>
<div class="field-notes"><article><h3>For a new feature</h3><p>Tell me who will use it, what they need to do, and what the first version should cover. If you already have screens, a short walkthrough is enough to start.</p></article><article><h3>For an existing app</h3><p>Share the stack, a reproducible example, and whether it affects local development, staging, or production. Leave customer information and access credentials out of the first message.</p></article></div>
</section>
<section class="long-section inquiry-notes" aria-labelledby="contact-questions"><h2 id="contact-questions">Common questions</h2>
<details><summary>Can we start with a small fix?</summary><p>Yes. A scoped API, Angular, SQL, or integration task is a useful way to start. Include what you want to change and how you’d like to verify it.</p></details>
<details><summary>Will the form send my message automatically?</summary><p>In this preview it prepares a draft. Your own email app opens it so you can review it before sending.</p></details></section>
</section>`})
export class Contact {
  readonly site=site;
  readonly online=site.contactEndpoint.startsWith('/') ? !site.contactEndpoint.startsWith('//') : site.contactEndpoint.startsWith('https://');
  readonly state=signal<'idle'|'invalid'|'draft'|'pending'|'sent'|'error'>('idle');
  readonly draft=signal('');
  private readonly builder=inject(FormBuilder).nonNullable;
  readonly form=this.builder.group({
    name:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(100)]],
    email:['',[Validators.required,Validators.email,Validators.maxLength(254)]],
    message:['',[Validators.required,Validators.minLength(10),Validators.maxLength(1500)]],
    website:['']
  });
  bad(name:'name'|'email'|'message'){const field=this.form.controls[name];return field.touched&&field.invalid;}
  async submit(){
    if(this.state()==='pending')return;
    this.form.controls.name.setValue(this.form.controls.name.value.trim());
    this.form.controls.email.setValue(this.form.controls.email.value.trim());
    this.form.controls.message.setValue(this.form.controls.message.value.trim());
    this.form.markAllAsTouched();
    if(this.form.invalid){this.state.set('invalid');return;}
    const {name,email,message,website}=this.form.getRawValue();
    if(website){this.draft.set('');this.state.set('error');return;}
    this.draft.set('mailto:'+site.email+'?subject='+encodeURIComponent('Portfolio inquiry from '+name)+'&body='+encodeURIComponent('From: '+name+' ('+email+')\n\n'+message));
    if(!this.online){this.state.set('draft');return;}
    this.state.set('pending');
    try{
      const response=await fetch(site.contactEndpoint,{method:'POST',credentials:'omit',headers:{'content-type':'application/json'},body:JSON.stringify({name,email,message,website}),signal:AbortSignal.timeout(10000)});
      const result:unknown=await response.json();
      if(!response.ok||!result||typeof result!=='object'||!('accepted' in result)||result.accepted!==true)throw new Error('Not accepted');
      this.state.set('sent');this.form.reset();this.draft.set('');
    }catch{this.state.set('error');}
  }
}
