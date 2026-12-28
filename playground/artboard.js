import { contrastRatio } from '../src/index.js';

export const EXPORT_PRESETS=Object.freeze({
  square:Object.freeze({outputWidth:1080,aspect:'1:1'}),
  portrait:Object.freeze({outputWidth:1080,aspect:'4:5'}),
  story:Object.freeze({outputWidth:1080,aspect:'9:16'}),
  landscape:Object.freeze({outputWidth:1920,aspect:'16:9'})
});
export const MAX_EXPORT_PIXELS=16_000_000;
export const MAX_EXPORT_EDGE=8192;

export function canExport(width,height){
  return Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>0&&height>0&&
    width<=MAX_EXPORT_EDGE&&height<=MAX_EXPORT_EDGE&&width*height<=MAX_EXPORT_PIXELS;
}
export function exportFileName(width,height,format){
  if(!canExport(width,height)||!['png','jpeg'].includes(format))throw new RangeError('Invalid export settings');
  return 'dawa-artboard-'+width+'x'+height+'.'+(format==='jpeg'?'jpg':'png');
}
export function previewSize(width,height){
  if(!canExport(width,height))return null;
  const scale=Math.min(1,720/Math.max(width,height));
  return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
const readable=colour=>contrastRatio(colour,'#ffffff')>=contrastRatio(colour,'#000000')?'#ffffff':'#000000';

/** Draw the same original palette-card template at preview and export resolutions. */
export function paintArtboard(canvas,width,height,{palette,title,caption,direction,roles},preview=false){
  if(!canExport(width,height))throw new RangeError('Artboard exceeds export limits');
  const size=preview?previewSize(width,height):{width,height};
  canvas.width=size.width;canvas.height=size.height;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas unavailable');
  ctx.scale(size.width/width,size.height/height);
  const u=Math.min(width,height), pad=u*.075;
  const rtl=direction==='rtl', start=rtl?width-pad:pad;
  ctx.fillStyle=palette.surface;ctx.fillRect(0,0,width,height);
  ctx.fillStyle=palette.primary;ctx.fillRect(0,0,width,u*.045);
  ctx.fillStyle=palette.accent;
  ctx.fillRect(rtl?width-pad-u*.12:pad,pad,u*.12,u*.014);
  ctx.direction=rtl?'rtl':'ltr';
  ctx.textAlign=rtl?'right':'left';ctx.textBaseline='middle';
  ctx.fillStyle=readable(palette.surface);
  ctx.font='700 '+u*.09+'px system-ui, sans-serif';
  ctx.fillText(title||'',start,height*.245,width-2*pad);
  ctx.font='400 '+u*.037+'px system-ui, sans-serif';
  ctx.fillText(caption||'',start,height*.37,width-2*pad);
  const gap=u*.014, swatchW=(width-2*pad-3*gap)/4;
  const swatchY=height*.52, swatchH=height*.36;
  for(const [index,role] of ['primary','accent','surface','ink'].entries()){
    const x=rtl?width-pad-swatchW-index*(swatchW+gap):pad+index*(swatchW+gap);
    const colour=palette[role];
    ctx.fillStyle=colour;ctx.fillRect(x,swatchY,swatchW,swatchH);
    ctx.strokeStyle=readable(colour);ctx.lineWidth=Math.max(1,u*.002);
    ctx.strokeRect(x+ctx.lineWidth/2,swatchY+ctx.lineWidth/2,swatchW-ctx.lineWidth,swatchH-ctx.lineWidth);
    ctx.fillStyle=readable(colour);ctx.textAlign='center';ctx.direction='ltr';
    ctx.font='600 '+u*.027+'px system-ui, sans-serif';
    ctx.fillText(roles[role],x+swatchW/2,swatchY+swatchH*.55,swatchW*.9);
    ctx.font='400 '+u*.024+'px system-ui, sans-serif';
    ctx.fillText(colour.toUpperCase(),x+swatchW/2,swatchY+swatchH*.75,swatchW*.9);
  }
}

/** Plan physical trim, per-edge bleed and per-edge safe area; no artwork is generated. */
export function printPlan({width,height,unit,ppi,bleedMm,safeMm}){
  if(![width,height,ppi,bleedMm,safeMm].every(Number.isFinite)||
    width<=0||height<=0||!Number.isInteger(ppi)||ppi<1||ppi>2400||
    bleedMm<0||bleedMm>1000||safeMm<0||safeMm>1000||
    !['mm','cm','in','px'].includes(unit)||
    (unit==='px'&&(!Number.isSafeInteger(width)||!Number.isSafeInteger(height))))return null;
  const factor=unit==='mm'?1:unit==='cm'?10:unit==='in'?25.4:25.4/ppi;
  const w=width*factor,h=height*factor;
  if(w<0.1||h<0.1||w>10000||h>10000||safeMm*2>=Math.min(w,h))return null;
  const size=(w,h)=>({mm:{width:w,height:h},px:{width:Math.round(w/25.4*ppi),height:Math.round(h/25.4*ppi)}});
  const trim=size(w,h),bleed=size(w+2*bleedMm,h+2*bleedMm),safe=size(w-2*safeMm,h-2*safeMm);
  if([trim,bleed,safe].some(s=>s.px.width<1||s.px.height<1))return null;
  return {version:1,unit,ppi,bleedMm,safeMm,trim,bleed,safe,
    rasterWithinStudioLimits:canExport(bleed.px.width,bleed.px.height)};
}
