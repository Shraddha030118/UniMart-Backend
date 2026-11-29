/* Uni Mart frontend module: shared/cart-orders.js */
/* ---------- Cart & orders ---------- */
function add(pid){const p=P().find(x=>x.id==pid),vi=+$('v'+pid).value,c=cart(),i=c.find(x=>x.pid==pid&&x.vi==vi);
 const n=Math.max(1,parseInt($('q'+pid).value)||1),have=i?i.qty:0;
 if(have+n>p.stock)return toast(p.stock-have>0?'Only '+(p.stock-have)+' more available':'All '+p.stock+' in stock are already in your cart');
 i?i.qty+=n:c.push({pid,vi,qty:n});S(cartK(),c);$('q'+pid).value=1;render();toast(n+' x '+p.name+' added to cart')}
function bq(id,d){const p=P().find(x=>x.id==id),e=$('q'+id);let n=(parseInt(e.value)||1)+d;if(n>p.stock){n=p.stock;toast('Only '+p.stock+' in stock')}e.value=Math.max(1,n)}
function qty(k,d){const c=cart(),i=c[k],p=P().find(x=>x.id==i.pid);i.qty+=d;if(i.qty>p.stock){i.qty=p.stock;toast('Only '+p.stock+' in stock')}
 if(i.qty<=0)c.splice(k,1);S(cartK(),c);render()}
function setQty(k,v){const c=cart(),i=c[k],p=P().find(x=>x.id==i.pid);let n=parseInt(v);if(isNaN(n)||n<1)n=1;if(n>p.stock){n=p.stock;toast('Only '+p.stock+' in stock')}i.qty=n;S(cartK(),c);render()}
function order(){
 const c=cart(),ps=P(),u=cur();
 if(!u)return toast('Please sign in before placing an order');
 if(!c.length)return toast('Your cart is empty');
 for(const i of c){const p=ps.find(x=>x.id==i.pid);if(!p)return toast('A product in your cart is no longer available');if(p.stock<i.qty)return toast('Stock changed - please update your cart')}
 const selected=document.querySelector('[name=pay]:checked');
 if(!selected)return toast('Please select a payment mode');
 const pay=selected.value;
 const items=c.map(i=>{const p=ps.find(x=>x.id==i.pid);return{pid:p.id,n:p.name,l:p.v[i.vi][0],p:p.v[i.vi][1],q:i.qty}});
 const total=items.reduce((s,i)=>s+i.p*i.q,0);
 const fin=()=>{
   // Build and save the order first so it is available to the admin order queue.
   const os=O();
   const id='ORD'+String(1001+os.length);
   const newOrder={id,uid:u.email,name:u.name,usn:u.usn||'',items,total,pay:pay=='Online'?'Online Payment':'Cash on Collection',txn:pay=='Online'?'TXN'+Date.now():'-',status:'Pending',t:Date.now()};
   os.push(newOrder);
   S('orders',os);
   // Update inventory and clear the customer's cart after the order is saved.
   items.forEach(i=>{const p=ps.find(x=>x.id==i.pid);if(p)p.stock=Math.max(0,p.stock-i.q)});
   S('products',ps);
   S(cartK(),[]);
   ui.fresh=id;
   go('invoice/'+id);
 };
 if(pay=='Online')ask('Continue with online payment of '+rs(total)+'?',fin);else fin();
}
function cancel(id){ask('Cancel order '+id+'?',()=>{const os=O(),o=os.find(x=>x.id==id),ps=P();
 o.items.forEach(i=>{const p=ps.find(x=>x.id==i.pid);if(p)p.stock+=i.q});o.status='Cancelled';S('orders',os);S('products',ps);toast('Cancelled - stock restored');render()})}
function adv(id){const os=O(),o=os.find(x=>x.id==id);o.status={Pending:'Confirmed',Confirmed:'Ready',Ready:'Delivered'}[o.status];S('orders',os);render()}

