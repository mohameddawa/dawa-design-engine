import {
  hexToRgb, rgbToHex, hexToHsl, contrastRatio, contrastReport,
  typographyScale, tokensToCss, logicalSide, mixColors, colorRamp,
  contrastMatrix, spacingScale, fluidTypography, validateTokens,
  tokensToJson, physicalSide
} from 'dawa-design-engine';
import type { RGB, Tokens, ContrastReport, Direction } from 'dawa-design-engine';

function check(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
const rgb: RGB = hexToRgb('#abc');
const tokens: Tokens = { color: { primary: '#123456' }, spacing: { small: '8px' } };
const report: ContrastReport = contrastReport('#000', '#fff');
const direction: Direction = 'rtl';
check(rgbToHex(rgb) === '#aabbcc', 'RGB round trip');
check(hexToHsl('#fff')[2] === 100, 'HSL conversion');
check(contrastRatio('#000', '#fff') === 21 && report.aaaNormal, 'contrast');
check(typographyScale(16, 1.25, 3).join(',') === '16,20,25', 'type scale');
check(tokensToCss(tokens).includes('--color-primary: #123456;'), 'CSS tokens');
check(logicalSide('right', direction) === 'inline-start', 'logical side');
check(mixColors('#000', '#fff') === '#808080', 'mix');
check(colorRamp('#000', '#fff', 3).length === 3, 'ramp');
check(contrastMatrix({ a: '#000', b: '#fff' })[0].ratio === 21, 'matrix');
check(spacingScale(4, 3).join(',') === '0,4,8', 'spacing');
check(fluidTypography(16, 32).startsWith('clamp('), 'fluid type');
check(validateTokens(tokens).valid && !validateTokens({ x: 'bad;' }).valid, 'validation');
check(JSON.parse(tokensToJson(tokens)).spacing.small === '8px', 'JSON tokens');
check(physicalSide('inline-start', direction) === 'right', 'physical side');
console.log('All 16 public API functions passed installed-package smoke checks.');
