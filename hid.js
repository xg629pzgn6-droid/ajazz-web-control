// AK820 Pro FF68, comando 52. Referencia: wsclx/ak820pro-modder, docs/PROTOCOL.md
const filter = {vendorId:0x0c45, productId:0x800a, usagePage:0xff68, usage:0x61};
function compatible(d) {
  return d.vendorId===filter.vendorId && d.productId===filter.productId &&
    d.collections.some(c=> c.usagePage===filter.usagePage && c.usage===filter.usage &&
      c.outputReports.some(r=>r.reportId===0 &&
        r.items.reduce((bits,i)=>bits+i.reportSize*i.reportCount,0)===512));
}
function packet(date) {
  const b=new Uint8Array(64);
  b.set([170,52,10,0,0,0,1,0,90,1,90,date.getFullYear()%100,date.getMonth()+1,
    date.getDate(),date.getHours(),date.getMinutes(),date.getSeconds(),date.getDay()]);
  return b;
}
function hex(bytes){return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join(' ').toUpperCase()}
async function sync(d,log,signal,date=new Date()) {
  if(!compatible(d)||!d.opened||signal.aborted) throw Error('Comprueba la conexión USB.');
  const bytes=packet(date);
  let handler,timer,abort;
  const reply=new Promise((resolve,reject)=>{
    handler=e=>{
      const v=e.data;
      if(e.reportId!==0||v.byteLength<18||v.getUint8(0)!==85||v.getUint8(1)!==52)return;
      const data=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
      log('RX  '+hex(data.slice(0,18)));
      if(bytes.slice(2,18).every((n,i)=>data[i+2]===n))resolve();
    };
    abort=()=>reject(Error('Teclado desconectado.'));
    signal.addEventListener('abort',abort);
    d.addEventListener('inputreport',handler);
    timer=setTimeout(()=>reject(Error('Sin confirmación USB. Comprueba la pantalla del teclado.')),2000);
  });
  try {
    log('TX  '+hex(bytes.slice(0,18)));
    await Promise.race([Promise.all([reply,d.sendReport(0,bytes)]),reply]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort',abort);
    d.removeEventListener('inputreport',handler);
  }
}
if(typeof module!=='undefined')module.exports={packet,compatible,sync,hex};
