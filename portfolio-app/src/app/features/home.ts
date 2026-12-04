import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { experience, site } from '../content/content';
import { ExperienceCounter } from '../shared/experience-counter';
import { RequestTrace } from '../shared/request-trace';
import { ResumeSample } from '../shared/resume-sample';
import { MotionControl, MotionPreference } from '../shared/scroll-background';
import { DirectContact } from '../shared/direct-contact';
import { PortfolioAtlas } from '../shared/portfolio-atlas';
import { CapabilityShowcase } from '../shared/capability-showcase';
@Component({imports:[RouterLink,ExperienceCounter,RequestTrace,ResumeSample,MotionControl,DirectContact,PortfolioAtlas,CapabilityShowcase],template:`
<div class="hero wrap">
  <div class="hero-copy">
    <p class="eyebrow"><span class="signal"></span> Full-stack software engineering</p>
    <h1>Parthik<br>Pankhaniya<span class="accent">.</span></h1>
    <p class="hero-role">Full Stack .NET & Angular Developer</p>
    <app-experience-counter/>
    <p class="lede">I build the Angular screens people use and the .NET services behind them. My recent work includes SQL-backed admin tools, payment integrations, and checks that prove a change is ready to release.</p>
    <div class="actions"><a class="button primary" href="#selected-work">View selected work</a><a class="text-link" [href]="site.resume" download>Download Resume</a></div>
    <app-direct-contact/>
  </div>
  <aside class="hero-profile" aria-label="Profile and engineering focus">
    <figure class="profile-figure">
      <div class="profile-photo-frame">
        <img class="profile-photo" src="/images/parthik-profile-full.jpg" width="1170" height="1213" decoding="async" alt="Parthik Pankhaniya">
      </div>
      <figcaption>
        <p class="profile-eyebrow">Based in</p>
        <p class="profile-location">Rajkot, Gujarat</p>
        <p class="profile-role">Software Developer at Multiicon</p>
      </figcaption>
    </figure>
    <ul class="profile-stack" aria-label="Engineering focus"><li>ASP.NET Core</li><li>Angular</li><li>SQL Server</li></ul>
  </aside>
</div>

<app-portfolio-atlas/>
<section class="wrap section" aria-labelledby="career-in-brief">
  <div class="section-heading"><div><p class="eyebrow">Career in brief</p><h2 id="career-in-brief">Where I’ve worked</h2></div><a class="text-link" routerLink="/experience">Full work history</a></div>
  <ol class="career-index" [class.career-motion-paused]="motion.paused()">
    @for(role of roles;track role.company){<li [class.career-current]="role.current"><div class="career-period"><span class="career-date">{{role.period}}</span>@if(role.current){<span class="career-current-label">Current role</span>}</div><h3><a routerLink="/experience" [fragment]="role.id">{{role.company}}</a></h3><p>{{role.position}}</p></li>}
  </ol>
</section>
<section class="wrap section" aria-labelledby="selected-work">
  <div class="section-heading"><h2 id="selected-work">Selected work</h2><a routerLink="/projects" class="text-link">Browse all projects</a></div>
  <article class="portfolio-feature" aria-labelledby="featured-trading">
    <div class="portfolio-feature-copy"><p class="eyebrow">Professional work · Multiicon</p><h3 id="featured-trading">What happens after an admin clicks?</h3>
    <p>I followed six back-office commands from Angular through the .NET API to the service. Each passed three checks in UAT: explicit confirmation, service execution, and an audit record.</p>
    <a class="text-link" routerLink="/projects/enterprise-trading-administration">Read the trading administration case study</a></div>
    <app-request-trace/>
  </article>
  <article class="portfolio-feature" aria-labelledby="featured-resume">
    <div class="portfolio-feature-copy"><p class="eyebrow">Personal build · Prototype</p><h3 id="featured-resume">Resume Analytics SaaS</h3>
    <p>I built a shareable résumé link with a .NET API, an owner dashboard, and separate admin access. The dashboard distinguishes total opens from unique opens.</p>
    <a class="text-link" routerLink="/projects/resume-analytics-saas">Read the Resume Analytics case study</a></div>
    <app-resume-sample/>
  </article>
</section>
<div class="wrap section"><app-capability-showcase [compact]="true"/></div>
<section class="wrap section" aria-labelledby="how-i-help">
  <div class="editorial"><div><p class="eyebrow">Working together</p><h2 id="how-i-help">Where I can help</h2><p class="lede">I’m happy to start with one tricky workflow or a release that keeps failing.</p><a routerLink="/contact" class="text-link">Discuss your project</a></div>
  <dl class="service-notes"><div><dt>Build a back-office workflow</dt><dd>Connect Angular forms to .NET APIs, including validation, permissions, and the edge cases operators actually hit.</dd></div>
  <div><dt>Make an API easier to maintain</dt><dd>Review endpoint behavior and SQL access together. Where a bottleneck is suspected, measure it before changing the query or adding an index.</dd></div>
  <div><dt>Integrate an outside service</dt><dd>Keep provider logic on the server and handle the awkward cases: a missing payment callback, an unanswered AI request, or an email that fails to send.</dd></div></dl></div>
</section>
<section class="wrap section long-section" aria-labelledby="start-together">
  <div class="editorial"><div><p class="eyebrow">For teams and freelance clients</p><h2 id="start-together">What working together looks like</h2><p class="lede">Start with one problem, a real example, and what “done” should look like.</p><a routerLink="/contact" class="button primary">Tell me what you’re building</a></div>
  <ol class="working-steps"><li><h3>Understand the workflow</h3><p>Share the user action, what happens today, and a real example with private data removed. I’ll use that to separate the issue from symptoms around it.</p></li><li><h3>Agree on a small first delivery</h3><p>For an existing app, that might mean a focused Angular flow, a .NET API integration, or one release blocker. We agree what stays out of scope as well as what goes in.</p></li><li><h3>Verify it where people use it</h3><p>Test the happy path and the failure case through the real entry point. The handoff should say what passed, where it passed, and what still needs a production check.</p></li></ol></div>
</section>
@if(!motion.reduced()){<div class="wrap motion-settings-wrap"><details class="motion-settings"><summary>Motion settings</summary><app-motion-control/></details></div>}
`})
export class Home { readonly motion = inject(MotionPreference); readonly site = site; readonly roles=experience; }
