import { rgbToHex, hexToRgb, colorRamp, contrastMatrix, typographyScale, spacingScale, fluidTypography, tokensToCss, tokensToJson } from '../src/index.js';

import { DEFAULT_LAYOUT, normaliseLayout, deriveLayout } from './layout.js';

export const PRESETS = Object.freeze({
  studio: Object.freeze({primary:'#275d55',accent:'#bb7e3f',surface:'#f4f1e9',ink:'#172b28'}),
  editorial: Object.freeze({primary:'#343353',accent:'#b54856',surface:'#faf4ef',ink:'#232034'}),
  mono: Object.freeze({primary:'#343434',accent:'#787878',surface:'#f5f5f5',ink:'#141414'})
});
export const ROLES = Object.freeze(['primary','accent','surface','ink']);
export const DEFAULT = Object.freeze({palette:PRESETS.studio,base:16,ratio:1.25,spacing:4,lang:'en',direction:'ltr',layout:DEFAULT_LAYOUT});
const isRecord = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const numeric = (value, min, max, fallback, decimals=0) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
    ? Number(value.toFixed(decimals)) : fallback;
export function normalise(input) {
  const data = isRecord(input) ? input : {};
  const palette = {};
  for (const role of ROLES) {
    try { palette[role] = rgbToHex(hexToRgb(data.palette?.[role])); }
    catch { palette[role] = DEFAULT.palette[role]; }
  }
  return {
    palette,
    base:numeric(data.base,12,24,DEFAULT.base),
    ratio:numeric(data.ratio,1.1,1.6,DEFAULT.ratio,2),
    spacing:numeric(data.spacing,2,12,DEFAULT.spacing),
    lang:data.lang==='ar'?'ar':'en',
    direction:data.direction==='rtl'?'rtl':'ltr',
    layout:normaliseLayout(data.layout)
  };
}
export function encodeState(state) {
  return encodeURIComponent(JSON.stringify({v:1,...normalise(state)}));
}
export function decodeState(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 4096) return null;
  try {
    const value = JSON.parse(decodeURIComponent(encoded));
    return isRecord(value) && value.v === 1 ? normalise(value) : null;
  } catch { return null; }
}
export function derive(input) {
  const state=normalise(input);
  const type=typographyScale(state.base,state.ratio,6);
  const space=spacingScale(state.spacing,8);
  const ramp=colorRamp(state.palette.primary,state.palette.surface,7);
  const matrix=contrastMatrix(state.palette);
  const entries=(values)=>Object.fromEntries(values.map((amount,index)=>['step-'+index,amount+'px']));
  const layout=deriveLayout(state.layout);
  const tokens={color:state.palette,typography:entries(type),spacing:entries(space),
    layout:{direction:state.direction,grid:{width:layout.settings.width+'px',columns:layout.settings.columns,margin:layout.settings.margin+'px',gutter:layout.settings.gutter+'px'},canvas:{width:layout.settings.outputWidth+'px',height:layout.outputHeight+'px'}}};
  return {state,type,space,ramp,matrix,layout,fluid:fluidTypography(type[0],type.at(-1)),
    json:tokensToJson(tokens),css:tokensToCss(tokens)};
}
