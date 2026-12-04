import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({imports:[RouterLink],template:`
<section class="wrap page"><p class="eyebrow">404 / Not found</p><h1>Page not found</h1><p class="lede">This page may have moved or the address may be incomplete.</p><div class="actions"><a class="button primary" routerLink="/">Back to Home</a><a class="button" routerLink="/projects">Browse projects</a></div></section>`})
export class NotFound {}
