const $=s=>document.querySelector(s);
const icons={
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.7"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
 video:'<rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 6-4v12l-6-4"/>',
 audio:'<path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4"/>',
 text:'<path d="M4 8V5h16v3M12 5v15m-4 0h8"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 play:'<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z" fill="currentColor" stroke-width="1"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
let lang=1,index=-1;
const t=x=>x[lang],href=p=>p?'#/'+p.id:'#/',go=p=>'<a href="'+href(p)+'">'+p.name+'</a>';
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const role=p=>p.private?t(['内部预览','Private draft']):p.external?t(['外部案例','External work']):t(['研究成果','Lab project']);
function updatePause(){
 document.body.classList.toggle('paused',art.paused);
 const b=$('#pause');b.title=b.ariaLabel=art.paused?t(['播放动效','Play animation']):t(['暂停动效','Pause animation']);
 b.innerHTML=art.paused?icon('play'):'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6v12M15 6v12"/></svg>';
}
function menu(open){$('#nav').classList.toggle('show',open);$('#menu').innerHTML=icon(open?'close':'menu');$('#menu').ariaLabel=t(['导航菜单','Navigation']);$('#menu').setAttribute('aria-expanded',open)}
let sections=[],current=0,observer=null,autoPlay=true,loopFrame,clock=0,lastTick=0;
const mx=(a,b)=>lang?b:a;
const num=x=>String(x).padStart(2,'0');
const links=p=>p.links.map(l=>'<a class="link" href="'+l[2]+'" target="_blank" rel="noopener noreferrer">'+l[lang]+'</a>').join('');
const stats=p=>'<div class="stats">'+p.stats.map(a=>'<div><b>'+a[0]+'</b><span>'+a[1+lang]+'</span></div>').join('')+'</div>';
function jump(n){
 const el=sections[n];if(!el)return;
 el.scrollIntoView({behavior:motion.matches||art.paused?'instant':'smooth',block:'start'});
}
function cover(p){return poster(p)?'<img class="cover" alt="" src="'+poster(p)+'">':''}
const batchSize=12;
const catalogue={term:'',topic:'',year:'',limit:batchSize,scroll:0,source:'#/'};
if(window.history && 'scrollRestoration' in window.history)window.history.scrollRestoration='manual';
const unique=arr=>[...new Set(arr)];
function normalize(p){
 const pair=(value,fallback='')=>Array.isArray(value)?[value[0]||value[1]||fallback,value[1]||value[0]||fallback]:[value||fallback,value||fallback];
 const r={...p,id:String(p.id),name:p.name||p.id,topic:pair(p.topic,'Research'),title:pair(p.title,p.name),summary:pair(p.summary),finding:pair(p.finding),author:p.author||'',paperTitle:p.paperTitle||'',links:p.links||[],stats:p.stats||[],axes:p.axes||[]};
 r.search=[r.name,r.id,r.author,r.paperTitle,r.year,...r.title,...r.topic,...r.summary,...(p.tags||[])].join(' ').toLowerCase();
 r.yearText=p.year?String(p.year):'';
 return r;
}
{
 const entries=[...teamWorks,...projects.filter(p=>!p.external||showExamples)];
 const seen=new Set();
 const valid=entries.filter(p=>{if(typeof p?.id!=='string'||!/^[a-z0-9][a-z0-9_-]*$/i.test(p.id)||seen.has(p.id))return false;seen.add(p.id);return true;});
 projects.splice(0,projects.length,...valid.map(normalize).sort((a,b)=>(+b.yearText||0)-(+a.yearText||0)));
}
const poster=p=>p.cover||(p.media?media(p.media,'jpg'):'');
const film=p=>p.video||(p.media?media(p.media,'mp4'):'');
let drawIndex=null,clearTeaser=null;
const isPapers=()=>location.hash==='#papers';
function home(){
 const list=isPapers();
 const topics=new Map(projects.map(p=>[p.topic[0],t(p.topic)]));
 const areas=[...topics.keys()];
 const years=unique(projects.map(p=>p.yearText));
 const yearTitle=yr=>yr||mx('未标年份','Undated');
 const data=projects.filter(r=>!list||r.paperTitle||r.links.length);
 const options=(names,show)=>names.map(x=>'<option value="'+safe(x).replaceAll('"','&quot;')+'">'+safe(show(x))+'</option>').join('');
 $('main').innerHTML='<section class="screen home directory'+(list?' papers':'')+'"><div class="wrap spread"><div class="identity"><div class="copy"><div class="kicker">'+mx('Multimodal Evaluation','Research Gallery')+'</div><h1>'+mx('多模态评测研究','Multimodal<br>Evaluation')+'</h1><p>'+mx('探索模型如何理解、生成与推理。通过研究短片和交互实验，了解各项评测如何设计、测量与验证。','Short films and interactive experiments show how benchmarks test visual understanding, video generation, and reasoning.')+'</p></div><div class="orbital"><canvas id="orb" width="1360" height="1020" aria-hidden="true"></canvas><div class="trailer"></div><div class="trailerlabel"></div></div></div><section id="collection"><div class="catalogueHead"><h2>'+ (list?mx('论文索引','Publications'):mx('研究目录','Research index'))+'</h2><small id="total" role="status"></small></div><div class="filters"><label class="search"><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="query" autocomplete="off" aria-label="'+mx('搜索研究','Search')+'" placeholder="'+mx('项目、论文、作者','Project, paper, author')+'"></label><select id="area" aria-label="'+mx('按方向筛选','Research area')+'"><option value="">'+mx('全部方向','All topics')+'</option>'+options(areas,k=>topics.get(k))+'</select><select id="year" aria-label="'+mx('按年份筛选','Year')+'"><option value="">'+mx('全部年份','All years')+'</option>'+options(years.map(k=>k||'na'),k=>yearTitle(k==='na'?'':k))+'</select></div><div class="directoryNote"><span>'+mx('悬停预览 · 点击进入专题','Hover to preview · Select to open')+'</span><button id="clear">'+mx('重置筛选','Reset')+'</button></div><div id="entries"></div><button id="more" hidden></button></section></div></section>';
 const query=$('#query'),area=$('#area'),year=$('#year');
 query.value=catalogue.term;
 function restore(select,v){[...select.options].forEach(o=>o.selected=o.value===v)}
 restore(area,catalogue.topic);restore(year,catalogue.year);
 const canvas=$('#orb'),g=canvas.getContext('2d'),holder=$('.trailer'),group=$('.orbital');
 let active=null,dx=0,dy=0;
 $('.home').onpointermove=e=>{dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5};
 drawIndex=time=>{
  if(active)return;
  const {sin,cos,PI}=Math;
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,680,510);
  g.globalCompositeOperation='lighter';
  const yaw=.32+time*.17+dx*.55,pitch=.65+.22*sin(time*.35)+dy*.44;
  const ca=cos(yaw),sa=sin(yaw),ct=cos(pitch),st=sin(pitch);
  for(let i=0;i<115;i++){
   let v=2*PI*i/115,alpha=.13+.36*(.5+.5*cos(v*3+time*.53));
   g.beginPath();
   for(let j=0;j<=214;j++){
    const u=2*PI*j/214,phi=v+2*u+time*.25;
    const r=144+51*cos(phi)+15*sin(3*u+time*.35);
    let x=r*cos(u),y=r*sin(u),z=62*sin(phi)+58*sin(3*u+time*.4);
    let X=x*ca-y*sa,Y=x*sa+y*ca;
    let Z=Y*st+z*ct,F=1+Z*.00065;
    let xx=340+X*F*1.19,yy=255+(Y*ct-z*st)*F;
    if(j)g.lineTo(xx,yy);else g.moveTo(xx,yy);
   }
   g.strokeStyle='hsla('+(198+31*sin(v+time*.18))+',54%,'+(60+16*cos(2*v))+'%,'+alpha+')';
   g.lineWidth=i%10===0?1.05:.62;g.stroke();
  }
  g.globalCompositeOperation='source-over';
 };
 drawIndex(clock);
 const trailerLabel=$('.trailerlabel');
 function release(a){
  if(!active||(a&&active!==a))return;
  active.classList.remove('preview');active=null;
  holder.querySelector('video')?.pause();holder.replaceChildren();trailerLabel.textContent='';
  group.classList.remove('previewing');drawIndex?.(clock);
 }
 clearTeaser=()=>release();
 function show(a,p){
  if(active===a||index!==-1)return;
  release();if(!film(p)&&!poster(p))return;
  active=a;active.classList.add('preview');
  const clip=film(p)?document.createElement('video'):document.createElement('img');
  if(film(p)){
   clip.muted=true;clip.defaultMuted=true;clip.playsInline=true;clip.loop=true;clip.preload='auto';
   if(poster(p))clip.poster=poster(p);
   clip.src=film(p);clip.setAttribute('aria-label',p.name+mx(' 预告片',' teaser'));
  }else{clip.src=poster(p);clip.alt=p.name}
  holder.replaceChildren(clip);group.classList.add('previewing');trailerLabel.textContent=p.name+'   /   '+t(p.topic);
  clip.onerror=()=>{if(active===a)release(a)};
  if(film(p)&&!art.paused)clip.play().catch(()=>{});
 }
 function refresh(reset,append=false){
  release();
  if(reset)catalogue.limit=batchSize;
  const words=catalogue.term.trim().toLowerCase().split(/\s+/);
  const rows=data.filter(p=>(!catalogue.topic||catalogue.topic===p.topic[0])&&(!catalogue.year||catalogue.year===(p.yearText||'na'))&&words.every(q=>p.search.includes(q)));
  $('#total').textContent=mx(rows.length+' 项',rows.length+(rows.length===1?' item':' items'));
  const filtered=!!(catalogue.term||catalogue.topic||catalogue.year);
  $('#clear').hidden=!filtered;
  const entries=$('#entries');
  const start=append?entries.querySelectorAll('.work').length:0;
  const shown=rows.slice(start,catalogue.limit);
  let html='',last=rows[start-1]?.yearText??null;
  for(const p of shown){
   if(last!==p.yearText){last=p.yearText;html+='<h3 class="yearLabel">'+safe(yearTitle(last))+'</h3>'}
   html+='<a class="work" href="'+href(p)+'"><div><span>'+safe(list?(p.paperTitle||t(p.title)):p.name)+'</span><small>'+safe(list?(p.author||t(p.topic)):t(p.title))+'</small></div><div class="workInfo"><b>'+safe(t(p.topic))+'</b><small>'+role(p)+'</small></div></a>';
  }
  const batch=document.createElement('div');
  batch.className='batch';
  batch.innerHTML=html||'<p class="empty">'+(data.length?mx('没有符合条件的研究。试试其他关键词或重置筛选。','No matches. Change your search or reset the filters.'):mx('暂未收录项目。','No entries yet.'))+'</p>';
  if(!append)entries.replaceChildren();
  entries.appendChild(batch);
  $('#more').hidden=catalogue.limit>=rows.length;
  $('#more').textContent=mx('加载更多 · 还剩 '+(Math.max(0,rows.length-catalogue.limit))+' 项','Load more · '+(Math.max(0,rows.length-catalogue.limit))+' remaining');
  batch.querySelectorAll('.work').forEach((a,i)=>{
   a.onpointerenter=e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')show(a,shown[i])};
   a.onpointerleave=()=>release(a);
   a.onclick=()=>{catalogue.scroll=scrollY;catalogue.source=list?'#papers':'#/';release(a)};
  });
 }
 query.oninput=()=>{catalogue.term=query.value;refresh(true)};
 area.onchange=()=>{catalogue.topic=area.value;refresh(true)};
 year.onchange=()=>{catalogue.year=year.value;refresh(true)};
 $('#clear').onclick=()=>{query.value='';area.selectedIndex=year.selectedIndex=0;catalogue.term=catalogue.topic=catalogue.year='';refresh(true)};
 $('#more').onclick=()=>{catalogue.limit+=batchSize;refresh(false,true)};
 refresh(false);
}
function project(p){
 const story=Object.hasOwn(chapters,p.story||p.id)?chapters[p.story||p.id]:null;
 const c=story||{question:p.title,lead:p.summary,film:p.title,scenes:p.axes,task:p.title,guide:p.summary,conclusion:p.title,limit:['','']};
 const next=projects[(index+1)%projects.length];
 const segments=p.scenes||(story?c.scenes.map((a,i)=>[i*4,...a]):[]);
 const tabs=segments.map(a=>'<button class="scene"><span>'+num(a[0])+' s</span>'+a[lang+1]+'</button>').join('');
 const method=p.axes.map((a,i)=>'<button class="axis"><span>'+a[lang]+'</span><span class="symbol"></span></button><p hidden>'+a[lang+2]+'</p>').join('');
 const label=mx('原创示意短片','Illustrative film');
 $('main').innerHTML=
 '<section class="screen intro"><div class="visual">'+cover(p)+'</div><div class="wrap layout"><div class="copy"><div class="kicker">'+t(p.topic)+'<i></i>'+role(p)+'</div><h1>'+p.name+'</h1><h2>'+t(c.question)+'</h2><p>'+t(c.lead)+'</p><div class="actions"><button class="primary" data-jump="1">'+icon('play')+mx('观看短片','Watch film')+'<span>00:12</span></button><button class="link" data-jump="2">'+mx('进入实验','Try experiment')+'</button></div></div></div><div class="wrap base">'+stats(p)+'<button class="scroll" data-jump="1"><i></i>'+mx('向下探索','Scroll to explore')+'</button></div></section>'+
 '<section class="screen movie"><div class="wrap reveal"><div class="kicker">'+label+'<i></i> 00:12</div><h2>'+t(c.film)+'</h2><div class="cinema"><div class="player"><video playsinline muted preload="metadata" controls poster="'+poster(p)+'" src="'+film(p)+'" aria-label="'+p.name+' '+label+'"></video></div><div class="chapters">'+tabs+'<p id="sceneText"></p></div></div><div class="note">'+mx('本站自制的静音演示，非原论文视频。点选章节可跳转。','Original silent illustration, separate from the source paper. Select a chapter to seek.')+'</div></div></section>'+
 '<section class="screen laboratory"><div class="wrap reveal duo"><div class="copy"><div class="kicker">'+mx('交互实验','Interactive experiment')+'</div><h2>'+t(c.task)+'</h2><p>'+t(c.guide)+'</p></div><div id="experiment"></div></div></section>'+
 '<section class="screen methodology"><div class="wrap reveal duo"><div class="copy"><div class="kicker">'+mx('评测方法','Methodology')+'</div><h2>'+t(p.title)+'</h2><p>'+t(p.summary)+'</p></div><div class="methods">'+method+'</div></div></section>'+
 '<section class="screen conclusions"><div class="wrap reveal"><div class="kicker">'+mx('研究发现','Findings')+'</div><h2>'+t(c.conclusion)+'</h2><div class="insight"><p>'+t(p.finding)+'</p><p>'+t(c.limit)+'</p></div><div class="source"><div><h3>'+safe(p.paperTitle)+'</h3><p>'+safe(p.author)+'</p></div><div class="links">'+links(p)+'</div></div><div class="pager"><a href="#/">'+mx('全部研究','All studies')+'</a><a href="'+href(next)+'">'+mx('下一项研究','Next study')+'<em>'+safe(next.name)+'</em></a></div></div></section>';
 const image=$('.visual img');
 if(image)image.onerror=()=>image.remove();
 mountExperiment(p,false);
 const hasDemo=!!$('#experiment').childElementCount;
 if(!film(p))$('.movie').remove();
 if(!hasDemo)$('.laboratory').remove();
 if(!p.axes.length)$('.methodology').remove();
 if(!p.finding[0]&&!p.paperTitle&&!p.author&&!p.links.length)$('.conclusions').remove();
 const backLabel=catalogue.source==='#papers'?mx('返回论文索引','Back to publications'):mx('返回研究目录','Back to index');
 const backLink='<a href="'+catalogue.source+'" class="link">'+backLabel+'</a>';
 const pagerLink=$('.pager a');
 if(pagerLink){pagerLink.href=catalogue.source;pagerLink.textContent=backLabel}
 if(!p.stats.length)$('.base').remove();
 if(!p.media){
 if($('.movie .kicker'))$('.movie .kicker').textContent=mx('项目短片','Project film');
 if($('.movie .note'))$('.movie .note').textContent=segments.length?mx('选择章节可跳转。','Select a chapter to seek.'):'';
 if(!segments.length&&$('.cinema')){$('.chapters').remove();$('.cinema').classList.add('filmOnly')}
 document.querySelectorAll('.kicker,.primary').forEach(el=>{if(el.querySelector('span'))el.querySelector('span').remove();else if(el.textContent.includes('00:12'))el.lastChild.textContent=''})}
 if(!film(p))$('.actions .primary').remove();
 if(!hasDemo)$('.actions .link').remove();
 if(!film(p)&&!hasDemo){
  $('.actions').innerHTML=links(p);
  if(!p.links.length&&p.axes.length)$('.actions').innerHTML='<button class="link" data-jump="3">'+mx('查看评测方法','View methods')+'</button>';
  if(!p.links.length&&!p.axes.length&&$('.conclusions'))$('.actions').innerHTML='<button class="link" data-jump="4">'+mx('继续阅读','Read more')+'</button>';
  if(!$('.conclusions'))$('.actions').insertAdjacentHTML('beforeend',backLink);
 }
 const sequence=[...document.querySelectorAll('.screen')];
 sequence.forEach((el,i)=>el.dataset.label=el.classList.contains('intro')?0:el.classList.contains('movie')?1:el.classList.contains('laboratory')?2:el.classList.contains('methodology')?3:4);
 document.querySelectorAll('[data-jump]').forEach(b=>{const n=b.classList.contains('scroll')?1:sequence.findIndex(el=>el.dataset.label===b.dataset.jump);if(n<sequence.length&&n>=0)b.dataset.jump=n;else b.remove()});
 if(projects.length===1)$('.pager a:last-child')?.remove();
 if(!p.finding[0])$('.conclusions h2')?.remove();
 if(!p.finding[0]&&$('.conclusions .kicker')){$('.conclusions .kicker').textContent=mx('论文与资源','Publication and resources');$('.insight')?.remove()}
 if(!p.paperTitle&&!p.author&&!p.links.length)$('.source')?.remove();
 const video=$('video'),buttons=document.querySelectorAll('.scene');
 let activeScene=-1;
 function onTime(){
  if(!video.isConnected||!segments.length)return;
  const i=Math.max(0,segments.filter(a=>a[0]<=(video.currentTime||0)).length-1);if(i===activeScene)return;activeScene=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#sceneText').textContent=segments[i][lang+3];
  if(!motion.matches&&!art.paused)$('#sceneText').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:380})
 }
 if(video){video.ontimeupdate=onTime;video.onseeked=onTime;onTime();
 video.onended=()=>{autoPlay=false};
 video.onerror=()=>{if(!video.isConnected)return;$('.player').classList.add('fallback');$('.note').textContent=segments.length?mx('短片不可用，可选择章节阅读说明。','Film unavailable. Select a chapter to read its text.'):mx('短片暂时不可用。','Film unavailable.')};
 buttons.forEach((b,i)=>b.onclick=()=>{video.currentTime=segments[i][0]+.01;onTime();if(!video.error)video.play().catch(()=>{})});
 }
 const axes=document.querySelectorAll('.axis');
 function view(i){
  axes.forEach((b,j)=>{b.setAttribute('aria-expanded',j===i);b.nextElementSibling.hidden=j!==i;b.lastElementChild.textContent=i===j?'−':'+'});
  if(!art.paused&&!motion.matches)axes[i].nextElementSibling.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:400});
 }
 axes.forEach((b,i)=>b.onclick=()=>view(i));if(axes.length)view(0);
}
function navState(){
 if(!sections.length)return;
 const mid=innerHeight*.48;
 let slide=0;
 for(let i=0;i<sections.length;i++){
  const sec=sections[i],r=sec.getBoundingClientRect();
  if(r.top<mid)slide=i;
  const ratio=Math.min(1,Math.max(-1,(r.top+r.height*.5-innerHeight*.5)/Math.max(innerHeight,r.height)));
  if(!art.paused&&r.bottom>0&&r.top<innerHeight)sec.style.setProperty('--travel',ratio.toFixed(3));
 }
 if(scrollY>5&&scrollY+innerHeight>=document.documentElement.scrollHeight-5)slide=sections.length-1;
 if(current!==slide){
  if(sections[current]?.classList.contains('laboratory')&&experiment?.sync&&$('#listen')?.getAttribute('aria-pressed')==='true')$('#listen').click();
  current=slide;
  document.querySelectorAll('aside button').forEach((b,i)=>b.setAttribute('aria-current',i===slide?'step':'false'));
  if($('video')){
   if(sections[slide]?.classList.contains('movie')&&autoPlay&&!art.paused){$('video').play().catch(()=>{});autoPlay=false}
   if(!sections[slide]?.classList.contains('movie'))$('video').pause();
  }
 }
 document.querySelector('header').classList.toggle('past',scrollY>38);
 $('.progress').style.width=(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
}
function render(change=true){
 const keep=change?0:current;const oldIndex=index;const oldScroll=scrollY;clearTeaser?.();clearTeaser=null;
 if(observer)observer.disconnect();
 document.querySelectorAll('#nav a').forEach(a=>{a.onblur=null;a.onpointerleave=null});const lastVideo=$('video');if(lastVideo)lastVideo.pause();
 experiment?.destroy?.();experiment=null;autoPlay=true;
 drawIndex=null;index=projects.findIndex(p=>href(p)===location.hash);
 const p=projects[index];
 document.body.dataset.kind=p?.kind||'overview';document.documentElement.classList.toggle('catalogue',!p);
 document.documentElement.style.setProperty('--blue',({face:'#b1dbec',frames:'#cbb8ee',sphere:'#a1ded0',prism:'#ecc0c9'})[p?.kind]||'#b1dbec');
 document.documentElement.lang=lang?'en':'zh-CN';
 document.title=(p?p.name+' · '+t(p.topic):mx('多模态评测研究','Multimodal Evaluation'))+' | '+brand;
 $('#brand').textContent=brand;
 $('#nav').innerHTML='<a href="#/">'+mx('研究目录','Research')+'</a><a href="#papers">'+mx('论文索引','Publications')+'</a>';
 $('#nav').children[isPapers()?1:0].setAttribute('aria-current','page');
 $('#language').textContent=lang?'中文':'EN';menu(false);updatePause();
 if(p)project(p);else home();
 const labels=mx(['研究问题','演示短片','交互实验','评测方法','研究发现'],['Overview','Film','Experiment','Methods','Findings']);
 $('aside').innerHTML=p?[...document.querySelectorAll('.screen')].map(el=>labels[+el.dataset.label]).map((a,i)=>'<button data-jump="'+i+'" aria-label="'+a+'"><span>'+a+'</span><i></i></button>').join(''):'';
 sections=[...document.querySelectorAll('.screen')];current=-1;
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>jump(+b.dataset.jump));
 observer=new IntersectionObserver(list=>list.forEach(e=>{
  if(e.isIntersecting)e.target.classList.add('seen');
  else e.target.classList.remove('seen');
 }),{threshold:.09});
 sections.forEach(sec=>observer.observe(sec));sections[0].classList.add('seen');
 window.scrollTo({top:!p?(change?(oldIndex>=0&&catalogue.source===(isPapers()?'#papers':'#/')?catalogue.scroll:0):oldScroll):sections[Math.max(0,keep)]?.offsetTop||0,behavior:'instant'});
 navState();sky.paint();
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('show'));
$('#language').onclick=()=>{lang=1-lang;render(false)};
$('#pause').onclick=()=>{art.toggle();updatePause();syncPlayback();if(art.paused)$('video')?.pause();else if(sections[current]?.classList.contains('movie')||index===-1)$('video')?.play().catch(()=>{})};
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false);let a=e.target.closest('a');if(a&&a.hash===location.hash&&a.hash.startsWith('#/'))jump(0)});
window.addEventListener('hashchange',()=>render());
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select,video,button,[contenteditable]'))return;
 if(index===-1)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key))location.hash=href(projects[(e.key==='ArrowRight'?index+1:(index<0?projects.length-1:index-1+projects.length))%projects.length]);
 if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){e.preventDefault();jump(current+(/Down/.test(e.key)?1:-1))}
});
let queued=false;
function scrollUpdate(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;navState()})}
window.addEventListener('scroll',scrollUpdate,{passive:true});window.addEventListener('resize',scrollUpdate);
function animate(now){
 if(!art.paused&&now-lastTick>=32){clock+=Math.min(65,now-lastTick)/1000;lastTick=now;if(index===-1)drawIndex?.(clock);else if(sections[current]?.classList.contains('laboratory'))paintExperiment(clock)}
 loopFrame=requestAnimationFrame(animate)
}
motion.onchange=()=>{art.paused=motion.matches;updatePause();syncPlayback();if(art.paused)$('video')?.pause()};
render();loopFrame=requestAnimationFrame(animate);
