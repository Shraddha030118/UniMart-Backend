/* Uni Mart frontend module: admin/stock-management.js */
/* ---------- Admin stock ---------- */
function openP(id){const p=id?P().find(x=>x.id==id):null;$('pmt').textContent=p?'Update stock - '+p.name:'Add new product';$('pinfo').style.display=p?'':'none';if(p)$('pinfo').innerHTML='<b>'+p.name+'</b> · '+C[p.cat]+' · Current stock: <b>'+p.stock+'</b>';
 $('pc').innerHTML=Object.entries(C).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 $('pid').value=id||'';$('pn').value=p?p.name:'';$('pc').value=p?p.cat:'P';$('pp').value=p?p.v[0][1]:'';$('pp').disabled=!!p&&p.v.length>1;
 $('ps').value=p?p.stock:'';$('pi').value=p?p.img:'';$('pd').value=p?p.desc:'';new bootstrap.Modal($('pm')).show()}
function saveP(){const ps=P(),id=$('pid').value,n=$('pn').value.trim();if(!n||$('ps').value==='')return toast('Name and stock are required');
 let p=id?ps.find(x=>x.id==id):null;if(!p){p={id:Date.now(),v:[['1 pc',+$('pp').value||0]]};ps.push(p)}
 Object.assign(p,{name:n,cat:$('pc').value,stock:+$('ps').value,img:$('pi').value.trim(),desc:$('pd').value||n});
 if(p.v.length==1)p.v[0][1]=+$('pp').value||0;S('products',ps);bootstrap.Modal.getInstance($('pm')).hide();render()}
function delP(id){ask('Delete this product?',()=>{S('products',P().filter(p=>p.id!=id));render()})}

