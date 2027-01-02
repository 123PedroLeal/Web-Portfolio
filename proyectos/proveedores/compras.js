(()=>{
const defaults=()=>[[12,1000,18000],[20,500,16000],[1,5000,8500]];
function compare(kg,offers){
 return offers.map(([u,g,p])=>{
  const grams=u*g, packs=Math.ceil(Math.round(kg*1000)/grams);
  return {weight:grams/1000,unit:p*1000/grams,packs,got:packs*grams/1000,cost:p*packs,extra:(packs*grams-Math.round(kg*1000))/1000}
 })
}
function audit(order,slip,received,billed,price,billPrice){
 return {pending:order-received,slip:slip-received,qty:billed-received,price:billPrice-price,diff:billed*billPrice-received*price}
}
if(typeof document==='undefined'){module.exports={compare,audit,defaults};return}
const num=n=>n.toLocaleString('es-AR',{maximumFractionDigits:2}),cash=n=>'$'+num(n),kg=n=>num(n)+' kg',letters=['A','B','C'];
customElements.define('compras-demo',class extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot)return;
 const root=this.attachShadow({mode:'open'}),$=id=>root.getElementById(id);
 root.innerHTML=`
<style>
:host{display:block;color:#faf8ff;background:#100e18;font:16px/1.48 Inter,Arial,sans-serif;--blue:#c7afff;--green:#e5d7ff}
*{box-sizing:border-box}main{width:min(1100px,92%);margin:auto;padding:clamp(34px,5vw,70px) 0}
h2,h3,p{margin:0}h2{font-size:clamp(32px,4vw,54px);line-height:1.04;letter-spacing:-.055em;margin:10px 0 14px}h3{font-size:23px;line-height:1.2;letter-spacing:-.035em}p{color:#c9c4d6}small{font-size:13px;color:#bcb6cb}
.top,.row,.foot,.steps{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.tag{color:var(--blue);font-size:12px;font-weight:bold;letter-spacing:.11em}button,input,select{font:inherit;color:inherit;border:1px solid #544b68;background:#14121f;padding:10px 14px;border-radius:10px;max-width:100%;min-width:0}button,select{cursor:pointer}button{font-weight:bold;font-size:14px}button:hover{background:#33294b}button.primary{color:#1b102d;background:var(--blue);border-color:transparent}button.primary:hover{background:#dfceff}button:disabled{opacity:.5;cursor:default}
a{color:var(--blue);font-size:14px}button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #c7afff;outline-offset:2px}
.steps{gap:4px;padding:5px;background:#1b1827;border-radius:14px;margin:26px 0 14px}.steps button{flex:1;background:none;border:none;color:#d6cfe7;padding:12px 6px}.steps [aria-pressed=true]{color:var(--blue);background:#14121f;box-shadow:0 2px 6px #17285313}
#stage{background:linear-gradient(112deg,#302448,#211b32);border-radius:18px;padding:24px;color:white;display:grid;grid-template-columns:1fr 1fr;gap:26px;align-items:center;min-height:224px}
#stage button{color:#faf8ff}#stage p{color:#dcd3ea;margin-top:12px;font-size:15px}#stage .tag{color:#c7afff;display:block;margin-bottom:12px}
.bar{margin:10px 0}.bar>div{display:flex;justify-content:space-between;gap:6px;align-items:center;font-size:14px}.track{background:#ffffff20;border-radius:10px;height:9px;margin-top:6px;overflow:hidden}.track i{display:block;background:#867a9f;height:100%;border-radius:10px}.track i.win{background:#dac7ff}.doc{background:#14121f;color:#faf8ff;padding:13px 15px;border-radius:12px}.doc .row{padding:7px 0;border-bottom:1px solid #393447;font-size:14px}.doc .row:last-child{border:0}
@media(prefers-reduced-motion:no-preference){.track i{animation:grow .8s both;transform-origin:left}.bar,.doc,.story{animation:enter .42s both}.bar:nth-child(2){animation-delay:.15s}.bar:nth-child(3){animation-delay:.3s}@keyframes grow{from{transform:scaleX(0)}}@keyframes enter{from{opacity:0;transform:translateY(7px)}}}
.tools{margin:22px 0 14px}.tools label{font-weight:bold}.tools input{width:98px;padding:8px}table{border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed;border:1px solid #393447;border-radius:14px;overflow:hidden;font-variant-numeric:tabular-nums}th,td{text-align:right;font-size:15px;padding:11px 15px;border-bottom:1px solid #393447;overflow-wrap:anywhere}th:first-child{text-align:left;width:28%}tbody th{font-weight:500}thead th{background:#272336}tr:last-child>*{border-bottom:0}.best{background:#3b2e59;color:#ebdeff;font-weight:bold}.cost{font-weight:bold;background:#221d30}.best span{display:block;font-size:11px}
#result{margin:14px 0;font-weight:600;color:#ded1ff}.foot{margin-top:16px}.box{padding:22px;background:#1b1827;border:1px solid #393447;border-radius:16px;margin-top:18px}.box p{margin:10px 0}.fields{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.fields label{font-size:13px;font-weight:bold}.fields input{display:block;width:100%;margin-top:5px}.line{display:grid;grid-template-columns:24px repeat(3,1fr);gap:9px;align-items:center;margin-bottom:9px;font-size:14px}.line input{width:100%;padding:8px}.alert{background:#3a2b21;color:#ffce99}.ok{background:#33294b;color:var(--green)}#note{padding:14px;border-radius:10px;margin-top:14px;font-weight:600}#note div{margin-top:5px;font-weight:400}.error{color:#ffc3ac}#errors{margin-block:8px}#check{scroll-margin-top:12px}
@media(max-width:700px){#stage{grid-template-columns:1fr;gap:8px;padding:17px}h3{font-size:20px}.fields{grid-template-columns:repeat(2,1fr)}th,td{font-size:clamp(11px,3.2vw,14px);padding:10px 3px;text-align:center}th:first-child{padding-left:6px;width:27%}.steps button{font-size:12px;padding:10px 2px}.box{padding:13px}.line{gap:4px;font-size:12px}.line input{padding:9px 3px;font-size:16px}.tools label{font-size:14px}.tools input{width:80px;font-size:16px}button{padding:10px}.bar>div{font-size:13px}.row{gap:8px}.best span{font-size:10px}.foot small{font-size:12px}}

:host{color-scheme:dark}
.steps [aria-pressed=true]{background:#33294b;color:#efe7ff}
#stage{border:1px solid #55436f}
#stage button{color:#eee7ff}
table{background:#1b1827}
@media(max-width:480px){.steps{flex-wrap:nowrap;padding:3px;gap:1px}.steps button{font-size:clamp(10px,2.95vw,12px);padding:11px 0}.tools{gap:9px}.top p{font-size:15px}.fields label{display:flex;flex-direction:column;justify-content:space-between}.line{grid-template-columns:16px repeat(3,minmax(0,1fr))}}
</style>
<main>
<div class="top"><span class="tag">COMPRAS · CASO INTERACTIVO</span><a id="direct" href="/proyectos/proveedores/">Abrir demo aparte ↗</a></div>
<h2>¿A quién le compro el arroz?</h2>
<div class="top"><p>Compará tres ofertas para el mismo arroz. El kilo más barato puede exigir un desembolso mayor.</p><button class="primary" id="play">▶ Ver ejemplo de 20 s</button></div>
<div class="steps"><button>1. Normalizar</button><button>2. Precio/kg</button><button>3. Pedido</button><button>4. Remito</button></div>
<div id="stage" aria-live="polite"></div>
<div class="row tools"><label>Necesito <input id="need" type="number" min="0.01" max="10000" step="0.01" value="10"> kg</label><div><button id="edit" aria-expanded="false">Editar ofertas</button> <button id="reset">Reiniciar</button></div></div>
<div id="offers" class="box" hidden><h3>Ofertas por bulto cerrado</h3><p>Un bulto es lo mínimo que vende el proveedor. Para una bolsa de 5 kg, ingresá 1 unidad de 5.000 gramos.</p><div class="line"><b></b><b>Unidades</b><b>Gramos c/u</b><b>Precio ARS</b></div><div id="inputs"></div><small>Usá números enteros sin separador de miles.</small></div>
<div class="error" id="errors" role="alert"></div>
<div id="valid">
<table aria-label="Comparación de ofertas"><thead><tr><th>Arroz</th><th>Oferta A</th><th>Oferta B</th><th>Oferta C</th></tr></thead><tbody id="matrix"></tbody></table>
<p id="result" aria-live="polite"></p>
<div class="foot"><small>Pesos argentinos ficticios · Sin flete ni descuentos. La comparación supone igual calidad.</small><button id="csv">Descargar CSV</button></div>
<section class="box" id="check">
<div class="row"><h3>¿Coincide la entrega?</h3><select id="supplier" aria-label="Proveedor elegido"><option value="0">Proveedor A</option><option value="1" selected>Proveedor B</option><option value="2">Proveedor C</option></select></div>
<p id="order"></p><p>El remito indica lo que el proveedor declara entregar. Contá lo recibido y comparalo con la factura antes de pagar.</p>
<div class="fields" id="docs"></div>
<div id="note" role="status"></div>
<div class="foot"><button id="missing">Simular un faltante</button><button id="match">Todo coincide</button></div>
</section>
</div></main>`;
if(location.pathname.startsWith('/proyectos/proveedores'))$('direct').hidden=true;
const steps=[...root.querySelectorAll('.steps button')];
let offers,rows,need,step=0,timer=null,valid=true;
const read=parent=>Array.from(parent.querySelectorAll('input'),e=>e.valueAsNumber);
const inp=(v,max,label,min=1)=>`<input required type="number" step="1" value="${v}" min="${min}" max="${max}" aria-label="${label}">`;
function setOffers(){
 $('inputs').innerHTML=defaults().map((a,i)=>'<div class="line"><b>'+letters[i]+'</b>'+a.map((v,j)=>inp(v,[1000,100000,10000000][j],letters[i]+' '+['unidades','gramos','precio'][j])).join('')+'</div>').join('')
}
function best(k){const min=Math.min(...rows.map(r=>r[k]));return rows.flatMap((r,i)=>Math.abs(r[k]-min)<1e-8?[i]:[])}
function winner(k){return best(k).map(i=>letters[i]).join(' y ')}
function matrix(){
 const lines=[['Presentación',offers.map(([u,g])=>u+' × '+num(g)+' g')],['Peso del bulto',rows.map(r=>kg(r.weight))],['Precio del bulto',offers.map(a=>cash(a[2]))],['Precio por kg',rows.map(r=>cash(r.unit)),'unit'],['Bultos a comprar',rows.map(r=>num(r.packs))],['Cantidad adquirida',rows.map(r=>kg(r.got))],['Costo del pedido',rows.map(r=>cash(r.cost)),'cost'],['Excedente',rows.map(r=>kg(r.extra))]];
 $('matrix').innerHTML=lines.map(([label,values,key])=>'<tr class="'+(key==='cost'?'cost':'')+'"><th scope="row">'+label+'</th>'+values.map((v,i)=>key&&best(key).includes(i)?'<td class="best">'+v+'<span>Mínimo</span></td>':'<td>'+v+'</td>').join('')+'</tr>').join('');
 const unit=rows[best('unit')[0]],cheap=rows[best('cost')[0]];
 $('result').textContent='Menor precio por kg: '+winner('unit')+'. Menor desembolso: '+winner('cost')+'. '+(unit.cost>cheap.cost&&best('unit').length===1?'Con '+winner('cost')+' desembolsás '+cash(unit.cost-cheap.cost)+' menos hoy. El excedente de '+winner('unit')+' puede servir para la próxima compra.':best('cost').length>1?'Hay empate. Compará excedentes y condiciones de entrega.':best('unit').includes(best('cost')[0])?'La misma oferta gana en ambos criterios.':'Revisá los excedentes antes de elegir.');
 $('csv').onclick=()=>{
 const body=[['Arroz','A','B','C'],...lines.map(([label,v])=>[label,...v])].map(a=>a.join(';')).join('\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeffNecesidad (kg);'+num(need)+'\r\n'+body],{type:'text/csv;charset=utf-8'}));link.download='comparacion-arroz.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
}
 const units=n=>num(Math.abs(n))+(Math.abs(n)===1?' unidad':' unidades');
function check(){
 const i=+$('supplier').value,[u,g,p]=offers[i],order=u*rows[i].packs;
 if($('docs').querySelector(':invalid'))return null;
 const [s,r,b,bp]=read($('docs')),d=audit(order,s,r,b,p,bp);
 return {s,r,b,bp,d,order,amount:d.diff/u,unit:p/u,g}
}
function receipt(){
 const v=check(),box=$('note');box.className='alert';
 if(!v){box.textContent='Ingresá cantidades enteras entre 0 y 10.000.000 y un precio por bulto válido.';return}
 const {d,amount,g}=v,notes=[];

 if(d.pending)notes.push(units(d.pending)+(d.pending>0?(d.pending===1?' pendiente de entrega':' pendientes de entrega'):(d.pending===-1?' recibida de más':' recibidas de más'))+' ('+kg(Math.abs(d.pending)*g/1000)+').');
 if(d.slip)notes.push('El remito indica '+units(d.slip)+' '+(d.slip>0?'más':'menos')+' que el recuento.');
 if(d.qty)notes.push('La factura incluye '+units(d.qty)+' '+(d.qty>0?'más':'menos')+' que las recibidas.');
 if(d.price)notes.push('El precio facturado difiere en '+cash(Math.abs(d.price))+' por bulto.');
 const ok=!notes.length;
 box.className=ok?'ok':'alert';
 box.innerHTML=(ok?'Todo coincide.': 'Revisar antes de pagar.')+' '+(amount?'La factura está '+cash(Math.abs(amount))+(amount>0?' por encima':' por debajo')+' del valor recibido al precio acordado.':'Sin diferencia de importe.')+notes.map(n=>'<div>'+n+'</div>').join('')
}
function docs(missing){
 const i=+$('supplier').value,[u,g,p]=offers[i],q=u*rows[i].packs;
 $('order').textContent='Orden de compra · '+num(rows[i].packs)+(rows[i].packs===1?' bulto de ':' bultos de ')+num(u)+' × '+num(g)+' g. Esperás '+units(q)+' por '+cash(rows[i].cost)+'.';
 $('docs').innerHTML=['Remito (unid.)','Recibido (unid.)','Factura (unid.)','ARS por bulto facturado'].map((l,j)=>'<label>'+l+inp([q,q-Number(missing),q,p][j],10000000,l,j===3?1:0)+'</label>').join('');
 receipt()
}
function draw(){
 steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
 const v=check(),key=['weight','unit','cost'][step],a=rows[0];
 const story=[
 ['Una sola unidad de medida','Normalizar es expresar todas las ofertas en la misma unidad. En A, '+num(offers[0][0])+' × '+num(offers[0][1])+' g ÷ 1.000 = '+kg(a.weight)+' por bulto.'],
 ['El mínimo por kilo está en '+winner('unit'),'Dividí el precio del bulto por su peso. En A, '+cash(offers[0][2])+' ÷ '+kg(a.weight)+' = '+cash(a.unit)+' por kg.'],
 ['Para comprar '+kg(need)+', mirá el total','Solo se venden bultos completos. Redondeá hacia arriba y multiplicá por el precio del bulto. El menor desembolso corresponde a '+winner('cost')+'.'],
 ['Del remito al recuento',v?(v.amount?'Hay '+cash(Math.abs(v.amount))+' de diferencia entre lo facturado y lo recibido al precio acordado.':'Compará las cantidades aunque el importe coincida.')+' Revisá los documentos al pie de la tabla.':'Revisá los valores cargados.']
 ][step];
 let visual='';
 if(step<3){
 const max=Math.max(...rows.map(r=>r[key]));
 visual=rows.map((r,i)=>'<div class="bar"><div><b>Proveedor '+letters[i]+'</b><span>'+(step===0?kg(r.weight):step===1?cash(r.unit)+'/kg':num(r.packs)+' × '+cash(offers[i][2])+' = '+cash(r.cost))+'</span></div><div class="track"><i class="'+(step&&best(key).includes(i)?'win':'')+'" style="width:'+100*r[key]/max+'%"></i></div></div>').join('')
 }else if(v)visual='<div class="doc">'+['Orden','Remito','Recibido','Factura'].map((label,i)=>'<div class="row">'+label+'<b>'+num([v.order,v.s,v.r,v.b][i])+' unid.</b></div>').join('')+'</div>';
 $('stage').innerHTML='<div class="story"><span class="tag">0'+(step+1)+' / 04</span><h3>'+story[0]+'</h3><p>'+story[1]+'</p>'+(step===3?'<button style="margin-top:10px" id="jump">Revisar entrega ↓</button>':'')+'</div><div>'+visual+'</div>';
 if($('jump'))$('jump').onclick=()=>$('check').scrollIntoView()
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Ver ejemplo de 20 s'}
function update(){
 stop();valid=!$('inputs').querySelector(':invalid')&&$('need').validity.valid&&Number.isFinite($('need').valueAsNumber)&&read($('inputs')).every(Number.isFinite);
 $('valid').hidden=!valid;$('stage').style.display=valid?'grid':'none';steps.forEach(b=>b.disabled=!valid);$('play').disabled=!valid;
 $('errors').textContent=valid?'':'Revisá los valores. Usá de 0,01 a 10.000 kg, de 1 a 1.000 unidades, de 1 a 100.000 g y de 1 a 10.000.000 ARS.';
 if(!valid)return;
 need=$('need').valueAsNumber;offers=Array.from($('inputs').children,read);rows=compare(need,offers);$('supplier').value=best('cost')[0];matrix();docs(true);draw()
}
$('edit').onclick=()=>{$('offers').hidden=!$('offers').hidden;$('edit').setAttribute('aria-expanded',String(!$('offers').hidden));$('edit').textContent=$('offers').hidden?'Editar ofertas':'Ocultar ofertas'};
$('need').oninput=$('inputs').oninput=update;
$('reset').onclick=()=>{setOffers();$('need').value=10;step=0;update()};
$('docs').oninput=()=>{stop();receipt();draw()};
$('supplier').onchange=$('missing').onclick=()=>{stop();docs(true);draw()};
$('match').onclick=()=>{stop();docs(false);draw()};
steps.forEach((b,i)=>b.onclick=()=>{stop();step=i;draw()});
$('play').onclick=()=>{
 if(timer){stop();return}
 step=0;draw();$('play').textContent='■ Detener';
 timer=setInterval(()=>{if(step===3){stop();return}step++;draw()},5000)
};
setOffers();update()
}
})
})();
