import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assets, buildPlayground } from '../scripts/build-playground.mjs';

const dist=await buildPlayground();
const allow=new Set(assets);
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=path==='/'?'index.html':path.slice(1);
  if(!allow.has(file)){res.writeHead(404);res.end();return;}
  try{res.writeHead(200,{'content-type':mime[file.split('.').at(-1)]||'text/plain'});res.end(await readFile(join(dist,file)));}
  catch{res.writeHead(500);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  await page.locator('#ramp .swatch').last().waitFor();
  assert.equal(await page.locator('#ramp .swatch').count(),7);
  assert.equal(await page.locator('#contrast tr').count(),6);
  assert.equal(await page.locator('#grid-preview .grid-column').count(),12);
  await page.locator('#grid-width').fill('1200');await page.locator('#grid-width').press('Enter');
  await page.locator('#grid-columns').fill('8');await page.locator('#grid-columns').press('Enter');
  assert.equal(await page.locator('#grid-preview .grid-column').count(),8);
  assert.equal(await page.locator('#grid-column-width').textContent(),'109 px');
  await page.locator('#canvas-aspect').selectOption('16:9');
  await page.locator('#canvas-width').fill('1920');await page.locator('#canvas-width').press('Enter');
  assert.equal(await page.locator('#canvas-size').textContent(),'1920 × 1080 px');
  await page.screenshot({path:'playground-preview.png',fullPage:true});
  await page.getByRole('button',{name:'Editorial'}).click();
  assert.equal(await page.locator('#hex-primary').inputValue(),'#343353');
  await page.locator('#hex-primary').fill('#abc');
  await page.locator('#hex-primary').press('Enter');
  assert.equal(await page.locator('#hex-primary').inputValue(),'#aabbcc');
  await page.locator('#base').focus();await page.keyboard.press('End');
  assert.equal(await page.locator('#base-value').textContent(),'24 px');
  await page.reload();await page.locator('#ramp .swatch').last().waitFor();
  assert.equal(await page.locator('#base').inputValue(),'24');
  await page.getByRole('button',{name:'العربية'}).click();
  assert.equal(await page.locator('html').getAttribute('lang'),'ar');
  assert.equal(await page.locator('#preview').getAttribute('dir'),'rtl');
  await page.locator('input[name=direction][value=ltr]').check();
  assert.equal(await page.locator('#preview').getAttribute('dir'),'ltr');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#json').click();
  const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'dawa-tokens.json');
  const json=JSON.parse(await readFile(await download.path(),'utf8'));
  assert.equal(json.color.primary,'#aabbcc');assert.equal(json.typography['step-0'],'24px');assert.equal(json.layout.grid.columns,8);assert.equal(json.layout.canvas.height,'1080px');
  await page.locator('#share').click();
  const shared=await page.locator('#share-url').inputValue();
  const other=await browser.newContext();
  const sharedPage=await other.newPage();
  await sharedPage.goto(shared);await sharedPage.locator('#ramp .swatch').last().waitFor();
  assert.equal(await sharedPage.locator('#hex-primary').inputValue(),'#aabbcc');
  assert.equal(await sharedPage.locator('html').getAttribute('lang'),'ar');
  assert.equal(await sharedPage.locator('#grid-column-width').textContent(),'109 px');
  await other.close();
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile layout must not overflow');
  await page.screenshot({path:'playground-mobile.png',fullPage:true});
  await page.locator('#reset').click();
  assert.equal(await page.locator('#hex-primary').inputValue(),'#275d55');
  assert.deepEqual(errors,[]);
  console.log('Playground browser smoke passed: controls, grid, artboard sizing, persistence, RTL, JSON, sharing, mobile and reset.');
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
