// Generates visual review assets from the existing synthetic Lumen demo, using the
// actual editor renderer and export controls. Opt-in only; never commits output.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const root=new URL('../../examples/demo/assets/screens/',import.meta.url);
const source=(name)=>{
 const b=readFileSync(new URL(name,root));
 if(b.readUInt32BE(0)!==0x89504e47)throw Error('Expected a PNG '+name);
 return{src:'data:image/png;base64,'+b.toString('base64'),iw:b.readUInt32BE(16),ih:b.readUInt32BE(20)};
};
const text=(name,copy,x,y,w,h,fontSize,color,font='serif',align='left')=>({type:'text',name,copy,x,y,w,h,fontSize,color,font,align,angle:0});
const image=(name,capture,s,x,y,h,angle=0)=>({type:'image',name,src:capture.src,x,y,w:h*s.height*capture.iw/(s.width*capture.ih),h,angle,fit:'contain',frame:'bezel',radius:.026});
function slide(name,width,height,background){return{name,width,height,background,layers:[]}}
export async function writeEditorialPreview({ evaluate, send, sessionId, outputDir }){
 const dir=resolve(outputDir);mkdirSync(dir,{recursive:true});
 const home=source('01-home.png'),session=source('02-session.png'),tablet=source('04-tablet.png'),android=source('05-android.png');
 const ink='#252b27',paper='#f3efe5',dark='#18332e',muted='#66746a',light='#f3efe5',soft='#b7d0c3';
 const a=slide('01-editorial-hero',1206,2622,paper);
 a.layers.push(
  text('Brand line','LUMEN  /  FOCUS, DAILY',.50,.055,.84,.026,.028,muted,'sans'),
  text('Editorial headline','Make room for\nwhat matters.',.50,.166,.84,.155,.087,ink),
  text('Supporting line','A calm timer for deep work.',.50,.253,.84,.045,.034,muted,'sans'),
  image('Home capture',home,a,.50,.673,.705,0)
 );
 const b=slide('02-diagonal-android',1080,1920,dark);
 b.layers.push(
  text('Brand line','LUMEN  /  ANDROID',.50,.055,.84,.028,.028,soft,'sans'),
  text('Editorial headline','One tap.\nFind your focus.',.50,.185,.84,.17,.085,light),
  text('Supporting line','A simpler way to stay present.',.50,.285,.84,.045,.031,soft,'sans'),
  image('Android capture',android,b,.61,.695,.705,-7)
 );
 const c=slide('03-wide-multi-device',1440,900,paper);
 c.layers.push(
  text('Brand line','LUMEN  /  EVERYDAY FOCUS',.29,.112,.45,.05,.018,muted,'sans'),
  text('Editorial headline','More space.\nLess noise.',.29,.36,.45,.34,.057,ink),
  text('Supporting line','A more spacious view of the same focused day.',.29,.66,.42,.14,.022,muted,'sans'),
  image('Tablet capture',tablet,c,.77,.49,.80,3),
  image('Session capture',session,c,.62,.65,.60,-5)
 );
 const d=slide('04-oblique-editorial-hero',1206,2622,'#f7f4ed');
 d.layers.push(
  {...text('Light editorial headline','Time to\nfocus.\nSpace to\nbreathe.',.48,.245,.84,.40,.135,'#282926','sans'),weight:300,leading:1.34},
  {...image('Oversized oblique capture',home,d,1.075,.785,1.17),skewX:0,skewY:-17,squeeze:.80,frame:'metal',radius:.10}
 );
 const e=slide('05-continuous-panorama',2412,2622,'#f7f4ed');e.panels=2;
 e.layers.push(
  {...image('Rear session device',session,e,.777,.627,.78),skewY:-15,squeeze:.80,frame:'metal',radius:.09},
  {...image('Seam-spanning home device',home,e,.475,.799,1.02),skewY:-17,squeeze:.80,frame:'metal',radius:.09},
  {...text('One continuous headline','Make time.        Find focus.',.50,.115,.90,.145,.062,'#282926','sans'),weight:300,leading:1.2}
 );
 const g=slide('08-device-frame-library',2160,1620,'#f4f1e9');
 g.layers.push(
  {...text('Gallery headline','Device frames',.50,.054,.91,.060,.045,'#252b27','serif','center'),weight:400},
  {...text('Gallery subtitle','Six editable silhouettes · illustrative, not manufacturer renders',.50,.124,.90,.04,.017,'#68746c','sans','center'),weight:400}
 );
 const mock=(label,capture,x,y,h,frame,radius,finish,depth,cutout='none',crease=false)=>({
  ...image(label,capture,g,x,y,h),frame,radius,finish,depth,cutout,crease,skewY:-7,squeeze:.93
 });
 const label=(copy,x,y)=>({...text(copy+' label',copy,x,y,.31,.043,.022,'#252b27','sans','center'),weight:600});
 g.layers.push(
  mock('iPhone',home,.18,.315,.285,'iphone',.085,'#a5a49c',.040,'pill'),label('iPhone',.18,.515),
  mock('Pixel',android,.50,.315,.285,'pixel',.060,'#9eaaa1',.042,'hole'),label('Pixel',.50,.515),
  {...mock('Huawei',android,.82,.315,.285,'huawei',.075,'#8e9270',-.045,'hole'),skewY:7},label('Huawei',.82,.515),
  mock('Duo outer',home,.18,.720,.298,'duo-outer',.072,'#a6a8a7',.055,'pill'),label('Duo · outer',.18,.935),
  mock('Duo inner',tablet,.50,.720,.298,'duo-inner',.038,'#8b9294',.046,'none',true),label('Duo · inner',.50,.935),
  mock('iPad',tablet,.82,.720,.298,'ipad',.033,'#92989b',.033),label('iPad',.82,.935)
 );
 const h=slide('09-device-shell-hero',1206,2622,'#f7f4ed');h.layers.push(
  {...text('Headline','Precision.\nIn every detail.',.5,.17,.86,.22,.105,'#282926','sans'),weight:300,leading:1.24},
  {...image('iPhone-style shell',home,h,.63,.745,.76),frame:'iphone',radius:.085,finish:'#a5a49c',depth:.052,cutout:'pill',skewY:-15,squeeze:.83}
 );
 const front=JSON.parse(JSON.stringify(g));front.name='10-front-view-device-frames';
 front.layers[0].copy='Front-facing device frames';front.layers[1].copy='Zero tilt and side depth · six editable silhouettes';
 for(const l of front.layers)if(l.type==='image')Object.assign(l,{angle:0,skewX:0,skewY:0,squeeze:1,depth:0});
 const frontHero=slide('11-front-view-hero',1206,2622,'#f7f4ed');frontHero.layers.push(
  {...text('Headline','Find your\nfocus.',.5,.16,.84,.22,.12,'#282926','sans','center'),weight:300,leading:1.14},
  {...image('Straight-on iPhone-style shell',home,frontHero,.5,.69,.70),frame:'iphone',radius:.085,finish:'#9a9c97',depth:0,cutout:'pill',skewX:0,skewY:0,squeeze:1}
 );
 const master={version:1,slides:[a,b,c,d,e,g,h,front,frontHero]};
 // The master includes only bundled synthetic screenshots.
 await evaluate('(async()=>{const p=sanitizeProject('+JSON.stringify(master)+');'+
  'await Promise.all(p.slides.flatMap(s=>s.layers.filter(l=>l.type==="image").map(l=>loadImage(l.src).promise)));project=p;chooseSlide(p.slides[0].id);return true})()');
 const saved=await evaluate('JSON.stringify(project)');
 writeFileSync(join(dir,'editorial-project.json'),saved);
 for(let i=0;i<master.slides.length;i++){
  const out=await evaluate('(async()=>{chooseSlide(project.slides['+i+'].id);let output=null;download=(b,n)=>{output={b,n}};'+
   '$("format").value="image/png";$(panels(slide())>1?"exportMaster":"export").click();for(let n=0;!output&&n<300;n++)await new Promise(r=>setTimeout(r,20));'+
   'if(!output)throw Error("Preview export: "+$("status").textContent);'+
   'const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(output.b)});return{data,name:output.n}})()');
  const bytes=Buffer.from(out.data.split(',')[1],'base64');
  if(bytes.readUInt32BE(16)!==master.slides[i].width||bytes.readUInt32BE(20)!==master.slides[i].height)throw Error('Preview dimensions differ');
  writeFileSync(join(dir,master.slides[i].name+'.png'),bytes);
 }
 // Export the actual panorama as the end user does: one ZIP, two exact crops.
 const zip=await evaluate('(async()=>{chooseSlide(project.slides[4].id);let output=null;download=(b,n)=>{output={b,n}};'+
  '$("format").value="image/png";$("export").click();for(let n=0;!output&&n<400;n++)await new Promise(r=>setTimeout(r,20));'+
  'if(!output||output.b.type!=="application/zip")throw Error("Panorama ZIP: "+$("status").textContent);'+
  'const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(output.b)});return data})()');
 const archive=Buffer.from(zip.split(',')[1],'base64');writeFileSync(join(dir,'05-continuous-panorama-panels.zip'),archive);
 let at=0,i=0;while(archive.readUInt32LE(at)===0x04034b50){const len=archive.readUInt32LE(at+18),n=archive.readUInt16LE(at+26),extra=archive.readUInt16LE(at+28),off=at+30+n+extra,data=archive.subarray(off,off+len);
  if(data.readUInt32BE(16)!==1206||data.readUInt32BE(20)!==2622)throw Error('Wrong panorama panel dimensions');
  writeFileSync(join(dir,'06-continuous-panel-'+String(++i).padStart(2,'0')+'.png'),data);at=off+len;
 }
 if(i!==2)throw Error('Expected two panel exports');
 await evaluate('chooseSlide(project.slides[4].id);chooseLayer(slide().layers[1].id);status("One shared canvas, two seamless uploads.");true');
 const panoShot=await send('Page.captureScreenshot',{format:'png',fromSurface:true},sessionId);
 writeFileSync(join(dir,'07-panorama-studio.png'),Buffer.from(panoShot.data,'base64'));
 await evaluate('chooseSlide(project.slides[3].id);chooseLayer(slide().layers.at(-1).id);status("Editable demo: position, angle, scale and layer properties.");true');
 const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true},sessionId);
 writeFileSync(join(dir,'05-editor-studio.png'),Buffer.from(shot.data,'base64'));
 writeFileSync(join(dir,'README.txt'),'Synthetic Lumen demonstration; not a real app listing. Images were exported by the actual local Editorial Promo Studio. The JSON is editable in the editor. The editor screenshot includes controls; the nine master PNGs and two exact split panels are illustrative design review outputs, not submitted store assets.\n');
 console.log('Editorial preview: 9 verified master PNGs, two panorama slices, editable project and editor UI screenshots.');
}