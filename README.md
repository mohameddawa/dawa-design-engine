# DAWA Design Engine

Dependency-free JavaScript utilities for design systems, brand workflows and multilingual interfaces. Created and maintained by [Mohamed Dawa](https://www.behance.net/mohameddawa) of [DAWA STUDIO](https://dawastudio.com), with AI-assisted development.

[Package on npm](https://www.npmjs.com/package/dawa-design-engine) · [API reference](docs/API.md) · [Roadmap](ROADMAP.md)

## Interactive Studio

[DAWA STUDIO — Creative Intelligence](https://dawastudio.com) · [Creator portfolio](https://www.behance.net/mohameddawa) · [Brand asset guidance](BRAND_ASSETS.md)

[Open DAWA Design Engine Studio](https://mohameddawa.github.io/dawa-design-engine/) — the free bilingual browser workspace. It supports Light, Dark and System interface appearance preferences, live palettes, contrast, type and spacing scales, RTL preview, layout grids, artboard sizing, CSS/JSON export, local persistence, named project snapshots with portable JSON backups, and shareable settings. See [playground documentation](playground/README.md) for verification and deployment.

## Installation

Requires Node.js 20+ and ESM.

```sh
npm install dawa-design-engine
```

The 0.2.0 features below require version 0.2.0; check the npm versions page for availability.

## Example

```js
import { colorRamp, contrastMatrix, spacingScale, fluidTypography, tokensToCss, physicalSide } from 'dawa-design-engine';
const palette = { ink: '#123456', paper: '#fff' };
console.log(colorRamp(palette.ink, palette.paper, 5));
console.log(contrastMatrix(palette));
console.log(spacingScale(4, 5));
console.log(fluidTypography(16, 32));
console.log(tokensToCss({ color: palette, spacing: { small: '8px' } }));
console.log(physicalSide('inline-start', 'rtl'));
```

## Capabilities

- Opaque HEX/RGB/HSL conversion, sRGB colour mixing and ramps.
- WCAG text contrast ratios, reports and pairwise palette matrices.
- Geometric typography, fluid CSS sizing and linear spacing scales.
- Restricted nested token validation, CSS and JSON export.
- Horizontal logical/physical side mapping for LTR and RTL.
- TypeScript declarations included; no runtime dependencies.

## Limits

Not a full accessibility audit, perceptual colour engine or DTCG implementation. CSS values are intentionally restricted; fluid sizing needs zoom testing. Figma integration is future work. No external adoption metrics are claimed.

## Development and community

Run `npm test` with Node.js 20+. See [contributing](CONTRIBUTING.md), [conduct](CODE_OF_CONDUCT.md), [security](SECURITY.md), and [changelog](CHANGELOG.md). MIT licensed.
