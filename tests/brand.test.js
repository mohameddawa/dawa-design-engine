import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT } from '../playground/model.js';
import { normaliseBrief, createBrandBoard, exportBrandBoard } from '../playground/brand.js';

test('brand brief is bounded and type checked',()=>{
  assert.deepEqual(normaliseBrief({name:3,tagline:'x'.repeat(200),description:null}),{name:'',tagline:'x'.repeat(140),description:''});
  assert.deepEqual(normaliseBrief(null),{name:'',tagline:'',description:''});
});
test('board reflects validated live design tokens and geometry',()=>{
  const b=createBrandBoard({...DEFAULT,palette:{...DEFAULT.palette,primary:'#123456'},base:20},{name:'Example'});
  assert.equal(b.name,'Example');
  assert.match(b.html,/#123456/);
  assert.match(b.html,/20 px/);
  assert.match(b.html,/1440 px/);
  assert.match(b.html,/1080 × 1350 px/);
  assert.equal((b.html.match(/class="bb-swatch"/g)||[]).length,4);
  assert.equal((b.html.match(/class="bb-type"/g)||[]).length,6);
  assert.equal((b.html.match(/class="bb-(pass|fail)"/g)||[]).length,6);
});
test('brief is escaped in live and exported markup, including document title',()=>{
  const name='<script>alert("x")</script>';
  const brief={name,tagline:'<img src=x onerror=alert(1)>',description:'A & B'};
  for(const output of [createBrandBoard(DEFAULT,brief).html,exportBrandBoard(DEFAULT,brief)]){
    assert.ok(!output.includes('<script>'));
    assert.ok(!output.includes('<img src=x'));
    assert.ok(output.includes('&lt;script&gt;'));
    assert.ok(output.includes('A &amp; B'));
  }
  assert.match(exportBrandBoard(DEFAULT,brief),/<title>&lt;script&gt;/);
});
test('Arabic document is RTL, printable and contains no external resources',()=>{
  const output=exportBrandBoard({...DEFAULT,lang:'ar'},{name:'علامة'});
  assert.match(output,/<html lang="ar" dir="rtl">/);
  assert.match(output,/علامة/);
  assert.match(output,/@media print/);
  assert.ok(!/<script|<link|<img|@import/.test(output));
  assert.match(output,/https:\/\/mohameddawa.github.io\/dawa-design-engine\//);
});
