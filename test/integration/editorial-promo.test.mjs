import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { findBrowser } from '../../src/browser.mjs';
import { writeEditorialPreview } from './editorial-promo-preview.mjs';

// Chrome's pipe transport avoids a debugging port, extra dependencies, and
// --dump-dom's virtual-time snapshots racing asynchronous image encoding.
function connectPipe(browser, profile) {
 const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage',
  '--disable-extensions','--disable-background-networking','--no-first-run',
  '--no-default-browser-check','--window-size=1440,960',
  '--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'];
 if(process.env.CHROME_NO_SANDBOX==='1')args.unshift('--no-sandbox');
 const proc=spawn(browser.path,args,{stdio:['ignore','ignore','pipe','pipe','pipe']});
 const pending=new Map();let id=0,buf=Buffer.alloc(0),stderr='',ended=false;
 let fullyClosed=false;const closed=new Promise(resolve=>proc.once('close',()=>{fullyClosed=true;resolve()}));
 proc.stderr.on('data',b=>{stderr=(stderr+b.toString()).slice(-4000)});
 const finish=error=>{ended=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(error)}pending.clear()};
 proc.once('error',finish);
 proc.once('exit',(code,signal)=>finish(Error('Chrome exited '+code+' '+signal+'\n'+stderr)));
 proc.stdio[3].on('error',finish);
 proc.stdio[4].on('error',finish);
 proc.stdio[4].on('data',chunk=>{
  buf=Buffer.concat([buf,chunk]);let n;
  while((n=buf.indexOf(0))!==-1){const line=buf.subarray(0,n).toString();buf=buf.subarray(n+1);if(!line)continue;
   let m;try{m=JSON.parse(line)}catch(e){finish(e);return}
   const p=pending.get(m.id);if(!p)continue;pending.delete(m.id);clearTimeout(p.timer);
   if(m.error)p.reject(Error(JSON.stringify(m.error)));else p.resolve(m.result);
  }
 });
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
  if(ended)return reject(Error('Chrome unavailable: '+stderr));const n=++id;
  const timer=setTimeout(()=>{pending.delete(n);reject(Error(method+' timed out\n'+stderr))},25000);
  pending.set(n,{resolve,reject,timer});
  proc.stdio[3].write(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})})+'\0');
 });
 // Graceful Browser.close gives Chromium's profile writers and child
 // processes time to exit. The process 'exit' event alone is not sufficient.
 async function waitClosed(ms){
  if(fullyClosed)return true;let timer;
  try{return await Promise.race([closed.then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),ms)})])}
  finally{clearTimeout(timer)}
 }
 async function close(){
  if(fullyClosed)return;
  if(!ended)void send('Browser.close').catch(()=>{});
  if(await waitClosed(5000))return;
  if(proc.exitCode===null&&proc.signalCode===null)proc.kill('SIGTERM');
  if(await waitClosed(2500))return;
  if(proc.exitCode===null&&proc.signalCode===null)proc.kill('SIGKILL');
  await waitClosed(2500);
 }
 return{send,close};
}

test('editor loads, drags, restores and exports real browser raster formats', {timeout:90000},async t=>{
 const browser=findBrowser();
 if(!browser){if(process.env.REQUIRE_BROWSER==='1')assert.fail('A real Chromium browser is required in CI');return t.skip('No compatible browser installed.')}
 const version=spawnSync(browser.path,['--version'],{encoding:'utf8',timeout:10000});
 if(version.status!==0){if(process.env.REQUIRE_BROWSER==='1')assert.fail('CI browser executable unavailable: '+(version.stderr||version.error?.message||''));return t.skip('Browser executable unavailable.')}
 const temp=mkdtempSync(join(tmpdir(),'editorial-promo-'));
 const client=connectPipe(browser,join(temp,'profile'));
 try{
  const {targetId}=await client.send('Target.createTarget',{url:new URL('../../skills/editorial-promo-design/assets/editor.html',import.meta.url).href});
  const {sessionId}=await client.send('Target.attachToTarget',{targetId,flatten:true});
  async function evaluate(expression){
   const r=await client.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
   return r.result.value;
  }
  let ready=false;
  for(let i=0;i<100&&!ready;i++){
   ready=await evaluate('document.readyState==="complete" && typeof makeImage==="function"');
   if(!ready)await new Promise(r=>setTimeout(r,50));
  }
  assert.equal(ready,true,'Editor did not load');
  await evaluate(String.raw`(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   size(480,800);
   const c=document.createElement('canvas');c.width=200;c.height=400;
   const pen=c.getContext('2d');pen.fillStyle='#305477';pen.fillRect(0,0,200,400);
   const b=await new Promise(r=>c.toBlob(r,'image/png'));
   const files=new DataTransfer();files.items.add(new File([b],'capture.png',{type:'image/png'}));
   $('imageFile').files=files.files;$('imageFile').dispatchEvent(new Event('change'));
   for(let n=0;slide().layers.length<2&&n<100;n++)await new Promise(r=>setTimeout(r,25));
   check(slide().layers.length===2,'Capture import');
   $('x').value='43';$('x').dispatchEvent(new Event('change'));
   check(layer().x===.43,'Numeric X update');
   $('y').value='62';$('y').dispatchEvent(new Event('change'));
   $('angle').value='-12';$('angle').dispatchEvent(new Event('change'));
   check(layer().angle===-12,'Numeric rotation');
   $('skewY').value='-17';$('skewY').dispatchEvent(new Event('change'));
   $('skewX').value='8';$('skewX').dispatchEvent(new Event('change'));
   $('squeeze').value='80';$('squeeze').dispatchEvent(new Event('change'));
   $('frame').value='metal';$('frame').dispatchEvent(new Event('change'));
   check(layer().skewY===-17&&layer().skewX===8&&layer().squeeze===.8&&layer().frame==='metal','Oblique controls');
   const projected=oblique(layer());
   check(projected.b<0&&projected.c>0&&projected.a===.8,'Oblique transform');
   chooseLayer(slide().layers[0].id);
   $('weight').value='300';$('weight').dispatchEvent(new Event('change'));
   $('leading').value='134';$('leading').dispatchEvent(new Event('change'));
   check(layer().weight===300&&layer().leading===1.34,'Editorial typography');
   chooseLayer(slide().layers[1].id);
   return true
  })()`);
  // Actual pointer actions via CDP, not direct mutation of project state.
  const pos=await evaluate('(()=>{const r=canvas.getBoundingClientRect();return {x:r.left+r.width*.43,y:r.top+r.height*.62,tx:r.left+r.width*.57,ty:r.top+r.height*.56}})()');
  await client.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:pos.x,y:pos.y},sessionId);
  await client.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,x:pos.x,y:pos.y},sessionId);
  await client.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:pos.tx,y:pos.ty},sessionId);
  await client.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',buttons:0,clickCount:1,x:pos.tx,y:pos.ty},sessionId);
  const movement=await evaluate('({x:layer().x,y:layer().y})');
  assert.ok(Math.abs(movement.x-.57)<.015,'Drag X incorrect: '+JSON.stringify(movement));
  assert.ok(Math.abs(movement.y-.56)<.015,'Drag Y incorrect: '+JSON.stringify(movement));
  const result=await evaluate(String.raw`(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const waitFor=async(predicate)=>{for(let i=0;i<300;i++){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error('Editor operation timed out: '+$('status').textContent)};
   $('rotateRight').click();check(layer().angle===78,'Rotation button');
   $('duplicateLayer').click();check(slide().layers.length===3,'Duplicate layer');
   $('down').click();$('removeLayer').click();check(slide().layers.length===2,'Layer delete');
   $('duplicateSlide').click();check(project.slides.length===2,'Duplicate slide');
   $('swap').click();check(slide().width===800&&slide().height===480,'Canvas orientation');
   let exported=null;download=(blob,name)=>{exported={blob,name}};
   $('save').click();check(exported?.blob.type==='application/json','Save editable JSON');
   const files=new DataTransfer();files.items.add(new File([exported.blob],'project.json',{type:'application/json'}));
   $('projectFile').files=files.files;$('projectFile').dispatchEvent(new Event('change'));
   await waitFor(()=>$('status').textContent==='Restored editable project.');
   check(project.slides.length===2&&project.slides[1].width===800,'Project restore');
   const projected=project.slides[1].layers.find(l=>l.type==='image'), headline=project.slides[1].layers.find(l=>l.type==='text');
   check(projected.skewX===8&&projected.skewY===-17&&projected.squeeze===.8&&projected.frame==='metal','Restore oblique transform');
   check(headline.weight===300&&headline.leading===1.34,'Restore typography');
   $('slides').querySelectorAll('button')[1].click();
   const formats=[];
   for(const [mime,ext] of [['image/png','png'],['image/jpeg','jpg'],['image/webp','webp']]){
    exported=null;$('format').value=mime;$('export').click();await waitFor(()=>exported!==null||!$('export').disabled);
    check(exported&&exported.blob.type===mime&&exported.name.endsWith('.'+ext),'Export '+mime+': '+$('status').textContent);
    const bitmap=await createImageBitmap(exported.blob);
    check(bitmap.width===800&&bitmap.height===480,'Exact dimensions '+mime);
    const probe=document.createElement('canvas');probe.width=1;probe.height=1;
    const pen=probe.getContext('2d');pen.drawImage(bitmap,0,0);check(pen.getImageData(0,0,1,1).data[3]===255,'Opaque background '+mime);
    bitmap.close();formats.push(mime);
   }
   return formats;
  })()`);
  assert.deepEqual(result,['image/png','image/jpeg','image/webp']);
  const pano=await evaluate(String.raw`(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const wait=async(fn)=>{for(let n=0;n<300;n++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('Panorama timeout: '+$('status').textContent)};
   $('width').value='400';$('height').value='480';$('panelCount').value='2';$('applySize').click();
   check(slide().width===800&&slide().height===480&&slide().panels===2,'Panel dimensions');
   const capture=slide().layers.find(l=>l.type==='image');Object.assign(capture,{x:.5,y:.63,w:.55,h:.65,angle:0,skewX:0,skewY:-12,squeeze:.9});
   const title=slide().layers.find(l=>l.type==='text');Object.assign(title,{x:.5,y:.13,w:.95,h:.18,copy:'Read across the two screens',fontSize:.06,weight:300});
   refresh();check($('showSeams').checked,'Visible seam guide');
   let output=null;download=(blob,name)=>{output={blob,name}};
   $('format').value='image/png';$('exportMaster').click();await wait(()=>output!==null);
   const master=await createImageBitmap(output.blob);check(master.width===800&&master.height===480,'Master size');
   const expected=document.createElement('canvas');expected.width=800;expected.height=480;const ec=expected.getContext('2d');ec.drawImage(master,0,0);master.close();
   output=null;$('export').click();await wait(()=>output!==null);
   check(output.blob.type==='application/zip'&&output.name.endsWith('-2-panels.zip'),'Single ZIP export');
   const bytes=new Uint8Array(await output.blob.arrayBuffer()),d=new DataView(bytes.buffer);let at=0,count=0;
   while(d.getUint32(at,true)===0x04034b50){
    const len=d.getUint32(at+18,true),nl=d.getUint16(at+26,true),extra=d.getUint16(at+28,true);
    const name=new TextDecoder().decode(bytes.slice(at+30,at+30+nl));const off=at+30+nl+extra,data=bytes.slice(off,off+len);
    check(name.endsWith(String(count+1).padStart(2,'0')+'-400x480.png'),'Panel name: '+name);
    check(crc32(data)===d.getUint32(at+14,true),'ZIP CRC');
    const bitmap=await createImageBitmap(new Blob([data],{type:'image/png'}));check(bitmap.width===400&&bitmap.height===480,'Panel size');
    const c=document.createElement('canvas');c.width=400;c.height=480;const pen=c.getContext('2d');pen.drawImage(bitmap,0,0);bitmap.close();
    const actual=pen.getImageData(0,0,400,480).data,wanted=ec.getImageData(count*400,0,400,480).data;
    check(actual.every((v,i)=>v===wanted[i]),'Split panel differs from master pixels');at=off+len;count++;
   }
   check(count===2&&d.getUint32(at,true)===0x02014b50,'Two valid continuous panels');
   const cleaned=sanitizeProject(JSON.parse(JSON.stringify(project)));
   check(cleaned.slides[1].panels===2&&cleaned.slides[1].width===800,'Panel count roundtrip');
   return count;
  })()`);
  assert.equal(pano,2);
  const shells=await evaluate(String.raw`(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const s=slide(),l=s.layers.find(v=>v.type==='image');chooseLayer(l.id);
   Object.assign(l,{x:.50,y:.55,w:.46,h:.68,angle:0,skewX:0,skewY:0,squeeze:1,fit:'contain'});
   refresh();const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const pen=c.getContext('2d',{alpha:false});
   const profiles=['iphone','pixel','duo-outer','duo-inner','ipad','huawei'],renders=new Set();
   for(const frame of profiles){
    $('frame').value=frame;$('frame').dispatchEvent(new Event('change'));
    check(l.frame===frame&&!$('deviceOptions').hidden,'Device selection '+frame);
    check(l.cutout==='none'&&!l.crease,'Safe opt-in optics '+frame);
    check(l.radius===FRAME_PRESETS[frame].radius&&l.finish===FRAME_PRESETS[frame].finish,'Profile defaults '+frame);
    if(frame==='duo-outer'){
     check(Math.abs(l.w*s.width/(l.h*s.height)-1398/2034)<1e-6,'Duo outer exact native ratio');
     const corners=duoShape(frame,1398,2034,100);
     check(corners[0]===corners[3]&&corners[0]<corners[1]&&corners[1]===corners[2],'Squared hinge-side corners');
     check($('duoRatioHint').textContent.includes('Capture ratio differs'),'Mismatched capture warning');
     $('cutout').value='right-hole';$('cutout').dispatchEvent(new Event('change'));check(l.cutout==='right-hole','Corner camera option');
     $('cutout').value='none';$('cutout').dispatchEvent(new Event('change'));
    }
    if(frame==='duo-inner'){
     check(Math.abs(l.w*s.width/(l.h*s.height)-1878/2670)<1e-6,'Duo portrait native ratio');
     $('duoOrientation').value='landscape';$('duoOrientation').dispatchEvent(new Event('change'));$('matchDuo').click();
     check(Math.abs(l.w*s.width/(l.h*s.height)-2670/1878)<1e-6&&l.fit==='contain','Duo unfolded landscape ratio without stretching');
     $('duoOrientation').value='auto';$('duoOrientation').dispatchEvent(new Event('change'));
    }
    paint(pen,s);const pixel=pen.getImageData(s.width*.5,s.height*.55,1,1).data;
    check(pixel[0]===48&&pixel[1]===84&&pixel[2]===119,'Original capture center unchanged '+frame);
    renders.add(c.toDataURL('image/png'));
    if(frame==='duo-inner'){$('crease').checked=true;$('crease').dispatchEvent(new Event('change'));check(l.crease&&!$('creaseLabel').hidden,'Editable fold crease')}
   }
   check(renders.size===profiles.length,'Distinct device render family');
   $('finish').value='#876543';$('finish').dispatchEvent(new Event('input'));
   $('depth').value='-4';$('depth').dispatchEvent(new Event('change'));
   $('cutout').value='left-hole';$('cutout').dispatchEvent(new Event('change'));
   check(l.finish==='#876543'&&l.depth===-.04&&l.cutout==='left-hole','Custom shell controls');
   const clean=sanitizeProject(JSON.parse(JSON.stringify(project))).slides.find(v=>v.name===s.name).layers.find(v=>v.type==='image');
   check(clean.frame==='huawei'&&clean.finish==='#876543'&&clean.depth===-.04&&clean.cutout==='left-hole','Frame settings roundtrip');
   Object.assign(l,{angle:12,skewX:8,skewY:-17,squeeze:.8});refresh();
   $('frontView').click();const m=oblique(l);
   check(l.angle===0&&l.skewX===0&&l.skewY===0&&l.squeeze===1&&l.depth===0,'Front view resets all perspective and side depth');
   check(m.a===1&&m.b===0&&m.c===0&&m.d===1&&l.finish==='#876543'&&l.cutout==='left-hole','Orthographic identity, retain appearance');
   paint(pen,s);const front=pen.getImageData(s.width*.5,s.height*.55,1,1).data;
   check(front[0]===48&&front[1]===84&&front[2]===119,'Front view capture preserved');
   $('frame').value='none';$('frame').dispatchEvent(new Event('change'));check($('deviceOptions').hidden,'Bare screenshot available');
   return profiles.length;
  })()`);
  assert.equal(shells,6);
  // Include a separate, reproducible visual-review set in the existing CI demo artifact.
  // Ordinary local tests stay in temporary directories unless explicitly opted in.
  const outputDir=process.env.EDITORIAL_PREVIEW_DIR || (process.env.GITHUB_ACTIONS==='true'?'examples/demo/out/editorial-preview':null);
  if(outputDir)await writeEditorialPreview({evaluate,send:client.send,sessionId,outputDir});
 }finally{
  await client.close();
  // Chromium may still be finishing a profile write after its main process
  // closes (CI #16 ENOTEMPTY). Retry the isolated temp directory asynchronously.
  // A lock/race after bounded retries is a cleanup warning, not an app failure;
  // unexpected filesystem errors still fail the test.
  try{await rm(temp,{recursive:true,force:true,maxRetries:12,retryDelay:150})}
  catch(err){if(['ENOTEMPTY','EBUSY'].includes(err.code))t.diagnostic('Temporary Chromium profile cleanup deferred: '+err.code);else throw err}
 }
});