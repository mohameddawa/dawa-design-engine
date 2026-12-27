import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPORT_PRESETS,canExport,exportFileName,previewSize } from '../playground/artboard.js';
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
