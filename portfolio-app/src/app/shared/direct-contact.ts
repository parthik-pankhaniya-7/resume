import { Component } from '@angular/core';
import { site } from '../content/content';

@Component({selector:'app-direct-contact',template:`
<div class="direct-contact" role="group" aria-label="Direct contact">
  <a class="button contact-shortcut" [href]="whatsapp" target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a>
  <a class="button contact-shortcut" [href]="email">Email me</a>
</div>`})
export class DirectContact {
  readonly whatsapp='https://wa.me/'+site.whatsapp+'?text='+encodeURIComponent('Hi Parthik, I found your portfolio and would like to get in touch.');
  readonly email='mailto:'+site.email+'?subject='+encodeURIComponent('Portfolio inquiry');
}
