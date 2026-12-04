import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { projects, site } from '../content/content';
type Metadata = { title: string; description: string };
const pages: Record<string, Metadata> = site.pages;
@Injectable()
export class PortfolioSeo extends TitleStrategy {
  private readonly dom = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  override updateTitle(state: RouterStateSnapshot): void {
    const path = state.url.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
    const project = projects.find(p => '/projects/' + p.slug === path);
    const missing = path === '/404' || (!project && !Object.hasOwn(pages, path));
    const page = project ? {title: project.name + ' | ' + site.name, description: project.description} : (missing ? pages['/404'] : pages[path]);
    const title = project?.slug === 'enterprise-trading-administration' ? 'Trading & Administration | ' + site.name : page.title;
    this.title.setTitle(title);
    const canonical = site.origin + path;
    const image = site.origin + '/og-image.png';
    this.meta.updateTag({name:'description',content:page.description});
    const set = (property: string, content: string) => this.meta.updateTag({property,content});
    set('og:title', title); set('og:description', page.description); set('og:url', canonical);
    set('og:image', image); set('og:image:width','1200'); set('og:image:height','630');
    set('og:image:alt', site.name + ', ' + site.role);
    set('og:type',project ? 'article' : 'website'); set('og:site_name',site.name);
    for (const [name, content] of Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':page.description,'twitter:image':image,'twitter:image:alt':site.name + ', ' + site.role})) this.meta.updateTag({name,content});
    const oldLink=this.dom.querySelector('link[rel=canonical]'); oldLink?.parentNode?.removeChild(oldLink);
    const oldSchema=this.dom.getElementById('portfolio-schema'); oldSchema?.parentNode?.removeChild(oldSchema);
    if (missing) { this.meta.updateTag({name:'robots',content:'noindex, follow'}); return; }
    this.meta.removeTag('name="robots"');
    const link = this.dom.createElement('link'); link.rel = 'canonical'; link.href = canonical; this.dom.head.appendChild(link);
    const person = {'@type':'Person','@id':site.origin+'/#person', name:site.name, jobTitle:site.role,url:site.origin+'/',sameAs:[site.linkedin,site.github],knowsAbout:['C#','ASP.NET Core','Angular','TypeScript','SQL Server','REST APIs']};
    const schema = this.dom.createElement('script'); schema.id='portfolio-schema'; schema.type='application/ld+json';
    schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':site.origin+'/#website',name:site.name,url:site.origin+'/',publisher:{'@id':person['@id']}},person,...(path==='/about'?[{'@type':'ProfilePage',url:canonical,mainEntity:{'@id':person['@id']}}]:[])]}).replace(/</g,'\\u003c');
    this.dom.head.appendChild(schema);
  }
}
