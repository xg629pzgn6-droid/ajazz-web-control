'use strict';
// Todas las posiciones se expresan en las coordenadas del dibujo, con un paso de 80 unidades.
function drawKeyboard(board) {
 const colors={
  ivory:['#e5e4d7','#d1d1c4','#a3a18a','#696953','#ceccad'],
  grey:['#959894','#7c817e','#505551','#262827','#50524f'],
  gold:['#fff078','#ffe15b','#dfba12','#98740b','#f4ce1c']
 };
 const gradient=(id,stops,vertical=false)=>`<linearGradient id="${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const rgb=['#e7bf46','#ff8229','#fc3431','#ff1436','#fc40a2','#cc41fb','#674cfb','#3e7dff','#3eddef','#48f0bc'];
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1364 565" aria-hidden="true"><defs>
 ${gradient('case',['#323333','#202121','#393b3b','#282929','#363738'])}
 ${gradient('rgb',rgb)}
 ${gradient('rim',['#454647','#bcbdbf','#666','#dededa','#393b3c'])}
 ${Object.entries(colors).map(([id,c])=>gradient(id,c.slice(0,2),true)+gradient(id+'side',[c[3],c[2],c[4],c[2],c[3]])).join('')}
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
 <filter id="glow" x="-10%" y="-100%" width="120%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
 <filter id="shadow" x="-25%" y="-25%" width="150%" height="155%"><feDropShadow dx="-2" dy="3" stdDeviation="3" flood-opacity=".82"/></filter>
 </defs>
 ${rect(1,1,1361,562,7,'url(#case)')}
 <rect x="2" y="2" width="1359" height="560" rx="7" filter="url(#grain)" opacity=".21"/>
 <g fill="#090a0a" stroke="#484a49" stroke-width="2">
 <path d="M24 124H1222V373H1143V450H1063V527H25Z"/>
 <path d="M1073 462H1152V381H1240V460H1319V546H1073Z"/>
 ${[[24,87],[124,325],[463,324],[800,325],[1139,86]].map(([x,w])=>rect(x,25,w,87,4,'#080909')).join('')}
 ${rect(1250,125,89,247,4,'#080909')}${rect(1249,375,89,82,5,'#080909')}</g>`;
 function light(x,y,w,color){
  s+=`<g class="light" transform="translate(${x} ${y})">${rect(0,0,w,3,1,color)}<rect y="-3" width="${w}" height="8" filter="url(#glow)" opacity=".88" fill="${color}"/></g>`;
 }
 for(const [x,y,w] of [[129,107,318],[468,107,314],[804,107,316],[30,204,1184],[30,284,1184],[30,364,1184],[30,444,1105],[30,522,1020]])light(x,y,w,'url(#rgb)');
 for(const y of [108,207,287,367])light(y===108?1144:1256,y,76,'#40cfc1');
 light(1159,462,72,'#3abbf0');light(1080,542,228,'#40a7ce');
 let keyIndex=0;
 function key(x,y,unit,label,tone){
  const w=unit-4,h=76,c=colors[tone];
  const dx=x<190?9:x>1120?21:13;
  const f=w-26;
  s+=`<g data-key="${keyIndex++}" transform="translate(${x} ${y})">
  ${rect(0,0,w,h,3,'url(#'+tone+'side)')}
  <path d="M1 75L${dx+2} 57H${dx+f-2}L${w-1} 75Z" fill="${c[2]}"/>
  <path d="M0 1L${dx} 5H${dx+f}L${w} 1Z" fill="${c[4]}"/>
  <path d="M${w} 1L${dx+f} 5V58L${w} 75Z" fill="${c[3]}" opacity=".35"/>
  <rect x="${dx}" y="2" rx="5" width="${f}" height="59" stroke="#fff" stroke-opacity=".18" fill="url(#${tone})"/>`;
  const text=(x,y,size,str,weight=600)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}">${str}</text>`;
  const a=dx+6;
  if(label==='Shift')s+=`<path transform="translate(${a+4} 16)" stroke="#272a29" fill="none" stroke-width="2.6" d="M0 14L13 0 26 14H20V27H6V14Z"/>`+text(a+37,36,14,label);
  else if(label==='Tab')s+=text(a+5,18,19,'⇤')+text(a+5,37,14,label)+text(a+5,55,19,'⇥');
  else if(label==='Enter')s+=`<path transform="translate(${a+6} 29)" d="M0 7L12 1V5H29V0H32V9H12V13Z"/>`+text(a+44,39,14,label);
  else if(Array.isArray(label))s+=text(a,25,19,label[0])+text(a,51,18,label[1]);
  else if(label.length===1)s+=text(a,27,24,label);
  else s+=text(a,37,label==='Delete'?13:14,label,tone==='gold'?700:500);
  if(label==='F'||label==='J')s+=rect(dx+18,54,14,2,1,'#bdbcae');
  s+='</g>';
 }
 const g=(v,w=80)=>[v,w,'grey'], gold=(v,w=80)=>[v,w,'gold'];
 function row(x,y,items){
  for(const item of items){
   const [label,w=80,tone='ivory']=typeof item==='string'?[item]:item;
   key(x,y,w,label,tone);x+=w;
  }
 }
 row(29,30,[gold('Esc')]);
 [130,467,805].forEach((x,i)=>row(x,30,Array.from({length:4},(_,j)=>['F'+(1+4*i+j),80,i===1?'grey':'ivory'])));
 row(1143,31,[g('Delete')]);
 const pair=(upper,lower,w=80)=>[[upper,lower],w];
 row(29,128,[pair('~','&#96;'),...Array.from('!@#$%^&*()_+',(v,i)=>pair(v==='&'?'&amp;':v,'1234567890-='[i])),g('← Backspace',150)]);
 row(29,208,[g('Tab',120),...'QWERTYUIOP',pair('{','['),pair('}',']'),pair('|','\\',110)]);
 row(29,288,[g('Caps Lock',140),...'ASDFGHJKL',pair(':',';'),pair('"',"'"),gold('Enter',177)]);
 row(29,368,[g('Shift',180),...'ZXCVBNM',pair('&lt;',','),pair('&gt;','.'),pair('?','/'),g('Shift',140)]);
 row(29,448,[g('Ctrl',100),g('Win',100),g('Alt',100),gold('',495),g('Alt'),g('Fn'),g('Ctrl')]);
 ['Home','PgUp','PgDn'].forEach((v,i)=>row(1256,129+i*80,[g(v)]));
 row(1156,385,[g('↑')]);row(1076,465,[g('←'),g('↓'),g('→')]);
 for(const [i,t] of ['C','W','B'].entries())s+=`<g transform="translate(1238 ${187+i*51})"><circle r="4" fill="#141515" stroke="#727373"/><text text-anchor="middle" y="19" font-size="13" fill="#c6c6c1">${t}</text></g>`;
 s+=`<g transform="translate(1305 70)"><circle cx="-8" r="51" fill="#121313" filter="url(#shadow)"/><circle r="45" fill="url(#rim)"/><circle r="43" fill="#303131" stroke="#aaa" stroke-dasharray="1 3"/><circle r="42" filter="url(#grain)" opacity=".23"/></g>
 ${rect(1262,382,62,64,3,'#212a2d')}
 <g fill="#f3faf9" font-size="9" font-weight="600"><text id="lcdDate" x="1263" y="395"></text>
 <text id="lcd" x="1293" y="421" text-anchor="middle" font-size="12"></text>
 ${rect(1307,386,14,8,2,'#d7f0ef')}${rect(1309,388,10,4,1,'#79bb98')}
 ${['▣','BT','A','1','◉'].map((l,i)=>`<g transform="translate(${1263+12*i} 433)"><rect width="10" height="10" rx="2" fill="none" stroke="${i<2?'#bce3ed':'#bab182'}"/><text x="5" y="8" text-anchor="middle" font-size="7">${l}</text></g>`).join('')}</g></svg>`;
 board.innerHTML=s;
}
if(typeof module!=='undefined')module.exports=drawKeyboard;
