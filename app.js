'use strict';
const $=id=>document.getElementById(id);
prepareLanguage();
drawKeyboard($('board'));
function tick(){
 const now=new Date(),time=now.toTimeString().slice(0,8);
 const shown=$('manual').checked&&$('customTime').value?new Date($('customTime').value):now;
 const clock=shown.toTimeString().slice(0,8);
 $('hm').textContent=clock.slice(0,5);$('ss').textContent=clock.slice(5);
 $('lcd').textContent=clock;
 $('lcdDate').textContent=shown.toLocaleDateString(language,{day:'2-digit',month:'2-digit'});
 $('date').textContent=shown.toLocaleDateString(language,{dateStyle:'full'});
 $('zone').textContent=Intl.DateTimeFormat().resolvedOptions().timeZone;
}
tick();setInterval(tick,1000);
const hid=navigator.hid;
let device=null,controller,busy=false,paused=false;
let currentNotice='';
const entries=[];
function drawLog(){
 const out=$('output');
 out.textContent=entries.map(([time,msg])=>time+'  '+t(msg)).join('\n');
 out.scrollTop=out.scrollHeight;
}
function log(message){
 entries.push([new Date().toTimeString().slice(0,8),message]);
 if(entries.length>80)entries.shift();
 drawLog();
}
function notice(msg=''){
 $('notice').hidden=!msg;currentNotice=msg;$('notice').textContent=t(msg);if(msg)log(msg);
}
function render(){
 $('support').textContent=t(hid?'Disponible':'No disponible');
 $('connect').disabled=!hid||busy;
 $('connect').querySelector('span').textContent=t(device?'Desconectar':'Conectar teclado');
 $('connect').classList.toggle('secondary',!!device);

 $('status').textContent=t(device?'Conectado':'Desconectado');
 $('status').classList.toggle('on',!!device);
 $('product').textContent=device?.productName||t('Sin conectar');
 $('sync').disabled=!device||busy;
 renderEditors();
}
async function run(action){
 if(busy)return;
 busy=true;render();notice();
 try{await action()}catch(e){notice(e.name==='NotAllowedError'?'Acceso denegado. Revisa los permisos USB del navegador.':e.message)}
 finally{busy=false;render()}
}
async function send(date=new Date()){
 await sync(device,log,controller.signal,date);
 $('last').textContent=new Date().toTimeString().slice(0,8);
 notice('El teclado respondió al envío. Comprueba la hora en su pantalla.');
}
async function attach(d){
 if(!compatible(d))throw Error('Interfaz incompatible. Se necesita FF68 con salida de 64 bytes.');
 if(!d.opened)await d.open();
 controller=new AbortController();device=d;
 log('AK820 conectado · 0C45:800A · FF68');render();
 if($('auto').checked&&!$('manual').checked)await send();
}
function reset(){
 resetEditors();backups.clear();controller?.abort();device=null;$('last').textContent='—';render();
}
$('connect').onclick=()=>run(async()=>{
 if(device){paused=true;await device.close();reset();log('Sesión cerrada.');return}
 const list=await hid.requestDevice({filters:[filter]});
 if(!list.length){notice('Sin selección. Usa el modo USB con un cable de datos. Consulta Ayuda si el teclado no aparece.');return}
 const matches=list.filter(compatible);
 if(matches.length!==1)throw Error('Selecciona un único AK820 Pro con interfaz FF68.');
 paused=false;await attach(matches[0]);
});
$('sync').onclick=()=>run(()=>send(chosenTime()));
async function reconnect(){
 if($('manual').checked||!$('auto').checked||device||paused||busy)return;
 await run(async()=>{
  const devices=(await hid.getDevices()).filter(compatible);
  if(devices.length===1)await attach(devices[0]);
  else if(devices.length>1)notice('Selecciona manualmente un teclado.');
 });
}

$('support').classList.toggle('on',!!hid);
$('auto').disabled=!hid;
try{$('auto').checked=!!hid&&localStorage.getItem('ak820.auto')==='1'}catch{}
$('auto').onchange=()=>{
 try{localStorage.setItem('ak820.auto',$('auto').checked?'1':'0')}catch{}
 log('Sincronización automática '+($('auto').checked?'activada':'desactivada'));
 if(hid)reconnect();
};
initEditors();
if(hid){
 log('WebHID disponible. Esperando conexión USB.');
 hid.addEventListener('disconnect',e=>{if(device===e.device){reset();notice('Cable USB desconectado.')}});
 hid.addEventListener('connect',e=>{if(compatible(e.device))reconnect()});
 reconnect();
}else notice('Abre la web en Chrome, Chromium o Edge de escritorio con WebHID habilitado.');
render();
function show(history){
 $('instructions').hidden=history;$('history').hidden=!history;
 $('copy').textContent=t('Copiar registro');$('dialog').showModal();
}
$('guide').onclick=()=>show(false);$('logs').onclick=()=>show(true);
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('output').textContent);$('copy').textContent=t('Copiado')}
 catch{window.getSelection().selectAllChildren($('output'));$('copy').textContent=t('Usa ⌘C o Ctrl+C')}
};
