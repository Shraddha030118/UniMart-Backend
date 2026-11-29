/* Uni Mart frontend module: shared/auth.js */
/* ---------- Auth ---------- */
const fv=(c,n)=>c.querySelector('[name='+n+']').value.trim();
function signup(c){const nm=fv(c,'name'),usn=fv(c,'usn'),ph=fv(c,'phone'),em=fv(c,'email').toLowerCase(),pw=c.querySelector('[name=pw]').value,us=U();
 if(!nm||!usn||!em||!pw)return toast('Please fill all fields');
 if(!/^[0-9]{10}$/.test(ph))return toast('Enter a 10 digit phone number');
 if(!/^\S+@\S+\.\S+$/.test(em))return toast('Enter a valid email');
 if(pw.length<6)return toast('Password must be at least 6 characters');
 if(us.some(x=>x.email==em))return toast('Email already registered');
 us.push({name:nm,usn:usn.toUpperCase(),phone:ph,email:em,pw,role:'student'});S('users',us);S('session',em);go('browse')}
function signin(c){const em=fv(c,'email').toLowerCase(),pw=c.querySelector('[name=pw]').value;if(!em||!pw)return toast('Enter email and password');
 const u=U().find(x=>x.email==em&&x.pw==pw);if(!u)return toast('Invalid email or password');S('session',u.email);go(u.role=='admin'?'admin/orders':'browse')}
let askF;function ask(m,f){$('cmt').textContent=m;askF=f;bootstrap.Modal.getOrCreateInstance($('cm')).show()}
function askYes(){bootstrap.Modal.getOrCreateInstance($('cm')).hide();askF&&askF()}
function reset(){$('re').value='';$('rp').value='';bootstrap.Modal.getOrCreateInstance($('rm')).show()}
function saveReset(){const us=U(),u=us.find(x=>x.email==$('re').value.trim().toLowerCase());if(!u)return toast('No such account');
 if($('rp').value.length<6)return toast('Password must be at least 6 characters');u.pw=$('rp').value;S('users',us);bootstrap.Modal.getOrCreateInstance($('rm')).hide();toast('Password updated')}
function logout(){delete mem.session;try{localStorage.removeItem('session')}catch(e){}go('home')}

