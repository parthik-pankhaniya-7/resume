import { RenderMode, PrerenderFallback, ServerRoute } from '@angular/ssr';
import { projects } from './content/content';
export const serverRoutes: ServerRoute[] = [
  {path:'projects/:slug',renderMode:RenderMode.Prerender,fallback:PrerenderFallback.None,getPrerenderParams:async()=>projects.map(({slug})=>({slug}))},
  {path:'**',renderMode:RenderMode.Prerender},
];
