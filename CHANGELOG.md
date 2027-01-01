# Changelog

## Unreleased — Studio preview
- 2027-01-01: Add local Light, Dark and System appearance preferences for the Studio interface, independent of artwork colours.

- Add bilingual print setup: independent physical/pixel trim dimensions, PPI, configurable per-edge bleed and safe margins, visual geometry preview, raster-size guidance and downloadable JSON specification (not print-ready artwork).

- Use content-versioned JavaScript and CSS paths in the static build to prevent a previously cached script from being loaded by new Studio HTML.

- Artboard & export lab: choose square, portrait, story or landscape dimensions, customise an original palette card with live colours and short text, and export exact-size PNG or JPEG locally. Bound raster exports to 8,192 pixels per side and 16 megapixels; keep temporary artwork text out of saved state and shared links.

- Add a bilingual local project library with named snapshots of design settings and brand briefs, explicit restore and removal, and versioned JSON backups. Reject malformed, oversized, duplicate or unsupported imports without overwriting existing projects. Keep snapshots out of share links and token exports.

- Add a bilingual live brand foundations generator with local-only project brief, palette, typography, spacing, layout and contrast summary. Download self-contained HTML for presentation and browser print/PDF; keep brief text out of token and share-link exports.

- Integrate original DAWA STUDIO logo assets, creator website/portfolio links, favicon, public social-sharing metadata and a separate Studio sharing control.
- Ensure copied layout-grid CSS includes the selected artboard width.

- Add an interactive column grid builder and artboard aspect-ratio calculator with pixel outputs, CSS copy, persistent settings and token exports.
- Publish the free Studio preview with GitHub Pages and link it from project documentation.

- Add a browser-native interactive design workspace with English and Arabic interfaces, live palette and contrast checks, type and spacing scales, RTL/LTR preview, and CSS/JSON exports.
- Add local state persistence, versioned settings share links and responsive layouts.
- Add unit and Chromium smoke tests, isolated static build and GitHub Pages deployment workflow.
- Verify npm 0.2.0 and packed tarballs using strict TypeScript consumers on Node.js 20 and 22.

## 0.2.0

- Add eight utilities for colour ramps, contrast matrices, spacing, fluid typography, token validation/JSON and physical sides.
- Include TypeScript declarations and 15 additional unit tests.
- Expand API, contribution, security and roadmap documentation.
- Preserve the existing eight exports.

## 0.1.1

- Correct npm installation and import instructions.
- Add package discovery keywords.
- No changes to the public JavaScript API.

## 0.1.0

Initial implementation: colour conversions, WCAG contrast thresholds, typography scales, restricted CSS token export and logical inline sides.
