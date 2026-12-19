const {packet,compatible,sync,hex}=require('./hid.js');
const assert=require('node:assert/strict');
const test=require('node:test');
test('Paquete de la prueba física en macOS',()=>{
 const b=packet(new Date(2026,11,16,14,33,53));
 assert.equal(hex(b.slice(0,18)),'AA 34 0A 00 00 00 01 00 5A 01 5A 1A 0C 10 0E 21 35 03');
 assert.equal(b.length,64); assert.ok(b.slice(18).every(x=>!x));
});
const d=Object.assign(new EventTarget(),{opened:true,vendorId:3141,productId:32778,collections:[{usagePage:65384,usage:97,outputReports:[{reportId:0,items:[{reportSize:8,reportCount:64}]}]}]});
test('Rechaza otras revisiones',()=>{assert.ok(compatible(d));assert.ok(!compatible({...d,productId:32777}));assert.ok(!compatible({...d,collections:[]}))});
test('Respuesta y desconexión',async()=>{
 const ac=new AbortController();
 d.sendReport=async (id,b)=>{
  assert.equal(id,0);const data=new DataView(b.slice().buffer);data.setUint8(0,85);
  d.dispatchEvent(Object.assign(new Event('inputreport'),{data,reportId:0}));
 };
 await sync(d,()=>{},ac.signal);
 d.sendReport=async()=>ac.abort();
 await assert.rejects(sync(d,()=>{},ac.signal),/desconectado/);
});
test('Teclado vectorial sin fotos con reloj y fecha',()=>{
 const board={}; require('./keyboard.js')(board);
 assert.match(board.innerHTML,/id="lcd"/);
 assert.match(board.innerHTML,/id="lcdDate"/);
 assert.doesNotMatch(board.innerHTML,/<image|<img|\.webp|\.jpg/);
});
test('Las métricas solo se cargan en Vercel, sin acceso al dispositivo',()=>{
 const script=require('node:fs').readFileSync('index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 const run=url=>{
  const paths=[];
  require('node:vm').runInNewContext(script,{location:new URL(url),window:{},document:{createElement:()=>({}),head:{appendChild:s=>paths.push(s.src)}}});
  return paths;
 };
 assert.deepEqual(run('file:///index.html'),[]);
 assert.deepEqual(run('https://ajazz-ak820pro.vercel.app'),['/_vercel/insights/script.js','/_vercel/speed-insights/script.js']);
});
const {resolveLanguage,translations}=require('./i18n.js');
test('Idiomas regionales, prioridad, elección manual y alternativa',()=>{
 for(const [prefs,result] of [[['fr-CA','es'],'fr'],[['es-MX'],'es'],[['de','en-UK'],'en'],[['ja','fr-FR'],'fr'],[['ru'],'en'],[[],'en']]){
 assert.equal(resolveLanguage('auto',prefs),result);
 assert.equal(resolveLanguage('es',prefs),'es');
 }
 for(const values of translations.values())assert.ok(values.length===3&&values.every(Boolean));
});
const ak=require('./protocol.js');
test('RGB: 20 efectos y límites de brillo y velocidad',()=>{
 const settings={mode:1,color:'#ffe367',secondary:'#ff0080',brightness:4,speed:5,direction:2,rainbow:false};
 const rgb=ak.rgb(settings);
 assert.deepEqual([...rgb],[1,255,227,103,255,255,0,128,0,4,5,2,0,0,170,85]);
 assert.deepEqual([...ak.frame(35,0,rgb).slice(0,8)],[170,35,16,0,0,0,1,0]);
 for(let mode=0;mode<20;mode++)assert.equal(ak.rgb({...settings,mode})[0],mode);
 assert.throws(()=>ak.rgb({...settings,speed:6}));
});
test('Mapa de fábrica: no adivina posiciones vacías ni duplicadas',()=>{
 const table=new Uint8Array(512);
 assert.equal(ak.slot(table,4),-1);
 table.set([2,0,4,0],96);assert.equal(ak.slot(table,4),96);
 table.set([2,0,4,0],360);assert.equal(ak.slot(table,4),-1);
 assert.equal(ak.slot(table,0),-1);
});
function virtual(){
 const memory={18:new Uint8Array(512),19:new Uint8Array(16),22:new Uint8Array(512)};
 const reports=[];
 const d=Object.assign(new EventTarget(),{opened:true,async sendReport(id,b){
  reports.push(b);
  const reply=b.slice();reply[0]=85;
  const c=b[1],addr=b[3]+256*b[4];
  if(c>=34)memory[c-16].set(b.slice(8,8+b[2]),addr);
  else reply.set(memory[c].slice(addr,addr+b[2]),8);
  queueMicrotask(()=>this.dispatchEvent(Object.assign(new Event('inputreport'),{reportId:id,data:new DataView(reply.buffer)})));
 }});
 return {memory,reports,d,io:ak.channel(d,new AbortController().signal,()=>{})};
}
test('Base y Fn: 10 bloques por capa, último parcial, lectura de verificación y conservación de datos',async()=>{
 for(const fn of [false,true]){
  const {io,memory,reports}=virtual(),cmd=ak.matrix(fn);
  memory[cmd.read].set([6,3,7,9],64);
  const first=await io.read(cmd.read),next=first.slice();
  next.set([2,0,226,0],508);
  assert.deepEqual(await io.write(cmd.write,next,first),next);
  const writes=reports.filter(r=>r[1]===cmd.write);
  assert.equal(writes.length,10);
  assert.deepEqual([...writes.at(-1).slice(0,8)],[170,cmd.write,8,248,1,0,1,0]);
  assert.deepEqual([...memory[cmd.read].slice(64,68)],[6,3,7,9]);
  await assert.rejects(io.write(cmd.write,next,first),/modificada/);
  assert.equal(reports.filter(r=>r[1]===cmd.write).length,10);
 }
});
test('TFT: cabecera, duración, RGB565, bloques FF67 y respuesta 0x41',async()=>{
 const pixels=new Uint8Array(65536);pixels.set([255,0,0,255,0,255,0,255,0,0,255,255]);
 const data=ak.encode([{pixels,duration:100},{pixels,duration:150}]);
 assert.deepEqual([...data.slice(0,4)],[2,20,0,255]);
 assert.deepEqual([...data.slice(256,262)],[0,248,224,7,31,0]);
 const blocks=[...ak.chunks(data)];
 assert.equal(blocks.length,17);
 assert.deepEqual([...blocks[0].slice(0,8)],[170,80,0,0,17,0,80,6]);
 assert.equal(blocks.at(-1)[2],16);
 const display=Object.assign(new EventTarget(),{vendorId:3141,productId:32778,opened:true,collections:[{usagePage:65383,usage:97,outputReports:[{reportId:0,items:[{reportSize:8,reportCount:4104}]}]}],async sendReport(id,b){
  assert.equal(b.length,4104);
  this.dispatchEvent(Object.assign(new Event('inputreport'),{reportId:id,data:new DataView(Uint8Array.of(85,65).buffer)}));
 }});
 let transferred=0;
 assert.equal(await ak.upload(display,data,new AbortController().signal,i=>transferred=i),true);
 assert.equal(transferred,17);
 assert.ok(!ak.tft(d));
});
test('Fecha manual en domingo y fin de año',()=>{
 assert.deepEqual([...packet(new Date(2028,11,31,23,59,59)).slice(11,18)],[28,12,31,23,59,59,0]);
});
test('Interfaz gráfica: 81 teclas en el mismo orden que sus códigos',()=>{
 const source=require('fs').readFileSync('v2.js','utf8');
 const {labels,usages}=require('node:vm').runInNewContext(source+';({labels,usages})');
 const board={};require('./keyboard.js')(board);
 const keys=[...board.innerHTML.matchAll(/data-key="(\d+)"/g)];
 assert.equal(keys.length,81);assert.equal(labels.length,81);assert.equal(usages.length,81);
 for(const [name,value] of [['L Alt',226],['R Alt',230],['Enter',40],['Space',44],['Fn',0],['↑',82]])assert.equal(usages[labels.indexOf(name)],value);
});
test('Desconexión de la pantalla detiene la transferencia',async()=>{
 const signal=new AbortController();
 const display=Object.assign(new EventTarget(),{opened:true,vendorId:3141,productId:32778,collections:[{usagePage:65383,usage:97,outputReports:[{reportId:0,items:[{reportSize:8,reportCount:4104}]}]}],sendReport:async()=>signal.abort()});
 await assert.rejects(ak.upload(display,new Uint8Array(33024),signal.signal,()=>{}),/desconectado/);
});
test('Una respuesta de otra posición no se acepta para la lectura',async()=>{
 const {d,io}=virtual();
 let sent=0;
 d.sendReport=async(id,b)=>{
  const reply=b.slice();reply[0]=85;reply[3]=56;reply[8]=42;
  const post=()=>d.dispatchEvent(Object.assign(new Event('inputreport'),{reportId:id,data:new DataView(reply.buffer)}));
  post();reply[3]=0;reply[8]=1;post();sent++;
 };
 assert.equal((await io.read(19))[0],1);assert.equal(sent,1);
});
test('RGB: modo personalizado y parámetros de lectura fuera de escala',()=>{
 const raw=Uint8Array.of(128,1,2,3,255,4,5,6,1,4,5,2,0,0,170,85);
 assert.deepEqual(ak.rgb(ak.decodeRgb(raw)),raw);
 raw.set([255,8,7,0,0,0,0],9);
 const cfg=ak.decodeRgb(raw);
 assert.equal(cfg.color,'#010203');
 assert.deepEqual([cfg.brightness,cfg.speed,cfg.direction],[null,null,null]);
 assert.throws(()=>ak.rgb(cfg));
 assert.throws(()=>ak.rgb({...ak.decodeRgb(Uint8Array.from({length:16},()=>1)),mode:81}));
 for(const b of [new Uint8Array(16),new Uint8Array(16).fill(255),raw.slice(1)])assert.throws(()=>ak.decodeRgb(b));
});
test('AK820 USB: lectura 0x14, verificación sin marcadores SET y rechazo de brillo incorrecto',async()=>{
 const {io,memory,d}=virtual();
 const raw=Uint8Array.of(0x14,0,0,0,0,0,0,0,0,5,2,0,0,0,0,0);
 memory[19].set(raw);
 const cfg=ak.decodeRgb(await io.read(19));
 assert.deepEqual([cfg.mode,cfg.brightness,cfg.speed,cfg.direction],[20,5,2,0]);
 const send=d.sendReport.bind(d);
 d.sendReport=async(id,b)=>{
  await send(id,b);
  if(b[1]===35)for(const i of [4,14,15])memory[19][i]=0;
 };
 assert.throws(()=>ak.rgb(cfg));
 cfg.mode=2;
 const normal=raw.slice();normal[0]=2;
 assert.deepEqual(await io.write(35,ak.rgb(cfg),raw),normal);
 d.sendReport=async(id,b)=>{await send(id,b);if(b[1]===35)memory[19][9]=1};
 await assert.rejects(io.write(35,ak.rgb(cfg),normal),/no coincide/);
 assert.throws(()=>ak.rgb({...cfg,mode:21}));
});
test('AK820 800A: Fn + derecha cambia las luces sin informar del color',()=>{
 const raw=Uint8Array.of(4,0,0,0,0,0,0,0,0,5,2,0,0,0,0,0);
 const cfg=ak.decodeRgb(raw);
 assert.equal(ak.hasPalette(raw),false);
 assert.throws(()=>ak.prepareRgb({...cfg,brightness:3},raw,new Set(['brightness'])),/color principal/);
 const cyan=ak.prepareRgb({...cfg,mode:1,color:'#00ffff'},raw,new Set(['primary','rainbow','effect']));
 assert.deepEqual([...cyan],[1,0,255,255,255,0,0,0,0,5,2,0,0,0,170,85]);
 assert.equal(ak.prepareRgb({...cfg,rainbow:true},raw,new Set(['rainbow']))[8],1);
});
test('RGB: conservar colorMode y subtipo al ajustar el brillo',()=>{
 const raw=Uint8Array.of(4,30,40,50,255,60,70,80,3,5,2,0,2,0,170,85);
 const next=ak.prepareRgb({...ak.decodeRgb(raw),brightness:4},raw,new Set(['brightness']));
 assert.deepEqual(next,raw.map((v,i)=>i===9?4:v));
});
