import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../../skills/editorial-promo-design/assets/editor.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
const code=script.slice(0,script.lastIndexOf('refresh();status('));
function harness(){
 const listeners=new Map();
 const elements=new Map();
 const context={
  console, Map, Math, JSON, Number, String, Object, Date, Array, Promise,
  document:{getElementById(id){if(!elements.has(id))elements.set(id,{
     value:'',style:{},hidden:false,disabled:false,options:[],classList:{toggle(){},add(){},remove(){}},
     addEventListener(type,fn){listeners.set(id+':'+type,fn)},
     getContext(){return{}},replaceChildren(){},append(){},setAttribute(){},click(){},
  });return elements.get(id)}},
 };
 vm.createContext(context);new vm.Script(code).runInContext(context);
 return{run:s=>vm.runInContext(s,context),listeners,elements};
}
test('editor script syntax and local-only inputs',()=>{
 assert.doesNotThrow(()=>new vm.Script(script));
 assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=/i);
});
test('canvas size bounds and layer project validation',()=>{
 const {run}=harness();
 assert.equal(run('validSize(1320,2868)'),true);
 assert.equal(run('validSize(2868,1320)'),true);
 assert.equal(run('validSize(1024,500)'),true);
 assert.equal(run('validSize(8192,8192)'),false);
 assert.equal(run('validSize(0,1080)'),false);
 assert.equal(run('validSize(1080.5,1920)'),false);
 assert.throws(()=>run('sanitizeProject({version:2,slides:[]})'),/Invalid project/);
 assert.throws(()=>run('sanitizeProject({version:1,slides:[{width:100,height:100,layers:[{type:"image",src:"https://example.com/x.png"}]}]})'),/embedded raster/);
 const clean=JSON.parse(run('JSON.stringify(sanitizeProject({version:1,slides:[{width:1320,height:2868,background:"red",layers:[{type:"text",x:999,y:0,w:.6,h:.2,angle:-45,copy:"Story",font:"serif",color:"#123456"}]}]}))'));
 assert.equal(clean.slides[0].layers[0].x,2);
 assert.equal(clean.slides[0].layers[0].y,0);
 assert.equal(clean.slides[0].layers[0].angle,-45);
 assert.equal(clean.slides[0].layers[0].font,'serif');
 assert.equal(clean.slides[0].background,'#eae9e5');
});
test('fit preserves real aspect ratio and hit testing respects rotation',()=>{
 const {run}=harness();
 const contain=JSON.parse(run('JSON.stringify(cropRect({naturalWidth:200,naturalHeight:400},400,400,"contain"))'));
 assert.deepEqual(contain,{x:100,y:0,w:200,h:400});
 const cover=JSON.parse(run('JSON.stringify(cropRect({naturalWidth:200,naturalHeight:400},400,400,"cover"))'));
 assert.deepEqual(cover,{x:0,y:-200,w:400,h:800});
 assert.equal(run('hit({x:50,y:85},{x:.5,y:.5,w:.8,h:.2,angle:90},{width:100,height:100})'),true);
 assert.equal(run('hit({x:85,y:50},{x:.5,y:.5,w:.8,h:.2,angle:90},{width:100,height:100})'),false);
});
test('orientation changes canvas, not the layer transform; editable JSON round-trip',()=>{
 const {run}=harness();
 const result=JSON.parse(run('(()=>{const p=makeDefault();p.slides[0].layers[0].angle=13;p.slides[0].layers[0].x=.21;[p.slides[0].width,p.slides[0].height]=[p.slides[0].height,p.slides[0].width];return JSON.stringify(sanitizeProject(JSON.parse(JSON.stringify(p))))})()'));
 assert.equal(result.slides[0].width,2868);assert.equal(result.slides[0].height,1320);
 assert.equal(result.slides[0].layers[0].angle,13);assert.equal(result.slides[0].layers[0].x,.21);
});
test('localized wrapping preserves CJK glyphs and splits long English words',()=>{
 const {run}=harness();
 const r=JSON.parse(run('JSON.stringify(wrap({measureText:s=>({width:Array.from(s).length})},"世界旅行记录\\nHello",3))'));
 assert.deepEqual(r,['世界旅','行记录','Hel','lo']);
});
