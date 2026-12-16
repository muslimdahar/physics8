/* بحر الفيزياء — المختبرات التفاعلية (ملء الشاشة) */
{
const NS='http://www.w3.org/2000/svg';
const $=(t,a={},h='')=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);if(h)e.innerHTML=h;return e};
const fx=(v,d=2)=>(+v).toFixed(d);

/* modal shell */
const lab=$('div',{class:'lab',role:'dialog','aria-modal':'true'});
lab.innerHTML='<header><span class="ic">🔬</span><div><b></b><small></small></div><button class="x" aria-label="إغلاق"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></header><div class="lb"><div class="stage"></div><div class="panel"></div></div>';
document.body.append(lab);
const stage=lab.querySelector('.stage'),panel=lab.querySelector('.panel');
let stop=null;
function close(){lab.classList.remove('open');if(stop)stop();stop=null;stage.innerHTML='';panel.innerHTML='';
  if(/^#lab-/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
lab.querySelector('.x').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lab.classList.contains('open'))close()});
function open(key){const L=LABS[key];if(!L)return;
  lab.querySelector('header b').textContent=L.t;lab.querySelector('header small').textContent=L.s;
  stage.innerHTML='';panel.innerHTML='';lab.classList.add('open');stop=L.init()||null}
document.addEventListener('click',e=>{const b=e.target.closest('.labbtn');if(b&&!b.closest('.th'))open(b.dataset.lab)});

/* panel helpers */
const card=(title,html='',cls='')=>{const c=$('div',{class:'card '+cls},(title?'<h4>'+title+'</h4>':'')+html);panel.append(c);return c};
const slider=(c,label,min,max,step,val,unit,cb)=>{
  const l=$('label',{},label+' <span class="v"></span>');const r=$('input',{type:'range',min,max,step,value:val});l.append(r);c.append(l);
  const v=l.querySelector('.v');const f=()=>{v.textContent=r.value+(unit?' '+unit:'');cb(+r.value)};v.textContent=val+(unit?' '+unit:'');r.oninput=f;
  return{set:x=>{r.value=x;f()},get:()=>+r.value}};
const btns=(c,list)=>{const w=$('div',{class:'btns'});list.forEach(([t,f,cls])=>{const b=$('button',{type:'button',class:cls||''},t);b.onclick=()=>f(b);w.append(b)});c.append(w);return w};
const radio=(c,list,cur,cb)=>{const w=btns(c,list.map(([k,t])=>[t,b=>{[...w.children].forEach(x=>x.classList.toggle('on',x===b));cb(k)},'alt'+(k===cur?' on':'')]));return w};
const ro=(c,items)=>{const w=$('div',{class:'ro'});const o={};items.forEach(([k,t])=>{const d=$('div',{},t+'<b>–</b>');w.append(d);o[k]=d.querySelector('b')});c.append(w);return o};
const sum=html=>card('الخلاصة',html,'sum');
const svgEl=vb=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb);stage.append(s);return s};
const ICO={play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',reset:'<path d="M5 12a7 7 0 1 0 2.2-5.1" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3.8 3.5v5.2H9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'};
const ic=(k,t)=>'<span style="display:inline-flex;align-items:center;gap:8px"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="flex:none">'+ICO[k]+'</svg><span>'+t+'</span></span>';
let raf=null;const anim=f=>{cancelAnimationFrame(raf);let t0=null;const st=t=>{if(t0===null)t0=t;const go=f((t-t0)/1000);if(go!==false)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st);return()=>cancelAnimationFrame(raf)};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= LABS ================= */
const LABS={

/* ---------- 4. inertia: coin on a card ---------- */
inertia:{t:'مختبر: القصور الذاتي',s:'اسحب الورقة من تحت قطعة النقود ببطء ثم بسرعة، ولاحظ أين تقع القطعة',init(){
  const s=svgEl('0 0 560 440');
  let speed=1,run=null,state='ready';
  /* model: friction can give the coin at most a_max = mu*g; the card is pulled with acceleration a_card */
  const MU_G=1.5;   /* m/s² — friction limit (μ g) */
  const CUPX=280,CARDY=170,PX=110;   /* px per metre */
  function draw(cardX,coinX,coinY,msg){
    s.innerHTML=`<rect x="0" y="380" width="560" height="60" fill="#3b2a1a"/><rect x="0" y="372" width="560" height="10" fill="#7c5a3a"/>
    <path d="M${CUPX-70} 175 L${CUPX-56} 372 H${CUPX+56} L${CUPX+70} 175" fill="rgba(186,230,253,.18)" stroke="#bae6fd" stroke-width="3"/>
    <rect x="${CUPX-95+cardX}" y="${CARDY-6}" width="190" height="8" rx="2" fill="#d6b88a" stroke="#8a6a3a"/>
    <path d="M${CUPX+95+cardX} ${CARDY-2} h26" stroke="#f1d48a" stroke-width="3"/><circle cx="${CUPX+124+cardX}" cy="${CARDY-2}" r="7" fill="#f1d48a"/>
    <ellipse cx="${CUPX+coinX}" cy="${coinY}" rx="22" ry="7" fill="#e7bd5e" stroke="#8a6a1a" stroke-width="2"/>
    <text x="280" y="40" text-anchor="middle" fill="#e8f6fa" font-size="17" font-family="IBM Plex Sans Arabic">${msg||''}</text>`}
  const c1=card('سرعة السحب');const sp=slider(c1,'تعجيل سحب الورقة',.5,30,.5,speed,'m/s²',v=>{speed=v;reset()});
  btns(c1,[[ic('play','اسحب الورقة'),pull],[ic('reset','أعد'),reset,'alt']]);
  btns(card('تجربتان سريعتان'),[['سحب بطيء',()=>{sp.set(1);pull()},'alt'],['سحب سريع',()=>{sp.set(25);pull()},'alt']]);
  const r=ro(card('القراءات'),[['a','تعجيل الورقة'],['c','أقصى تعجيل يعطيه الاحتكاك للقطعة'],['res','النتيجة']]);
  sum('قطعة النقود تقاوم أي تغيير في حالتها الحركية (<b>القصور الذاتي</b>). عند السحب <b>البطيء</b> يكفي الاحتكاك لتحريكها مع الورقة، فتتحرك معها ولا تسقط في القدح. وعند السحب <b>السريع</b> لا يستطيع الاحتكاك أن يعطيها هذا التعجيل الكبير، فتبقى تقريباً في مكانها وتسقط <b>في القدح</b>.');
  function reset(){if(run)run();run=null;draw(0,0,CARDY-13,'');r.a.textContent=speed+' m/s²';r.c.textContent=MU_G+' m/s²';r.res.textContent='–'}
  function pull(){reset();const slow=speed<=MU_G;
    if(slow){/* coin rides on the card */
      run=anim(t=>{const x=Math.min(.5*speed*t*t*PX,150);draw(x,x,CARDY-13,'');
        if(x>=150){r.res.textContent='تحركت مع الورقة';draw(150,150,CARDY-13,'تحركت القطعة مع الورقة لأن السحب بطيء');return false}});return}
    let fallT=null,kx0=0,ky=CARDY-13,vy=0;
    run=anim(t=>{const xc=.5*speed*t*t*PX;let kx;
      if(fallT===null){kx=.5*MU_G*t*t*PX;if(xc-kx>=95){fallT=t;kx0=kx}}
      if(fallT!==null){kx=kx0;const tf=t-fallT;ky=Math.min(CARDY-13+.5*9.8*tf*tf*PX*1.4,362)}
      draw(Math.min(xc,420),kx,ky,'');
      if(ky>=362){r.res.textContent='سقطت في القدح';draw(Math.min(xc,420),kx,362,'سقطت القطعة في القدح: هذا هو القصور الذاتي');return false}
      if(t>6)return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 5. Newton's second law ---------- */
newton2:{t:'مختبر: القانون الثاني لنيوتن',s:'غيّر القوة المؤثرة وكتلة العربة، وشاهد كيف يتغير التعجيل',init(){
  let F=20,m=10,run=null;
  const s=svgEl('0 0 600 300');
  function draw(x,v){const a=F/m,L=Math.min(48,6+F*0.7);
    s.innerHTML=`<rect x="0" y="210" width="600" height="14" fill="#1e5a80"/>
    ${Array.from({length:7},(_,i)=>`<line x1="${40+i*65}" y1="224" x2="${40+i*65}" y2="236" stroke="#7dd3fc"/><text x="${40+i*65}" y="252" fill="#9fd8e0" font-size="12" text-anchor="middle" font-family="Inter">${i*2} m</text>`).join('')}
    <g transform="translate(${40+x*32.5},0)"><rect x="0" y="${170-Math.min(50,m*1.2)}" width="90" height="${30+Math.min(50,m*1.2)}" rx="6" fill="#0e7490" stroke="#7dd3fc"/>
    <text x="45" y="${195}" text-anchor="middle" fill="#fff" font-size="15" font-family="Inter" font-weight="700">${m} kg</text>
    <circle cx="20" cy="205" r="9" fill="#334155"/><circle cx="70" cy="205" r="9" fill="#334155"/>
    <line x1="92" y1="180" x2="${92+L}" y2="180" stroke="#f87171" stroke-width="6"/><path d="M${92+L} 170 l18 10 l-18 10z" fill="#f87171"/>
    <text x="${100+L/2}" y="168" text-anchor="middle" fill="#fecaca" font-size="15" font-family="Inter" font-weight="700">F = ${F} N</text></g>
    <text x="300" y="40" text-anchor="middle" fill="#f1d48a" font-size="20" font-family="Inter" font-weight="700">a = F / m = ${F} / ${m} = ${fx(a,2)} m/s²</text>
    <text x="300" y="70" text-anchor="middle" fill="#9fd8e0" font-size="15" font-family="Inter">v = ${fx(v,2)} m/s</text>`}
  const c1=card('القوة والكتلة');slider(c1,'القوة المحصلة F',5,60,5,F,'N',v=>{F=v;reset()});slider(c1,'كتلة العربة m',2,40,1,m,'kg',v=>{m=v;reset()});
  btns(c1,[[ic('play','حرّك العربة'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات'),[['a','التعجيل a'],['t','زمن قطع 12 m'],['v','السرعة النهائية']]);
  sum('كلما <b>زادت القوة</b> بثبوت الكتلة <b>زاد التعجيل</b> (تناسب طردي). وكلما <b>زادت الكتلة</b> بثبوت القوة <b>قلّ التعجيل</b> (تناسب عكسي)، وهذا هو القانون الثاني لنيوتن <span class="f">F = m a</span>.');
  function reset(){if(run)run();run=null;draw(0,0);r.a.textContent=fx(F/m,2)+' m/s²';r.t.textContent='–';r.v.textContent='–'}
  function go(){reset();const a=F/m,T=Math.sqrt(2*12/a);
    if(reduced){draw(12,a*T);r.t.textContent=fx(T)+' s';r.v.textContent=fx(a*T)+' m/s';return}
    run=anim(t=>{const tt=Math.min(t,T);draw(.5*a*tt*tt,a*tt);if(t>=T){r.t.textContent=fx(T)+' s';r.v.textContent=fx(a*T)+' m/s';return false}})}
  reset();return()=>{if(run)run()}}},

/* ---------- 6. Newton's third law ---------- */
newton3:{t:'مختبر: القانون الثالث لنيوتن',s:'متزلجان يدفع أحدهما الآخر: قوتان متساويتان ومتعاكستان على جسمين مختلفين',init(){
  let m1=40,m2=80,F=200,run=null;
  const s=svgEl('0 0 600 320');const T=.4;   /* push lasts 0.4 s */
  function person(x,m,col,flip){const h=Math.min(1.25,.7+m/160);return `<g transform="translate(${x},235) scale(${flip?-h:h},${h})"><circle cx="0" cy="-118" r="14" fill="${col}"/><path d="M0 -104 L0 -50 M0 -92 L26 -80 M0 -50 L-14 0 M0 -50 L14 0" stroke="${col}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M-26 4 h34 M2 4 h34" stroke="#e5e7eb" stroke-width="4"/></g>`}
  function draw(x1,x2,pushing,v1,v2){
    s.innerHTML=`<rect x="0" y="240" width="600" height="80" fill="#cfe8f7" opacity=".18"/>
    ${person(300-x1-30,m1,'#38bdf8',false)}${person(300+x2+30,m2,'#f59e0b',true)}
    ${pushing?`<line x1="${300-x1-6}" y1="140" x2="${300-x1-70}" y2="140" stroke="#f87171" stroke-width="6"/><path d="M${300-x1-70} 130 l-16 10 l16 10z" fill="#f87171"/><line x1="${300+x2+6}" y1="140" x2="${300+x2+70}" y2="140" stroke="#f87171" stroke-width="6"/><path d="M${300+x2+70} 130 l16 10 l-16 10z" fill="#f87171"/>
    <text x="${300-x1-45}" y="122" fill="#fecaca" text-anchor="middle" font-size="14" font-family="Inter" font-weight="700">${F} N</text><text x="${300+x2+45}" y="122" fill="#fecaca" text-anchor="middle" font-size="14" font-family="Inter" font-weight="700">${F} N</text>`:''}
    <text x="150" y="40" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="Inter">${m1} kg · v = ${fx(v1,2)} m/s</text>
    <text x="450" y="40" text-anchor="middle" fill="#fbbf24" font-size="15" font-family="Inter">${m2} kg · v = ${fx(v2,2)} m/s</text>`}
  const c1=card('المتزلجان');slider(c1,'كتلة المتزلج الأزرق',20,120,5,m1,'kg',v=>{m1=v;reset()});slider(c1,'كتلة المتزلج البرتقالي',20,120,5,m2,'kg',v=>{m2=v;reset()});slider(c1,'قوة الدفع',50,400,50,F,'N',v=>{F=v;reset()});
  btns(c1,[[ic('play','ادفع'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات'),[['f1','القوة على الأزرق'],['f2','القوة على البرتقالي'],['a1','تعجيل الأزرق'],['a2','تعجيل البرتقالي']]);
  sum('القوتان <b>متساويتان في المقدار ومتعاكستان في الاتجاه</b> دائماً، وتؤثر كل واحدة في <b>جسم مختلف</b> (الفعل على أحدهما ورد الفعل على الآخر). لكن المتزلج الأخف كتلةً يكتسب تعجيلاً أكبر حسب <span class="f">a = F / m</span>، فيبتعد أسرع.');
  function reset(){if(run)run();run=null;draw(0,0,false,0,0);r.f1.textContent=F+' N ←';r.f2.textContent='→ '+F+' N';r.a1.textContent=fx(F/m1,2)+' m/s²';r.a2.textContent=fx(F/m2,2)+' m/s²'}
  function go(){reset();const a1=F/m1,a2=F/m2;const PX=40;
    run=anim(t=>{let x1,x2,v1,v2;if(t<T){x1=.5*a1*t*t;x2=.5*a2*t*t;v1=a1*t;v2=a2*t}else{v1=a1*T;v2=a2*T;x1=.5*a1*T*T+v1*(t-T);x2=.5*a2*T*T+v2*(t-T)}
      draw(Math.min(x1*PX,230),Math.min(x2*PX,230),t<T,v1,v2);if(t>4.5)return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 7. work ---------- */
work:{t:'مختبر: الشغل الفيزيائي',s:'اختر الحالة وغيّر القوة والإزاحة، ولاحظ متى تنجز القوة شغلاً',init(){
  const CASES={
    push:{n:'دفع صندوق أفقياً',along:true},
    lift:{n:'رفع صندوق إلى الأعلى',along:true},
    carry:{n:'حمل صندوق والمشي به',along:false},
    wall:{n:'دفع جدار ثابت',along:true,stuck:true}};
  let cs='push',F=20,X=3,run=null;
  const s=svgEl('0 0 600 360');
  function draw(p){const C=CASES[cs];const d=C.stuck?0:X*p;const PX=55;let g='';
    g+=`<rect x="0" y="300" width="600" height="60" fill="#0b2a43"/><line x1="0" y1="300" x2="600" y2="300" stroke="#1e5a80" stroke-width="3"/>`;
    if(cs==='push'){const x=60+d*PX;g+=`<rect x="${x}" y="230" width="80" height="70" rx="6" fill="#b45309" stroke="#f1d48a"/><line x1="${x-70}" y1="265" x2="${x-6}" y2="265" stroke="#f87171" stroke-width="6"/><path d="M${x-6} 255 l14 10 l-14 10z" fill="#f87171"/><text x="${x-40}" y="250" fill="#fecaca" font-size="15" font-family="Inter" text-anchor="middle">F = ${F} N</text>`;
      if(p>0)g+=`<line x1="100" y1="325" x2="${100+d*PX}" y2="325" stroke="#38bdf8" stroke-width="4"/><text x="${100+d*PX/2}" y="348" fill="#7dd3fc" font-size="14" font-family="Inter" text-anchor="middle">X = ${fx(d,2)} m</text>`}
    if(cs==='lift'){const y=230-d*PX*.55;g+=`<rect x="260" y="${y}" width="80" height="70" rx="6" fill="#b45309" stroke="#f1d48a"/><line x1="300" y1="${y-60}" x2="300" y2="${y-6}" stroke="#f87171" stroke-width="6"/><path d="M290 ${y-60} l10 -14 l10 14z" fill="#f87171"/><text x="350" y="${y-40}" fill="#fecaca" font-size="15" font-family="Inter">F = ${F} N ↑</text>
      <line x1="230" y1="300" x2="230" y2="${300-d*PX*.55}" stroke="#38bdf8" stroke-width="4"/><text x="222" y="${300-d*PX*.3}" fill="#7dd3fc" font-size="14" font-family="Inter" text-anchor="end">X = ${fx(d,2)} m</text>`}
    if(cs==='carry'){const x=80+X*p*PX;g+=`<rect x="${x}" y="190" width="70" height="50" rx="6" fill="#b45309" stroke="#f1d48a"/><line x1="${x+35}" y1="300" x2="${x+35}" y2="246" stroke="#f87171" stroke-width="6"/><path d="M${x+25} 252 l10 -14 l10 14z" fill="#f87171"/><text x="${x+45}" y="285" fill="#fecaca" font-size="15" font-family="Inter">F ↑</text>
      <line x1="${x}" y1="160" x2="${x+70}" y2="160" stroke="#38bdf8" stroke-width="4"/><path d="M${x+70} 152 l14 8 l-14 8z" fill="#38bdf8"/><text x="${x+35}" y="148" fill="#7dd3fc" font-size="14" font-family="IBM Plex Sans Arabic" text-anchor="middle">اتجاه الحركة</text>`}
    if(cs==='wall'){g+=`<rect x="380" y="60" width="60" height="240" fill="#64748b" stroke="#cbd5e1"/><line x1="290" y1="200" x2="372" y2="200" stroke="#f87171" stroke-width="6"/><path d="M372 190 l14 10 l-14 10z" fill="#f87171"/><text x="320" y="185" fill="#fecaca" font-size="15" font-family="Inter" text-anchor="middle">F = ${F} N</text><text x="410" y="330" fill="#9fd8e0" font-size="14" font-family="IBM Plex Sans Arabic" text-anchor="middle">الجدار لا يتحرك: X = 0</text>`}
    s.innerHTML=g}
  const c1=card('الحالة');radio(c1,Object.entries(CASES).map(([k,v])=>[k,v.n]),cs,k=>{cs=k;reset()});
  const c2=card('القوة والإزاحة');slider(c2,'القوة F',5,100,5,F,'N',v=>{F=v;reset()});slider(c2,'الإزاحة X',1,8,.5,X,'m',v=>{X=v;reset()});
  btns(c2,[[ic('play','نفّذ'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات <span class="f">W = F × X</span>'),[['f','القوة F'],['x','الإزاحة باتجاه القوة'],['w','الشغل W'],['n','هل أُنجز شغل؟']]);
  sum('تنجز القوة <b>شغلاً</b> عندما تحرّك الجسم <b>إزاحةً باتجاهها</b>: <span class="f">W = F × X</span>. إذا لم يتحرك الجسم (دفع الجدار)، أو كانت الحركة <b>عمودية</b> على القوة (حمل الصندوق والمشي به)، فالشغل يساوي صفراً.');
  function out(p){const C=CASES[cs];const xa=(C.stuck||!C.along)?0:X;r.f.textContent=F+' N';r.x.textContent=fx(xa*(p>=1?1:p),2)+' m';const W=F*xa;r.w.textContent=(p>=1?fx(W,0):'–')+(p>=1?' J':'');r.n.textContent=p>=1?(W>0?'نعم':'لا (الشغل صفر)'):'–'}
  function reset(){if(run)run();run=null;draw(0);out(0)}
  function go(){reset();if(reduced){draw(1);out(1);return}run=anim(t=>{const p=Math.min(t/2,1);draw(p);if(p>=1){out(1);return false}})}
  reset();return()=>{if(run)run()}}},

/* ---------- 8. power ---------- */
power:{t:'مختبر: القدرة',s:'شخصان يصعدان السلّم نفسه: قارن الشغل والزمن والقدرة',init(){
  let m1=50,m2=50,t1=5,t2=8,h=6,run=null;const g=9.8;
  const s=svgEl('0 0 600 380');
  const N=10;
  function stairs(x0,w){let p='';for(let i=0;i<N;i++){p+=`<rect x="${x0+i*w/N}" y="${330-(i+1)*25}" width="${w/N+.5}" height="${(i+1)*25}" fill="#1e5a80" stroke="#0b2a43"/>`}return p}
  function person(x0,w,f,col){const i=Math.min(N-1,Math.floor(f*N));const x=x0+(i+.5)*w/N,y=330-(i+1)*25;return `<g transform="translate(${x},${y})"><circle cx="0" cy="-46" r="8" fill="${col}"/><path d="M0 -38 v22 M0 -16 l-7 16 M0 -16 l7 16 M0 -32 l-9 9 M0 -32 l9 9" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g>`}
  function draw(f1,f2){s.innerHTML=stairs(20,260)+stairs(320,260)+person(20,260,f1,'#38bdf8')+person(320,260,f2,'#f59e0b')+
    `<text x="150" y="24" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="IBM Plex Sans Arabic">الأزرق</text><text x="150" y="44" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="Inter">${m1} kg · ${t1} s</text><text x="450" y="24" text-anchor="middle" fill="#fbbf24" font-size="15" font-family="IBM Plex Sans Arabic">البرتقالي</text><text x="450" y="44" text-anchor="middle" fill="#fbbf24" font-size="14" font-family="Inter">${m2} kg · ${t2} s</text>
    <text x="300" y="360" text-anchor="middle" fill="#9fd8e0" font-size="14" font-family="IBM Plex Sans Arabic">ارتفاع السلّم <tspan font-family="Inter">${h} m</tspan></text>`}
  const c1=card('الشخصان');slider(c1,'كتلة الأزرق',30,100,5,m1,'kg',v=>{m1=v;reset()});slider(c1,'زمن الأزرق',2,15,1,t1,'s',v=>{t1=v;reset()});
  slider(c1,'كتلة البرتقالي',30,100,5,m2,'kg',v=>{m2=v;reset()});slider(c1,'زمن البرتقالي',2,15,1,t2,'s',v=>{t2=v;reset()});
  slider(c1,'ارتفاع السلّم',2,12,1,h,'m',v=>{h=v;reset()});
  btns(c1,[[ic('play','ابدأ الصعود'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات <span class="f">P = W / t</span>'),[['w1','شغل الأزرق'],['w2','شغل البرتقالي'],['p1','قدرة الأزرق'],['p2','قدرة البرتقالي']]);
  sum('الشغل الذي يبذله كل منهما في الصعود يساوي وزنه × ارتفاع السلّم. <b>القدرة</b> هي معدل الشغل المنجز خلال وحدة الزمن <span class="f">P = W / t</span>: من ينجز الشغل نفسه في <b>زمن أقل</b> تكون قدرته <b>أكبر</b>.');
  function out(){const W1=m1*g*h,W2=m2*g*h;r.w1.textContent=fx(W1,0)+' J';r.w2.textContent=fx(W2,0)+' J';r.p1.textContent=fx(W1/t1,1)+' watt';r.p2.textContent=fx(W2/t2,1)+' watt'}
  function reset(){if(run)run();run=null;draw(0,0);out()}
  function go(){reset();if(reduced){draw(1,1);return}const k=Math.max(t1,t2)>6?6/Math.max(t1,t2):1;
    run=anim(t=>{const tt=t/k;draw(Math.min(tt/t1,1),Math.min(tt/t2,1));if(tt>=Math.max(t1,t2))return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 9. energy conservation ---------- */
energy:{t:'مختبر: تحوّلات الطاقة',s:'كرة تتدحرج على منحدر: شاهد الطاقة الكامنة تتحول إلى حركية',init(){
  let m=2,H=5,fric=false,run=null;const g=9.8;
  const s=svgEl('0 0 600 380');
  /* track: y(x) for x in [0,1]; height fraction */
  const hf=x=>.5+.5*Math.cos(Math.PI*x*2);    /* starts high, dips to 0 at middle, back up at end */
  const X0=40,W=520,Y0=300,HP=220;
  function draw(x,E){const PE=E.pe,KE=E.ke,Q=E.q,T=m*g*H;
    let path='M'+Array.from({length:101},(_,i)=>{const u=i/100;return `${X0+u*W} ${Y0-hf(u)*HP}`}).join(' L');
    const bx=X0+x*W,by=Y0-hf(x)*HP-12;
    const bar=(xx,v,c,l)=>{const hh=v/T*150;return `<rect x="${xx}" y="${360-hh}" width="34" height="${hh}" fill="${c}"/><text x="${xx+17}" y="375" fill="#e8f6fa" font-size="12" text-anchor="middle" font-family="IBM Plex Sans Arabic">${l}</text>`};
    s.innerHTML=`<path d="${path}" fill="none" stroke="#7dd3fc" stroke-width="5"/><circle cx="${bx}" cy="${by}" r="12" fill="#f1d48a" stroke="#b45309" stroke-width="2"/>
    <g transform="translate(-255,-190)"><rect x="470" y="200" width="170" height="165" rx="10" fill="#031827" opacity=".7"/>${bar(480,PE,'#38bdf8','كامنة')}${bar(520,KE,'#f59e0b','حركية')}${bar(560,Q,'#ef4444','حرارة')}${bar(600,PE+KE+Q,'#22c55e','الكلية')}</g>`;
    r.pe.textContent=fx(PE,0)+' J';r.ke.textContent=fx(KE,0)+' J';r.q.textContent=fx(Q,0)+' J';r.t.textContent=fx(PE+KE+Q,0)+' J'}
  const c1=card('الكرة والمنحدر');slider(c1,'كتلة الكرة m',1,10,1,m,'kg',v=>{m=v;reset()});slider(c1,'ارتفاع البداية h',1,10,1,H,'m',v=>{H=v;reset()});
  radio(c1,[['0','بلا احتكاك'],['1','مع احتكاك']],'0',k=>{fric=k==='1';reset()});
  btns(c1,[[ic('play','أطلق الكرة'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('الطاقة'),[['pe','الكامنة P.E'],['ke','الحركية K.E'],['q','حرارة (احتكاك)'],['t','الطاقة الكلية']]);
  sum('في أعلى المنحدر طاقة الكرة <b>كامنة</b> <span class="f">P.E = m g h</span>. عند نزولها تتحول إلى <b>حركية</b>، ثم تعود كامنة عند صعودها. ومن دون احتكاك تبقى <b>الطاقة الكلية ثابتة</b> (قانون حفظ الطاقة). ومع الاحتكاك يتحول جزء منها إلى <b>حرارة</b>، ولا تفنى.');
  const LEN=10;   /* horizontal length of the track in metres */
  const dh=x=>-.5*Math.PI*2*Math.sin(Math.PI*x*2);   /* d(hf)/dx */
  let q=0;
  const XS=.08,HS=hf(.08);   /* the ball starts a little way down the slope, at height h */
  const state=x=>{const T=m*g*H;const pe=m*g*H*hf(x)/HS;return{pe:Math.min(pe,T),ke:Math.max(0,T-pe-q),q}};
  function reset(){if(run)run();run=null;q=0;draw(XS,state(XS))}
  function go(){reset();let x=XS,dir=1,stopped=false;const f=fric?.1*m*g:0;
    if(reduced){draw(.5,state(.5));return}
    run=anim(t=>{for(let k=0;k<40;k++){const dt=1/2400;const E=state(x);const v=Math.sqrt(2*E.ke/m);
        const dsdx=Math.sqrt(LEN*LEN+Math.pow(H/HS*dh(x),2));let dx=(v*dt)/dsdx;if(v<.05)dx=.00004;   /* nudge off turning points */
        const nx=x+dir*dx;const ds=Math.abs(nx-x)*dsdx;const nq=q+f*ds;
        if(m*g*H-m*g*H*hf(nx)/HS-nq<0){dir=-dir;continue}
        x=Math.min(1,Math.max(0,nx));q=nq;if(x>=1||x<=0)dir=-dir;
        if(fric&&m*g*H-q<m*g*H*.02){stopped=true;break}}
      if(stopped){x=.5;q=m*g*H;draw(.5,{pe:0,ke:0,q:m*g*H});return false}
      draw(x,state(x));if(t>20)return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 10. levers ---------- */
lever:{t:'مختبر: العتلات',s:'اختر نوع العتلة وغيّر المقاومة والذراعين، واحسب القوة اللازمة للاتزان',init(){
  let kind=1,L=60,dL=20,dF=40,run=null;
  const s=svgEl('0 0 600 330');
  const TYPES={1:{n:'النوع الأول',ex:'المقص، الميزان ذو الكفتين'},2:{n:'النوع الثاني',ex:'مفتاح العلبة، كسارة البندق'},3:{n:'النوع الثالث',ex:'الكابسة الورقية، الملقط'}};
  function geo(){/* positions along the bar (cm from left end of a 100 cm bar drawn 500 px) */
    if(kind===1)return{p:50,f:50-dF,l:50+dL};
    if(kind===2)return{p:0,l:dL,f:dF};
    return{p:0,f:dF,l:dL}}
  function draw(tilt){const G=geo(),X=c=>50+c*5,F=L*dL/dF;const y=175;
    const arrow=(x,down,len,col,lab)=>down?`<line x1="${x}" y1="${y-len}" x2="${x}" y2="${y-14}" stroke="${col}" stroke-width="6"/><path d="M${x-9} ${y-16} l9 14 l9 -14z" fill="${col}"/>${lab2(x,y-len-30,col,lab)}`
      :`<line x1="${x}" y1="${y+len}" x2="${x}" y2="${y+14}" stroke="${col}" stroke-width="6"/><path d="M${x-9} ${y+16} l9 -14 l9 14z" fill="${col}"/>${lab2(x,y+len+20,col,lab)}`;
    const lab2=(x,yy,col,t)=>{const [a,b]=t.split('|');return `<text x="${x}" y="${yy}" text-anchor="middle" fill="${col}" font-size="14" font-family="IBM Plex Sans Arabic" font-weight="700">${a}</text>`+(b?`<text x="${x}" y="${yy+18}" text-anchor="middle" fill="${col}" font-size="15" font-family="Inter" font-weight="700">${b}</text>`:'')};
    const fUp=kind!==1;   /* in classes 2 and 3 the force pulls upward */
    s.innerHTML=`<g transform="rotate(${tilt} ${X(G.p)} ${y})"><rect x="50" y="${y-7}" width="500" height="14" rx="5" fill="#c08a4a" stroke="#f1d48a"/>
      ${arrow(X(G.l),true,70,'#f87171','المقاومة|'+L+' N')}
      ${fUp?arrow(X(G.f),false,70,'#4ade80','القوة|F'):arrow(X(G.f),true,70,'#4ade80','القوة|F')}</g>
      <path d="M${X(G.p)-16} ${y+30} L${X(G.p)} ${y+7} L${X(G.p)+16} ${y+30}z" fill="#94a3b8"/><text x="${X(G.p)}" y="${y+50}" text-anchor="middle" fill="#cbd5e1" font-size="13" font-family="IBM Plex Sans Arabic">المرتكز</text>
      <text x="300" y="30" text-anchor="middle" fill="#f1d48a" font-size="17" font-family="IBM Plex Sans Arabic">${TYPES[kind].n} · مثل: ${TYPES[kind].ex}</text>
      <text x="300" y="315" text-anchor="middle" fill="#e8f6fa" font-size="16" font-family="Inter">F × ${dF} = ${L} × ${dL} &nbsp;→&nbsp; F = ${fx(F,2)} N</text>`}
  const c1=card('نوع العتلة');radio(c1,[['1','الأول'],['2','الثاني'],['3','الثالث']],'1',k=>{kind=+k;fix();reset()});
  let sL=null,sF=null;const c2=card('المقاومة والذراعان');slider(c2,'المقاومة (الحمل)',10,100,5,L,'N',v=>{L=v;reset()});
  sL=slider(c2,'ذراع المقاومة',5,50,5,dL,'cm',v=>{dL=v;fix();reset()});sF=slider(c2,'ذراع القوة',5,50,5,dF,'cm',v=>{dF=v;fix();reset()});
  let fixing=false;
  function fix(){/* class 2: force arm longer than load arm; class 3: load arm longer (fulcrum at one end) */
    if(fixing||!sL||!sF)return;fixing=true;
    if(kind===2&&dF<=dL){if(dL>=50)sL.set(40);sF.set(Math.min(50,dL+10))}
    if(kind===3&&dL<=dF){if(dF>=50)sF.set(40);sL.set(Math.min(50,dF+10))}
    fixing=false}
  const r=ro(card('القراءات'),[['f','القوة اللازمة F'],['ma','الفائدة الميكانيكية'],['g','نوع الربح']]);
  sum('<b>قانون العتلات:</b> القوة × ذراعها = المقاومة × ذراعها. <b>الفائدة الميكانيكية</b> = المقاومة ÷ القوة = ذراع القوة ÷ ذراع المقاومة. إذا كانت أكبر من 1 نحصل على <b>ربح قوة</b>، وإذا كانت أصغر من 1 نحصل على <b>ربح سرعة</b>، ولا يمكن الحصول على الاثنين معاً.');
  function reset(){if(run)run();run=null;const F=L*dL/dF,MA=dF/dL;draw(0);r.f.textContent=fx(F,2)+' N';r.ma.textContent=fx(MA,2);
    r.g.textContent=MA>1?'ربح قوة':(MA<1?'ربح سرعة':'لا ربح قوة ولا سرعة')}
  reset();}},

/* ---------- 11. pulleys ---------- */
pulley:{t:'مختبر: البكرات',s:'ارفع الثقل ببكرة ثابتة أو متحركة أو بالاثنتين معاً، وقارن القوة والفائدة الميكانيكية',init(){
  let kind='fixed',L=200,run=null;
  const s=svgEl('0 0 600 420');
  const KIND={fixed:{n:'بكرة ثابتة',ma:1},move:{n:'بكرة متحركة',ma:2},both:{n:'ثابتة ومتحركة معاً',ma:2}};
  function draw(p){const K=KIND[kind];const lift=p*60;const pull=lift*K.ma;let g='';
    g+=`<rect x="80" y="20" width="440" height="14" fill="#475569"/>`;
    const wheel=(x,y)=>`<circle cx="${x}" cy="${y}" r="26" fill="#0b2a43" stroke="#cbd5e1" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="#cbd5e1"/>`;
    const box=(x,y)=>`<rect x="${x-34}" y="${y}" width="68" height="54" rx="6" fill="#b45309" stroke="#f1d48a"/><text x="${x}" y="${y+33}" text-anchor="middle" fill="#fff" font-size="14" font-family="Inter" font-weight="700">${L} N</text>`;
    const rope=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e5e7eb" stroke-width="3"/>`;
    const down=(x,y,t)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+44}" stroke="#4ade80" stroke-width="6"/><path d="M${x-9} ${y+40} l9 14 l9 -14z" fill="#4ade80"/><text x="${x+14}" y="${y+36}" fill="#4ade80" font-size="15" font-family="Inter" font-weight="700">${t}</text>`;
    const up=(x,y,t)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-44}" stroke="#4ade80" stroke-width="6"/><path d="M${x-9} ${y-40} l9 -14 l9 14z" fill="#4ade80"/><text x="${x+14}" y="${y-30}" fill="#4ade80" font-size="15" font-family="Inter" font-weight="700">${t}</text>`;
    if(kind==='fixed'){const by=300-lift,hy=200+pull;
      g+=rope(300,34,300,74)+wheel(300,100)+rope(274,100,274,by)+rope(326,100,326,hy)+box(274,by)+down(326,hy,'F = '+fx(L,0)+' N')}
    else{const wy=(kind==='move'?300:260)-lift;
      g+=rope(210,34,210,wy)+wheel(236,wy)+rope(236,wy,236,wy+30)+box(236,wy+30);
      if(kind==='move'){const hy=250-pull;g+=rope(262,wy,262,hy)+up(262,hy,'F = '+fx(L/2,0)+' N')}
      else{const hy=200+pull;g+=rope(288,34,288,74)+wheel(288,100)+rope(262,wy,262,100)+rope(314,100,314,hy)+down(314,hy,'F = '+fx(L/2,0)+' N')}}
    g+=`<text x="300" y="405" text-anchor="middle" fill="#9fd8e0" font-size="14" font-family="IBM Plex Sans Arabic">ارتفع الثقل <tspan font-family="Inter">${fx(lift/100,2)} m</tspan> · سُحب الحبل <tspan font-family="Inter">${fx(pull/100,2)} m</tspan></text>`;
    s.innerHTML=g}
  const c1=card('نوع البكرة');radio(c1,Object.entries(KIND).map(([k,v])=>[k,v.n]),kind,k=>{kind=k;reset()});
  const c2=card('الثقل');slider(c2,'المقاومة (وزن الثقل)',50,500,50,L,'N',v=>{L=v;reset()});
  btns(c2,[[ic('play','ارفع الثقل'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات'),[['f','القوة اللازمة F'],['ma','الفائدة الميكانيكية'],['d','اتجاه القوة']]);
  sum('<b>البكرة الثابتة</b> محورها ثابت: القوة = المقاومة، والفائدة الميكانيكية = 1، وتُستعمل لتغيير اتجاه القوة. <b>البكرة المتحركة</b> تتحرك مع الثقل: القوة = نصف المقاومة، والفائدة الميكانيكية = 2، لكن نسحب الحبل مسافة ضعف ارتفاع الثقل. وتُستعمل الاثنتان معاً للحصول على ربح القوة مع تغيير اتجاهها.');
  function out(){const K=KIND[kind];r.f.textContent=fx(L/K.ma,0)+' N';r.ma.textContent=K.ma;r.d.textContent=kind==='move'?'إلى الأعلى':'إلى الأسفل'}
  function reset(){if(run)run();run=null;draw(0);out()}
  function go(){reset();if(reduced){draw(1);return}run=anim(t=>{const p=Math.min(t/2.5,1);draw(p);if(p>=1)return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 12. inclined plane & efficiency ---------- */
incline:{t:'مختبر: السطح المائل وكفاءة الآلة',s:'غيّر طول السطح وارتفاعه، وأضف الاحتكاك لترى كفاءة الآلة',init(){
  let Ln=20,h=2,W=500,fr=0,run=null;
  const s=svgEl('0 0 600 360');
  function draw(p){const sc=Math.min(480/Ln,240/h);const x0=60,y0=300,ang=Math.asin(Math.min(h/Ln,1));const base=Math.sqrt(Math.max(Ln*Ln-h*h,0));
    const X1=x0+base*sc,Y1=y0-h*sc;const bx=x0+(X1-x0)*p,by=y0+(Y1-y0)*p;const deg=-ang*180/Math.PI;
    s.innerHTML=`<path d="M${x0} ${y0} L${X1} ${Y1} L${X1} ${y0} Z" fill="#1e5a80" stroke="#7dd3fc" stroke-width="2"/>
    <g transform="translate(${bx},${by}) rotate(${deg})"><rect x="-4" y="-40" width="56" height="40" rx="5" fill="#b45309" stroke="#f1d48a"/><line x1="56" y1="-20" x2="110" y2="-20" stroke="#4ade80" stroke-width="6"/><path d="M110 -29 l14 9 l-14 9z" fill="#4ade80"/></g>
    <text x="${(x0+X1)/2-14}" y="${(y0+Y1)/2-26}" fill="#cbd5e1" font-size="15" font-family="Inter" transform="rotate(${deg} ${(x0+X1)/2} ${(y0+Y1)/2})">L = ${Ln} m</text>
    <text x="${X1+10}" y="${(y0+Y1)/2}" fill="#cbd5e1" font-size="15" font-family="Inter">h = ${h} m</text>
    <line x1="${X1}" y1="${y0}" x2="${X1}" y2="${Y1}" stroke="#f1d48a" stroke-width="2" stroke-dasharray="5 4"/>`}
  const c1=card('السطح المائل');slider(c1,'طول السطح L',4,30,1,Ln,'m',v=>{Ln=v;if(h>=Ln)h=Ln-1;reset()});slider(c1,'الارتفاع h',1,10,1,h,'m',v=>{h=Math.min(v,Ln-1);reset()});
  slider(c1,'وزن الجسم (المقاومة)',100,1000,100,W,'N',v=>{W=v;reset()});
  const c2=card('الاحتكاك');slider(c2,'قوة الاحتكاك على السطح',0,200,10,fr,'N',v=>{fr=v;reset()});
  btns(c2,[[ic('play','اسحب الجسم'),go],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات'),[['ma','الفائدة الميكانيكية L/h'],['f','القوة اللازمة F'],['wi','الشغل المنجز F × L'],['wo','الشغل الناتج W × h'],['e','كفاءة الآلة']]);
  sum('الفائدة الميكانيكية للسطح المائل = طوله ÷ ارتفاعه، فكلما كان أطول وأقل ارتفاعاً احتجنا قوة أقل. <b>الكفاءة</b> = الشغل الناتج ÷ الشغل المنجز <span class="m">× 100%</span>. من دون احتكاك تكون <span class="m">100%</span> (آلة مثالية، وهي غير موجودة عملياً)، ومع الاحتكاك يتحول جزء من الشغل إلى حرارة فتقل الكفاءة.');
  function out(){const F=W*h/Ln+fr;const wi=F*Ln,wo=W*h;r.ma.textContent=fx(Ln/h,2);r.f.textContent=fx(F,1)+' N';r.wi.textContent=fx(wi,0)+' J';r.wo.textContent=fx(wo,0)+' J';r.e.textContent=fx(wo/wi*100,1)+' %'}
  function reset(){if(run)run();run=null;draw(0);out()}
  function go(){reset();if(reduced){draw(1);return}run=anim(t=>{const p=Math.min(t/2.5,1);draw(p*.85);if(p>=1)return false})}
  reset();return()=>{if(run)run()}}},

/* ---------- 1. free fall ---------- */
freefall:{t:'مختبر: السقوط الحر ومقاومة الهواء',s:'أسقط جسمين معاً في الهواء، ثم في أنبوب مفرغ، ثم على سطح القمر',init(){
  const PAIRS={
    fb:{a:{n:'ريشة',vt:.55,draw:'feather'},b:{n:'كرة معدنية',vt:70,draw:'ball',c:'#94a3b8'}},
    wl:{a:{n:'كرة خشب',vt:22,draw:'ball',c:'#c08a4a'},b:{n:'كرة رصاص',vt:75,draw:'ball',c:'#64748b'}},
    pp:{a:{n:'ورقة مسطحة',vt:1.1,draw:'sheet'},b:{n:'ورقة مضغوطة',vt:7,draw:'crumple'}}};
  const ENV={air:{n:'في الهواء',g:9.8,air:true},vac:{n:'أنبوب مفرغ من الهواء',g:9.8,air:false},moon:{n:'على سطح القمر',g:1.63,air:false}};
  let pair='fb',env='air',h=1.5,run=null,res=null;
  const s=svgEl('0 0 560 520');
  const top=40,bot=470,X1=230,X2=360;
  function shape(kind,x,y,o){
    if(kind==='feather')return `<g transform="translate(${x},${y}) rotate(-20)"><path d="M0 -22 C10 -12 9 10 0 22 C-9 10 -10 -12 0 -22Z" fill="#f8fafc" stroke="#cbd5e1"/><path d="M0 -22 L0 26" stroke="#94a3b8" stroke-width="1.6"/></g>`;
    if(kind==='sheet')return `<rect x="${x-22}" y="${y-3}" width="44" height="6" rx="1" fill="#f8fafc" stroke="#94a3b8"/>`;
    if(kind==='crumple')return `<path d="M${x-11} ${y-6} l6 -6 l8 3 l6 -2 l3 8 l-4 7 l-7 5 l-8 -3 l-6 -5z" fill="#f1f5f9" stroke="#94a3b8"/>`;
    return `<circle cx="${x}" cy="${y}" r="15" fill="${o.c}" stroke="#0f172a" stroke-width="1.2"/><circle cx="${x-5}" cy="${y-5}" r="4" fill="#fff" opacity=".45"/>`}
  const yOf=d=>top+(bot-top)*Math.min(d/h,1);
  function draw(da,db){const P=PAIRS[pair],E=ENV[env];
    const dots=E.air?Array.from({length:60},(_,i)=>`<circle cx="${180+(i*53)%230}" cy="${50+(i*97)%410}" r="1.6" fill="#7dd3fc" opacity=".35"/>`).join(''):'';
    const ticks=Array.from({length:6},(_,i)=>{const y=top+(bot-top)*i/5;return `<line x1="120" x2="132" y1="${y}" y2="${y}" stroke="#7dd3fc"/><text x="112" y="${y+4}" fill="#9fd8e0" font-size="13" text-anchor="end" font-family="Inter">${fx(h*i/5,h<5?2:1)} m</text>`}).join('');
    s.innerHTML=`<rect x="160" y="20" width="270" height="${bot-20+18}" rx="18" fill="${E.air?'#0b3554':(env==='moon'?'#0b0f1d':'#08243a')}" stroke="#1e5a80" stroke-width="2"/>${dots}
    <line x1="132" x2="132" y1="${top}" y2="${bot}" stroke="#7dd3fc" stroke-width="2"/>${ticks}
    <rect x="160" y="${bot+8}" width="270" height="10" fill="${env==='moon'?'#9ca3af':'#14532d'}"/>
    <text x="295" y="${bot+42}" text-anchor="middle" fill="#e8f6fa" font-size="16" font-family="IBM Plex Sans Arabic">${E.n} · g = ${E.g} N/kg</text>
    ${shape(P.a.draw,X1,yOf(da),P.a)}${shape(P.b.draw,X2,yOf(db),P.b)}
    <text x="${X1}" y="15" text-anchor="middle" fill="#f1d48a" font-size="14" font-family="IBM Plex Sans Arabic">${P.a.n}</text>
    <text x="${X2}" y="15" text-anchor="middle" fill="#f1d48a" font-size="14" font-family="IBM Plex Sans Arabic">${P.b.n}</text>`}
  /* simulate: returns time to fall h */
  function sim(o){const E=ENV[env];let v=0,d=0,t=0,dt=.0005;const vt=o.vt;
    const pts=[[0,0]];while(d<h&&t<60){const a=E.air?E.g*(1-v*v/(vt*vt)):E.g;v+=a*dt;d+=v*dt;t+=dt;if(pts.length<4000&&(pts.length*0.004<t))pts.push([t,d])}pts.push([t,h]);return{t,pts}}
  const at=(r,t)=>{const p=r.pts;if(t>=r.t)return h;let i=p.findIndex(q=>q[0]>=t);if(i<1)return 0;const [t0,d0]=p[i-1],[t1,d1]=p[i];return d0+(d1-d0)*(t-t0)/(t1-t0)};
  const c1=card('الجسمان');radio(c1,[['fb','ريشة وكرة'],['wl','خشب ورصاص'],['pp','ورقتان']],pair,k=>{pair=k;reset()});
  const c2=card('المكان');radio(c2,[['air','الهواء'],['vac','أنبوب مفرغ'],['moon','القمر']],env,k=>{env=k;reset()});
  const c3=card('الارتفاع');slider(c3,'ارتفاع الإسقاط',1,10,.5,h,'m',v=>{h=v;reset()});
  btns(c3,[[ic('play','أسقط الجسمين'),drop],[ic('reset','أعد'),reset,'alt']]);
  const r=ro(card('القراءات'),[['a','زمن الجسم الأول'],['b','زمن الجسم الثاني'],['d','الفرق بينهما'],['g','التعجيل g']]);
  sum('في <b>الهواء</b> تؤثر مقاومة الهواء في الجسم الخفيف أكثر فيصل متأخراً. في <b>الأنبوب المفرغ</b> وعلى <b>القمر</b> لا يوجد هواء، فيسقط الجسمان <b>سقوطاً حراً</b> ويصلان معاً مهما اختلفت كتلتاهما. وعلى القمر يسقطان أبطأ لأن تعجيل جاذبيته نحو سدس تعجيل الأرض.');
  function show(){const ta=+fx(res.a.t),tb=+fx(res.b.t);r.a.textContent=fx(ta)+' s';r.b.textContent=fx(tb)+' s';r.d.textContent=fx(Math.abs(ta-tb))+' s';r.g.textContent=ENV[env].g+' N/kg'}
  function reset(){if(run)run();run=null;res=null;draw(0,0);Object.values(r).forEach(x=>x.textContent='–');r.g.textContent=ENV[env].g+' N/kg'}
  function drop(){reset();const P=PAIRS[pair];res={a:sim(P.a),b:sim(P.b)};
    if(reduced){draw(h,h);show();return}
    const T=Math.max(res.a.t,res.b.t),k=T>6?6/T:1;   /* speed up very slow falls */
    
    run=anim(t=>{const tt=t/k;draw(at(res.a,tt),at(res.b,tt));if(k<1)s.insertAdjacentHTML('beforeend',`<text x="295" y="${bot-12}" text-anchor="middle" fill="#fde68a" font-size="13" font-family="IBM Plex Sans Arabic">العرض أسرع من الحقيقة · الأزمنة في القراءات حقيقية</text>`);if(tt>=T){show();return false}})}
  reset();return()=>{if(run)run()}}},

/* ---------- 2. mass and weight ---------- */
weight:{t:'مختبر: الكتلة والوزن',s:'غيّر كتلة الجسم والمكان، وقارن قراءة الميزان النابضي بالميزان ذي الكفتين',init(){
  const PL={earth:{n:'الأرض',g:9.8,c:'#1d4ed8'},moon:{n:'القمر',g:1.63,c:'#9ca3af'},jup:{n:'المشتري',g:24.8,c:'#c2410c'}};
  let m=10,pl='earth';
  const s=svgEl('0 0 600 470');
  function draw(){const P=PL[pl],w=m*P.g,ext=Math.min(w/2500*230,230);
    const sl=50+ext,top0=70,n=12;let zz=`M150 ${top0}`;for(let i=0;i<n;i++){zz+=` L${i%2?132:168} ${top0+(i+.5)*sl/n}`}zz+=` L150 ${top0+sl}`;
    const coils=`<path d="${zz}" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linejoin="round"/>`;
    const bh=Math.max(30,Math.min(60,24+m*.36));
    const nk=m;  /* standard masses on the other pan */
    const tilt=0;
    s.innerHTML=`<text x="150" y="28" text-anchor="middle" fill="#f1d48a" font-size="16" font-family="IBM Plex Sans Arabic">الميزان النابضي يقيس الوزن</text>
    <rect x="120" y="40" width="60" height="12" rx="4" fill="#475569"/><line x1="150" y1="52" x2="150" y2="70" stroke="#cbd5e1" stroke-width="3"/>${coils}
    <line x1="150" y1="${120+ext}" x2="150" y2="${140+ext}" stroke="#cbd5e1" stroke-width="3"/>
    <rect x="${150-bh*.8}" y="${140+ext}" width="${bh*1.6}" height="${bh}" rx="6" fill="#0e7490" stroke="#7dd3fc"/>
    <text x="150" y="${140+ext+bh/2+5}" text-anchor="middle" fill="#fff" font-size="13" font-family="Inter" font-weight="700">${m} kg</text>
    <rect x="200" y="60" width="16" height="250" rx="4" fill="#0b2a43" stroke="#1e5a80"/>
    <path d="M190 ${120+ext} l10 -6 v12z" fill="#f1d48a"/>
    <text x="226" y="${124+ext}" fill="#f1d48a" font-size="18" font-family="Inter" font-weight="700">${fx(w,1)} N</text>
    <text x="440" y="28" text-anchor="middle" fill="#f1d48a" font-size="16" font-family="IBM Plex Sans Arabic">الميزان ذو الكفتين يقيس الكتلة</text>
    <path d="M440 300 L440 120" stroke="#94a3b8" stroke-width="6"/><path d="M405 300 h70 l-10 18 h-50z" fill="#475569"/>
    <g transform="rotate(${tilt} 440 120)"><line x1="345" y1="120" x2="535" y2="120" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
    <line x1="355" y1="120" x2="355" y2="200" stroke="#94a3b8"/><line x1="525" y1="120" x2="525" y2="200" stroke="#94a3b8"/>
    <path d="M315 200 h80 a40 14 0 0 1 -80 0z" fill="#64748b"/><path d="M485 200 h80 a40 14 0 0 1 -80 0z" fill="#64748b"/>
    <rect x="${355-bh*.6}" y="${200-bh*.9}" width="${bh*1.2}" height="${bh*.9}" rx="5" fill="#0e7490" stroke="#7dd3fc"/>
    <path d="M${505} 200 h40 l-6 -${Math.min(40,10+nk*.3)} h-28z" fill="#b45309" stroke="#f1d48a"/>
    <text x="525" y="${190-Math.min(40,10+nk*.3)/2}" text-anchor="middle" fill="#fff" font-size="12" font-family="Inter" font-weight="700">${m} kg</text></g>
    <polygon points="434,112 446,112 440,100" fill="#f1d48a"/>
    <text x="440" y="350" text-anchor="middle" fill="#9fd8e0" font-size="14" font-family="IBM Plex Sans Arabic">متزن دائماً: الكتلة لا تتغير بتغير المكان</text>
    <circle cx="300" cy="430" r="26" fill="${P.c}" opacity=".9"/><text x="340" y="436" fill="#e8f6fa" font-size="17" font-family="IBM Plex Sans Arabic">نحن الآن على ${P.n} · g = ${P.g} N/kg</text>`;
    r.m.textContent=m+' kg';r.g.textContent=P.g+' N/kg';r.w.textContent=fx(w,1)+' N';r.e.textContent=fx(m*9.8,1)+' N'}
  const c1=card('الكتلة');slider(c1,'كتلة الجسم',1,100,1,m,'kg',v=>{m=v;draw()});
  const c2=card('المكان');radio(c2,[['earth','الأرض'],['moon','القمر'],['jup','المشتري']],pl,k=>{pl=k;draw()});
  const r=ro(card('القراءات <span class="f">w = m g</span>'),[['m','الكتلة m'],['g','التعجيل g'],['w','الوزن هنا w'],['e','وزنه على الأرض']]);
  sum('<b>الكتلة</b> مقدار المادة في الجسم، فلا تتغير من الأرض إلى القمر إلى المشتري. أما <b>الوزن</b> فهو قوة جذب الكوكب للجسم <span class="f">w = m g</span>، فيتغير بتغير <span class="f">g</span>. على القمر يصبح الوزن نحو سدس وزنه على الأرض.');
  draw();}},

/* ---------- 3. centre of gravity ---------- */
cog:{t:'مختبر: مركز الثقل',s:'علّق الصفيحة من ثقوب مختلفة، وارسم الخط الشاقولي في كل مرة، فتلتقي الخطوط في مركز الثقل',init(){
  const SH={
    plate:{n:'صفيحة غير منتظمة',pts:[[-120,-60],[-40,-110],[60,-95],[130,-30],[115,55],[40,105],[-70,90],[-135,25]],holes:[[-100,-55],[45,-85],[110,40],[-110,25],[25,90]]},
    L:{n:'زاوية على شكل L',pts:[[-110,-110],[-60,-110],[-60,60],[110,60],[110,110],[-110,110]],holes:[[-85,-95],[95,85],[-95,95],[30,85]]}};
  let kind='plate',lines=[],ang=0,pivot=null,run=null;
  const s=svgEl('0 0 560 520');
  function centroid(p){let A=0,cx=0,cy=0;for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length],c=x0*y1-x1*y0;A+=c;cx+=(x0+x1)*c;cy+=(y0+y1)*c}A/=2;return[cx/(6*A),cy/(6*A)]}
  function inter(a,b){/* each line: point p, dir d */const [p,d]=a,[q,e]=b;const den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-6)return null;const t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/den;return[p[0]+d[0]*t,p[1]+d[1]*t]}
  const HX=280,HY=95;   /* hook position in the stage */
  function draw(){const S=SH[kind],G=centroid(S.pts);
    const P=pivot||[0,0];const tr=pivot?`translate(${HX},${HY}) rotate(${ang}) translate(${-P[0]},${-P[1]})`:`translate(${HX},${HY+200})`;
    const L0=lines.map(([p,d])=>`<line x1="${p[0]-d[0]*400}" y1="${p[1]-d[1]*400}" x2="${p[0]+d[0]*400}" y2="${p[1]+d[1]*400}" stroke="#f87171" stroke-width="2.5" stroke-dasharray="7 5"/>`).join('');const L=`<clipPath id="cogClip"><polygon points="${S.pts.map(p=>p.join(',')).join(' ')}"/></clipPath><g clip-path="url(#cogClip)">${L0}</g>`;
    let X='';if(lines.length>=2){const c=inter(lines[0],lines[1]);if(c)X=`<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="#facc15" stroke="#111827" stroke-width="2"/><text transform="translate(${c[0]},${c[1]}) rotate(${pivot?-ang:0}) translate(14,-10)" fill="#facc15" font-size="20" font-family="Inter" font-weight="700">C</text>`}
    s.innerHTML=`
    <rect x="${HX-70}" y="${HY-40}" width="140" height="12" rx="4" fill="#475569"/>
    ${pivot?`<line x1="${HX}" y1="${HY-28}" x2="${HX}" y2="${HY}" stroke="#cbd5e1" stroke-width="2"/>`:''}
    <g transform="${tr}">
      <polygon points="${S.pts.map(p=>p.join(',')).join(' ')}" fill="#1e5a80" stroke="#7dd3fc" stroke-width="3" stroke-linejoin="round" opacity=".95"/>
      ${L}${X}
      ${S.holes.map((h,i)=>`<circle class="hole" data-i="${i}" cx="${h[0]}" cy="${h[1]}" r="11" fill="#031827" stroke="#f1d48a" stroke-width="3" style="cursor:pointer"/>`).join('')}
    </g>
    ${pivot?`<line x1="${HX}" y1="${HY}" x2="${HX}" y2="${HY+330}" stroke="#e5e7eb" stroke-width="1.5"/><path d="M${HX-9} ${HY+330} h18 l-9 22z" fill="#f1d48a"/><text x="${HX+16}" y="${HY+345}" fill="#9fd8e0" font-size="14" font-family="IBM Plex Sans Arabic">شاقول</text>`:''}
    <text x="280" y="505" text-anchor="middle" fill="#9fd8e0" font-size="15" font-family="IBM Plex Sans Arabic">${pivot?'اضغط «ارسم الخط الشاقولي» ثم علّق من ثقب آخر':'اضغط على أي ثقب أصفر لتعليق الصفيحة منه'}</text>`;
    s.querySelectorAll('.hole').forEach(c=>c.onclick=()=>hang(+c.dataset.i));
    r.n.textContent=lines.length;r.c.textContent=lines.length>=2?'وجدناه ✓':'–'}
  function hang(i){const S=SH[kind],G=centroid(S.pts);pivot=S.holes[i];
    const target=90-Math.atan2(G[1]-pivot[1],G[0]-pivot[0])*180/Math.PI;
    if(run)run();if(reduced){ang=target;draw();return}
    const A=25;run=anim(t=>{ang=target+A*Math.exp(-1.6*t)*Math.cos(5*t);draw();if(t>3){ang=target;draw();return false}})}
  function mark(){if(!pivot)return;const S=SH[kind],G=centroid(S.pts);const d=[G[0]-pivot[0],G[1]-pivot[1]],n=Math.hypot(...d);
    if(lines.some(l=>l[0]===pivot))return;lines.push([pivot,[d[0]/n,d[1]/n]]);draw()}
  const c1=card('الجسم');radio(c1,[['plate','صفيحة غير منتظمة'],['L','زاوية L']],kind,k=>{kind=k;lines=[];pivot=null;ang=0;draw()});
  const c2=card('الخطوات');btns(c2,[['ارسم الخط الشاقولي',mark],[ic('reset','ابدأ من جديد'),()=>{lines=[];pivot=null;ang=0;draw()},'alt']]);
  const r=ro(card('النتيجة'),[['n','عدد الخطوط المرسومة'],['c','مركز الثقل C']]);
  sum('عندما يُعلّق الجسم تعليقاً حراً يستقر <b>ومركز ثقله تحت نقطة التعليق مباشرة</b>، فيمر الخط الشاقولي به. لذلك تلتقي خطوط التعليقات المختلفة في نقطة واحدة هي <b>مركز الثقل</b>. وفي الزاوية L قد يقع مركز الثقل <b>خارج مادة الجسم</b>، كما في الحلقة.');
  draw();return()=>{if(run)run()}}}
};

/* open a lab from the page address (#lab-freefall …), e.g. after scanning a printed QR code */
const fromHash=()=>{const m=location.hash.match(/^#lab-([a-z0-9]+)$/);if(m&&LABS[m[1]])open(m[1])};
fromHash();window.addEventListener('hashchange',fromHash);
}
