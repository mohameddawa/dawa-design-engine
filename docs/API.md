# API reference

All exports are ESM; Node.js 20+. Colours are opaque #RGB or #RRGGBB.

| Function | Result |
| --- | --- |
| hexToRgb(hex) | Three integer RGB channels |
| rgbToHex(rgb) | Lowercase six-digit HEX |
| hexToHsl(hex) | Hue degrees, saturation and lightness percentages |
| contrastRatio(a,b) | WCAG relative luminance ratio |
| contrastReport(a,b) | Ratio and AA/AAA text threshold booleans |
| typographyScale(base=16,ratio=1.25,steps=6) | Geometric scale rounded to three decimals |
| tokensToCss(tokens) | Restricted nested tokens as CSS custom properties |
| logicalSide(side,direction='ltr') | Horizontal logical side |
| mixColors(a,b,amount=0.5) | sRGB channel interpolation, amount 0–1 |
| colorRamp(a,b,steps=5) | 2–100 colours including endpoints |
| contrastMatrix(palette) | All unordered named pairs, max 100 colours |
| spacingScale(base=4,steps=8) | Linear scale starting at zero, max 100 entries |
| fluidTypography(minSize,maxSize,minViewport=320,maxViewport=1440) | CSS clamp string in px/vw |
| validateTokens(tokens) | Valid flag and first error if invalid |
| tokensToJson(tokens) | Validated nested JSON |
| physicalSide(side,direction='ltr') | Horizontal physical side |

Invalid arguments throw except validateTokens. CSS export intentionally excludes functions, URLs, quoted strings and arbitrary CSS. Token validation is not DTCG conformance. Contrast checks do not constitute a complete accessibility audit. Colour interpolation is not perceptually uniform. Fluid typography uses pixel units and requires separate zoom/accessibility testing.
