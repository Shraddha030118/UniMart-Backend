/* Uni Mart frontend module: shared/app-shell.js */
/* ---------- Shell & router ---------- */
function nav(){const u=cur(),r=route.split('/')[0],a=route.split('/')[1];if(!u)return'';
 const it=u.role=='admin'?[['admin/orders','📋','Orders',r=='admin'&&['orders','delivered'].includes(a)],['admin/stock','📦','Stock',a=='stock'],['admin/history','🕘','History',a=='history']]
 :[['browse','🛍️','Browse',r=='browse'],['cart','🛒','Cart'+(cart().length?' ('+cart().length+')':''),r=='cart'],['orders','🚚','Orders',['orders','track','history'].includes(r)],['profile','👤','Profile',r=='profile']];
 return`<div class="bnav">${it.map(i=>`<a href="#/${i[0]}" class="${i[3]?'on':''}"><div>${i[1]}</div>${i[2]}</a>`).join('')}</div>`}
function render(){const [r,a]=(route||'home').split('/'),u=cur();
 if(r!='home'&&r!='auth'&&!u)return go('auth');if(r=='admin'&&u.role!='admin')return go('browse');
 const pg={home:pgHome,auth:pgAuth,browse:pgBrowse,cart:pgCart,orders:pgOrders,track:pgOrders,history:pgOrders,profile:pgProfile,invoice:()=>pgInvoice(a),admin:()=>pgAdmin(a||'orders')}[r]||pgHome;
 $('app').innerHTML=`<nav class="navbar bg-white border-bottom px-3"><a class="navbar-brand fw-bold" href="#/${u?(u.role=='admin'?'admin/orders':'browse'):'home'}">${logoIcon(36)} Uni Mart</a>
 ${u?`<span class="small d-flex align-items-center gap-2"><a href="#/profile" class="text-decoration-none text-dark d-inline-flex align-items-center gap-2">${navAv(u)}${u.name.split(' ')[0]}</a> <button class="btn btn-sm btn-outline-secondary ms-2" onclick="logout()">Sign out</button></span>`:(r=='auth'?'':'<a href="#/auth" class="btn btn-sm btn-primary">Sign up / Sign in</a>')}</nav>`+pg()+nav()}
addEventListener('hashchange',()=>{route=location.hash.slice(2);render()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a){e.preventDefault();go(a.getAttribute('href').slice(2))}});
render();

