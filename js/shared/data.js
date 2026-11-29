/* Uni Mart frontend module: shared/data.js */

/* ---------- Data (images go in an "images" folder next to this file) ---------- */
const C={P:'Paper & Notebooks',W:'Writing Materials',F:'Files & Office',A:'Art Materials',L:'Lab Materials',G:'Glue & Adhesives'},
CC={P:'#6f42c1',W:'#e63946',F:'#2a9d8f',A:'#f4a261',L:'#8e44ad',G:'#d4a017'},CI={P:'📒',W:'✒️',F:'📎',A:'🎨',L:'📐',G:'🧴'};
const D=[
['A4 Paper','P',[['1 sheet',1]],'A4_paper.jpg'],['A3 Paper','P',[['1 sheet',2]],'A3_paper.jpg'],
['Graph Paper','P',[['1 sheet',1]],'graph_paper.jpg'],['Rough Notebook','P',[['60 pages',10],['120 pages',20]],'rough_notebook_-_10Rs___20Rs.jpg'],
['Drawing Sheet','A',[['1 sheet',10]],'Drawing_Sheet.jpg'],['Drawing Book','A',[['1 book',30]],'Drawing_book.jpg'],
['Gift Wrapper','A',[['1 sheet',10]],'Gift_Wrapper.jpg'],['Brush Pen','A',[['1 pack',200]],'Brush_Pen.jpg'],
['Ball Pen','W',[['Black',5],['Blue',5],['Red',5],['Green',5]],'Ball_Pen_-_Black_Blue_Red_Green.jpg'],
['Gel Pen','W',[['Regular',10],['Premium (Black/Blue)',20]],'Gel_Pen___Black_blue_red_green_-_4Rs___5Rs___10Rs___20Rs.jpg'],
['Lead Pencil (0.5/0.7/0.9 mm)','W',[['Pencil',10],['Refill leads',5]],'Lead_Pencil___0_5_mm_0_7mm_0_9mm_-_10Rs.jpg'],
['Dark Pencil','W',[['Standard',5],['6B',6],['Black Beauty',10]],'Dark_Pencil.jpg'],
['Eraser','W',[['Doms',3],['Apsara',5]],'Eraser_-3Rs___5Rs.jpg'],['Sharpener','W',[['Apsara',5]],'Sharpener_-_5Rs.jpg'],
['Permanent Marker','W',[['1 pc',25]],'Permanent_Marker__-_25Rs.jpg'],['CD Marker','W',[['1 pc',10]],'CD_Marker_-_10Rs.jpg'],
['Scale','L',[['15 cm',5],['30 cm',12]],'Scale_15_cm__30_cm_-_5Rs___12Rs.jpg'],['Compass','L',[['1 pc',20]],'Compass_-_20Rs.jpg'],
['Stick File','F',[['1 pc',10]],'Stick_File.jpg'],['Button File','F',[['Basic',16],['Medium',25],['Large',30]],'Button_File.jpg'],
['Exam Pad','F',[['1 pad',100]],'Exam_Pad.jpg'],['Cloth Clips','F',[['1 pack',65]],'Cloth_Clips.jpg'],
['Stapler','F',[['1 pc',75]],'Stapler_-_75Rs.jpg'],['Mini Stapler','F',[['1 pc',78]],'Mini_Stapler_-_78Rs.jpg'],
['Stapler Pins (No. 10)','F',[['1 box',12]],'No__10_Pins_-_12Rs.jpg'],['Binder Clip','F',[['1 pc',7]],'Binder_Clip_-_7Rs.jpg'],
['Brown Gum Tape','F',[['Small',35],['Large',50]],'Brown_Gumtape_-_35Rs___50Rs.jpg'],
['Transparent Gum Tape','F',[['Small',15],['Medium',35],['Large',50]],'Transparent_Gum_Tape_-_15Rs___35Rs___50Rs.jpg'],
['Fevi Bond','G',[['Small',35],['Large',50]],'Fevi_Bond_-_35Rs___50Rs.jpg'],['Fevicol','G',[['Small',5],['Medium',10],['Large',25]],'Fevicol_-_5Rs___10Rs___25Rs.jpg'],
['Fevikwik','G',[['1 pc',5]],'Fevikwik_-_5Rs.jpg'],['Glue Stick','G',[['Small',15],['Large',25]],'Glue_Stick_-_15Rs___25Rs.jpg']];

/* ---------- Storage helpers (stand-in for the MongoDB backend) ---------- */
let route=location.hash.slice(2);
const mem={},L=k=>{let v=null;try{v=localStorage.getItem(k)}catch(e){}if(v==null)v=mem[k];return v==null?null:JSON.parse(v)},
S=(k,v)=>{mem[k]=JSON.stringify(v);try{localStorage.setItem(k,mem[k])}catch(e){}};
if(!L('products'))S('products',D.map((d,i)=>({id:i+1,name:d[0],cat:d[1],v:d[2],img:d[3],desc:d[0]+' - '+C[d[1]],stock:i%9==8?0:i%5==4?4:20+i})));
/* Keep one configured administrator account for this frontend prototype.
   This is client-side preview authentication only; secure admin authentication
   must be enforced by the backend when it is integrated. */
const ADMIN_EMAIL='admin@sode-edu.in',ADMIN_PASSWORD='admin@123';
const savedUsers=L('users');
if(!savedUsers){
 S('users',[{name:'Administrator',email:ADMIN_EMAIL,pw:ADMIN_PASSWORD,role:'admin'}]);
}else{
 // Preserve registered students, remove any previous preview admin account, and
 // ensure the requested administrator credentials work in existing browsers.
 const students=savedUsers.filter(u=>u.role!=='admin');
 S('users',[...students,{name:'Administrator',email:ADMIN_EMAIL,pw:ADMIN_PASSWORD,role:'admin'}]);
}
const P=()=>L('products'),O=()=>L('orders')||[],U=()=>L('users'),cur=()=>U().find(u=>u.email==L('session')),
cartK=()=>'cart_'+L('session'),cart=()=>L(cartK())||[],rs=n=>'₹'+n,dt=t=>new Date(t).toLocaleString('en-IN'),
go=p=>{route=p;try{history.replaceState(null,'','#/'+p)}catch(e){}render();scrollTo(0,0)},$=id=>document.getElementById(id);

/* ---------- Local frontend preview data ---------- */
function toast(m){$('toast').innerHTML='<div class="alert alert-dark py-2 shadow">'+m+'</div>';setTimeout(()=>$('toast').innerHTML='',2500)}
const ui={q:'',cat:'',hf:'all',am:'in'},LOW=5;
const badge=s=>'<span class="badge bg-'+({Pending:'warning text-dark',Confirmed:'info text-dark',Ready:'primary',Delivered:'success',Cancelled:'danger'}[s]||'secondary')+'">'+s+'</span>';
const stk=s=>s<=0?'<span class="badge bg-danger">Out of stock</span>':s<=LOW?'<span class="badge bg-warning text-dark">Low ('+s+')</span>':'<span class="badge bg-success">In stock</span>';

