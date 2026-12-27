import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT, PRESETS, normalise, derive, encodeState, decodeState } from '../playground/model.js';
import { assets, buildPlayground, playgroundRevision, versionedAssets } from '../scripts/build-playground.mjs';

test('normalises default and untrusted settings without mutating presets',()=>{
  assert.deepEqual(normalise(null),DEFAULT);
  const input={palette:{primary:'#abc',ink:'<script>'},base:Infinity,ratio:2,spacing:-1,lang:'ar',direction:'rtl'};
  const state=normalise(input);
  assert.equal(state.palette.primary,'#aabbcc');
  assert.equal(state.palette.ink,DEFAULT.palette.ink);
  assert.equal(state.base,16);assert.equal(state.ratio,1.25);assert.equal(state.spacing,4);
  assert.equal(state.lang,'ar');assert.equal(state.direction,'rtl');
  state.palette.primary='#000000';assert.equal(PRESETS.studio.primary,'#275d55');
});
test('shared settings round trip including Arabic and RTL',()=>{
  const input=normalise({...DEFAULT,palette:PRESETS.editorial,lang:'ar',direction:'rtl',base:22});
  assert.deepEqual(decodeState(encodeState(input)),input);
  for(const value of ['%', 'null', '%7B%7D', 'x'.repeat(4097),null,encodeURIComponent(JSON.stringify({v:2}))])assert.equal(decodeState(value),null);
});
test('derives live scales, colour comparisons and valid CSS/JSON from engine',()=>{
  const d=derive({...DEFAULT,palette:{primary:'#000',accent:'#888',surface:'#fff',ink:'#111'},base:20,ratio:1.25,spacing:6,direction:'rtl'});
  assert.deepEqual(d.type,[20,25,31.25,39.063,48.828,61.035]);
  assert.deepEqual(d.space,[0,6,12,18,24,30,36,42]);
  assert.equal(d.ramp.length,7);assert.equal(d.ramp[0],'#000000');assert.equal(d.ramp.at(-1),'#ffffff');
  assert.equal(d.matrix.length,6);assert.equal(d.matrix.find(x=>x.a==='primary'&&x.b==='surface').ratio,21);
  const tokens=JSON.parse(d.json);
  assert.equal(tokens.spacing['step-7'],'42px');assert.equal(tokens.layout.direction,'rtl');assert.equal(tokens.typography['step-0'],'20px');
  assert.match(d.css,/--color-primary: #000000;/);assert.match(d.fluid,/^clamp\(/);
});
test('static build contains only intended public assets, with module paths intact',async()=>{
  const target=await mkdtemp(join(tmpdir(),'dawa-playground-'));
  try{
    await buildPlayground(target);
    for(const file of assets)assert.ok((await readFile(join(target,file))).length>0);
    const revision=await playgroundRevision();
    const html=await readFile(join(target,'index.html'),'utf8');
    assert.match(revision,/^revision-[a-f0-9]{16}$/);
    assert.ok(html.includes('./'+revision+'/playground/app.js'));
    assert.ok(html.includes('./'+revision+'/playground/styles.css'));
    for(const file of versionedAssets){
      assert.deepEqual(await readFile(join(target,revision,file)),await readFile(join(target,file)));
    }
    assert.match(await readFile(join(target,'playground/model.js'),'utf8'),/\.\.\/src\/index\.js/);
    assert.equal(await readFile(join(target,'.nojekyll'),'utf8'),'');
  }finally{await rm(target,{recursive:true,force:true});}
});

test('grid and artboard tools compute precise output and maintain valid geometry',async()=>{
  const {normaliseLayout,deriveLayout,DEFAULT_LAYOUT}=await import('../playground/layout.js');
  assert.deepEqual(normaliseLayout(null),DEFAULT_LAYOUT);
  const good=deriveLayout({width:1200,columns:8,margin:80,gutter:24,outputWidth:1920,aspect:'16:9'});
  assert.equal(good.contentWidth,1040);assert.equal(good.columnWidth,109);assert.equal(good.outputHeight,1080);
  assert.match(good.css,/repeat\(8, minmax\(0, 1fr\)\)/);
  assert.match(good.css,/width: 1200px;/);
  assert.match(deriveLayout({...good.settings,width:1440}).css,/width: 1440px;/);
  const narrow=deriveLayout({width:320,columns:24,margin:160,gutter:64,aspect:'invalid'});
  assert.ok(narrow.columnWidth>=1);assert.equal(narrow.settings.aspect,'4:5');
  assert.equal(deriveLayout({columns:1,gutter:64}).settings.gutter,0);
  const d=derive({...DEFAULT,layout:good.settings});
  assert.equal(JSON.parse(d.json).layout.grid.columns,8);
  assert.equal(JSON.parse(d.json).layout.canvas.height,'1080px');
  assert.deepEqual(decodeState(encodeState(d.state)).layout,good.settings);
  assert.deepEqual(decodeState(encodeURIComponent(JSON.stringify({v:1,base:20}))).layout,DEFAULT_LAYOUT);
});
