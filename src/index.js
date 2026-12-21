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
