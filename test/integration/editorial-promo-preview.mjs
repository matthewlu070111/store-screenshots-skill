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
 const master={version:1,slides:[a,b,c,d]};
 // The master includes only bundled synthetic screenshots.
 await evaluate('(async()=>{const p=sanitizeProject('+JSON.stringify(master)+');'+
  'await Promise.all(p.slides.flatMap(s=>s.layers.filter(l=>l.type==="image").map(l=>loadImage(l.src).promise)));project=p;chooseSlide(p.slides[0].id);return true})()');
 const saved=await evaluate('JSON.stringify(project)');
 writeFileSync(join(dir,'editorial-project.json'),saved);
 for(let i=0;i<master.slides.length;i++){
  const out=await evaluate('(async()=>{chooseSlide(project.slides['+i+'].id);let output=null;download=(b,n)=>{output={b,n}};'+
   '$("format").value="image/png";$("export").click();for(let n=0;!output&&n<200;n++)await new Promise(r=>setTimeout(r,20));'+
   'if(!output)throw Error("Preview export: "+$("status").textContent);'+
   'const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(output.b)});return{data,name:output.n}})()');
  const bytes=Buffer.from(out.data.split(',')[1],'base64');
  if(bytes.readUInt32BE(16)!==master.slides[i].width||bytes.readUInt32BE(20)!==master.slides[i].height)throw Error('Preview dimensions differ');
  writeFileSync(join(dir,master.slides[i].name+'.png'),bytes);
 }
 await evaluate('chooseSlide(project.slides[3].id);chooseLayer(slide().layers.at(-1).id);status("Editable demo: position, angle, scale and layer properties.");true');
 const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true},sessionId);
 writeFileSync(join(dir,'05-editor-studio.png'),Buffer.from(shot.data,'base64'));
 writeFileSync(join(dir,'README.txt'),'Synthetic Lumen demonstration; not a real app listing. Images were exported by the actual local Editorial Promo Studio. The JSON is editable in the editor. The editor screenshot includes controls; the four PNGs are illustrative design review outputs, not submitted store assets.\n');
 console.log('Editorial preview: 4 verified PNGs, editable project and editor UI screenshot.');
}