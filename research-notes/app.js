const content = document.querySelector('#content');
const hero = document.querySelector('.hero');
const categories = ['全部','实验步骤','领域知识','数据分析教程'];
const colors = ['','#984527','#66577d','#25664e'];
const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const sorted = [...notes].sort((a,b)=>b[2].localeCompare(a[2]));
let category = '全部', search = '';
function accent(label){return colors[categories.indexOf(label)] || '#38485a';}
function badge(label){return `<span class="category-badge" style="--accent:${accent(label)}">${safe(label)}</span>`;}
function link(note){return '#note/'+encodeURIComponent(note[0]);}
function showCards(){
  const matches = sorted.filter(n=>(category==='全部'||category===n[1])&&n.slice(1).join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  document.querySelector('#results').innerHTML = matches.map(n=>`<a class="card" style="--accent:${accent(n[1])}" href="${link(n)}">${badge(n[1])}<h2>${safe(n[3])}</h2><p>${safe(n[4])}</p><div class="meta"><time>${safe(n[2])}</time><span class="arrow">↗</span></div></a>`).join('')||'<p class="empty">没有找到笔记，试试其他关键词或分类。</p>';
}
function render(){
 const route = location.hash.slice(1)||'home';
 const note = sorted.find(n=>link(n)==='#'+route);
 hero.hidden = route!=='home';
 for(const a of document.querySelectorAll('nav a'))a.setAttribute('aria-current',a.hash==='#'+route?'page':'false');
 document.title=(note?note[3]:route==='timeline'?'时间轴':'笔记索引')+' · 科研手记';
 if(note){
  content.innerHTML=`<article><a href="#home">← 笔记索引</a><p>${badge(note[1])}　<time>${safe(note[2])}</time></p><h1>${safe(note[3])}</h1><p>${safe(note[4])}</p>${note.slice(5).map(section=>{const [title,body]=section.split('|');return '<h2>'+safe(title)+'</h2><p>'+safe(body)+'</p>'}).join('')}<a href="#timeline">查看时间轴 →</a></article>`;
 }else if(route==='timeline'){
  let month='';
  content.innerHTML='<article><small>CHRONOLOGY</small><h1>笔记时间轴</h1>'+sorted.map(n=>{const next=n[2].slice(0,7);const heading=month===next?'':'<h2>'+safe(next)+'</h2>';month=next;return heading+`<div class="entry"><time>${safe(n[2])}</time>　${badge(n[1])}<h3><a href="${link(n)}">${safe(n[3])} ↗</a></h3></div>`}).join('')+'</article>';
 }else if(route==='home'){
  content.innerHTML='<div class="toolbar"><div class="filters" role="group" aria-label="笔记分类"></div><label><span class="sr">搜索笔记</span><input type="search" placeholder="搜索笔记…"></label></div><div class="grid" id="results" aria-live="polite"></div>';
  const group=content.querySelector('.filters');
  for(const label of categories){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',category===label);group.append(b);b.onclick=()=>{category=label;for(const item of group.children)item.setAttribute('aria-pressed',item===b);showCards()}}
  const input=content.querySelector('input');input.value=search;input.oninput=()=>{search=input.value;showCards()};showCards();
 }else content.innerHTML='<article><h1>找不到这篇笔记</h1><a href="#home">回到笔记索引</a></article>';
 syncMotion();
}
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),motion=document.querySelector('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,frame=0,phase=0,last=0;
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!ctx)return;
 const ratio=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 for(let j=0;j<55;j++){const v=j/54;ctx.beginPath();for(let i=0;i<=120;i++){const u=i/120,x=u*2-1;const envelope=Math.exp(-1.9*x*x);const y=h*(.49+.36*(v-.5)+envelope*(.20*Math.sin(6*u+4*v+phase)+.14*Math.cos(9*u-4*v-phase*.5)));const px=w*(.01+.98*u);if(!i)ctx.moveTo(px,y);else ctx.lineTo(px,y)}ctx.strokeStyle='hsla('+(143+v*23)+',44%,35%,'+(.32+.35*Math.sin(v*Math.PI))+')';ctx.lineWidth=.9;ctx.stroke()}
}
function animate(now){if(last)phase+=Math.min(now-last,60)*.0003;last=now;draw();frame=requestAnimationFrame(animate)}
function syncMotion(){cancelAnimationFrame(frame);last=0;motion.textContent=paused?'播放动效':'暂停动效';if(hero.hidden||document.hidden)return;draw();if(!paused)frame=requestAnimationFrame(animate)}
motion.onclick=()=>{paused=!paused;syncMotion()};reduced.addEventListener('change',()=>{paused=reduced.matches;syncMotion()});
addEventListener('resize',syncMotion);document.addEventListener('visibilitychange',syncMotion);
addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});render();