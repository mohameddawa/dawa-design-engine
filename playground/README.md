# DAWA Design Engine — Studio preview

A free bilingual browser-native workspace by [DAWA STUDIO](https://dawastudio.com), created by [Mohamed Dawa](https://www.behance.net/mohameddawa), built on the same source module as the npm package. No framework, server, account, analytics or external runtime dependency is required. The original studio logo is used as supplied; see [brand asset guidance](../BRAND_ASSETS.md). Social sharing uses the public Studio URL, separately from saved workspace state.

## Features

- Artboard & export lab: choose 1080 × 1080, 1080 × 1350, 1080 × 1920 or 1920 × 1080 presets, or set the existing aspect and width. Compose an original palette card with editable title and caption, your current palette and direction, and export an exact-size opaque RGB PNG or JPEG. Browser font rendering may vary. Maximum 8,192 pixels per side and 16 megapixels; artwork text is temporary, excluded from project snapshots and share links. The raster card is for digital use, not a CMYK/print-ready file. Print artwork integration, freeform editing and image import remain future work.

- Print setup: plan independent trim dimensions in mm, cm, inches or pixels at a chosen integer PPI (1–2,400); enter per-edge bleed and safe margins in mm. The visual proof and pixel/mm dimensions update immediately, including a warning when the full raster exceeds the Studio export limit. Download a versioned JSON geometry specification. This is a local, temporary planning tool, not a print-ready file, printer DPI setting, CMYK conversion or automatic raster export. Check production requirements with your printer. Reference: [Adobe on resolution](https://helpx.adobe.com/illustrator/desktop/add-and-import-files/import-other-file-types/bitmap-images-in-illustrator.html), [Canva on bleed and trim](https://www.canva.com/help/margins-bleed-crop-marks/).

- Project library: save up to 20 named snapshots, load a selected snapshot after confirmation, remove a selected snapshot, and export or import a versioned JSON backup. Import adds a separate snapshot; duplicate names are rejected. Saved snapshots do not automatically change when you edit the live workspace. Backups include the private brief and design settings, so keep them secure. Browser storage can be cleared or unavailable; retain exported backups for important work. Shared links and token exports never include snapshot names or briefs.

- Brand guidelines generator: enter a project name, tagline and creative direction; the board updates with your palette, type, spacing, layout and contrast checks. Download a standalone HTML document and use your browser's print / Save as PDF dialog. The brief is stored separately in the current browser, never encoded in shared workspace links or token exports. Use Clear brief to remove it. The exported board credits DAWA Design Engine; it does not imply the sample brand belongs to DAWA STUDIO.

- Four editable semantic colours, three presets, seven-step sRGB ramp and a live sample.
- Six pairwise WCAG text contrast checks for AA/AAA normal text.
- Type and spacing scales, fluid CSS preview, independent LTR/RTL preview and English/Arabic interface.
- Validated CSS and JSON export, local browser persistence and versioned share links.
- Responsive layouts, labelled native controls and keyboard navigation.
- Adjustable equal-width column grids with validated margin/gutter geometry, CSS export and artboard sizing by aspect ratio. Grid and canvas settings are included in tokens and shared links.

Tokens use the engine's restricted nested format, not full DTCG. Fluid sizing is displayed separately because the CSS token validator intentionally rejects arbitrary CSS functions. The live sample can deliberately use low-contrast user colours; inspect the contrast table. The page itself does not collect user data. Settings are kept locally or encoded in share URLs; do not include confidential data in share links.

## Build and publish

The static build copies only the HTML, CSS, JavaScript, engine, approved brand assets and MIT licence to dist. Content-versioned module and stylesheet paths keep deployed HTML and its dependencies on the same revision, while preserving relative imports. Run the Playground verification workflow on each pull request. It builds, runs the unit suite and exercises the actual browser using Chromium, including persistence, Arabic/RTL, downloads, share links and mobile layout. Playwright is a pinned CI-only dependency, not a runtime dependency.

In the repository's Settings → Pages, choose GitHub Actions as the publishing source once. The Deploy design playground workflow then publishes the tested static files from main; it can also be dispatched manually. The public Studio preview is published at https://mohameddawa.github.io/dawa-design-engine/. Subsequent changes deploy after merge.

## Next milestones

Cross-browser and keyboard journey checks, project templates, explicit snapshot updates, visual identity and handoff workflows, asset preflight, richer accessibility guidance, expanded brand guideline templates and Figma token interoperability. Add capabilities against published acceptance criteria, verify them in CI, and record changes before publishing a new tagged version.
