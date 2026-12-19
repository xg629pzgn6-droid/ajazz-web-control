'use strict';
const effects=[
 'Apagado|Fijo|Pulsación|Apagar al pulsar|Destellos|Caída|Multicolor|Respiración|Espectro|Expansión|Desplazamiento|Onda|Rotación|Explosión|Lanzamiento|Ondas|Flujo|Pulso|Diagonal|Vaivén|Modo 20 (solo lectura)',
 'Off|Static|Key press|Fade on press|Glitter|Falling|Colorful|Breathing|Spectrum|Outward|Scrolling|Rolling|Rotating|Explosion|Launch|Ripples|Flow|Pulse|Tilt|Shuttle|Mode 20 (read only)',
 'Éteint|Fixe|Appui|Extinction à la frappe|Scintillement|Chute|Multicolore|Respiration|Spectre|Expansion|Défilement|Vague|Rotation|Explosion|Lancement|Ondulations|Flux|Pulsation|Diagonale|Va-et-vient|Mode 20 (read only)'
];
const labels=['Esc',...Array.from({length:12},(_,i)=>'F'+(i+1)),'Delete','`',...'1234567890-=','Backspace','Tab',...'QWERTYUIOP[]\\','Caps Lock',...'ASDFGHJKL;',"'","Enter","L Shift",...'ZXCVBNM,./','R Shift','L Ctrl','Win / ⌘','L Alt','Space','R Alt','Fn','R Ctrl','Home','PgUp','PgDn','↑','←','↓','→'];
const usages=[41,...Array.from({length:12},(_,i)=>58+i),76,53,...Array.from({length:10},(_,i)=>30+i),45,46,42,43,
 ...Array.from('QWERTYUIOP',l=>l.charCodeAt(0)-61),47,48,49,57,...Array.from('ASDFGHJKL',l=>l.charCodeAt(0)-61),51,52,40,225,...Array.from('ZXCVBNM',l=>l.charCodeAt(0)-61),54,55,56,229,224,227,226,44,230,0,228,74,75,78,82,80,81,79];
const extra=new Map([[73,'Insert'],[77,'End'],[70,'Print Screen'],[71,'Scroll Lock'],[72,'Pause'],[100,'ISO < >'],[231,'R Win / ⌘'],[101,'Menu']]);
const nameFor=u=>labels[usages.indexOf(u)]||extra.get(u)||'HID '+u;
let view='clockView',map=null,changes=new Map(),animationFrames=[],animTimer,playing=false,decoding=false,sending=false;
const backups=new Map();
const channel=()=>AK.channel(device,controller.signal,log);
function chosenTime(){
 if(!$('manual').checked)return new Date();
 const input=$('customTime'),date=new Date(input.value);
 if(!input.value||!input.checkValidity()||isNaN(date)||date.getFullYear()<2000||date.getFullYear()>2099)throw Error('Fecha inválida');
 return date;
}
let rgbSnapshot=null;
const rgbEdits=new Set();
function resetEditors(){rgbSnapshot=null;rgbEdits.clear();$('unknownColor').hidden=true;$('rgbBytes').textContent='';map=null;changes.clear();paintMap()}
function renderEditors(){
 const locked=!device||busy;
 for(const id of ['readRgb','writeRgb','readKeys'])$(id).disabled=locked;
 $('writeKeys').disabled=locked||!map||!changes.size;
 $('stage').disabled=$('factory').disabled=busy||!map||offset()<0;
 $('undo').disabled=busy||!changes.size;
 $('restore').hidden=!map||!backups.has(map.cmd.write);
 $('restore').disabled=busy||!map||changes.size>0;
 for(const btn of document.querySelectorAll('#draft button'))btn.disabled=busy;
 $('layer').disabled=busy;
 $('upload').disabled=locked||!animationFrames.length||decoding;
 $('choose').disabled=$('fit').disabled=$('delay').disabled=decoding||busy;
 $('play').disabled=animationFrames.length<2;
 for(const control of document.querySelectorAll('#rgbView input,#rgbView select,#origin,#target,#manual,#customTime'))control.disabled=busy;
}
function refreshEditors(){
 const old=$('effect').selectedIndex;
 $('effect').replaceChildren(...effects[languages.indexOf(language)].split('|').map((n,i)=>new Option(n,i)));
 $('effect').options[20].disabled=true;
 $('effect').add(new Option(t('Personalizado por tecla'),128));
 $('effect').selectedIndex=old<0||old>21?1:old;
 $('play').textContent=t(playing?'Pausa':'Reproducir');
 paintMap();
}
function tab(id){
 view=id;
 for(const b of document.querySelectorAll('[data-view]')){
  const active=b.dataset.view===view;
  b.setAttribute('aria-pressed',String(active));$(b.dataset.view).hidden=!active;
 }
 $('board').classList.toggle('editing',view==='keysView');
 if(!busy&&hid)notice();
 if(view==='rgbView')previewRgb();
 if(view==='screenView'&&animationFrames.length>1)play(true);
 else play(false);
}
function rgbSettings(){
 return {mode:Number($('effect').value),brightness:+$('brightness').value,speed:+$('speed').value,direction:$('direction').selectedIndex,color:$('primary').value,secondary:$('secondary').value,rainbow:$('rainbow').checked};
}
let originalStops=[];
function previewRgb(){
 const cfg=rgbSettings();
 $('brightVal').textContent=cfg.brightness;$('speedVal').textContent=cfg.speed;
 const stops=[...document.querySelectorAll('#rgb stop')];
 if(!originalStops.length)originalStops=stops.map(el=>el.getAttribute('stop-color'));
 stops.forEach((s,i)=>s.setAttribute('stop-color',cfg.rainbow?originalStops[i]:cfg.mode>1&&i>=5?cfg.secondary:cfg.color));
 $('rgb').setAttribute('gradientTransform',['rotate(180 .5 .5)','rotate(90 .5 .5)','rotate(270 .5 .5)','rotate(0)'][cfg.direction]);
 $('board').classList.toggle('pulse',cfg.mode>1&&view==='rgbView');
 $('board').style.setProperty('--period',(2.4-0.39*cfg.speed)+'s');
 for(const el of document.querySelectorAll('.light'))el.style.opacity=cfg.mode?cfg.brightness/5:0;
}
function showRgb(data){
 const line='RX 0x13 · '+hex(data);
 $('rgbBytes').textContent=line;
 log(line);
 return AK.decodeRgb(data);
}
function displayRgb(data){
 const cfg=showRgb(data);
 $('effect').value=String(cfg.mode);
 rgbSnapshot=data.slice();
 rgbEdits.clear();
 $('unknownColor').hidden=AK.hasPalette(data);
 if(AK.hasPalette(data)){
  $('primary').value=cfg.color;
  $('secondary').value=cfg.secondary;
 }
 $('rainbow').checked=cfg.rainbow;
 $('rainbow').indeterminate=!AK.hasPalette(data);
 $('brightness').value=cfg.brightness??4;
 $('speed').value=cfg.speed??3;
 $('direction').selectedIndex=cfg.direction??0;
 previewRgb();
 return cfg;
}
async function readRgb(){
 const cfg=displayRgb(await channel().read(19));
 if(cfg.mode===20)notice('El teclado no acepta el modo 20 por USB. Elige otro efecto para aplicar cambios.');
 else if($('effect').selectedIndex<0)notice('Selecciona un efecto compatible');
 else notice(Object.values(cfg).includes(null)?'Lectura parcial. Revisa brillo, velocidad y dirección antes de aplicar.':'Iluminación leída');
}
async function writeRgb(){
 if($('effect').selectedIndex<0)throw Error('Selecciona un efecto compatible');
 if(rgbSettings().mode===20)throw Error('El teclado no acepta el modo 20 por USB. Elige otro efecto para aplicar cambios.');
 const io=channel();
 const before=await io.read(19);
 showRgb(before);
 if(rgbSnapshot&&!AK.equal(before,rgbSnapshot))throw Error('Configuración modificada. Vuelve a leer.');
 if(rgbSnapshot&&!rgbEdits.size&&rgbSettings().mode===before[0])return notice('Sin cambios de iluminación');
 const next=AK.prepareRgb(rgbSettings(),before,rgbSnapshot?rgbEdits:null);
 log('TX 0x23 · '+hex(next));
 await io.write(35,next,before,displayRgb);
 notice('Los datos USB coinciden. Comprueba las luces en el teclado.');
}
function offset(index=+$('origin').value){
 return map?AK.slot(map.base,usages[index]):-1;
}
const fmt=bytes=>bytes[0]===2&&!bytes[1]&&!bytes[3]?nameFor(bytes[2]):hex(bytes);
function paintMap(){
 const selected=+$('origin').value;
 for(const key of document.querySelectorAll('[data-key]')){
  const index=+key.dataset.key;
  key.classList.toggle('locked',!usages[index]||!!map&&offset(index)<0);
  key.classList.toggle('chosen',index===selected);
  key.classList.toggle('pending',changes.has(index));
 }
 const pos=offset();
 $('mapped').textContent=pos<0?(map?t('Sin identificar'):'—'):fmt(map.active.slice(pos,pos+4));
 $('draft').replaceChildren();
 for(const [index,entry] of changes){
  const button=document.createElement('button');
  button.textContent=labels[index]+' → '+fmt(entry)+' ×';
  button.disabled=busy;
  button.onclick=()=>{if(!busy){changes.delete(index);paintMap();renderEditors()}};
  $('draft').append(button);
 }
}
function selectKey(index){
 if(busy||!usages[index])return;
 $('origin').value=index;
 const pos=offset(index),entry=changes.get(index)||map?.active.slice(pos,pos+4);
 $('target').value=entry?.[0]===2&&nameFor(entry[2])&&!nameFor(entry[2]).startsWith('HID ')?entry[2]:usages[index];
 paintMap();renderEditors();
}
async function readKeys(){
 const fn=$('layer').selectedIndex===1,cmd=AK.matrix(fn),io=channel();
 const base=await io.read(31);
 const factory=fn?await io.read(cmd.factory):base;
 const active=await io.read(cmd.read);
 if(usages.filter(u=>AK.slot(base,u)>=0).length<20)throw Error('Mapa incompatible');
 map={cmd,base,factory,active,fn};changes.clear();
 selectKey(+$('origin').value);
 notice('Mapa leído');
}
function stage(factory){
 const index=+$('origin').value,pos=offset();
 if(pos<0||!map||busy)return;
 const data=factory?map.factory.slice(pos,pos+4):Uint8Array.of(2,0,+$('target').value,0);
 if(!factory&&!+ $('target').value)return;
 if(AK.equal(data,map.active.slice(pos,pos+4)))changes.delete(index);
 else changes.set(index,data);
 paintMap();renderEditors();
}
async function saveKeys(){
 if(!map||!changes.size)return;
 const current=map;
 const next=current.active.slice();
 for(const [index,action] of changes){
  const pos=offset(index);if(pos<0)throw Error('Mapa incompatible');
  next.set(action,pos);
 }
 const message=[t('¿Guardar estos cambios en el teclado?'),current.fn?'Fn':'Base',...Array.from(changes,([index,data])=>labels[index]+' → '+fmt(data))].join('\n');
 if(!confirm(message))return;
 const result=await channel().write(current.cmd.write,next,current.active);
 if(current!==map)return;
 backups.set(current.cmd.write,{before:current.active,after:result});
 current.active=result;changes.clear();paintMap();notice('Teclas verificadas');
}
async function restoreKeys(){
 const current=map,backup=backups.get(current.cmd.write);
 if(!backup||!AK.equal(current.active,backup.after))throw Error('Configuración modificada. Vuelve a leer.');
 if(!confirm(t('¿Recuperar el mapa anterior de esta capa?')))return;
 const result=await channel().write(current.cmd.write,backup.before,backup.after);
 if(map!==current)return;
 backups.delete(current.cmd.write);current.active=result;
 selectKey(+$('origin').value);notice('Teclas verificadas');
}
function play(start){
 clearTimeout(animTimer);
 playing=start&&animationFrames.length>1;
 $('play').textContent=t(playing?'Pausa':'Reproducir');
 let i=0;
 function step(){
  const item=animationFrames[i];if(!item)return;
  $('preview').getContext('2d').putImageData(item.image,0,0);
  i=(i+1)%animationFrames.length;
  if(playing)animTimer=setTimeout(step,+$('delay').value||item.duration);
 }
 if(start)step();
}
async function decode(){
 const file=$('file').files[0];if(!file||busy||decoding)return;
 play(false);animationFrames=[];decoding=true;renderEditors();notice();
 $('empty').hidden=false;$('filename').textContent='';$('progress').hidden=true;
 $('preview').getContext('2d').clearRect(0,0,128,128);
 let decoder;
 try{
  if(!['image/gif','image/png','image/webp','image/jpeg'].includes(file.type)||file.size>10000000)throw Error('Archivo inválido o demasiado grande');
  if(!window.ImageDecoder)throw Error('Usa Chromium para decodificar imágenes');
  decoder=new ImageDecoder({data:await file.arrayBuffer(),type:file.type,preferAnimation:true});
  await decoder.tracks.ready;
  const count=decoder.tracks.selectedTrack.frameCount;
  if(!count||count>255)throw Error('Se admiten de 1 a 255 fotogramas');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const result=[];
  for(let i=0;i<count;i++){
   const {image}=await decoder.decode({frameIndex:i});
   try{
    const w=image.displayWidth,h=image.displayHeight;
    if(w*h>20000000||w*h*count>220000000)throw Error('Archivo inválido o demasiado grande');
    const scale=128/($('fit').selectedIndex?Math.max(w,h):Math.min(w,h));
    ctx.fillStyle='#000';ctx.fillRect(0,0,128,128);
    ctx.drawImage(image,(128-w*scale)/2,(128-h*scale)/2,w*scale,h*scale);
    const frame=ctx.getImageData(0,0,128,128);
    result.push({image:frame,pixels:frame.data,duration:Math.min(1275,Math.max(5,Math.round((image.duration||100000)/1000)))});
   }finally{image.close()}
  }
  animationFrames=result;$('empty').hidden=true;$('filename').textContent=file.name+' · ×'+animationFrames.length;
  play(true);if(view!=='screenView')play(false);
 }catch(e){notice(translations.has(e.message)?e.message:'Archivo inválido o demasiado grande')}
 finally{decoder?.close();decoding=false;renderEditors()}
}
async function sendMedia(){
 const control=device,signal=controller.signal;
 if(!animationFrames.length||!control)return;
 const list=await hid.requestDevice({filters:[{...filter,usagePage:0xff67}]});
 if(!list.length)return;
 const displays=list.filter(AK.tft),authorized=await hid.getDevices();
 if(displays.length!==1||authorized.filter(compatible).length!==1||authorized.filter(AK.tft).length!==1||control!==device)throw Error('Pantalla incompatible');
 const display=displays[0],info=await channel().read(16);
 const max=info[22]|info[23]<<8;
 if(!max||max===65535)throw Error('Capacidad desconocida');
 if(animationFrames.length>max)throw Error(t('Límite de fotogramas')+' · '+max);
 if(!confirm(t('Se sustituirá la animación guardada. No desconectes el cable. ¿Continuar?')+'\n'+$('filename').textContent))return;
 const payload=AK.encode(animationFrames,+$('delay').value);
 const needsOpen=!display.opened;
 if(needsOpen)await display.open();
 sending=true;
 try{
  $('progress').value=0;$('progress').hidden=false;
  log('TFT · '+animationFrames.length+' × 128 × 128');
  const ack=await AK.upload(display,payload,signal,(i,n)=>{$('progress').value=i/n});
  notice(ack?'Bloques confirmados. Comprueba la pantalla.':'Envío sin confirmación. Comprueba la pantalla con Fn + Delete.');
 }finally{sending=false;if(needsOpen&&display.opened)await display.close()}
}
function initEditors(){
 for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>tab(button.dataset.view);
 $('manual').onchange=()=>{
  const now=new Date();
  if(!$('customTime').value)$('customTime').value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,19);
  $('customTime').hidden=!$('manual').checked;
  $('auto').disabled=!hid||$('manual').checked;
  document.querySelector('.source').hidden=$('manual').checked;tick();
 };
 $('customTime').oninput=tick;
 $('rgbView').oninput=({target})=>{
  rgbEdits.add(target.id);
  if(['primary','secondary','rainbow'].includes(target.id)){
   $('rainbow').indeterminate=false;
   if(target.id!=='rainbow')$('rainbow').checked=false;
   rgbEdits.add('rainbow');
  }
  previewRgb();
 };
 $('readRgb').onclick=()=>run(readRgb);$('writeRgb').onclick=()=>run(writeRgb);
 labels.forEach((name,i)=>{
  if(!usages[i])return;
  $('origin').add(new Option(name,i));$('target').add(new Option(name,usages[i]));
 });
 for(const [u,label] of extra)$('target').add(new Option(label,u));
 $('board').onclick=e=>{
  const key=e.target.closest('[data-key]');
  if(view==='keysView'&&key)selectKey(+key.dataset.key);
 };
 $('origin').onchange=()=>selectKey(+$('origin').value);
 $('layer').onchange=()=>{
  if(changes.size&&!confirm(t('¿Descartar cambios pendientes?'))){$('layer').selectedIndex=+map.fn;return}
  resetEditors();renderEditors();
 };
 $('readKeys').onclick=()=>{if(!changes.size||confirm(t('¿Descartar cambios pendientes?')))run(readKeys)};
 $('factory').onclick=()=>stage(true);$('stage').onclick=()=>stage(false);
 $('undo').onclick=()=>{changes.clear();selectKey(+$('origin').value)};
 $('writeKeys').onclick=()=>run(saveKeys);
 $('restore').onclick=()=>run(restoreKeys);
 $('choose').onclick=()=>$('file').click();$('file').onchange=decode;$('fit').onchange=decode;
 $('play').onclick=()=>play(!playing);
 $('upload').onclick=()=>run(sendMedia);
 window.addEventListener('beforeunload',event=>{if(sending){event.preventDefault();event.returnValue=true}});
 refreshEditors();tab('clockView');
}
