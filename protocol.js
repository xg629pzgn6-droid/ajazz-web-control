'use strict';
// Web-output firmware only. See wsclx/ak820pro-modder/docs/PROTOCOL.md.
const AK = (()=>{
 const sizes={16:48,18:512,19:16,22:512,28:512,31:512,34:512,35:16,38:512};
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const matrix=(fn=false)=>fn?{read:22,factory:28,write:38}:{read:18,factory:31,write:34};
 function frame(cmd,offset=0,payload){
  const total=sizes[cmd],len=Math.min(56,total-offset);
  if(!total||offset<0||offset%56||len<=0||(cmd>=34)!==!!payload||payload&&payload.length!==total)throw Error('Datos inválidos');
  const bytes=new Uint8Array(64);
  bytes.set([170,cmd,len,offset&255,offset>>8,0,+(offset+len===total),0]);
  if(payload)bytes.set(payload.subarray(offset,offset+len),8);
  return bytes;
 }
 function channel(d,signal,log){
  async function exchange(request,timeout=1600,ack=request[1]){
   if(!d.opened||signal.aborted)throw Error('Teclado desconectado.');
   let timer,listen,abort,delivered=false;
   const reply=new Promise((resolve,reject)=>{
    listen=e=>{
     const v=e.data;
     if(e.reportId!==0||v.byteLength<2||v.getUint8(0)!==85||v.getUint8(1)!==ack)return;
     const b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
     if(ack!==65&&(b.length<8||b[3]!==request[3]||b[4]!==request[4]))return;
     if(ack<34&&(b[2]!==request[2]||b.length<8+b[2]))return;
     resolve(b.slice(8,8+request[2]));
    };
    abort=()=>reject(Error('Teclado desconectado.'));
    signal.addEventListener('abort',abort);
    d.addEventListener('inputreport',listen);
    timer=setTimeout(()=>{
     if(delivered && ack>=34 && ack<=38)resolve(null);
     else reject(Error(delivered?'Sin respuesta USB':'Tiempo de envío agotado'));
    },timeout);
   });
   try{
    if(ack!==65)log('TX · 0x'+ack.toString(16)+' · '+(request[3]+256*request[4]));
    const sent=d.sendReport(0,request).then(()=>{delivered=true});
    const result=await Promise.race([reply,sent.then(()=>reply)]);
    if(ack!==65)log((result?'RX':'—')+' · 0x'+ack.toString(16));
    return result;
   }finally{
    clearTimeout(timer);
    signal.removeEventListener('abort',abort);
    d.removeEventListener('inputreport',listen);
   }
  }
  async function read(cmd){
   if(cmd>=34||!sizes[cmd])throw Error('Datos inválidos');
   const out=new Uint8Array(sizes[cmd]);
   for(let i=0;i<out.length;i+=56)out.set(await exchange(frame(cmd,i)),i);
   return out;
  }
  async function write(cmd,data,previous,onReadback){
   if(![34,35,38].includes(cmd)||!equal(await read(cmd-16),previous))throw Error('Configuración modificada. Vuelve a leer.');
   if(data.length!==sizes[cmd])throw Error('Datos inválidos');
   for(let i=0;i<data.length;i+=56)await exchange(frame(cmd,i,data),600);
   if(cmd===35)await new Promise(resolve=>setTimeout(resolve,200));
   const stored=await read(cmd-16);
   if(cmd===35)onReadback?.(stored);
   // FF68 may zero driverSetting and the SET check bytes on GET.
   const matches=cmd===35
    ? data.every((v,i)=>stored[i]===v||([4,14,15].includes(i)&&stored[i]===0))
    : equal(stored,data);
   if(!matches)throw Error('La lectura no coincide. Comprueba el dispositivo.');
   return stored;
  }
  return {exchange,read,write};
 }
 function decodeRgb(data){
  if(!(data instanceof Uint8Array)||data.length!==16||data.every(x=>x===255)||data.every(x=>x===0))throw Error('Respuesta RGB vacía o incompleta');
  const [mode]=data;
  const color=i=>'#'+Array.from(data.slice(i,i+3),x=>x.toString(16).padStart(2,'0')).join('');
  return {mode,color:color(1),secondary:color(5),rainbow:data[8]!==0,
   brightness:data[9]<=5?data[9]:null,speed:data[10]<=5?data[10]:null,direction:data[11]<=3?data[11]:null};
 }
 // A zero colour block does not reveal the active Fn palette on 0C45:800A.
 function hasPalette(data){
  return [1,2,3,5,6,7,8].some(i=>data[i]!==0);
 }
 function prepareRgb(settings,previous,edited){
  const current=decodeRgb(previous);
  const next=rgb(settings);
  if(!edited)return next;
  // Preserve multi-state colorMode and any settings the user did not edit.
  const fields={primary:[1,2,3],secondary:[5,6,7],rainbow:[8],brightness:[9],speed:[10],direction:[11]};
  for(const [name,indices] of Object.entries(fields)){
   if(!edited.has(name))for(const i of indices)next[i]=previous[i];
  }
  if(current.mode===settings.mode)next[12]=previous[12];
  if(!hasPalette(previous)&&!edited.has('primary')&&!next[8]&&settings.mode!==0&&settings.mode!==128)
   throw Error('Elige un color principal o activa Arcoíris.');
  return next;
 }
 function rgb({mode,color,secondary,rainbow,brightness,speed,direction}){
  const parse=s=>{
   if(!/^#[\da-f]{6}$/i.test(s))throw Error('Datos inválidos');
   return s.slice(1).match(/../g).map(x=>parseInt(x,16));
  };
  if([mode,brightness,speed,direction].some((n,i)=>!Number.isInteger(n)||n<0||(n>[19,5,5,3][i]&&!(i===0&&n===0x80))))throw Error('Datos inválidos');
  return Uint8Array.of(mode,...parse(color),255,...parse(secondary),+!!rainbow,brightness,speed,direction,0,0,170,85);
 }
 function slot(factory,usage){
  // Resolve by firmware defaults. Never guess based on SVG order.
  const matches=[];
  if(!usage||factory.length!==512)return -1;
  for(let i=0;i<512;i+=4)if(factory[i]===2&&factory[i+1]===0&&factory[i+2]===usage&&factory[i+3]===0)matches.push(i);
  return matches.length===1?matches[0]:-1;
 }
 function tft(d){
  return d.vendorId===3141&&d.productId===32778&&d.collections.some(c=>c.usagePage===0xff67&&c.usage===97&&c.outputReports.some(r=>r.reportId===0&&r.items.reduce((v,i)=>v+i.reportCount*i.reportSize,0)===4104*8));
 }
 function encode(frames,delay=0){
  if(!frames.length||frames.length>255)throw Error('Datos inválidos');
  const data=new Uint8Array(256+frames.length*32768);
  data.fill(255,0,256);data[0]=frames.length;data[frames.length]=0;
  let p=256;
  frames.forEach(({pixels,duration},i)=>{
   if(pixels.length!==65536)throw Error('Datos inválidos');
   if(i<frames.length-1)data[i+1]=Math.min(255,Math.max(1,Math.round((delay||duration||100)/5)));
   for(let j=0;j<pixels.length;j+=4){
    const value=(pixels[j]>>3)<<11|(pixels[j+1]>>2)<<5|(pixels[j+2]>>3);
    data[p++]=value&255;data[p++]=value>>8;
   }
  });
  return data;
 }
 function* chunks(data){
  const total=Math.ceil(data.length/4096);
  for(let i=0;i<total;i++){
   const out=new Uint8Array(4104);
   out.set([170,80,i&255,i>>8,total&255,total>>8,80,6]);
   out.set(data.subarray(i*4096,(i+1)*4096),8);
   yield out;
  }
 }
 async function upload(d,data,signal,progress){
  if(!tft(d)||!d.opened)throw Error('Pantalla incompatible');
  const {exchange}=channel(d,signal,()=>{});
  let i=0,ack=true;
  for(const block of chunks(data)){
   if(signal.aborted||!d.opened)throw Error('Teclado desconectado.');
   if(ack){
    try{await exchange(block,i?1500:1000,65)}
    catch(e){
     if(i||e.message!=='Sin respuesta USB')throw e;
     ack=false;
    }
   }else{
    await d.sendReport(0,block);
    await new Promise(resolve=>setTimeout(resolve,16));
   }
   progress(++i,Math.ceil(data.length/4096));
  }
  return ack;
 }
 return {frame,channel,rgb,decodeRgb,prepareRgb,hasPalette,matrix,slot,encode,chunks,tft,upload,equal};
})();
if(typeof module!=='undefined')module.exports=AK;
