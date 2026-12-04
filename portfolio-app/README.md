# Parthik Pankhaniya | Portfolio Phase 2

The Angular 21 application lives in `portfolio-app/`, within the original `resume` repository. The legacy root page and resume files were preserved. No GitHub or Firebase deployment was made.

## Run locally

From the repository root, run `cd portfolio-app` first. Requires Node.js 22.12+ (tested with Node 24).

1. Run `npm ci`.
2. Run `npm run build` to generate route-specific HTML.
3. Run `npm run preview`; open http://127.0.0.1:4173.
4. For browser verification, run `npx playwright install chromium` if Chromium is not already installed, then `npm test`. Set `CHROMIUM_PATH` to use a system browser.

`npm start` supports editing. Use the built preview or Firebase Hosting emulator to verify redirects, raw HTML, deep links, and 404 status.

## Publish after review

The repository-root Firebase config uses `portfolio-app/dist/portfolio/browser` with `cleanUrls: true` and `trailingSlash: false`. There is no all-path rewrite to the homepage. All known case studies are generated from `src/app/content/site.json`. The build adds shared SEO artifacts, a real static error page, and a Home-only compatibility handler for old section links. The shared 1200×630 image is served at `/og-image.png` after deployment. The current live site remains unchanged.

Use an authenticated Firebase CLI and verify the intended project before opening a preview channel. Do not deploy to production before the preview and content review are complete.

## Content and contact review

- [TODO] Confirm employer dates, title wording, public availability, and whether the already-public resume PDF is the preferred current version.
- [TODO] Confirm which employer details and outcome metrics can appear publicly. For each metric add its source, measurement period, and whether it was local, UAT, or production.
- [TODO] Supply approved demo and exact repository URLs per case study. Do not use a generic account link as a project repository.
- [TODO] Review the three non-enterprise case-study narratives against project sources before publication; add specific implementation evidence where available.
- [TODO] Confirm the public email/contact details. The existing live HTML exposed email links but no form endpoint, so the form prepares an unsent email draft by default.
- [TODO] If direct form delivery is required, set a public non-secret HTTPS endpoint (or same-origin path) in `src/app/content/site.json`. It must validate and rate-limit requests, handle the honeypot and CORS where applicable, and return HTTP success with JSON `{"accepted":true}` only after durable acceptance. Never place credentials in the browser configuration. Test delivery in staging before launch.
- [TODO] After deployment, verify the social preview at the public Firebase URL, confirm Search Console indexing, and run the agreed Lighthouse gates on the Firebase preview or production target.

## Design skill and motion

Invoke `$human-made-web-design` in Codex to review or extend this portfolio without falling back to template layouts and generic copy. Its repository-local definition is at `.agents/skills/human-made-web-design/SKILL.md`.

The original portfolio’s five-shape particle sequence runs on a lazy-loaded Three.js canvas. It has a static fallback for reduced motion or unavailable WebGL 2 and pauses in background tabs. Run the full suite with `CHROMIUM_WEBGL=1` and a compatible Chromium to verify all five silhouettes.

The career count uses completed calendar years, months and days since 1 February 2023, using the India date and updating at local midnight. The career rail links to individual experience entries. The request trace is an illustrative demo, not a connection to an admin system. The particle renderer continues in visible tabs even at rest, with soft motion around each scroll-defined silhouette. It pauses in hidden tabs and restores after GPU context recovery when possible. Reduced motion and the visitor’s manual setting always take priority.

## Skill signals and motion research (December 2026)

The skills section prioritizes ASP.NET Core, Angular, SQL, testing, CI/CD and validation of AI-generated changes based on snapshot job descriptions, not a claim about all jobs. Examples: [MRI Software in Vadodara](https://in.linkedin.com/jobs/view/software-engineer-iii-net-core-angular-at-mri-software-4497139030) and [IIT Madras Full-Stack Developer notice](https://icandsr.iitm.ac.in/careers_api/document/announcefile?app_no=YW5ub3VuY2VtZW50XzE1MjMucGRm).
The Home chapter atlas pairs the original particle motion with useful scroll progress and active navigation, drawing on [Webflow’s 2026 scrollytelling examples](https://webflow.com/blog/scrollytelling-guide) and [Chrome’s native scroll-progress guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/scroll-progress-indicator). Only the real work and personal prototypes remain in the project catalog.
