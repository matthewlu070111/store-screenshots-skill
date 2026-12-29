import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { findBrowser } from '../../src/browser.mjs';

const app=readFileSync(new URL('../../skills/editorial-promo-design/assets/editor.html',import.meta.url),'utf8');
test('editor loads, transforms, restores and exports real browser raster formats', { timeout: 90000 }, t=>{
 const browser=findBrowser();
 if(!browser) return t.skip('No compatible browser installed.');
 const version=spawnSync(browser.path,['--version'],{encoding:'utf8',timeout:10000});
 if(version.status!==0) return t.skip('Browser executable unavailable.');
 const temp=mkdtempSync(join(tmpdir(),'editorial-promo-'));
 try{
  const script = '<script>(async()=>{'+
   'const check=(v,m)=>{if(!v)throw Error(m)};'+
   'const waitFor=(predicate)=>new Promise((resolve,reject)=>{let attempts=0;const tick=()=>{if(predicate())return resolve();if(++attempts>300)return reject(Error("export timeout"));setTimeout(tick,20)};tick()});'+
   'try{size(480,800);'+
   'const source=document.createElement("canvas");source.width=200;source.height=400;'+
   'const pen=source.getContext("2d");pen.fillStyle="#305477";pen.fillRect(0,0,200,400);'+
   'const mb=await new Promise(r=>source.toBlob(r,"image/png"));'+
   'const file=new File([mb],"capture.png",{type:"image/png"});addLayer(await makeImage(file));check(slide().layers.length===2,"import");'+
   '$("x").value="43";$("x").dispatchEvent(new Event("change"));check(layer().x===.43,"x");'+
   '$("angle").value="-12";$("angle").dispatchEvent(new Event("change"));$("rotateRight").click();check(layer().angle===78,"rotation");'+
   '$("duplicateLayer").click();check(slide().layers.length===3,"duplicate");$("down").click();$("removeLayer").click();check(slide().layers.length===2,"layer delete");'+
   '$("duplicateSlide").click();check(project.slides.length===2,"slide duplicate");$("swap").click();check(slide().width===800&&slide().height===480,"orientation");'+
   'const restored=sanitizeProject(JSON.parse(JSON.stringify(project)));check(restored.slides.length===2&&restored.slides[1].width===800,"restore");'+
   'let exported=null;download=(blob,name)=>{exported={blob,name}};'+
   'for(const [mime,ext] of [["image/png","png"],["image/jpeg","jpg"],["image/webp","webp"]]){'+
   'exported=null;$("format").value=mime;$("export").click();await waitFor(()=>exported!==null||!$("export").disabled);'+
   'check(exported&&exported.blob.type===mime&&exported.name.endsWith("."+ext),"MIME "+mime);'+
   'const bitmap=await createImageBitmap(exported.blob);check(bitmap.width===800&&bitmap.height===480,"pixels "+mime);bitmap.close();}'+
   'document.body.dataset.editorTest="PASS";'+
   '}catch(e){document.body.dataset.editorTest="FAIL";document.body.dataset.editorReason=String(e.message)}})()</script>';
  const path=join(temp,'smoke.html');writeFileSync(path,app.replace('</body>',script+'</body>'));
  const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--virtual-time-budget=20000','--dump-dom','--user-data-dir='+join(temp,'profile'),pathToFileURL(path).href];
  if(process.env.CHROME_NO_SANDBOX==='1')args.unshift('--no-sandbox');
  const result=spawnSync(browser.path,args,{encoding:'utf8',timeout:80000,maxBuffer:8*1024*1024});
  assert.equal(result.status,0,result.stderr?.slice(-2000)||result.error?.message);
  assert.match(result.stdout,/<body[^>]*data-editor-test="PASS"/,result.stdout.match(/<body[^>]*>/)?.[0]||'Missing browser test result');
 }finally{rmSync(temp,{recursive:true,force:true})}
});