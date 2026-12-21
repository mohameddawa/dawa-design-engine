# DAWA Design Engine

An early-stage, dependency-free JavaScript toolkit for design systems and multilingual creative workflows. Maintained by Mohamed Dawa, with AI-assisted development.

## Usage

Requires Node.js 20+. Clone this repository and run `npm test`. Import directly from `./src/index.js` or install from the Git repository.

```js
import { tokensToCss, contrastReport, typographyScale, logicalSide, hexToRgb, rgbToHex, hexToHsl } from './src/index.js';
console.log(tokensToCss({ color: { primary: '#123456' }, spacing: { small: '8px' } }));
console.log(contrastReport('#000', '#fff'));
console.log(typographyScale(16, 1.25, 5));
console.log(logicalSide('left', 'rtl'));
```

## Scope

- HEX/RGB conversion and HEX to HSL (opaque colours only).
- WCAG contrast ratios and AA/AAA thresholds for text; not a complete accessibility audit.
- Typography scales in caller-selected units.
- Nested token export with deliberately restricted CSS value syntax; functions, URLs and quoted strings are not supported.
- Logical inline sides for horizontal LTR/RTL layouts.

## Status

Initial development version 0.1.0. No adoption or download metrics are claimed. Figma integration and full design-token specification support are future work. Not yet published to npm.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
