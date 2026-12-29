(function(){
'use strict';
var root=document.documentElement,$=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
if(!window.gsap||!window.ScrollTrigger)root.classList.remove('motion');
var motion=root.classList.contains('motion');
if(motion){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))},mix=function(a,b,t){return a+(b-a)*t},ease=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};

/* ---------- Navegación ---------- */
var nav=$('#nav'),bar=$('.bar',nav),menuBtn=$('.menu',nav),zones=$$('[data-nav]'),links=$$('nav a',nav);
function setMenu(o){nav.classList.toggle('open',o);menuBtn.setAttribute('aria-expanded',o);menuBtn.textContent=o?'Cerrar':'Menú'}
menuBtn.addEventListener('click',function(){setMenu(!nav.classList.contains('open'))});
links.forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menuBtn.focus()}});
var lastZone,queued=false;
function onScroll(){
  queued=false;
  var probe=nav.offsetHeight*.6,z=zones[0];
  zones.forEach(function(s){if(s.getBoundingClientRect().top<=probe)z=s});
  if(z!==lastZone){lastZone=z;var c=z.dataset.nav.split(',');nav.style.setProperty('--nbg',c[0]);nav.style.setProperty('--nfg',c[1]);
    var host=z.closest('[id]');links.forEach(function(a){if(host&&a.getAttribute('href')==='#'+host.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
  bar.style.transform='scaleX('+clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight),0,1)+')';
}
addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});
addEventListener('resize',onScroll);onScroll();

/* ---------- Portada: pedidos sueltos que se ordenan ---------- */
(function(){
  var hero=$('.hero'),stage=$('.stage'),cv=$('#pedidos'),cx=cv.getContext('2d'),A=$('.a'),B=$('.b'),h1=$('h1');
  var words=['Agregar TX y FL','Crear agente','¿Quién pagó?','Reiniciar leads','Usuario bloqueado','Cargar llamadas','Actualizar stock','Pedido nuevo','Reporte del mes','Factura vencida','Dar de baja','Pasar a la planilla','Cambiar precios','Responder consulta','Sacar un estado','Ventas de hoy','Confirmar pago','Avisar al equipo','Cupón nuevo','Turno para mañana'];
  var W,H,D,chips=[],P=0,target=0,mx=-9999,my=-9999,t0=performance.now(),visible=true,raf=0;
  function rnd(i){var x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}
  function layout(){
    var r=stage.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;
    var g=parseFloat(getComputedStyle(root).getPropertyValue('--g'))||0;g=parseFloat(getComputedStyle(A).paddingLeft);
    var fs=W<700?13:clamp(W/112,14,24),ph=fs*2.35,navH=nav.offsetHeight;
    var cols=clamp(Math.floor((W-2*g)/(fs*12.6)),2,12);
    var top1=(motion?B.getBoundingClientRect().bottom-r.top:0)+H*.045,rowsH=H-top1-g*.6,rows=clamp(Math.floor(rowsH/(ph*1.32)),3,9);
    if(!motion){rows=W<700?6:4}
    var n=cols*rows,cw=(W-2*g)/cols,rh=motion?rowsH/rows:0;
    /* zona libre arriba del título */
    var zt=navH+ph*.7,zb=Math.max(zt+ph*2,h1.offsetTop+A.offsetTop-ph*(W<700?1.5:.9));
    var sc=Math.max(2,Math.round(Math.sqrt(n*(W/((zb-zt)*3.6))))),sr=Math.ceil(n/sc);
    cx.font='600 '+fs+'px "Instrument Sans",sans-serif';
    var old=chips;chips=[];
    for(var i=0;i<n;i++){
      var c=i%cols,ro=Math.floor(i/cols),k=Math.floor(rnd(i+500)*1e6),slot=(i*7+3)%n;
      /* reparto: posiciones sueltas en una grilla con desorden */
      if(n%7===0)slot=(i*11+3)%n;
      var sx=(slot%sc+.5+(rnd(i)-.5)*.9)/sc,sy=(Math.floor(slot/sc)+.5+(rnd(i+90)-.5)*.9)/sr;
      var w=words[(i*3+ro)%words.length];
      chips.push({t:w,w:cx.measureText(w).width+fs*2,h:ph,fs:fs,
        ax:mix(g*.4,W-g*.4,sx),ay:mix(zt,zb,clamp(sy,0,1)),ar:(rnd(i+33)-.5)*1.1,
        bx:g+cw*(c+.5),by:top1+rh*(ro+.5),bw:cw-fs*.7,
        ph:rnd(i+7)*6.28,delay:rnd(i+61)*.32,wave:(c/cols*.8+ro/rows*.2),
        dx:0,dy:0,done:old[i]?old[i].done:0,hit:old[i]?old[i].hit:false,fall:rnd(i+20)});
    }
  }
  function pill(x,y,w,h){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,h/2);else cx.rect(x,y,w,h);cx.fill()}
  function draw(now){
    raf=0;if(!visible)return;
    P+=(target-P)*.14;if(Math.abs(target-P)<.0004)P=target;
    var t=(now-t0)/1000;
    cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);cx.textBaseline='middle';cx.textAlign='left';
    var sort=clamp((P-.08)/.5,0,1);
    for(var i=0;i<chips.length;i++){
      var c=chips[i],k=ease(clamp((sort-c.delay)/.68,0,1)),free=1-k;
      var drop=motion?1-Math.pow(1-clamp((t-.1-c.fall*.9)/.9,0,1),4):1;
      var x=mix(c.ax,c.bx,k)+Math.sin(t*.7+c.ph)*7*free*(motion?1:0),y=mix(c.ay,c.by,k)+Math.cos(t*.6+c.ph*2)*6*free*(motion?1:0)-(1-drop)*(c.ay+120);
      var ddx=x-mx,ddy=y-my,d=Math.sqrt(ddx*ddx+ddy*ddy)||1,R=Math.min(190,W*.2),f=d<R?(1-d/R)*70*free:0;
      c.dx+=(ddx/d*f-c.dx)*.12;c.dy+=(ddy/d*f-c.dy)*.12;x+=c.dx;y+=c.dy;
      var goal=c.hit||P>.6+c.wave*.26?1:0;c.done+=(goal-c.done)*(motion?.18:1);
      var w=mix(c.w,c.bw,k),r=c.ar*free+c.dx*.004;
      cx.save();cx.translate(x,y);cx.rotate(r);
      cx.fillStyle='rgba(11,16,48,'+(.2*free)+')';pill(-w/2+2,-c.h/2+7,w,c.h);
      cx.fillStyle=c.done>.5?'#8CF0BE':(i%4===1?'#C9D4FF':'#fff');pill(-w/2,-c.h/2,w,c.h);
      cx.fillStyle='#0B1030';cx.font='600 '+c.fs+'px "Instrument Sans",sans-serif';
      var tx=-w/2+c.fs,max=w-c.fs*(c.done>.5?3:1.7);
      cx.save();cx.beginPath();cx.rect(tx,-c.h/2,max,c.h);cx.clip();cx.fillText(c.t,tx,1);cx.restore();
      if(c.done>.05){var q=c.done,ex=w/2-c.fs*1.25;cx.globalAlpha=q;cx.strokeStyle='#0B1030';cx.lineWidth=c.fs*.17;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(ex-c.fs*.32,0);cx.lineTo(ex-c.fs*.06,c.fs*.27);cx.lineTo(ex+c.fs*.42,-c.fs*.3);cx.stroke()}
      c.x=x;c.y=y;c.cw=w;cx.restore();
    }
    if(motion)raf=requestAnimationFrame(draw);
  }
  function kick(){if(!raf)raf=requestAnimationFrame(draw)}
  function text(p){
    var a=clamp((p-.04)/.2,0,1),b=clamp((p-.26)/.18,0,1);
    A.style.opacity=1-a;A.style.transform='translateY('+(-a*H*.16)+'px)';A.style.visibility=a>=1?'hidden':'';
    B.style.opacity=b;B.style.transform='translateY('+((1-b)*60)+'px)';
  }
  stage.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;var on=chips.some(function(c){return Math.abs(mx-c.x)<c.cw/2&&Math.abs(my-c.y)<c.h*.8});stage.style.cursor=on?'pointer':''});
  stage.addEventListener('pointerleave',function(){mx=my=-9999});
  stage.addEventListener('click',function(e){
    if(e.target.closest('a'))return;var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    for(var i=chips.length-1;i>=0;i--){var c=chips[i];if(Math.abs(x-c.x)<c.cw/2&&Math.abs(y-c.y)<c.h*.8){c.hit=!c.hit;kick();break}}
  });
  layout();kick();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layout();kick()});
  var lw=innerWidth,lh=innerHeight;
  addEventListener('resize',function(){if(innerWidth===lw&&Math.abs(innerHeight-lh)<130)return;lw=innerWidth;lh=innerHeight;layout();kick()});
  new IntersectionObserver(function(e){visible=e[0].isIntersecting;if(visible)kick()}).observe(stage);
  if(motion)ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom bottom',onUpdate:function(s){target=s.progress;text(target)},onRefresh:function(s){target=s.progress;text(target)}});
})();

/* ---------- Demo del bot ---------- */
(function(){
  var log=$('#log'),btns=$$('#try button'),run=0,timers=[];
  var S={
    estados:[['María, agente','Agregá Texas y Florida'],'Estados TX y FL agregados en ReadyMode. Te mandé el detalle por privado.'],
    alta:[['James, agente','Quiero crear un agente nuevo'],'Solicitud enviada a tu responsable. Si nadie responde en 48 h, vence y te aviso.','aprobar'],
    datos:[['Lucía, agente','No me anda el usuario'],'Te mandé tu usuario y contraseña por privado. El mensaje se borra en 30 s.','borrar'],
    pagos:[['Admin','!sync'],'Hoja actualizada: 412 agentes revisados, 9 con pago vencido y 3 sin suscripción.']
  };
  function add(html,cls){var d=document.createElement('div');d.className='m '+(cls||'');d.innerHTML=html;log.appendChild(d);while(log.children.length>9)log.removeChild(log.firstChild);
    if(motion)gsap.from(d,{scale:.7,y:24,opacity:0,duration:.45,ease:'back.out(1.6)'});log.scrollTo({top:log.scrollHeight,behavior:motion?'smooth':'auto'});return d}
  function wait(ms,f){timers.push(setTimeout(f,motion?ms:0))}
  function play(k){
    timers.forEach(clearTimeout);timers=[];$$('.typing',log).forEach(function(n){n.remove()});
    var s=S[k];add('<small>'+s[0][0]+'</small>'+s[0][1],'me');
    wait(450,function(){var ty=add('<i></i><i></i><i></i>','typing');
      wait(950,function(){ty.remove();var m=add('<small>Bot</small>'+s[1]);
        if(s[2]==='aprobar'){var b=document.createElement('button');b.type='button';b.textContent='Aprobar como responsable';m.appendChild(b);log.scrollTop=log.scrollHeight;
          b.addEventListener('click',function(){b.disabled=true;b.textContent='Aprobado';wait(500,function(){add('<small>Bot</small><span class="ok">Listo.</span> El agente ya está creado y puede entrar.')})})}
        if(s[2]==='borrar')wait(700,function(){var p=add('<small>Bot, mensaje privado (en esta demo dura 6 s)</small>Usuario: agente.demo<br>Contraseña: ejemplo-123<span class="burn"></span>');
          if(motion)gsap.to($('.burn',p),{scaleX:0,duration:6,ease:'none'});
          setTimeout(function(){if(!p.isConnected)return;p.innerHTML='<small>Bot</small>Mensaje borrado por seguridad.'},6000)});
      })});
  }
  btns.forEach(function(b){b.addEventListener('click',function(){run++;play(b.dataset.k)})});
  if(motion){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();setTimeout(function(){if(!run)play('pagos')},700)}},{threshold:.6});io.observe(log)}
})();

/* ---------- Tablero de ventas (datos del Excel de ejemplo) ---------- */
(function(){
  var DATA={"r":[[1,0,0,0,988,1],[1,0,2,0,1256.45,3],[1,0,3,0,1142,2],[1,1,0,0,682,2],[1,1,1,0,787.8,2],[1,2,1,0,4108.75,3],[1,2,1,2,1885,1],[1,3,0,0,418,1],[1,3,1,0,294,1],[1,4,0,0,4717,4],[1,4,0,2,783.75,1],[1,4,2,0,444.6,1],[1,4,3,0,940.5,2],[1,5,0,0,3258.5,2],[1,5,1,0,1160,1],[1,5,1,2,882,1],[1,5,2,0,410.4,1],[2,0,0,0,1744.2,2],[2,0,2,0,720,2],[2,1,1,0,2877,3],[2,1,2,0,308,1],[2,1,3,0,952,1],[2,2,0,0,2646,1],[2,2,2,0,943.2,2],[2,2,3,0,1718,2],[2,3,1,0,551,1],[2,3,3,0,2143.2,3],[2,4,0,0,3644.5,4],[2,4,1,0,1595,1],[2,4,2,0,400,1],[2,4,3,0,782,1],[2,5,0,0,3274.8,3],[2,5,1,0,196,1],[2,5,2,0,836,2],[3,0,0,0,1134,1],[3,0,1,0,4740.5,3],[3,0,2,0,1035.2,2],[3,1,0,0,1039.5,1],[3,1,2,0,896,1],[3,1,3,0,1674.2,3],[3,2,0,0,1573.2,2],[3,2,1,0,2462,3],[3,2,2,0,378,1],[3,3,0,0,855,1],[3,3,2,0,1060.3,3],[3,3,3,0,2138,2],[3,4,0,0,3181,3],[3,4,2,0,3213.1,6],[3,4,3,0,544,1],[3,4,3,2,484.5,1],[3,5,0,0,3654.75,2],[3,5,2,0,1079.4,2],[3,5,3,0,1011.1,2],[4,0,0,0,7563.75,4],[4,0,1,0,1305,1],[4,0,2,0,400,1],[4,0,2,2,171,1],[4,0,3,0,1193.4,1],[4,1,0,0,798,1],[4,1,1,0,837.9,1],[4,1,2,0,1222.4,2],[4,1,3,0,703.8,1],[4,2,0,0,1026,1],[4,2,1,0,2018.8,2],[4,3,0,0,2646,1],[4,3,1,0,970.2,1],[4,3,2,0,376.2,1],[4,3,3,0,1122,1],[4,4,0,0,3513,2],[4,4,1,0,1176,1],[4,4,2,0,1409.8,3],[4,4,3,0,1141.2,2],[4,5,0,0,794.2,1],[4,5,1,0,2900,2],[4,5,2,0,1699.4,3],[5,0,0,0,684,1],[5,0,2,0,2685.2,7],[5,0,3,0,880.5,2],[5,1,0,0,5947,4],[5,1,2,0,1451.6,3],[5,1,3,0,770,1],[5,2,0,0,2337.95,2],[5,2,1,0,3325.5,3],[5,2,2,0,529.2,1],[5,2,3,0,836,1],[5,3,1,0,558.6,1],[5,3,2,0,1299.6,2],[5,3,3,0,1778.4,2],[5,5,0,0,950,1],[5,5,1,0,1058.4,1],[5,5,2,0,446.3,2],[5,5,3,0,400.4,2],[6,0,1,0,1044,1],[6,0,2,0,1849,3],[6,0,3,0,480.7,1],[6,1,0,0,1654.5,2],[6,1,1,0,1539,1],[6,1,2,0,1036,1],[6,2,0,0,1208.4,2],[6,2,1,0,2989,2],[6,3,0,0,3634.2,3],[6,3,1,0,1450,1],[6,3,2,0,285,1],[6,3,3,0,550.8,1],[6,4,0,0,798,1],[6,4,1,0,964.25,1],[6,4,2,0,1640.9,3],[6,4,3,0,258.4,1],[6,5,0,0,1231.2,1],[6,5,1,0,465.5,1],[6,5,2,0,2163.4,5],[6,5,3,0,1611,2],[7,0,0,0,1698,2],[7,0,0,2,470.25,1],[7,0,1,0,3230,2],[7,0,2,0,256,1],[7,0,3,0,242,1],[7,1,2,0,644,1],[7,1,3,0,647.9,1],[7,2,0,0,840.6,2],[7,2,2,0,1428.8,2],[7,2,3,0,1147.3,2],[7,3,1,0,2104.8,2],[7,3,2,0,2639.0,3],[7,3,3,0,1344,2],[7,4,0,0,304,1],[7,4,2,0,400,1],[7,4,3,0,167.2,1],[7,5,0,0,2818.5,2],[7,5,1,0,3640,3],[7,5,2,0,1624,2],[8,0,0,0,5751,4],[8,0,1,2,744.8,1],[8,0,2,0,2948.4,5],[8,1,0,0,3477,4],[8,1,1,0,2034,2],[8,1,2,0,478.8,1],[8,2,1,0,1303.4,1],[8,2,2,0,632.7,1],[8,2,3,0,732.6,1],[8,3,1,2,1450,1],[8,3,2,0,1553.25,2],[8,4,0,0,742.5,1],[8,4,2,2,171,1],[8,4,3,0,1240.8,3],[8,5,0,0,4095.2,2],[8,5,1,0,1666,2],[8,5,2,0,520.8,2],[8,5,3,0,1599.9,2],[9,0,0,0,1336.5,1],[9,0,1,0,4387,3],[9,0,2,0,1705.0,5],[9,0,3,0,2437,3],[9,1,0,0,825,1],[9,1,2,0,388.8,1],[9,1,3,0,918,1],[9,2,1,0,5118.5,3],[9,2,2,0,672,1],[9,3,0,0,2604,2],[9,3,1,0,2195.2,2],[9,3,2,0,190,1],[9,3,3,0,782,1],[9,4,0,0,1890,1],[9,4,1,0,2030,1],[9,4,1,2,465.5,1],[9,4,2,0,952,1],[9,4,3,0,396,1],[9,5,0,0,1998,2],[9,5,1,0,784,1],[9,5,2,0,1678.65,3],[9,5,3,0,1972,2],[10,0,0,0,1449.1,2],[10,0,2,0,1360.4,2],[10,1,0,0,1119.1,1],[10,1,1,0,725,1],[10,1,2,0,682.65,2],[10,1,3,0,1132.2,1],[10,2,0,0,1560,2],[10,2,1,0,1533.7,2],[10,2,2,0,1438.2,3],[10,2,2,2,319.2,1],[10,3,0,0,825,1],[10,3,1,0,1234.8,1],[10,3,2,0,3476,5],[10,4,0,0,1155,1],[10,4,2,0,1198.8,3],[10,4,2,2,392,1],[10,4,3,0,734.4,1],[10,5,0,0,1396.5,1],[10,5,1,0,870,1],[10,5,2,0,2895.2,4],[10,5,2,2,368,1],[10,5,3,0,2612,3],[11,0,0,0,5399,4],[11,0,0,2,577.6,1],[11,0,1,0,3525.5,3],[11,0,3,0,2275.6,3],[11,0,3,2,668.8,1],[11,1,0,0,2145,2],[11,1,1,0,1015,1],[11,1,2,0,192,1],[11,1,3,0,495,1],[11,2,1,0,1239.75,1],[11,2,2,0,1057.6,2],[11,2,3,0,880,1],[11,3,0,0,1155,1],[11,3,0,2,570,1],[11,3,1,0,1764,2],[11,3,1,2,490,1],[11,4,0,0,875,2],[11,4,1,0,1360,2],[11,4,2,0,1789.6,4],[11,4,3,0,1254.6,2],[11,5,1,0,3406,3],[11,5,2,0,864.5,2],[11,5,3,0,1814,2],[12,0,1,1,3025,2],[12,0,2,1,1854,3],[12,0,3,0,438.9,1],[12,0,3,1,1354,2],[12,1,0,1,3822,2],[12,1,1,0,1450,1],[12,1,1,1,1024.1,1],[12,1,2,1,896,1],[12,1,3,1,704,1],[12,2,0,1,865.5,2],[12,2,2,0,608,1],[12,2,2,1,319.2,1],[12,2,3,0,799.7,2],[12,2,3,1,1547.8,2],[12,3,0,0,1520,1],[12,3,1,0,2223,1],[12,3,1,1,1968.3,2],[12,3,2,1,908.8,2],[12,3,3,1,1496,2],[12,4,0,1,2189.6,3],[12,4,1,1,870,1],[12,4,2,1,875.8,3],[12,4,3,0,462,1],[12,4,3,1,2029.7,2],[12,5,0,0,1320,1],[12,5,0,1,5505.75,3],[12,5,2,0,672,2],[12,5,3,0,452.2,1]],"o":[[5400,5800,7500,6500,6800,6500,6100,6800,7100,7500,8100,8800],[3000,3200,4200,3600,3800,3600,3400,3800,4000,4200,4600,5000],[3500,3800,4900,4200,4400,4200,4000,4400,4700,4900,5300,5800],[4000,4300,5500,4800,5000,4800,4500,5000,5300,5500,6000,6500],[3300,3500,4500,3900,4100,3900,3700,4100,4300,4500,4900,5300],[5000,5300,6800,5900,6200,5900,5600,6200,6500,6800,7400,8000]]};
  /* fila: mes, vendedor, categoría, estado, total, pedidos */
  var V=['Ana López','Bruno Díaz','Carla Ruiz','Diego Sosa','Elena Paz','Franco Vera'],Z=['Norte','Norte','Centro','Centro','Sur','Sur'],M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],E=['Cobrado','Pendiente','Vencido'];
  var mes=0,zona='',cur={v:0,c:0,n:0,t:0,d:0},fmt=function(n){return Math.round(n).toLocaleString('es-AR')},pct=function(n){return n.toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'};
  function seg(el,items,get,set){items.forEach(function(it){var b=document.createElement('button');b.type='button';b.textContent=it[0];b.addEventListener('click',function(){set(it[1]);render()});b._v=it[1];el.appendChild(b)});el._sync=function(){$$('button',el).forEach(function(b){b.setAttribute('aria-pressed',b._v===get())})}}
  var fm=$('#fm'),fz=$('#fz'),cols=$('#cols'),hb=$('#hb'),payk=$('#payk'),pay=$$('#pay i'),shown=!motion;
  seg(fm,[['Todo el año',0]].concat(M.map(function(m,i){return [m,i+1]})),function(){return mes},function(v){mes=v});
  seg(fz,[['Todas',''],['Norte','Norte'],['Centro','Centro'],['Sur','Sur']],function(){return zona},function(v){zona=v});
  var bars=M.map(function(m,i){var b=document.createElement('button');b.type='button';b.className='col';b.innerHTML='<span class="area"><span class="fill"></span><span class="v"></span><span class="goal"></span></span><span class="n">'+m+'</span>';b.addEventListener('click',function(){mes=mes===i+1?0:i+1;render()});cols.appendChild(b);return b});
  function tw(el,o){if(motion)gsap.to(el,Object.assign({duration:.7,ease:'power3.out',overwrite:'auto'},o));else{var s=el.style;if('scaleY' in o)s.transform='scaleY('+o.scaleY+')';if('scaleX' in o)s.transform='scaleX('+o.scaleX+')';if('bottom' in o)s.bottom=o.bottom;if('flexGrow' in o)s.flexGrow=o.flexGrow}}
  function render(){
    fm._sync();fz._sync();
    var pm=M.map(function(){return 0}),gm=pm.slice(),pv=V.map(function(){return 0}),pe=[0,0,0],n=0,tot=0,goal=0;
    DATA.r.forEach(function(r){if(zona&&Z[r[1]]!==zona)return;pm[r[0]-1]+=r[4];if(mes&&r[0]!==mes)return;pv[r[1]]+=r[4];pe[r[3]]+=r[4];n+=r[5];tot+=r[4]});
    DATA.o.forEach(function(o,v){if(zona&&Z[v]!==zona)return;o.forEach(function(x,i){gm[i]+=x;if(!mes||mes===i+1)goal+=x})});
    var max=Math.max.apply(null,pm.concat(gm))*1.02;
    if(shown)bars.forEach(function(b,i){
      tw($('.fill',b),{scaleY:pm[i]/max,delay:motion?i*.025:0});tw($('.v',b),{bottom:Math.max(pm[i],gm[i])/max*100+'%'});tw($('.goal',b),{bottom:gm[i]/max*100+'%'});
      $('.v',b).textContent=(pm[i]/1000).toLocaleString('es-AR',{maximumFractionDigits:1});b.classList.toggle('off',!!mes&&mes!==i+1);
      b.setAttribute('aria-label',M[i]+': ventas USD '+fmt(pm[i])+', objetivo USD '+fmt(gm[i]));b.title=b.getAttribute('aria-label');b.setAttribute('aria-pressed',mes===i+1)});
    var to={v:tot,c:goal?tot/goal*100:0,n:n,t:n?tot/n:0,d:pe[2]};
    function put(){$$('#kpis b').forEach(function(b){var k=b.dataset.k;b.textContent=k==='c'?pct(cur.c):fmt(cur[k])})}
    if(!shown){put();return}
    if(motion)gsap.to(cur,Object.assign({duration:.8,ease:'power3.out',overwrite:true,onUpdate:put,onComplete:put},to));else{cur=to;put()}
    var order=V.map(function(v,i){return i}).filter(function(i){return !zona||Z[i]===zona}).sort(function(a,b){return pv[b]-pv[a]}),mv=Math.max(1,pv[order[0]]);
    hb.innerHTML=order.map(function(i){return '<div><span>'+V[i]+', '+Z[i]+'</span><span>'+fmt(pv[i])+'</span><i style="transform:scaleX('+(motion?0:pv[i]/mv)+')"></i></div>'}).join('');
    if(motion)$$('i',hb).forEach(function(b,j){gsap.fromTo(b,{scaleX:0},{scaleX:pv[order[j]]/mv,duration:.7,delay:j*.04,ease:'power3.out'})});
    pay.forEach(function(p,i){tw(p,{flexGrow:tot?pe[i]/tot*100:0})});
    payk.innerHTML=E.map(function(e,i){return '<div><span>'+e+'</span><b>'+pct(tot?pe[i]/tot*100:0)+'</b></div>'}).join('');
  }
  render();
  if(motion){pay.forEach(function(p){p.style.flexGrow=0});var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();shown=true;render()}},{threshold:.25});io.observe($('#kpis'))}
})();

/* ---------- Servicios ---------- */
(function(){
  var all=$$('.svc'),hover=matchMedia('(hover:hover) and (min-width:900px)').matches;
  function open(s){all.forEach(function(x){var on=x===s;x.classList.toggle('on',on);$('button',x).setAttribute('aria-expanded',on)})}
  all.forEach(function(s){$('button',s).addEventListener('click',function(){open(s.classList.contains('on')&&!hover?null:s)})});
  if(motion&&all[0].addEventListener)document.addEventListener('transitionend',function(e){if(e.propertyName==='grid-template-rows'&&e.target.closest('.svc')){clearTimeout(open.t);open.t=setTimeout(function(){ScrollTrigger.refresh()},150)}});
})();

if(!motion)return void 0;

/* ---------- Movimiento con el scroll ---------- */
function split(el){var tx=el.textContent.trim().split(/\s+/);el.textContent='';return tx.map(function(w,i){if(i)el.appendChild(document.createTextNode(' '));var s=document.createElement('span');s.className='w';s.textContent=w;el.appendChild(s);return s})}
$$('[data-scrub]').forEach(function(h){gsap.fromTo(split(h),{opacity:.12,yPercent:35},{opacity:1,yPercent:0,stagger:.12,ease:'none',scrollTrigger:{trigger:h,start:'top 88%',end:'bottom 52%',scrub:.6}})});
$$('[data-words]').forEach(function(h){var ws=split(h);gsap.from(ws,{xPercent:function(i){return i%2?70:-70},rotation:function(i){return i%2?7:-7},opacity:0,stagger:.05,ease:'power2.out',scrollTrigger:{trigger:h,start:'top 96%',end:'top 48%',scrub:.6}})});

/* proyectos apilados: el de atrás se achica mientras entra el siguiente */
var panels=$$('.panel');
function tops(){panels.forEach(function(p){p.style.setProperty('--top',Math.min(0,innerHeight-p.offsetHeight)+'px')})}
tops();addEventListener('resize',tops);ScrollTrigger.addEventListener('refreshInit',tops);
/* con teclado: si el foco cae en un proyecto tapado, la página vuelve hasta él */
panels.forEach(function(p,i){p.addEventListener('focusin',function(e){
  if(!e.target.matches(':focus-visible')||i===panels.length-1)return;
  if(e.target.getBoundingClientRect().bottom<panels[i+1].getBoundingClientRect().top)return;
  var y=p.parentNode.getBoundingClientRect().top+scrollY;for(var j=0;j<i;j++)y+=panels[j].offsetHeight;
  scrollTo({top:y,behavior:'instant'});
})});
panels.forEach(function(p,i){
  if(i<panels.length-1)gsap.to($('.panel-in',p),{scale:.86,opacity:.25,ease:'none',scrollTrigger:{trigger:panels[i+1],start:'top bottom',end:'top top',scrub:true}});
  var pan=$('[data-pan]',p),view=$('.view',p),ph=$('.phone',p);
  if(view)gsap.from($('.browser',view),{yPercent:26,rotationX:16,ease:'none',scrollTrigger:{trigger:p,start:'top 95%',end:'top 5%',scrub:.5}});
  if(ph)gsap.from(ph,{yPercent:75,rotation:14,ease:'none',scrollTrigger:{trigger:p,start:'top 70%',end:'top 0%',scrub:.7}});
  if(pan&&view){var over=0;view.addEventListener('pointerenter',function(){over=1;go(1)});view.addEventListener('pointerleave',function(){over=0;go(0)});
    var dist=function(){return pan.parentNode.offsetHeight-pan.offsetHeight},go=function(k){gsap.to(pan,{y:k?dist():0,duration:k?2.6:1.2,ease:'power2.inOut',overwrite:true})};
    ScrollTrigger.create({trigger:p,start:'top 25%',onEnter:function(){gsap.timeline().to(pan,{y:dist,duration:2.6,ease:'power2.inOut',delay:.4}).to(pan,{y:0,duration:1.6,ease:'power2.inOut',delay:.8})}});}
});
if(matchMedia('(hover:hover)').matches)$$('[data-tilt]').forEach(function(v){
  var ry=gsap.quickTo(v,'rotationY',{duration:.6,ease:'power3'}),rx=gsap.quickTo(v,'rotationX',{duration:.6,ease:'power3'});gsap.set(v,{transformPerspective:1400});
  v.addEventListener('pointermove',function(e){var r=v.getBoundingClientRect();ry(((e.clientX-r.left)/r.width-.5)*10);rx(-((e.clientY-r.top)/r.height-.5)*8)});
  v.addEventListener('pointerleave',function(){ry(0);rx(0)});
});

/* servicios: las filas entran desde los costados */
$$('.svc h3').forEach(function(h,i){gsap.from(h,{xPercent:i%2?14:-14,opacity:0,ease:'none',scrollTrigger:{trigger:h.parentNode,start:'top 100%',end:'top 72%',scrub:.5}})});

/* cómo trabajo: la línea se dibuja y se endereza */
(function(){
  var live=$('.track .live'),dot=$('.track circle'),len=live.getTotalLength(),pts=[],track=$('.track');
  for(var i=0;i<=500;i++){pts.push(live.getPointAtLength(len*i/500).x)}
  live.style.strokeDasharray=len+' '+len;
  function drawTo(x){var k=0;for(var i=0;i<=500;i++)if(pts[i]<=x)k=i;return k/500}
  var st={l:0};
  function apply(){live.style.strokeDashoffset=len*(1-st.l);var p=live.getPointAtLength(len*st.l);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)}
  apply();
  var mm=gsap.matchMedia();
  mm.add('(min-width:821px)',function(){
    var lis=$$('.steps li');
    ScrollTrigger.create({trigger:'.proc-run',start:'top 60%',end:'bottom bottom',onUpdate:function(s){
      var r=$('.proc-run').getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight),0,1),over=track.offsetWidth-innerWidth;
      gsap.to(track,{x:-over*p,duration:.5,ease:'power3.out',overwrite:'auto'});
      var intro=clamp((innerHeight*.6-r.top)/(innerHeight*.6),0,1),head=(over*p+innerWidth*mix(.05+.5*intro,1.02,p))/track.offsetWidth*2400;
      gsap.to(st,{l:drawTo(head),duration:.6,ease:'power3.out',overwrite:true,onUpdate:apply});
      lis.forEach(function(li,i){var on=head>i*600+40;if(li._on!==on){li._on=on;gsap.to(li,{opacity:on?1:.0,y:on?0:50,duration:.5,ease:'power3.out',overwrite:true})}});
    }});
    gsap.set(lis,{opacity:0,y:50});
    return function(){gsap.set([track].concat(lis),{clearProps:'all'})};
  });
  mm.add('(max-width:820px)',function(){gsap.to(st,{l:1,ease:'none',onUpdate:apply,scrollTrigger:{trigger:track,start:'top 80%',end:'top 15%',scrub:.5}})});
})();

/* experiencia: cada barra crece desde su año */
$$('.lane span').forEach(function(s){gsap.from(s,{clipPath:'inset(0% 100% 0% 0% round 10px)',duration:1,ease:'power3.inOut',scrollTrigger:{trigger:s,start:'top 88%',toggleActions:'play none none reverse'}})});
$$('.kv div').forEach(function(d,i){gsap.from($('dd',d),{xPercent:12,opacity:0,ease:'none',scrollTrigger:{trigger:d,start:'top 98%',end:'top 74%',scrub:.5}})});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ScrollTrigger.refresh()});
addEventListener('load',function(){ScrollTrigger.refresh();onScroll()});
})();

/* Formulario de contacto */
(function(){
  var wa = document.getElementById('wa');
  function build(){
    var n = document.getElementById('f-nombre').value.trim();
    var m = document.getElementById('f-msg').value.trim();
    var picks = Array.prototype.slice.call(document.querySelectorAll('fieldset input:checked')).map(function(i){return i.value});
    var t = 'Hola Ernesto' + (n ? ', soy ' + n : '') + '.';
    if (picks.length) t += ' Busco ' + picks.join(', ') + '.';
    if (m) t += ' ' + m;
    wa.href = 'https://wa.me/5493815662655?text=' + encodeURIComponent(t);
  }
  document.getElementById('form').addEventListener('input', build);
  var form = document.getElementById('form'), status = document.getElementById('form-status'), sendBtn = document.getElementById('send');
  var lastSent = '', emBox = document.getElementById('f-email'), emErr = document.getElementById('f-err');
  emBox.addEventListener('input', function(){ emBox.removeAttribute('aria-invalid'); emErr.textContent = ''; });
  function sendMail(silent){
    var n = document.getElementById('f-nombre').value.trim();
    var em = document.getElementById('f-email').value.trim();
    var m = document.getElementById('f-msg').value.trim();
    var picks = Array.prototype.slice.call(document.querySelectorAll('fieldset input:checked')).map(function(i){return i.value});
    if (!m && !picks.length) { if (!silent) status.textContent = 'Escribí un mensaje o elegí qué buscás.'; return Promise.resolve(false); }
    var esEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em), esTel = /^[+\d\s().-]+$/.test(em) && em.replace(/\D/g, '').length >= 8;
    if (!silent && !esEmail && !esTel) {
      status.textContent = '';
      emErr.textContent = em ? 'Revisá tu email o WhatsApp: parece incompleto.' : 'Dejame tu email o tu WhatsApp para poder responderte.';
      emBox.setAttribute('aria-invalid', 'true'); emBox.focus({ preventScroll: true }); emBox.scrollIntoView({ block: 'center' }); return Promise.resolve(false);
    }
    var key = n + '|' + em + '|' + picks.join(',') + '|' + m;
    if (key === lastSent) { if (!silent) status.textContent = 'Ya recibí tu mensaje. ¡Gracias!'; return Promise.resolve(true); }
    /* Web3Forms manda la consulta por email. La clave es pública: solo sirve para escribirle a Ernesto. */
    var data = { access_key: '49dcf194-9a8c-4f29-b1eb-451a4a3fd346', from_name: 'Portafolio de Ernesto',
      subject: 'Nueva consulta desde tu portafolio' + (n ? ': ' + n : ''),
      Nombre: n || '(sin nombre)', Contacto: em || '(escribió por WhatsApp)', Busca: picks.join(', ') || '(no eligió)', Mensaje: m || '(sin mensaje)' };
    if (esEmail) data.replyto = em;
    if (!silent) { sendBtn.disabled = true; status.textContent = 'Enviando…'; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl && setTimeout(function(){ ctrl.abort(); }, 20000);
    /* Solo se confirma si el servicio confirma: si tarda o falla, se avisa y se ofrece WhatsApp. */
    return fetch('https://api.web3forms.com/submit', {
      method: 'POST', keepalive: true, signal: ctrl ? ctrl.signal : undefined, headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
    }).then(function(r){ return r.json().then(function(j){ return r.ok && j.success === true; }); })
      .catch(function(){ return false; })
      .then(function(ok){
        clearTimeout(timer);
        if (ok) lastSent = key;
        if (!silent) { sendBtn.disabled = false; status.textContent = ok ? '¡Listo! Te respondo a la brevedad.' : 'No se pudo enviar el email. Tocá "Abrir WhatsApp con el mensaje": ya lleva lo que escribiste.'; }
        return ok;
      });
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); sendMail(false); });
  wa.addEventListener('click', function(){ sendMail(true); });
  build();
  document.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click', function(){
      var el = document.getElementById(b.dataset.copy), txt = el.textContent;
      function done(){ b.textContent = 'Copiado'; setTimeout(function(){ b.textContent = 'Copiar'; }, 1600); }
      try {
        navigator.clipboard.writeText(txt).then(done, function(){ select(el); });
      } catch (e) { select(el); }
    });
  });
  function select(el){ var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
})();
