(()=>{
'use strict';
const catalog=[
 ['Leche','1 L',1200,5,'leches?'],['Arroz','1 kg',1800,18,'arroz'],['Aceite','900 ml',2500,10,'aceites?'],
 ['Yerba','500 g',2100,24,'yerbas?'],['Azúcar','1 kg',1100,12,'azucar'],['Harina','1 kg',900,12,'harinas?'],
 ['Fideos','500 g',1050,18,'fideos?'],['Café','250 g',3900,9,'cafes?'],['Agua','500 ml',800,36,'aguas?'],['Galletitas','100 g',750,12,'galletitas?']
];
const example='8 leches de 1 litro\n3 paquetes de arroz de 1 kg\n2 aceites de 900 ml';
function parse(text){
 const lines=new Map(),errors=[];
 const plain=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/^(hola[!, ]*|quiero |necesito |me pasas |te pido )+/,'').replace(/[.!?]+$/,'');
 for(const part of plain.split(/[,;\n+]|\by\b/).map(x=>x.trim()).filter(Boolean)){
  const cleaned=part.replace(/^(\d+)\s+(?:paquetes?|botellas?|unidades?)\s+de\s+/,'$1 ').replace(/ de (\d)/,' $1').replace(/\blitros?$/,'l').replace(/\bkilos?$/,'kg').replace(/\bgramos?$/,'g');
  const m=cleaned.match(/^(\d{1,4})\s*(?:x\s*)?([a-z]+)(?:\s+(\d+\s*(?:l|ml|g|kg)))?$/);
  let i=m?catalog.findIndex(p=>new RegExp('^'+p[4]+'$').test(m[2])):-1;
  if(i<0||!Number(m[1])||(m[3]&&m[3].replace(/ /g,'')!==catalog[i][1].toLowerCase().replace(/ /g,'')))errors.push(part);
  else lines.set(i,(lines.get(i)||0)+Number(m[1]));
 }
 return {lines:[...lines].map(([i,q])=>({i,q,n:Math.min(q,catalog[i][3])})),errors}
}
if(typeof document==='undefined'){module.exports={parse,catalog};return}
const $=id=>document.getElementById(id),scene=$('scene'),controls=$('controls'),money=n=>'$'+n.toLocaleString('es-AR');
let text=example,rows=[],timer,step=0,playing=false;
function add(parent,tag,value,cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=value;parent.append(e);return e}
function action(label,fn,primary=false){let b=add(controls,'button',label,primary?'go':'');b.onclick=fn;return b}
function stop(){clearTimeout(timer);playing=false}
function screen(message,progress=0){stop();scene.replaceChildren();controls.replaceChildren();$('status').textContent=message;$('track').firstElementChild.style.width=progress+'%'}
function chat(label,value,out=false){let m=add(scene,'div','',out?'msg out':'msg');add(m,'small',label);m.append(value)}
function card(editable=false,final=false){
 const box=add(scene,'div','','slip');add(box,'small',final?'PARA PREPARAR · CONFIRMACIÓN SIMULADA':editable?'REVISÁ LAS CANTIDADES':'CONTROL DE STOCK');
 let total=0;
 for(const r of rows){
  const [name,size,price,stock]=catalog[r.i];
  if(final&&!r.n)continue;
  const line=add(box,'div','','orow'),info=add(line,'div','');
  add(info,'b',(editable?'':(final?r.n:r.q)+' × ')+name+' · '+size);
  add(info,'small',editable?'Pidió '+r.q+' · Hay '+stock+' · '+money(price)+' c/u':money(price)+' por unidad');
  if(editable){
   const input=add(line,'input','');input.type='number';input.inputMode='numeric';input.min=0;input.max=Math.min(r.q,stock);input.value=r.n;input.setAttribute('aria-label','Cantidad de '+name);
   input.oninput=()=>{r.n=input.valueAsNumber;validate()};
  }else if(!final&&r.q>stock)add(line,'span','Solo hay '+stock,'warn');
  else add(line,'strong',money(price*r.n));
  total+=price*r.n;
 }
 const foot=add(box,'div','','osum');add(foot,'span',final?'Total ARS':'Cotización ARS');add(foot,'strong',money(total)).id='sum';
}
function total(){return rows.reduce((v,r)=>v+r.n*catalog[r.i][2],0)}
function summary(){return rows.filter(r=>r.n).map(r=>r.n+' × '+catalog[r.i][0]+' '+catalog[r.i][1]).join(', ')}
function edit(){
 screen('Escribí cantidad y producto. Separalos con comas o saltos de línea.',15);
 let panel=add(scene,'div','','slip'),label=add(panel,'label','Mensaje del cliente');label.htmlFor='list';
 const area=add(panel,'textarea','');area.id='list';area.rows=3;area.maxLength=500;area.value=text;area.placeholder='Ej. 4 leches y 2 arroz';
 let d=add(panel,'details','');add(d,'summary','Ver los 10 productos y sus precios');
 for(const [name,size,price,stock] of catalog)add(d,'div',name+' '+size+' · '+money(price)+' · Stock '+stock);
 add(panel,'small','Usá solo productos del catálogo, sin datos personales.');
 action('Revisar stock',()=>{
  text=area.value.trim();let result=parse(text);
  if(result.errors.length||!result.lines.length){$('status').textContent=result.errors.length?'Corregí antes de seguir: '+result.errors.join(' / '):'Ingresá al menos un producto.';d.open=true;return}
  rows=result.lines;review()
 },true);action('Usar ejemplo',()=>{text=example;edit()});area.focus({preventScroll:true});area.select()
}
function validate(){
 const ok=rows.every(r=>Number.isInteger(r.n)&&r.n>=0&&r.n<=Math.min(r.q,catalog[r.i][3]))&&total()>0;
 $('sum').textContent=ok?money(total()):'—';controls.firstElementChild.disabled=!ok;
 $('status').textContent=ok?'Ajustá las cantidades antes de cotizar. Usá 0 para quitar un producto.':'Usá cantidades enteras hasta el máximo pedido y disponible. Incluí al menos un producto.'
}
function review(){
 screen('',45);chat('Mensaje original',text);card(true);action('Preparar respuesta',quote,true);action('Editar lista',edit);validate()
}
function quote(){
 screen('Simulá lo que contesta el cliente. No se envía ningún mensaje.',75);
 const changes=rows.filter(r=>r.n!==r.q).map(r=>catalog[r.i][0]+': '+r.n+' de '+r.q+' unidades.');
 const message=['Hola. Te puedo ofrecer '+summary()+'.',...changes,'Total '+money(total())+' ARS. ¿Confirmás?'].join('\n');
 chat('Respuesta para copiar',message,true);
 action('Simular confirmación',finish,true);action('Ajustar',review);
 action('Copiar respuesta',async()=>{try{await navigator.clipboard.writeText(message);$('status').textContent='Respuesta copiada.'}catch{let t=add(scene,'textarea','');t.value=message;t.select()}})
}
function finish(){
 screen('Pedido de prueba listo para preparar. El stock real no cambia.',100);
 chat('Cliente · Simulación','Sí, confirmo. ¡Gracias!');card(false,true);
 action('Descargar CSV',download,true);action('Volver a revisar',review);action('Nueva lista',()=>{text='';edit()})
}
function download(){
 const data=[['Producto','Presentación','Pedido','Confirmado','Precio ARS','Subtotal ARS'],...rows.map(r=>{let [name,size,p]=catalog[r.i];return [name,size,r.q,r.n,p,p*r.n]}),['Total','','','','',total()]];
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='pedido-kiosco.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function show(index,run){
 step=index;text=example;rows=parse(text).lines;
 screen(['1 de 5 · El kiosco consulta por tres productos.','2 de 5 · Faltan tres leches. Se cotizan solo cinco.','3 de 5 · El vendedor propone lo disponible.','4 de 5 · El cliente deja el aceite para otro día.','5 de 5 · Solo se preparan los productos confirmados.'][step],20*(step+1));
 if(step===0){chat('Kiosco · 09:14','¡Hola! ¿Me cotizás esta lista?');chat('Lista de reposición',example);add(scene,'div','Revisá el stock antes de responder. ¿Qué pasa si faltan tres leches?','tip')}if(step===1)chat('Kiosco · 09:14','8 leches, 3 paquetes de arroz y 2 aceites');
 if(step===1)card();
 if(step===2||step===3)chat('Ventas · 09:15','Me quedan 5 leches. Con los 3 paquetes de arroz y los 2 aceites serían '+money(total())+'. ¿Te sirve?',true);
 if(step>=3)chat('Kiosco · 09:16','Dale, mandame las 5 leches y los 3 de arroz. El aceite lo dejo para otro día.');
 if(step===4){rows[2].n=0;card(false,true)}
 playing=run&&step<4;
 if(playing){timer=setTimeout(()=>show(step+1,true),3750);action('Pausar',()=>show(step,false))}
 else if(step<4)action(step?'Continuar':'▶ Ver en 15 s',()=>show(step,true),true);
 else action('Descargar CSV',download,true);
 if(step<4)action('Siguiente →',()=>show(step+1,false));else action('Repetir',()=>show(0,true));
 action('Probar otra lista',()=>{text=example;edit()},step===4)
}
function focusDemo(){if(matchMedia('(max-width:820px)').matches)$('asistente').scrollIntoView({block:'start'})}
$('watch').onclick=()=>{show(0,true);focusDemo()};$('try').onclick=()=>{text=example;edit();focusDemo()};$('restart').onclick=()=>show(0,false);
show(0,false)
})();
