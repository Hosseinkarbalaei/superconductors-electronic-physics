/* Deterministic, original educational motion studies for superconductivity.
   Sources: MIT 6.763 lecture 3 sphere and 4 London, NIST CODATA 2022 h/2e,
   Bardeen–Cooper–Schrieffer Phys Rev 108 1175 (1957).
   Models, not measurements; no external video/audio. */
import * as THREE from 'three';
import DATA from './sc-numeric.json';
const W=812,H=460,ink='#203351',violet='#4c5da4',blue='#266d9f',teal='#127e79',copper='#ad583d',gray='#596b7d',pale='#f0f1fa';
const kind=new URLSearchParams(location.search).get('film')||'meissner';
const duration=kind==='meissner'?44:44;
const sc=new THREE.Scene();sc.background=new THREE.Color('#e9eef5');
const cam=new THREE.OrthographicCamera(-5.5,5.5,3.1,-3.1,.05,70);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
document.querySelector('#stage3d').appendChild(renderer.domElement);
sc.add(new THREE.HemisphereLight(0xf5fbff,0x7c8194,2.9));
const key=new THREE.DirectionalLight(0xfff6dc,3.5);key.position.set(-5,8,8);sc.add(key);
const rim=new THREE.DirectionalLight(0xc0d7ff,2.2);rim.position.set(6,4,-5);sc.add(rim);
const mat=(c,op=1,metal=.25)=>new THREE.MeshStandardMaterial({color:c,metalness:metal,roughness:.31,transparent:op<1,opacity:op,depthWrite:op>=1,side:THREE.DoubleSide});
const mats={screen:mat(0x7b89cc,.83,.42),normal:mat(0xdeb99b,.30,.38),metal:mat(0xaac2d1,1,.55),lattice:mat(0x8b99b8,1,.44),blue:mat(0x2979c7,1,.50),copper:mat(0xd27f52,1,.45),slab:mat(0x86b8b7,.86,.35),violet:mat(0x526cc2,1,.4),dark:mat(0x29415e,1,.45),pin:mat(0xe6b765,1,.45),pale:mat(0xd6e2e9,1,.35),wire:mat(0x96a4c9,.65,.5)};
const groups=[];function group(){const g=new THREE.Group();groups.push(g);sc.add(g);return g}
const sub=(p)=>{let g=new THREE.Group();p.add(g);return g};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function sphere(p,r,ma,x,y,z){let o=new THREE.Mesh(new THREE.SphereGeometry(r,38,25),ma);o.position.set(x,y,z);p.add(o);return o}
function box(p,w,h,d,ma,x,y,z){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ma);o.position.set(x,y,z);p.add(o);return o}
function cyl(p,r,h,ma,x,y,z){let o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,30),ma);o.position.set(x,y,z);p.add(o);return o}
function torus(p,r,th,ma,x,y,z){let o=new THREE.Mesh(new THREE.TorusGeometry(r,th,8,40),ma);o.rotation.x=Math.PI/2;o.position.set(x,y,z);p.add(o);return o}
function tube(p,points,ma,r=.022){let o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.max(12,points.length*2),r,7,false),ma);p.add(o);return o}
function arrow3(p,from,direction,length,c=0x346ca2){let a=new THREE.ArrowHelper(direction.clone().normalize(),from,length,c,.19,.105);p.add(a);return a}
function line3(p,a,b,ma,r=.015){return tube(p,[a,b],ma,r)}
const ease=x=>{x=clamp(x);return x*x*(3-2*x)},clamp=x=>Math.max(0,Math.min(1,x));
const R=1.25;
const fieldMat=mat(0x4573b9,1,.12),fieldLight=mat(0x91afd8,.75,.1),surfaceMat=mat(0xc66d44,1,.16);
function rho(far,z){let lo=Math.max(1e-10,Math.sqrt(Math.max(0,R*R-z*z)))+1e-10,hi=far+R+3;for(let i=0;i<45;i++){let q=.5*(lo+hi),f=q*q*(1-R**3/Math.pow(q*q+z*z,1.5))-far*far;if(f>0)hi=q;else lo=q}return .5*(lo+hi)}
function fieldSphere(p,mode,x=0,scale=1){let g=sub(p);g.position.x=x;g.scale.setScalar(scale);
  sphere(g,R,mode==='meissner'?mats.screen:mats.normal,0,0,0);
  let radii=[.43,1.00,1.78];
  for(let [j,rr] of radii.entries())for(let a of (mode==='meissner'?[0,Math.PI]:[0,Math.PI/2,Math.PI,Math.PI*1.5])){let pts=[];for(let k=0;k<=44;k++){let y=-2.23+4.46*k/44,q=mode==='meissner'?rho(rr,y):rr;pts.push(V(q*Math.cos(a),y,q*Math.sin(a)))}
    tube(g,pts,j===2?fieldLight:fieldMat,j===2?.017:.024);
    let q=mode==='meissner'?rho(rr,1.97):rr;arrow3(g,V(q*Math.cos(a),1.91,q*Math.sin(a)),V(0,1,0),.33,j===2?0x91afd8:0x4573b9);
  }
  if(mode==='meissner'){for(let yy of [-.45,0,.45])torus(g,Math.sqrt(R*R-yy*yy)+.035,.026,surfaceMat,0,yy,0);}
  return g
}
const normal=group();const norm=fieldSphere(normal,'normal',0,1.07);
const compare=group();fieldSphere(compare,'normal',-2.6,.78);
const rightNormal=fieldSphere(compare,'normal',2.6,.78),rightSC=fieldSphere(compare,'meissner',2.6,.78);
function privateOpacity(g){g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.userData.baseOpacity=o.material.opacity??1;}})}
function opacity(g,alpha){g.visible=alpha>.005;g.traverse(o=>{if(o.material){let v=o.material.userData.baseOpacity??1;o.material.opacity=v*alpha;o.material.transparent=v*alpha<.999;o.material.depthWrite=v*alpha>=.999;}})}
privateOpacity(rightNormal);privateOpacity(rightSC);
// London slab: 3D cross-section of the surface, with field arrows decaying along x.
const london=group();let la=sub(london);box(la,3.7,1.7,3.0,mats.slab,.3,-.15,0);
const laArrows=[];for(let i=0;i<7;i++){let dep=i*.56;let a=arrow3(la,V(-1.50+dep,.08,-.78),V(0,0,1),1.70*Math.exp(-dep/.80),i===0?0x2f6ca3:0x607db5);laArrows.push(a)}
// Type-II mixed phase model. Patch is schematic, not an area-scaled count.
function vortexPatch(p,spacing,rows){let g=sub(p);box(g,7.1,.60,4.45,mats.slab,0,-.22,0);box(g,7.2,.13,4.55,mats.metal,0,-.58,0);
 let pts=[];for(let i=-rows;i<=rows;i++)for(let j=-rows;j<=rows;j++){let x=spacing*(j+i*.5),z=spacing*Math.sqrt(3)/2*i;if(Math.abs(x)<3.15&&Math.abs(z)<1.83)pts.push([x,z])}
 pts.forEach(([x,z],i)=>{cyl(g,.057,.69,mats.copper,x,-.17,z);cyl(g,.042,1.42,mats.violet,x,.36,z);torus(g,.20,.017,mats.violet,x,.11,z);torus(g,.33,.011,mats.wire,x,.11,z);arrow3(g,V(x,.78,z),V(0,1,0),.35,0x5573aa)});
 // Distinct pinning center is a generic defect, not a particular engineered geometry.
 let pin=pts.reduce((a,b)=>Math.hypot(...a)<Math.hypot(...b)?a:b,pts[0]);box(g,.39,.12,.39,mats.pin,pin[0],.15,pin[1]);cyl(g,.046,1.40,mats.copper,pin[0],.45,pin[1]);
 return {g,pts,pin}
}
const vort=group();const vortexStates=[.10,.15,.20,.25,.30,.35].map(B=>({B,...vortexPatch(vort,1.52*Math.sqrt(.10/B),5)}));
// Conventional pairing visualization: generic lattice with elastic displacement, no actual electron trajectories implied.
const lattice=group();let grid=[];for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){let x=i*.91,y=j*.92,z=k*.94;let o=sphere(lattice,.16,mats.lattice,x,y,z);grid.push({o,x,y,z});if(i<3)line3(lattice,V(x,y,z),V(x+.91,y,z),mats.wire,.012);if(j<1)line3(lattice,V(x,y,z),V(x,y+.92,z),mats.wire,.012);if(k<1)line3(lattice,V(x,y,z),V(x,y,z+.94),mats.wire,.012);}
const e1=sphere(lattice,.25,mats.blue,-1.9,.33,.22),e2=sphere(lattice,.25,mats.copper,1.9,.33,-.22);
const mom1=arrow3(lattice,V(-1.9,.70,.22),V(1,0,0),.75,0x287abc),mom2=arrow3(lattice,V(1.9,.70,-.22),V(-1,0,0),.75,0xad583d);
const wave=torus(lattice,.55,.025,mats.wire,0,.2,0);wave.rotation.y=Math.PI/2;wave.rotation.x=0;
function setCamera(span,xyz,look=[0,0,0]){cam.left=-span;cam.right=span;cam.bottom=-span*H/W;cam.top=span*H/W;cam.position.set(...xyz);cam.lookAt(...look);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function label(t,x,y,{c=ink,fs=19,anchor='middle',dir='rtl',weight=700}={}){return `<text x="${x}" y="${y}" text-anchor="${anchor}" direction="${dir}" font-family="Vazir,Arial,sans-serif" font-size="${fs}" font-weight="${weight}" fill="${c}">${esc(t)}</text>`}
function line(x1,y1,x2,y2,c='#cad5e2',w=1,dash=''){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`}
function badge(t,x,y,w,c=violet,fs=17,dir='rtl'){return `<rect x="${x}" y="${y}" width="${w}" height="35" rx="9" fill="#fffffff0" stroke="${c}" stroke-width="1.2"/>`+label(t,x+w/2,y+24,{c,fs,dir})}
function rect(x,y,w,h,fill='#ffffffef',stroke='#cbd6e4',rad=12){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}"/>`}
function plot({x=79,y=67,w=657,h=300,xmin=0,xmax=1,ymin=0,ymax=1,xt=5,yt=4,xname='T/Tc',yname='Δ/Δ0',series=[],cursor=null,show=1,zone=null,ydigits=2,xdigits=1}){
  let X=t=>x+(t-xmin)/(xmax-xmin)*w,Y=t=>y+h-(t-ymin)/(ymax-ymin)*h;let b=rect(x-50,y-38,w+88,h+87);
  if(zone){b+=`<path d="M${X(xmin)},${Y(ymin)} L${Array.from({length:201},(_,i)=>{let u=xmin+(xmax-xmin)*i/200;return `${X(u)},${Y(zone(u))}`}).join(' L')} L${X(xmax)},${Y(ymin)} Z" fill="#dcefe7" opacity=".82"/>`;}
  for(let i=0;i<=yt;i++){let v=ymin+(ymax-ymin)*i/yt;b+=line(x,Y(v),x+w,Y(v))+label(v.toFixed(ydigits),x-9,Y(v)+5,{c:gray,fs:14,anchor:'end',dir:'ltr',weight:500})}
  for(let i=0;i<=xt;i++){let v=xmin+(xmax-xmin)*i/xt;b+=line(X(v),y,X(v),y+h)+label(v.toFixed(xdigits),X(v),y+h+22,{c:gray,fs:14,dir:'ltr',weight:500})}
  b+=line(x,y+h,x+w,y+h,ink,2)+line(x,y,x,y+h,ink,2)+label(xname,x+w/2,y+h+37,{fs:17,dir:'ltr'})+label(yname,x+2,y-14,{fs:17,anchor:'start',dir:'ltr'});
  for(let s of series){let pts=Array.from({length:201},(_,i)=>{let u=xmin+(xmax-xmin)*i/200*show;return `${X(u).toFixed(2)} ${Y(s.f(u)).toFixed(2)}`});b+=`<path d="M${pts.join(' L')}" fill="none" stroke="${s.c}" stroke-width="3.9" stroke-linecap="round" stroke-linejoin="round" ${s.dash?'stroke-dasharray="7 5"':''}/>`;}
  if(cursor!==null){b+=line(X(cursor),y,X(cursor),y+h,copper,1.6,'5 4');for(let s of series){let q=s.f(cursor);b+=`<circle cx="${X(cursor)}" cy="${Y(q)}" r="6" fill="${s.c}" stroke="white" stroke-width="2"/>`}}
  return b
}
function delta(t){t=clamp(t);let a=t*(DATA.deltas.length-1),i=Math.min(DATA.deltas.length-2,Math.floor(a)),f=a-i;return DATA.deltas[i][1]*(1-f)+DATA.deltas[i+1][1]*f}
const meissnerStages=[
 {a:0,b:10,title:'ابتدا میدان در ماده حضور دارد',phase:'میدان و حالت عادی',en:'NORMAL STATE · FIELD ALREADY PRESENT',sub:'ماده ابتدا بالاتر از دمای بحرانی و در میدانِ ضعیف است.',acc:violet,lines:['در فلز عادی پس از فروکش جریان گردابی، میدان ایستا در حجم نمونه نفوذ دارد.','این مرحله شرایط آغاز مشترک هر دو آزمایش ذهنی است.'],formula:'T > Tc   ·   B ≠ 0',take:'خطوط سه‌بعدی فقط نمایش میدان‌اند، نه ذرات یا مسیر حرکت.'},
 {a:10,b:22,title:'صفر شدن مقاومت، تمام داستان نیست',phase:'اثر مایسنر',en:'PERFECT CONDUCTOR ≠ SUPERCONDUCTOR',sub:'دو مسیر با میدان اولیه یکسان و سرمایش در میدان ثابت',acc:copper,lines:['رسانای کامل فرضی با مقاومت صفر، شار از پیش حاضر را حفظ می‌کند.','ابررسانای نوع اول در میدان به اندازه کافی ضعیف، در تعادل میدان را از بخش عمده حجم بیرون می‌راند.'],formula:'R = 0   ⇏   Bbulk ≈ 0',take:'کره ایدئال با R≫λ؛ خطوط بیرونی از حل میدان به دست آمده‌اند.'},
 {a:22,b:32,title:'در سطح، میدان ناگهان صفر نمی‌شود',phase:'عمق نفوذ لندن',en:'LONDON PENETRATION · PLANAR LIMIT',sub:'مدل نیم‌فضای ایدئال؛ فاصله از سطح بر حسب λ',acc:teal,lines:['در میدان موازی سطحِ تخت، جریان پوششی در لایه نازکی توزیع می‌شود.','در مدل خطی لندن میدان درون ماده به‌طور نمایی می‌کاهد؛ λ عمق مشخصه است.'],formula:'B(x)/B(0) = exp(−x/λ)',take:'در x=λ میدان حدود ۳۶٫۸٪ مقدار سطح است؛ ضخامت واقعی به ماده و دما بستگی دارد.'},
 {a:32,b:44,title:'نوع دوم: شار به گردابه‌های کوانتیده راه می‌یابد',phase:'حالت آمیخته و شار',en:'TYPE II · VORTEX LATTICE',sub:'گردابه‌ها در حالت آمیخته؛ تعداد تصویر به مقیاس نیست.',acc:violet,lines:['هر گردابهٔ تک‌کوانتومی شار Φ₀ دارد؛ هسته دارای پارامتر نظم سرکوب‌شده است.','با افزایش متوسط القای داخلی، چگالی گردابه‌ها بالا می‌رود. عیوب می‌توانند گردابه را پین کنند.'],formula:'Φ₀ = h/(2e) = 2.068×10⁻¹⁵ Wb',take:'نمونه محاسباتی شبکه مثلثی، نه دادهٔ یک ماده یا میدان بحرانی واقعی.'}
];
const bcsStages=[
 {a:0,b:11,title:'در نظریهٔ BCS، حامل‌ها به‌طور جمعی جفت می‌شوند',phase:'برهم‌کنش و همدوسی',en:'CONVENTIONAL PAIRING · CONCEPT',sub:'برداشت تصویری از شبکه و جفت با تکانه‌های مخالف',acc:violet,lines:['در ابررسانای متعارف، برهم‌کنش مؤثر با ارتعاش شبکه می‌تواند جاذبه‌ای میان الکترون‌ها ایجاد کند.','جفت‌های کوپر در یک حالت کوانتومی همدوس‌اند؛ این شکل مسیر واقعی الکترون یا اندازهٔ جفت نیست.'],formula:'(k, ↑)   ↔   (−k, ↓)',take:'مدل BCS متعارف، نه توضیح عمومی همهٔ ابررساناهای دمای بالا.'},
 {a:11,b:22,title:'برای برانگیختگی شبه‌ذره، شکاف انرژی شکل می‌گیرد',phase:'طیف برانگیختگی',en:'BOGOLIUBOV QUASIPARTICLE ENERGY',sub:'مقایسهٔ انرژی برانگیختگی نسبی در حالت عادی و BCS',acc:copper,lines:['نماد ξ انرژی تک‌ذره‌ای نسبت به سطح فرمی است. در مدل BCS، کمینهٔ انرژی E برابر Δ است.','برای ایجاد دو شبه‌ذره در حالت ایدئال همسانگرد، آستانهٔ انرژی دست‌کم ۲Δ است.'],formula:'E(ξ) = √(ξ² + Δ²)',take:'انرژی‌ها با Δ(0) نرمال شده‌اند؛ منحنی پیوسته محاسباتی است.'},
 {a:22,b:34,title:'با نزدیک شدن به دمای بحرانی، شکاف بسته می‌شود',phase:'Δ در برابر دما',en:'WEAK-COUPLING BCS · NUMERICAL GAP',sub:'حل عددی معادلهٔ شکاف برای یک ماده فرضی با Tc = 10 K',acc:teal,lines:['معادله شکاف با قطع انرژی فرضی ۸۰kBTc و کوپل ضعیف حل شده است. منحنی داده تجربی نیست.','در حد کوپل ضعیف همسانگرد، نسبت ۲Δ(0)/(kBTc) نزدیک ۳٫۵۳ است.'],formula:'2Δ(0)/(kB Tc) ≈ 3.528',take:'برای مثال Tc=10K، Δ(0) ≈ 1.520 meV؛ تعمیم به مواد نامتعارف مجاز نیست.'},
 {a:34,b:44,title:'دما و میدان، محدودهٔ فاز ابررسانا را تعیین می‌کنند',phase:'مرز بحرانی نوع اول',en:'TYPE I · PHENOMENOLOGICAL BOUNDARY',sub:'تقریب سهموی ساده برای میدان بحرانی؛ هندسهٔ ایدئال',acc:violet,lines:['برای نوع اول، در مدل آموزشی سهموی، میدان بحرانی با دما افت می‌کند.','در بالای مرز، فاز عادی پایدار است. در نوع دوم دو مرز Hc1 و Hc2 و محدودیت جریان مهم‌اند.'],formula:'Hc(T)/Hc(0) ≈ 1 − (T/Tc)²',take:'این رابطه یک تقریب پدیدارشناختی است؛ نه منحنی Hc₂ یا Jc و نه مشخصات ماده‌ای واقعی.'}
];
function panel(s,t,stages){document.documentElement.style.setProperty('--accent',s.acc);document.querySelector('#title').textContent=s.title;document.querySelector('#sub').textContent=s.sub;document.querySelector('#phase').textContent='۰'+(stages.indexOf(s)+1)+' / '+s.phase;document.querySelector('#en').textContent=s.en;document.querySelector('#copy').innerHTML=s.lines.map(q=>'<p>'+esc(q).replace(/(BCS|R≫λ|Φ₀|ξ|Δ\(0\)|۲Δ\(0\)\/\(kBTc\)|۲Δ|Δ|E|۸۰kBTc|Tc=10K|1\.520 meV|x=λ|Hc1|Hc2)/g,m=>'<bdi dir="ltr">'+m+'</bdi>')+'</p>').join('');document.querySelector('#formula').textContent=s.formula;document.querySelector('#take').innerHTML=esc(s.take).replace(/(R≫λ|BCS|Tc=10K|Δ\(0\)|1\.520 meV|x=λ|Hc₂|Jc|Hc1|Hc2)/g,m=>'<bdi dir="ltr">'+m+'</bdi>');document.querySelector('#ticks').innerHTML=stages.map(q=>`<div class="tick"><i style="width:${100*clamp((t-q.a)/(q.b-q.a))}%;background:${q.acc}"></i><small>${q.phase}</small></div>`).join('');document.querySelector('#clock').textContent=t.toFixed(1)+' / '+duration+' s';document.querySelector('#ref').textContent=kind==='meissner'?'MIT OCW 6.763 · NIST CODATA 2022  |  مدل آموزشی، نه اندازه‌گیری':'BCS 1957 · MIT OCW 6.763  |  منحنی نظری، نه اندازه‌گیری'}
window.renderAt=t=>{let stages=kind==='meissner'?meissnerStages:bcsStages,i=stages.findIndex(s=>t<s.b);if(i<0)i=3;let s=stages[i],u=clamp((t-s.a)/(s.b-s.a));groups.forEach(g=>g.visible=false);let a='',show3d=true;
 if(kind==='meissner'){
   if(i===0){normal.visible=true;let ang=.37+.12*Math.sin(Math.PI*u);setCamera(4.9,[8*Math.sin(ang),1.7,8*Math.cos(ang)]);a+=badge('نمونهٔ عادی',28,22,160,copper)+badge('میدان از قبل برقرار است',520,22,260,blue)+badge('B ≠ 0',316,409,180,blue,18,'ltr')+badge(`T/Tc = ${(1.30-.26*ease(u)).toFixed(2)}`,24,352,196,copper,18,'ltr')}
   if(i===1){compare.visible=true;let a0=ease((u-.08)/.32);opacity(rightNormal,1-a0);opacity(rightSC,a0);setCamera(5.55,[.10+.2*Math.sin(u*Math.PI),1.5,12]);a+=badge('رسانای کامل فرضی',20,18,300,copper)+badge('ابررسانای نوع اول',490,18,300,violet)+badge('شار اولیه باقی می‌ماند',36,399,272,copper)+badge(a0<.95?'سرمایش در میدان ثابت':'شار حجمی دفع می‌شود',500,399,280,violet)+line(406,72,406,391,'#8596af',1.4,'5 6')+label(a0<.95?'گذار تصویری دو حالت، نه مدل زمانی':'حلقهٔ مسی = جریان پوششی',406,451,{fs:14,c:copper});}
   if(i===2){show3d=false;let cursor=5*ease(u);a+=plot({x:87,y:70,w:637,h:298,xmin:0,xmax:5,xt:5,ymin:0,ymax:1,yt:4,ydigits:2,xdigits:0,xname:'x / λ',yname:'B(x) / B(0)',series:[{c:teal,f:v=>Math.exp(-v)}],cursor})+line(214,70,214,368,copper,1.6,'5 5')+badge('x/λ = 1 → B/B(0) = 0.368',321,13,426,copper,17,'ltr')+badge(`x/λ = ${cursor.toFixed(2)}   B/B(0) = ${Math.exp(-cursor).toFixed(3)}`,188,417,455,teal,17,'ltr');}
   if(i===3){vort.visible=true;let ix=Math.min(vortexStates.length-1,Math.floor(u*vortexStates.length)),B=vortexStates[ix].B;vortexStates.forEach((q,j)=>q.g.visible=j===ix);let v={density_per_um2:B/DATA.flux_quantum_Wb*1e-12,spacing_nm:Math.sqrt(2*DATA.flux_quantum_Wb/(Math.sqrt(3)*B))*1e9};let ang=.50+.14*Math.sin(Math.PI*u);setCamera(5.3,[9*Math.sin(ang),7,9*Math.cos(ang)],[0,0,0]);a+=badge('شبکهٔ مثلثی مفهومی',20,16,270,violet)+badge('پین‌شدن در نقص · مفهومی',495,16,298,copper)+badge(`⟨B⟩ = ${B.toFixed(2)} T`,25,407,218,blue,17,'ltr')+badge(`n = ${v.density_per_um2.toFixed(1)} µm⁻²`,280,407,236,teal,17,'ltr')+badge(`a = ${v.spacing_nm.toFixed(1)} nm`,550,407,236,violet,17,'ltr');}
 }else{
   if(i===0){lattice.visible=true;setCamera(4.7,[5.5+.4*Math.sin(u*Math.PI),3.5,9]);for(let q of grid){let g=.18*Math.exp(-q.x*q.x/3)*Math.sin(2*Math.PI*u*1.5-q.x*1.1);q.o.position.set(q.x,q.y+g,q.z)}e1.position.set(-1.7+.40*ease(u),.33,.22);e2.position.set(1.7-.40*ease(u),.33,-.22);mom1.position.set(e1.position.x,.79,.22);mom2.position.set(e2.position.x,.79,-.22);wave.scale.setScalar(1+.18*Math.sin(u*2*Math.PI));a+=badge('شبکهٔ یون‌ها · نمایش مفهومی',18,15,290,violet)+badge('تکانه‌های مخالف',534,15,258,copper)+badge('جفت کوپر و حالت همدوس؛ اندازهٔ تصویری واقعی نیست',107,407,598,teal)}
   if(i===1){show3d=false;let t0=.30+.52*ease(u),dd=delta(t0);a+=plot({x:82,y:75,w:654,h:290,xmin:-3,xmax:3,xt:6,ymin:0,ymax:3.40,yt:4,ydigits:1,xdigits:0,xname:'ξ / Δ(0)',yname:'E / Δ(0)',series:[{c:'#9aa7b9',f:x=>Math.abs(x),dash:true},{c:violet,f:x=>Math.sqrt(x*x+dd*dd)}],cursor:0})+badge('Normal: E = |ξ|',305,14,244,gray,16,'ltr')+badge('BCS: E = √(ξ²+Δ²)',555,14,225,violet,15,'ltr')+badge(`T/Tc = ${t0.toFixed(2)}   Δ/Δ(0) = ${dd.toFixed(3)}`,172,417,471,violet,17,'ltr')+label('کمینه انرژی Δ',407,367-85.3*dd-15,{c:copper,fs:17});}
   if(i===2){show3d=false;let t0=.05+.949*ease(u),dd=delta(t0);a+=plot({x:84,y:71,w:650,h:296,xmin:0,xmax:1,ymin:0,ymax:1.05,xt:5,yt:4,xdigits:1,ydigits:2,xname:'T / Tc',yname:'Δ(T) / Δ(0)',series:[{c:teal,f:delta}],cursor:t0})+badge('حل عددی BCS، قطع انرژی 80 kBTc',265,12,485,teal,16)+badge(`T = ${(10*t0).toFixed(2)} K    Δ = ${(dd*DATA.delta0_meV).toFixed(3)} meV`,149,417,517,teal,17,'ltr')}
   if(i===3){show3d=false;let t0=.09+.86*ease(u),f=x=>Math.max(0,1-x*x);a+=plot({x:87,y:68,w:650,h:301,xmin:0,xmax:1,xt:5,ymin:0,ymax:1.05,yt:4,xdigits:1,ydigits:2,xname:'T / Tc',yname:'Hc / Hc(0)',series:[{c:violet,f}],zone:f,cursor:t0})+label('فاز ابررسانا',283,278,{c:teal,fs:23})+label('فاز عادی',632,127,{c:copper,fs:22})+badge(`T/Tc = ${t0.toFixed(2)}    Hc/Hc(0) ≈ ${f(t0).toFixed(3)}`,147,417,528,violet,17,'ltr');}
 }
 document.querySelector('#stage3d').style.visibility=show3d?'visible':'hidden';document.querySelector('#annotations').innerHTML=a;if(show3d)renderer.render(sc,cam);panel(s,t,stages)
};
window.renderAt(0);
