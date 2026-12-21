// Original, dependency-free design utilities.
export function hexToRgb(hex) {
  if (typeof hex !== 'string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw new TypeError('Expected #RGB or #RRGGBB');
  let s = hex.slice(1);
  if (s.length === 3) s = [...s].map(c => c+c).join('');
  return [0,2,4].map(i => parseInt(s.slice(i,i+2),16));
}
export function rgbToHex(rgb) {
  if (!Array.isArray(rgb) || rgb.length !== 3 || !rgb.every(n => Number.isInteger(n) && n>=0 && n<=255)) throw new TypeError('Expected three integer RGB channels');
  return '#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('');
}
export function hexToHsl(hex) {
  const [r,g,b]=hexToRgb(hex).map(n=>n/255);
  const max=Math.max(r,g,b), min=Math.min(r,g,b), d=max-min, l=(max+min)/2;
  let h=0;
  if(d) h=60*(max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4);
  return [(h+360)%360,d?100*d/(1-Math.abs(2*l-1)):0,l*100];
}
function luminance(hex) {
  const [r,g,b]=hexToRgb(hex).map(n=>{const c=n/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;});
  return 0.2126*r+0.7152*g+0.0722*b;
}
export function contrastRatio(a,b) {
  const x=luminance(a), y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
export function contrastReport(a,b) {
  const ratio=contrastRatio(a,b);
  return {ratio,aaNormal:ratio>=4.5,aaLarge:ratio>=3,aaaNormal:ratio>=7,aaaLarge:ratio>=4.5};
}
export function typographyScale(base=16,ratio=1.25,steps=6) {
  if(!Number.isFinite(base)||base<=0||!Number.isFinite(ratio)||ratio<=0||!Number.isInteger(steps)||steps<1||steps>100) throw new RangeError('Invalid scale parameters');
  return Array.from({length:steps},(_,i)=>{const n=base*ratio**i;if(!Number.isFinite(n))throw new RangeError('Scale overflow');return Number(n.toFixed(3));});
}
export function tokensToCss(tokens) {
  if(!tokens||typeof tokens!=='object'||Array.isArray(tokens)) throw new TypeError('Expected token object');
  const lines=[], names=new Set();
  function walk(obj,prefix='',depth=0) {
    if(depth>32) throw new RangeError('Token nesting too deep');
    for(const [key,value] of Object.entries(obj)) {
      if(!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(key)) throw new TypeError('Invalid token name: '+key);
      const name=prefix?prefix+'-'+key:key;
      if(value&&typeof value==='object'&&!Array.isArray(value)) {walk(value,name,depth+1);continue;}
      if(typeof value!=='string'&&!(typeof value==='number'&&Number.isFinite(value))) throw new TypeError('Invalid token value');
      const s=String(value);
      if(!/^[a-zA-Z0-9#.% ,+\-]+$/.test(s)||!s.trim()) throw new TypeError('Unsupported CSS token value');
      if(names.has(name)) throw new TypeError('Duplicate flattened token: '+name);
      names.add(name);lines.push('  --'+name+': '+s+';');
    }
  }
  walk(tokens);return ':root {\n'+lines.join('\n')+'\n}';
}
export function logicalSide(side,direction='ltr') {
  if(!['ltr','rtl'].includes(direction)||!['left','right'].includes(side)) throw new TypeError('Invalid side or direction');
  return (side==='left')===(direction==='ltr')?'inline-start':'inline-end';
}

/** Mix opaque sRGB channels; amount is the fraction of the second colour. */
export function mixColors(a,b,amount=0.5) {
  if(!Number.isFinite(amount)||amount<0||amount>1) throw new RangeError('Invalid mix amount');
  const x=hexToRgb(a), y=hexToRgb(b);
  return rgbToHex(x.map((v,i)=>Math.round(v+(y[i]-v)*amount)));
}
/** Evenly spaced sRGB interpolation including both endpoints. */
export function colorRamp(a,b,steps=5) {
  if(!Number.isInteger(steps)||steps<2||steps>100) throw new RangeError('Invalid ramp steps');
  return Array.from({length:steps},(_,i)=>mixColors(a,b,i/(steps-1)));
}
/** Compare every unordered pair of named opaque colours. */
export function contrastMatrix(palette) {
  if(!palette||typeof palette!=='object'||Array.isArray(palette)) throw new TypeError('Expected palette object');
  const entries=Object.entries(palette);
  if(entries.length>100) throw new RangeError('Palette too large');
  for(const [,color] of entries) hexToRgb(color);
  return entries.flatMap(([a,x],i)=>entries.slice(i+1).map(([b,y])=>({a,b,...contrastReport(x,y)})));
}
/** Linear spacing scale, including zero. */
export function spacingScale(base=4,steps=8) {
  if(!Number.isFinite(base)||base<=0||!Number.isInteger(steps)||steps<1||steps>100) throw new RangeError('Invalid spacing parameters');
  return Array.from({length:steps},(_,i)=>{const n=base*i;if(!Number.isFinite(n))throw new RangeError('Scale overflow');return n;});
}
/** Fluid font size between two viewport widths, in CSS pixels. */
export function fluidTypography(minSize,maxSize,minViewport=320,maxViewport=1440) {
  if(![minSize,maxSize,minViewport,maxViewport].every(Number.isFinite)||minSize<=0||maxSize<minSize||minViewport<=0||maxViewport<=minViewport) throw new RangeError('Invalid fluid typography parameters');
  const slope=(maxSize-minSize)/(maxViewport-minViewport);
  const intercept=minSize-slope*minViewport;
  const vw=slope*100;
  if(![slope,intercept,vw].every(Number.isFinite)) throw new RangeError('Fluid typography overflow');
  const fmt=n=>String(Number(n.toFixed(6)));
  return 'clamp('+fmt(minSize)+'px, '+fmt(vw)+'vw '+(intercept<0?'-':'+')+' '+fmt(Math.abs(intercept))+'px, '+fmt(maxSize)+'px)';
}
/** Validate the restricted token format supported by tokensToCss. */
export function validateTokens(tokens) {
  try { tokensToCss(tokens); return {valid:true,errors:[]}; }
  catch(error) { return {valid:false,errors:[error.message]}; }
}
/** Export validated nested tokens as formatted JSON. */
export function tokensToJson(tokens) {
  tokensToCss(tokens);
  return JSON.stringify(tokens,null,2);
}
/** Map a horizontal logical side to its physical equivalent. */
export function physicalSide(side,direction='ltr') {
  if(!['inline-start','inline-end'].includes(side)||!['ltr','rtl'].includes(direction)) throw new TypeError('Invalid side or direction');
  return (side==='inline-start')===(direction==='ltr')?'left':'right';
}
