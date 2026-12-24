export const ASPECTS=Object.freeze(['1:1','4:5','9:16','16:9','3:2','2:1']);
export const DEFAULT_LAYOUT=Object.freeze({width:1440,columns:12,margin:80,gutter:24,outputWidth:1080,aspect:'4:5'});
const bounded=(value,min,max,fallback)=>typeof value==='number'&&Number.isFinite(value)?Math.min(max,Math.max(min,Math.round(value))):fallback;
export function normaliseLayout(input){
  const value=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
  const width=bounded(value.width,320,2560,DEFAULT_LAYOUT.width);
  const columns=bounded(value.columns,1,24,DEFAULT_LAYOUT.columns);
  const margin=bounded(value.margin,0,Math.min(160,Math.floor((width-columns)/2)),Math.min(DEFAULT_LAYOUT.margin,Math.floor((width-columns)/2)));
  const maxGutter=columns===1?0:Math.min(64,Math.floor((width-2*margin-columns)/(columns-1)));
  const gutter=bounded(value.gutter,0,maxGutter,Math.min(DEFAULT_LAYOUT.gutter,maxGutter));
  return {width,columns,margin,gutter,outputWidth:bounded(value.outputWidth,100,7680,DEFAULT_LAYOUT.outputWidth),
    aspect:ASPECTS.includes(value.aspect)?value.aspect:DEFAULT_LAYOUT.aspect};
}
export function deriveLayout(input){
  const settings=normaliseLayout(input);
  const {width,columns,margin,gutter,outputWidth,aspect}=settings;
  const contentWidth=width-2*margin;
  const columnWidth=(contentWidth-(columns-1)*gutter)/columns;
  const [a,b]=aspect.split(':').map(Number);
  const outputHeight=Math.round(outputWidth*b/a);
  return {settings,contentWidth,columnWidth,outputHeight,ratio:a/b,
    marginPercent:margin/width*100,gutterPercent:gutter/contentWidth*100,
    css:'.layout-grid {\n  display: grid;\n  width: '+width+'px;\n  grid-template-columns: repeat('+columns+', minmax(0, 1fr));\n  gap: '+gutter+'px;\n  padding-inline: '+margin+'px;\n  box-sizing: border-box;\n}'};
}
