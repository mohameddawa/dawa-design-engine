# DAWA Design Engine

An early-stage, dependency-free JavaScript toolkit for design systems and multilingual creative workflows. Maintained by Mohamed Dawa, with AI-assisted development.

## Usage

Requires Node.js 20+. Install the published package:

```sh
npm install dawa-design-engine
```

For the initial 0.1.0 release, use `npm install dawa-design-engine@0.1.0` explicitly. For development, clone the repository and run `npm test`.

```js
import { tokensToCss, contrastReport, typographyScale, logicalSide, hexToRgb, rgbToHex, hexToHsl } from 'dawa-design-engine';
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

Early development release. No adoption or download metrics are claimed. Figma integration and full design-token specification support are future work. Published on [npm](https://www.npmjs.com/package/dawa-design-engine).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
