import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app/app.config';
import { serverRoutes } from './app/app.routes.server';
import { Shell } from './app/shell';
export default (context: BootstrapContext) => bootstrapApplication(Shell,mergeApplicationConfig(appConfig,{providers:[provideServerRendering(withRoutes(serverRoutes))]}),context);
