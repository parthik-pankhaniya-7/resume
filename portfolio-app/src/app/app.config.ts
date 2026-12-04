import { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, Routes, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { PortfolioSeo } from './core/seo';
const routes:Routes=[
  {path:'',pathMatch:'full',loadComponent:()=>import('./features/home').then(m=>m.Home)},
  {path:'about',loadComponent:()=>import('./features/profile').then(m=>m.About)},
  {path:'experience',loadComponent:()=>import('./features/profile').then(m=>m.Experience)},
  {path:'projects',pathMatch:'full',loadComponent:()=>import('./features/projects').then(m=>m.Projects)},
  {path:'projects/:slug',loadComponent:()=>import('./features/projects').then(m=>m.ProjectDetails)},
  {path:'skills',loadComponent:()=>import('./features/profile').then(m=>m.Skills)},
  {path:'contact',loadComponent:()=>import('./features/contact').then(m=>m.Contact)},
  {path:'404',loadComponent:()=>import('./features/not-found').then(m=>m.NotFound)},
  {path:'**',loadComponent:()=>import('./features/not-found').then(m=>m.NotFound)},
];
export const appConfig:ApplicationConfig={providers:[provideClientHydration(),provideRouter(routes, withInMemoryScrolling({scrollPositionRestoration:'enabled',anchorScrolling:'enabled'})),{provide:TitleStrategy,useClass:PortfolioSeo}]};
