import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { site } from './content/content';
import { ScrollBackground } from './shared/scroll-background';
@Component({selector:'app-root',imports:[RouterLink, RouterLinkActive, RouterOutlet, ScrollBackground],host:{'(document:keydown.escape)':'closeMenu(true)'},template:`
<app-scroll-background/>
<a class="skip" href="#main-content">Skip to content</a>
<header class="site-header"><div class="wrap nav-inner">
  <a routerLink="/" class="brand" aria-label="Parthik Pankhaniya home"><span class="brand-mark" aria-hidden="true">P<span>.</span></span><strong>Parthik Pankhaniya</strong></a>
  <button #toggle class="nav-toggle" type="button" aria-controls="portfolio-nav" [attr.aria-expanded]="menuOpen()" (click)="menuOpen.update(flip)">{{menuOpen() ? 'Close' : 'Menu'}}</button>
  <nav id="portfolio-nav" aria-label="Main navigation" [class.open]="menuOpen()">
    @for(link of navigation;track link.path){
      <a [routerLink]="link.path" routerLinkActive="active" [routerLinkActiveOptions]="{exact:link.path!=='/projects'}" ariaCurrentWhenActive="page" (click)="closeMenu(false)">{{link.label}}</a>
    }
  </nav>
</div></header>
<main id="main-content" tabindex="-1"><router-outlet/></main>
<footer class="site-footer"><div class="wrap footer-inner"><div><strong>Parthik Pankhaniya</strong><p>Full Stack .NET & Angular Developer</p></div><div class="footer-links"><a [href]="site.github">GitHub</a><a [href]="site.linkedin">LinkedIn</a><a routerLink="/contact">Contact</a></div></div></footer>
`})
export class Shell {
  readonly site=site;
  readonly navigation=[{path:'/',label:'Home'},{path:'/about',label:'About'},{path:'/experience',label:'Experience'},{path:'/projects',label:'Projects'},{path:'/skills',label:'Skills'},{path:'/contact',label:'Contact'}];
  readonly toggle=viewChild<ElementRef<HTMLButtonElement>>('toggle');
  readonly menuOpen=signal(false); readonly flip=(value:boolean)=>!value;
  constructor(){ inject(Router).events.pipe(filter(event=>event instanceof NavigationEnd),takeUntilDestroyed()).subscribe(()=>this.menuOpen.set(false)); }
  closeMenu(focus:boolean){if(this.menuOpen()){this.menuOpen.set(false);if(focus)this.toggle()?.nativeElement.focus();}}
}
