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
