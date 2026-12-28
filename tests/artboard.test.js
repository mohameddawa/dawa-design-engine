import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPORT_PRESETS,canExport,exportFileName,previewSize,printPlan } from '../playground/artboard.js';
import { deriveLayout } from '../playground/layout.js';
test('preset dimensions match the artboard calculator',()=>{
  const expected={square:[1080,1080],portrait:[1080,1350],story:[1080,1920],landscape:[1920,1080]};
  for(const [key,preset] of Object.entries(EXPORT_PRESETS)){
    const layout=deriveLayout(preset);
    assert.deepEqual([layout.settings.outputWidth,layout.outputHeight],expected[key]);
    assert.ok(canExport(...expected[key]));
  }
});
test('export rejects excessive, fractional and invalid dimensions',()=>{
  for(const [w,h] of [[0,100],[100,Infinity],[1024.5,1024],[8193,100],[7680,4320],[4001,4000],['100',100]])assert.equal(canExport(w,h),false);
  assert.ok(canExport(4000,4000));
  assert.equal(exportFileName(1080,1920,'png'),'dawa-artboard-1080x1920.png');
  assert.equal(exportFileName(1080,1920,'jpeg'),'dawa-artboard-1080x1920.jpg');
  assert.throws(()=>exportFileName(1080,1920,'svg'));
  assert.throws(()=>exportFileName(9000,100,'png'));
  assert.deepEqual(previewSize(1080,1920),{width:405,height:720});
  assert.equal(previewSize(9000,100),null);
});

test('print planning converts mm, cm, inches and pixels with per-edge margins',()=>{
  const plan=printPlan({width:210,height:297,unit:'mm',ppi:300,bleedMm:3,safeMm:5});
  assert.deepEqual(plan.trim.px,{width:2480,height:3508});
  assert.deepEqual(plan.bleed.mm,{width:216,height:303});
  assert.deepEqual(plan.bleed.px,{width:2551,height:3579});
  assert.deepEqual(plan.safe.mm,{width:200,height:287});
  assert.equal(plan.rasterWithinStudioLimits,true);
  for(const [width,height,unit] of [[21,29.7,'cm'],[8.5,11,'in'],[2550,3300,'px']]){
    const p=printPlan({width,height,unit,ppi:300,bleedMm:0,safeMm:0});
    assert.ok(p);
    if(unit==='cm')assert.deepEqual(p.trim.px,plan.trim.px);
    else assert.deepEqual(p.trim.px,{width:2550,height:3300});
  }
});
test('print planning rejects invalid and impossible geometry and warns on huge rasters',()=>{
  const base={width:210,height:297,unit:'mm',ppi:300,bleedMm:3,safeMm:5};
  for(const patch of [{width:NaN},{width:0},{unit:'pt'},{ppi:0},{ppi:300.5},{bleedMm:-1},{safeMm:105},{width:10001},{unit:'px',width:1.5}])
    assert.equal(printPlan({...base,...patch}),null);
  assert.equal(printPlan({...base,width:1000,height:2000}).rasterWithinStudioLimits,false);
});
