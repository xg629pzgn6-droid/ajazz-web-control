'use strict';
const $=id=>document.getElementById(id);
function draw(){
 const board=$('board');
 function row(x,y,keys) {
   for(const k of keys){
     const [label,w=80,kind='']=typeof k==='string'?[k]:k;
     const key=document.createElement('div');
     key.className='key '+kind+(label.length>1&& !label.includes('\n')?' small':'');
     key.style.cssText='left:'+x/13.64+'%;top:'+y/5.64+'%;width:'+(w-5)/13.64+'%;height:13.33%';
     const cap=document.createElement('span');cap.textContent=label;
     key.append(cap);board.append(key);x+=w;
     if(label==='F'||label==='J')key.classList.add('homekey');
     if(label.includes('Tab'))key.classList.add('tabkey');
     if(['↑','↓','←','→'].includes(label))key.classList.add('arrow');
     if(label.length===1&&/[A-Z]/.test(label))key.classList.add('letter');
   }
 }
 const m=(label,w=80)=>[label,w,'mod'];
 row(29,29,[['Esc',80,'accent']]);
 for(let i=0;i<3;i++)row(130+i*337,29,Array.from({length:4},(_,j)=>['F'+(1+4*i+j),80,i===1?'mod':'']));
 row(1142,29,[m('Delete')]);
 row(29,127,['~\n`','!\n1','@\n2','#\n3','$\n4','%\n5','^\n6','&\n7','*\n8','(\n9',')\n0','_\n-','+\n=',m('← Backspace',150)]);
 row(29,207,[m('⇤\nTab\n⇥',120),...'QWERTYUIOP','{\n[','}\n]',['|\n\\',110]]);
 row(29,287,[m('Caps Lock',140),...'ASDFGHJKL',':\n;','"\n\'',['↵ Enter',170,'accent']]);
 row(29,367,[m('⇧ Shift',180),...'ZXCVBNM','<\n,','>\n.','?\n/',m('⇧ Shift',130)]);
 row(29,447,[m('Ctrl',100),m('Win',100),m('Alt',100),['',495,'accent'],m('Alt'),m('Fn'),m('Ctrl')]);
 ['Home','PgUp','PgDn'].forEach((v,i)=>row(1256,127+80*i,[m(v)]));
 row(1156,383,[m('↑')]);row(1076,463,[m('←'),m('↓'),m('→')]);
 board.insertAdjacentHTML('beforeend','<div class="dial"></div><div class="led">•\nC\n\n•\nW\n\n•\nB</div><div class="screen" id="lcd"></div>');
}
draw();
// Original de 1600 × 1600. Encuadre de la carcasa en (122,515)–(1486,1080).
const photo=new Image();
photo.alt='Ajazz AK820 Pro con teclas crema, gris y amarillo';
photo.onload=()=>{
 const board=$('board');
 const lcd=$('lcd');
 board.replaceChildren(photo,lcd);
 board.classList.add('photo');
};
if ($('board').dataset.photo) photo.src=$('board').dataset.photo;
function tick(){
 const now=new Date(),time=now.toTimeString().slice(0,8);
 $('hm').textContent=time.slice(0,5);$('ss').textContent=time.slice(5);
 $('lcd').textContent=time;
 $('date').textContent=now.toLocaleDateString('es-ES',{dateStyle:'full'});
 $('zone').textContent=Intl.DateTimeFormat().resolvedOptions().timeZone;
}
tick();setInterval(tick,1000);
const hid=navigator.hid;
let device=null,controller,busy=false,paused=false;
function log(message){
 const out=$('output');
 out.textContent=(out.textContent+new Date().toTimeString().slice(0,8)+'  '+message+'\n').split('\n').slice(-80).join('\n');
 out.scrollTop=out.scrollHeight;
}
function notice(msg=''){
 $('notice').hidden=!msg;$('notice').textContent=msg;if(msg)log(msg);
}
function render(){
 $('connect').disabled=!hid||busy;
 $('connect').querySelector('span').textContent=device?'Desconectar':'Conectar teclado';
 $('connect').classList.toggle('secondary',!!device);

 $('status').textContent=device?'Conectado':'Desconectado';
 $('status').classList.toggle('on',!!device);
 $('product').textContent=device?.productName||'Sin conectar';
 $('sync').disabled=!device||busy;
}
async function run(action){
 if(busy)return;
 busy=true;render();notice();
 try{await action()}catch(e){notice(e.name==='NotAllowedError'?'Acceso denegado. Revisa los permisos USB del navegador.':e.message)}
 finally{busy=false;render()}
}
async function send(){
 await sync(device,log,controller.signal);
 $('last').textContent=new Date().toTimeString().slice(0,8);
 notice('El teclado respondió al envío. Comprueba la hora en su pantalla.');
}
async function attach(d){
 if(!compatible(d))throw Error('Interfaz incompatible. Se necesita FF68 con salida de 64 bytes.');
 if(!d.opened)await d.open();
 controller=new AbortController();device=d;
 log('AK820 conectado · 0C45:800A · FF68');render();
 if($('auto').checked)await send();
}
function reset(){
 controller?.abort();device=null;$('last').textContent='—';render();
}
$('connect').onclick=()=>run(async()=>{
 if(device){paused=true;await device.close();reset();log('Sesión cerrada.');return}
 const list=await hid.requestDevice({filters:[filter]});
 if(!list.length){notice('Sin selección. Usa el modo USB con un cable de datos. Consulta Ayuda si el teclado no aparece.');return}
 const matches=list.filter(compatible);
 if(matches.length!==1)throw Error('Selecciona un único AK820 Pro con interfaz FF68.');
 paused=false;await attach(matches[0]);
});
$('sync').onclick=()=>run(send);
async function reconnect(){
 if(!$('auto').checked||device||paused||busy)return;
 await run(async()=>{
  const devices=(await hid.getDevices()).filter(compatible);
  if(devices.length===1)await attach(devices[0]);
  else if(devices.length>1)notice('Selecciona manualmente un teclado.');
 });
}
$('support').textContent=hid?'Disponible':'No disponible';
$('support').classList.toggle('on',!!hid);
$('auto').disabled=!hid;
try{$('auto').checked=!!hid&&localStorage.getItem('ak820.auto')==='1'}catch{}
$('auto').onchange=()=>{
 try{localStorage.setItem('ak820.auto',$('auto').checked?'1':'0')}catch{}
 log('Sincronización automática '+($('auto').checked?'activada':'desactivada'));
 if(hid)reconnect();
};
if(hid){
 log('WebHID disponible. Esperando conexión USB.');
 hid.addEventListener('disconnect',e=>{if(device===e.device){reset();notice('Cable USB desconectado.')}});
 hid.addEventListener('connect',e=>{if(compatible(e.device))reconnect()});
 reconnect();
}else notice('Abre la web en Chrome, Chromium o Edge de escritorio con WebHID habilitado.');
render();
function show(history){
 $('instructions').hidden=history;$('history').hidden=!history;
 $('copy').textContent='Copiar registro';$('dialog').showModal();
}
$('guide').onclick=()=>show(false);$('logs').onclick=()=>show(true);
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('output').textContent);$('copy').textContent='Copiado'}
 catch{window.getSelection().selectAllChildren($('output'));$('copy').textContent='Usa ⌘C o Ctrl+C'}
};
