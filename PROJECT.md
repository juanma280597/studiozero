# Project: StudioZero

## Architecture
- Next.js 16.4.6 App Router application (`src/app/`) with 100% client-side media processing (`src/lib/processors/browser-processor.ts`) using Canvas/WebAudio/MediaRecorder, `@ffmpeg/wasm` (single-threaded UMD in `public/vendor/ffmpeg/`, AdSense-friendly without COOP/COEP), `@imgly/background-removal`, and `heic2any`.
- Static-export compatible (`output: "export"`, `images: { unoptimized: true }`) for zero-cost Cloudflare Pages deployment (`out/`).
- 10 static SEO landing pages under `/tools/[slug]` driven by `src/lib/seo-tools.ts`, plus B2B `/api-plugins` page and root `/` studio.

## Code Layout
- `next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `package.json` — project configuration
- `src/app/` — App Router pages (`layout.tsx`, `page.tsx`, `globals.css`, `not-found.tsx`, `sitemap.ts`, `robots.ts`, `manifest.ts`, `api-plugins/page.tsx`, `tools/[slug]/page.tsx`)
- `src/components/` — UI components (`Navbar.tsx`, `UnifiedStudio.tsx`, `BeforeAfterCurtain.tsx`, `SeoContentSection.tsx`, `AdSlot.tsx`, `ApiPluginsClient.tsx`)
- `src/lib/` — Media processing & SEO data (`processors/browser-processor.ts`, `processors/cloud-webhook-stub.ts`, `seo-tools.ts`, `demo-generator.ts`)
- `public/` — Static assets (`samples/demo-sneaker.jpg`, `vendor/ffmpeg/*`, `_headers`)

## Feature Inventory
Every Survey finding and user-requested deliverable assigned a milestone:
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Lint & Theme Hydration | Ignore `public/vendor/**` in `eslint.config.mjs`, fix `Navbar.tsx` `set-state-in-effect`, clean `cloud-webhook-stub.ts` unused vars | M1 | Survey 1 |
| 2 | ObjectURL Memory Leak Fixes | Revoke all `URL.createObjectURL` instances on replace, clear, unmount, and `try/finally` in `UnifiedStudio.tsx` & `browser-processor.ts` | M1 | Survey 1 |
| 3 | HEIC Preview & Race Guard | Decode `.heic`/`.heif` for `BeforeAfterCurtain`, eliminate duplicate initial `runItemProcessing`, add per-item request token | M1 | Survey 1 |
| 4 | Empty-Queue Demo CTAs & UI | Enable `#btn-run-video-compression` & `#btn-run-audio-compression` when queue empty, add `.spin` CSS, reset file input, handle tab/mediaType mismatch | M1 | Survey 1 |
| 5 | Fallback Naming & FFmpeg Cleanup | Match fallback extensions to actual `Blob.type` (`wav`/`webm`), remove silent 6s video cap when `trimEnd===0`, clean FFmpeg MEMFS & progress listeners, allow retry | M1 | Survey 1 |
| 6 | SEO & Cloudflare Static Export | Add `sitemap.ts`, `robots.ts`, `manifest.ts`, `not-found.tsx`, `metadataBase`/canonical/OG/Twitter, `/api-plugins` metadata, `output: "export"` + `images: { unoptimized: true }`, `public/_headers`, remove unused starter SVGs/CSS | M1 | Survey 1 & 2 |
| 7 | GitHub Repository Push | `git init`, commit verified codebase, create repo via `gh repo create` under `juanma280597`, and push | M2 | Survey 3 |
| 8 | Cloudflare & GSC Status | Verify credentials (confirmed missing in Survey 3); report exact missing credentials and manual/CI setup steps honestly | M2 | Survey 3 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Codebase Audit Fixes, SEO & Static Export | Features 1–6 in `media-studio` + full build/lint/tsc/browser verification | none | DONE (Gate PASS: tsc/lint/build 0 errors, 18/18 static pages) |
| M2 | GitHub Push & Deployment Status Report | Feature 7 (Git init + `gh` push) & Feature 8 (honest CF/GSC report) | M1 | BLOCKED (local git commit 6b55e06 ready; `gh repo create` blocked by GitHub App integration; CF & GSC credentials missing) |

## Interface Contracts
### `src/app/api-plugins/page.tsx` ↔ `src/components/ApiPluginsClient.tsx`
- `ApiPluginsPage` (Server Component) exports `metadata` and renders `<ApiPluginsClient />`.
### `next.config.ts` ↔ `src/app/{sitemap,robots,manifest}.ts`
- `output: "export"` requires `export const dynamic = "force-static";` on `sitemap.ts`, `robots.ts`, `manifest.ts` and `export const dynamicParams = false;` on `tools/[slug]/page.tsx`.
