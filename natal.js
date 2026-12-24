// Primeiro dia de conversa. Ajuste aqui se souber a hora exata.
const inicio = Date.parse('2025-12-01T00:00:00-03:00');
const $ = s => document.querySelector(s);
const cenas = [...document.querySelectorAll('section')];
const menos = matchMedia('(prefers-reduced-motion: reduce)');
const som = $('#som'), musica = $('audio'), vale = $('dialog');
let cena=0, manual=false, troca, digitando, nasceu=0;
musica.volume=.5;
function tocar(){musica.play().catch(icone)}
function icone(){
  som.setAttribute('aria-pressed',String(!musica.paused));
  som.setAttribute('aria-label',musica.paused?'Ativar música':'Pausar música');
}
musica.onplay=musica.onpause=icone;
som.onclick=()=>{
  manual=true;
  if(musica.paused) tocar(); else musica.pause();
};
function contar(){
  const t=Math.max(0,Math.floor((Date.now()-inicio)/1000));
  const partes=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  document.querySelectorAll('#tempo b').forEach((el,i)=>el.textContent=String(partes[i]).padStart(2,'0'));
}
contar();
setInterval(contar,1000);
const frase=$('#saudade').textContent;
function mostrar(n){
  clearTimeout(troca);
  clearInterval(digitando);
  $('#abrir').disabled=false;
  cenas[3].classList.remove('abrindo');
  if(n===1 && !manual) tocar();
  cena=n;
  nasceu=performance.now();
  faiscas=[];
  proximo=600;
  cenas.forEach((s,i)=>s.hidden=i!==n);
  $('#voltar').hidden=n===0;
  $('#segredo').hidden=n<2;
  document.querySelectorAll('#passos b').forEach((b,i)=>b.classList.toggle('atual',i===[0,1,2,3,3,4][n]));
  if(!n && !menos.matches){
    let i=0;
    $('#saudade').textContent='';
    digitando=setInterval(()=>{
      $('#saudade').textContent=frase.slice(0,++i);
      if(i>=frase.length)clearInterval(digitando);
    },30);
  }else $('#saudade').textContent=frase;
  scrollTo(0,0);
  const titulo=cenas[n].querySelector('h1,h2');
  titulo.tabIndex=-1;
  titulo.focus({preventScroll:true});
  if(menos.matches) desenhar(nasceu);
}
document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>mostrar(Number(b.dataset.ir)));
$('#voltar').onclick=()=>mostrar(cena-1);
$('#abrir').onclick=()=>{
  $('#abrir').disabled=true;
  cenas[3].classList.add('abrindo');
  troca=setTimeout(()=>mostrar(4),menos.matches?0:1150);
};
$('#segredo').onclick=$('#presente').onclick=()=>vale.showModal();
$('#fechar').onclick=()=>vale.close();
vale.onclick=e=>{if(e.target===vale && !vale.matches(':hover'))vale.close()};
document.onkeydown=e=>{if(e.key==='Escape'&&!vale.open&&cena)mostrar(cena-1)};

// Neve, estrela cadente, coração e fogos
const tela=$('canvas'), ctx=tela.getContext('2d');
const rand=Math.random, pi=Math.PI;
let neve=[],faiscas=[],proximo=600,antes=0,w,h;
function ajustar(){
  w=innerWidth;h=innerHeight;
  const d=Math.min(2,devicePixelRatio);
  tela.width=w*d;tela.height=h*d;
  ctx.setTransform(d,0,0,d,0,0);
  neve=Array.from({length:Math.min(170,w/5)},()=>({x:rand()*w,y:rand()*h,r:.45+rand()*1.55,a:rand()*6.28}));
  if(menos.matches)desenhar(performance.now());
}
function ponto(x,y,r,cor,alfa){
  ctx.globalAlpha=Math.max(0,Math.min(1,alfa));
  ctx.fillStyle=cor;
  ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill();
}
function fogos(){
  const x=w*(rand()<.5?.08+.2*rand():.72+.2*rand()),y=h*(.12+.34*rand());
  const cor=['#ff8e99','#ffda90','#fff6d6'][Math.floor(rand()*3)];
  for(let i=0;i<76;i++){
    const v=(.4+rand())*Math.min(132,w*.17);
    faiscas.push({x,y,vx:v*Math.cos(i),vy:v*Math.sin(i),vida:1,cor});
  }
}
const estrelas=Array.from({length:460},(_,i)=>{
  const a=i/460*2*pi;
  return {x:16*Math.sin(a)**3,y:-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a),r:rand(),j:rand()-.5};
});
function final(t,dt){
  const rect=$('#coracao').getBoundingClientRect();
  const escala=rect.height/33;
  const p=menos.matches?1:Math.min(1,t/1900);
  ctx.shadowBlur=9;ctx.shadowColor='#ff3b63';
  estrelas.forEach(({x,y,r,j},i)=>{
    const k=1+(1-p)**3*(4*r+1)+.018*Math.sin(t/350);
    ponto(w/2+(x+j)*escala*k,rect.top+rect.height*.43+(y+j)*escala*k,.5+2*r,i%4?'#ff6682':'#ffeab0',p*(.72+.28*Math.sin(t/360+i)));
  });
  ctx.shadowBlur=0;
  if(!menos.matches && t>proximo && t<15500){fogos();proximo=t+740}
  for(const f of faiscas){
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*95;f.vida-=dt*.72;
    ponto(f.x,f.y,1.6,f.cor,f.vida);
  }
  faiscas=faiscas.filter(f=>f.vida>0);
}
function desenhar(agora){
  const dt=menos.matches?0:Math.min(.05,(agora-antes)/1000), t=agora-nasceu;
  antes=agora;
  ctx.clearRect(0,0,w,h);
  for(const n of neve){
    n.y+=dt*(9+n.r*12);n.x+=dt*13*Math.sin(agora/1600+n.a);
    if(n.y>h){n.y=-2;n.x=rand()*w}
    ponto(n.x,n.y,n.r,'#fff9ec',.43+.29*Math.sin(agora/830+n.a));
  }
  if(cena===2 && !menos.matches && t<1550){
    const x=w*(1.05-t/1250),y=h*(.03+t/4600);
    for(let i=0;i<70;i++) ponto(x+i*2,y-i*.6,2-i/40,'#ffeeba',1-i/70);
  }
  if(cena===5)final(t,dt);
}
function animar(t){desenhar(t);if(!menos.matches)requestAnimationFrame(animar)}
onresize=ajustar;
onscroll=()=>{if(menos.matches)desenhar(performance.now())};
menos.onchange=()=>{if(!menos.matches)requestAnimationFrame(animar);else desenhar(performance.now())};
ajustar();mostrar(0);if(!menos.matches)requestAnimationFrame(animar);
