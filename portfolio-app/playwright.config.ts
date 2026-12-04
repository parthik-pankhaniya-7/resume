import { defineConfig } from '@playwright/test';

const baseURL=process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:4173';
const bin=process.env.CHROMIUM_PATH;
export default defineConfig({
 testDir:'./tests', workers:2, retries:0, reporter:'list', timeout:25_000,
 use:{baseURL,acceptDownloads:true, launchOptions:{executablePath:bin,args:process.env.CHROMIUM_WEBGL==="1" ? ["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"] : []}},
 ...(process.env.PORTFOLIO_TEST_URL ? {} : {webServer:{command:'node scripts/preview.mjs',url:baseURL,reuseExistingServer:false}})
});
