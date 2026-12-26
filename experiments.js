// Continuous background, shared by the overview and all project routes.
const sky=(()=>{
 const canvas=document.querySelector('#flow'),g=canvas.getContext('2d');
 let w=1,h=1,d=1,time=0,last=0,mx=.64,my=.5,x=mx,y=my,scroll=0,frame,seed=29;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=Array.from({length:310},()=>[random(),random(),random(),random()*6.28]);
 function resize(){
  w=Math.max(1,window.innerWidth);h=Math.max(1,window.innerHeight);d=Math.min(1.6,window.devicePixelRatio||1);
  canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);paint();
 }
 function paint(){
  const {sin,cos,PI}=Math;
  const tone=document.documentElement.style.getPropertyValue('--blue')||'#80daff';
  g.clearRect(0,0,w,h);
  const glow=(u,v,r,color)=>{
   const grad=g.createRadialGradient(u,v,0,u,v,r);
   grad.addColorStop(0,color);grad.addColorStop(1,'#080e2000');g.fillStyle=grad;g.fillRect(0,0,w,h);
  };
  g.globalCompositeOperation='lighter';
  glow(w*(.72+.15*cos(time*.42)),h*(.39+.23*sin(time*.36)),w*.46+h*.16,tone+'32');
  glow(x*w,y*h,Math.min(w,h)*.58,'#47869b28');
  glow(w*(.24+.23*sin(time*.29)),h*(.9+.1*cos(time*.6)),w*.43,'#35577724');
  for(const [u,v,z,p] of dust){
   let xx=(u*w+time*(2+6*z)+(x-.5)*z*54)%w, yy=(v*h+h+sin(p+time*.34)*22+(y-.5)*z*54-scroll*z%h)%h;
   g.globalAlpha=.23+.48*(1+sin(time*1.3+p))*.5;g.fillStyle=z>.7?tone:'#c1d5ff';g.beginPath();g.arc(xx,yy,.24+z*z*1.05,0,PI*2);g.fill();
  }
  g.globalAlpha=1;
  const grad=g.createLinearGradient(0,0,w,0);
  for(const [off,col] of [[0,'#506b84'],[.18,'#546179'],[.42,'#5499ad'],[.62,tone],[.83,'#b29c89'],[1,'#dbd5bd']])grad.addColorStop(off,col);
  g.strokeStyle=grad;
  for(let group=0;group<2;group++){
   for(let i=0;i<32;i++){
    let r=i/31,f=group?1:-1,a=time*.57+group*2.2;
    g.beginPath();
    for(let j=0;j<=106;j++){
     const u=j/106,dist=u-x,weight=Math.exp(-dist*dist*25);
     const base=.62+.135*sin(6.4*u+a*.63)+.105*sin(3.2*u-a*.75+1.3)+.05*group;
     let v=base+f*(r-.5)*(.115+.17*cos(9*u+a+r*.85))+.046*sin(12*u+2.4*r+a)+weight*(y-.5)*.23;
     v+=.028*sin(4*u+scroll/180);
     if(j)g.lineTo(w*u,h*v);else g.moveTo(0,h*v);
    }
    g.lineWidth=i%10===0?1.15:.68;g.globalAlpha=(.036+.14*Math.pow((1+sin(r*9+a))*.5,3))*(group?.7:1);g.stroke();
   }
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
 }
 function animate(now){
  if(!art.paused&&now-last>=32){
   time+=Math.min(55,now-last)*.001;last=now;x+=(mx-x)*.085;y+=(my-y)*.085;scroll+=(window.scrollY*.19-scroll)*.09;paint();
  }
  if(!art.paused)frame=requestAnimationFrame(animate)
 }
 function run(){cancelAnimationFrame(frame);paint();if(!art.paused)frame=requestAnimationFrame(animate)}
 window.addEventListener('pointermove',e=>{mx=e.clientX/w;my=e.clientY/h},{passive:true});
 window.addEventListener('resize',resize);resize();run();return {run,paint};
})();
let experiment=null;
function paintExperiment(clock){experiment?.draw?.(clock)}
function syncPlayback(){sky.run();experiment?.sync?.()}
function mountExperiment(p,change){
 const root=$('#experiment');
 if(!change&&experiment?.save)experiment.save();
 experiment?.destroy?.();experiment=null;root.innerHTML='';

 const labs=new Map([['theval',talkingHead],['vbench',videoLab],['mmmu',quiz]]);
 const factory=p?.results?compareModels:labs.get(p?.demo||p?.id);
 if(factory)experiment=factory(root,p);

 if(change&&!motion.matches&&!art.paused)root.animate([{opacity:0,transform:'translateX(30px) scale(.93)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'none'}],{duration:720,easing:'cubic-bezier(.17,.7,.22,1)'});
 sky.paint();
}
const demoState={lag:180,video:0,strength:58,question:0,answers:[],level:0,metric:0,other:1};
function stage(root,title,meta,markup){
 root.innerHTML='<div class="labhead"><strong>'+title+'</strong><small>'+meta+'</small></div>'+markup;
}
function scene(root,height){
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d');
 canvas.width=1160;canvas.height=height*2;g.setTransform(2,0,0,2,0,0);
 return g;
}
function line(g,x,y,X,Y,c,l=1){
 g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
}
function textAt(g,s,x,y,c='#b9c9e5',size=14,align='left'){
 g.font='500 '+size+'px "Helvetica Neue",Arial,sans-serif';g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y)
}
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
function range(min,max,step,value,label){
 return '<div class="sliderline"><label for="value">'+label+'</label><input type="range" id="value" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><output for="value"></output></div>';
}
function talkingHead(root){
 const s=demoState;
 stage(root,t(['音画同步实验','Lip sync lab']),t(['合成信号示意','Synthetic signals']),
 '<canvas aria-label="'+t(['模拟动作与声音包络线','Motion and voice envelopes'])+'"></canvas>'+
 range(-400,400,10,s.lag,t(['动作偏移','Time offset']))+
 '<div class="labfoot"><button id="listen"></button><button id="reset">'+t(['对齐信号','Align signals'])+'</button><span id="status"></span></div>');
 const g=scene(root,168),slider=root.querySelector('input'),output=root.querySelector('output');
 let elapsed=0,origin=null,ac=null,src=null,playing=false,lastTime=0,closed=false;
 const period=3.2,beats=[[.24,.14,.83],[.62,.095,.58],[.97,.13,.95],[1.62,.12,.72],[1.91,.09,.56],[2.28,.19,.96],[2.87,.1,.68]];
 const mod=x=>((x%period)+period)%period;
 const env=x=>{let a=0;for(const [center,len,power] of beats){
  const dist=mod(x-center+period/2)-period/2;a+=power*Math.exp(-((dist/len)**2)*1.9)}return a};
 function read(){
  output.textContent=(s.lag>0?'+':'')+s.lag+' ms';
  $('#status').textContent=s.lag===0?t(['同步','In sync']):s.lag<0?t(['动作提前','Motion leads']):t(['动作滞后','Motion lags']);
  $('#listen').textContent=playing?t(['关闭声音','Mute']):t(['试听合成元音','Play vowels']);
  $('#listen').setAttribute('aria-pressed',playing);
 }
 function audioOff(){
  if(src){src.stop();src.disconnect();src=null}playing=false;origin=null;read();
 }
 async function sound(){
  if(playing){audioOff();return}
  if(art.paused){art.toggle();updatePause();sky.run()}
  try{
   ac=ac||new (window.AudioContext||window.webkitAudioContext)();
   await ac.resume();if(closed||!root.querySelector('#listen')||ac.state==='closed'||art.paused)return;
   const rate=ac.sampleRate,buffer=ac.createBuffer(1,Math.round(period*rate),rate),wave=buffer.getChannelData(0);
   let phase=0;
   for(let i=0;i<wave.length;i++){
    let time=i/rate,voicing=env(time),f=119+12*Math.sin(time*5)+5*Math.cos(time*16);phase+=Math.PI*2*f/rate;
    let sample=0;for(let k=1;k<29;k++){
     let freq=k*f;
     sample+=Math.sin(phase*k)*(.38/k+.12*Math.exp(-(((freq-710)/145)**2))+.075*Math.exp(-(((freq-1180)/155)**2))+.03*Math.exp(-(((freq-2470)/170)**2)));
    }
    wave[i]=.29*sample*voicing;
   }
   src=ac.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(ac.destination);origin=ac.currentTime-elapsed;src.start(0,mod(elapsed));playing=true;read();
  }catch{if($('#listen'))$('#listen').textContent=t(['音频不可用','Audio unavailable'])}
 }
 function draw(clock){
  elapsed=playing?mod(ac.currentTime-origin):mod(elapsed+Math.min(.08,Math.max(0,clock-lastTime)));lastTime=clock;
  const opening=env(elapsed-s.lag/1000),voice=env(elapsed);
  g.clearRect(0,0,580,168);
  textAt(g,t(['音频与模拟动作','AUDIO  /  MOTION']),7,22,'#e3e8ee',16);
  textAt(g,(s.lag>0?'+':'')+s.lag+' ms',570,22,'#f3d8b7',17,'right');
  for(let j=0;j<2;j++){
   const y=69+62*j,col=j?'#c3a2ff':'#67e5ff';
   textAt(g,t(j?['动作','MOTION']:['语音','VOICE']),6,y+5,col,16);
   for(let i=0;i<=228;i++){
    const a=env(i/228*period-(j?s.lag/1000:0)),v=1+16*a*(j?1:.73+.27*Math.sin(7*i));
    line(g,78+i*2.15,y-v,78+i*2.15,y+v,col,1.35)
   }
  }
  const X=78+490*elapsed/period;line(g,X,40,X,160,'#fff',1.5);circle(g,X,40,3,'white');
 }
 function adjust(value){s.lag=value;slider.value=value;read();draw(lastTime)}
 slider.oninput=()=>adjust(+slider.value);$('#reset').onclick=()=>adjust(0);$('#listen').onclick=sound;read();draw(0);
 return {draw,tryIt(){adjust(s.lag===0?250:0);slider.focus({preventScroll:true})},sync(){if(art.paused)audioOff()},destroy(){closed=true;if(src)src.stop();ac?.close()}};
}
function videoLab(root){
 const s=demoState;
 const options=t([['运动卡顿','位置抖动','亮度波动'],['Stutter','Jitter','Exposure']]);
 stage(root,t(['逐帧对比','Frame comparison']),t(['实时渲染示意','Live simulation']),
 '<canvas></canvas><div class="modes">'+options.map(x=>'<button>'+x+'</button>').join('')+'</div>'+
 range(0,100,1,s.strength,t(['干扰强度','Intensity']))+'<div class="labfoot"><button id="reset">'+t(['移除干扰','Clear distortion'])+'</button><span id="status"></span></div>');
 const g=scene(root,260);let last=0;
 const vertices=[],faces=[],T=Math.PI*2;
 const rings=26,sides=10;
 for(let i=0;i<rings;i++){
  const a=i*T/rings;
  for(let j=0;j<sides;j++){
   const b=j*T/sides+.29*Math.sin(3*a),r=52+20*Math.cos(b);
   vertices.push([r*Math.cos(a),r*Math.sin(a),20*Math.sin(b)+19*Math.sin(3*a)]);
   const u=i*sides+j,v=i*sides+(j+1)%sides;
   faces.push([u,v,(v+sides)%(rings*sides),(u+sides)%(rings*sides)])
  }
 }
 function object(cx,cy,t,light){
  const a=t*.94,b=.91+.46*Math.sin(t*1.2),c=t*.63;
  const {cos,sin}=Math;
  let pts=vertices.map(([x,y,z])=>{
   const X=x*cos(a)-y*sin(a),Y=y*cos(a)+x*sin(a),Z=Y*sin(b)+z*cos(b),V=Y*cos(b)-z*sin(b);
   return [X*cos(c)-V*sin(c),V*cos(c)+X*sin(c),Z]
  });
  let sorted=faces.map(f=>f.map(i=>pts[i])).sort((a,b)=>a[0][2]+a[2][2]-b[0][2]-b[2][2]);
  for(const face of sorted){
   const [p,q,,r]=face,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],ex=r[0]-p[0],ey=r[1]-p[1],ez=r[2]-p[2];
   const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,len=Math.hypot(nx,ny,nz);
   let l=Math.abs((.43*nx-.62*ny+.64*nz)/len),f=Math.pow(l,5);
   g.beginPath();for(const [x,y,z] of face)g.lineTo(cx+x*(1+z/510),cy+y*(1+z/510));g.closePath();
   g.fillStyle='hsl('+(255+45*nx/len-33*l)+' 93% '+Math.min(98,(29+28*l+37*f)*light)+'%)';
   g.fill();g.strokeStyle='#bcdbff51';g.lineWidth=.6;g.stroke();
  }
 }
 function draw(time){
  last=time;const a=s.strength/100,seq=Math.floor(time*30);
  g.clearRect(0,0,580,260);
  for(let i=0;i<2;i++){
   let sampleTime=time,cx=143+i*294,light=1,jitter=0;
   if(i&&a>0){
    if(s.video===0){const fps=30-28*a;sampleTime=Math.floor(time*fps)/fps}
    if(s.video===1)jitter=a*18*Math.sin(seq*31.34+Math.sin(seq*2.1)*4);
    if(s.video===2)light=1+.39*a*Math.sin(time*5.1);
   }
   textAt(g,t(i?['加入干扰','Distorted']:['参考序列','Reference']),cx,20,i?'#d6c0ff':'#8bf4ff',17,'center');
   for(let k=0;k<7;k++)line(g,cx-124,41+k*27,cx+124,41+k*27,'#bddbff18');
   object(cx+23*Math.sin(sampleTime*1.73)+jitter,128+10*Math.cos(sampleTime*1.73),sampleTime,light);
   for(let j=0;j<38;j++){
    const n=seq+j-37,rate=30-28*a,dt=i&&s.video===0?Math.floor(n*rate/30)/rate:n/30;
    const off=i&&s.video===1?a*9*Math.sin(n*31.34+Math.sin(n*2.1)*4):0;
    circle(g,cx-121+j*6.53,239+8*Math.sin(dt*5)+off,2.25,i?'#cdaaff':'#7defff');
   }
  }
  line(g,290,32,290,255,'#b2c4ff36');
 }
 function set(i){
  s.video=i;
  root.querySelectorAll('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  root.querySelector('output').textContent=s.strength+'%';
  $('#status').textContent=[t(['运动采样率 ','Motion sampling '])+(30-28*s.strength/100).toFixed(1)+' fps',t(['最大偏移 ','Peak shift '])+(s.strength*.18).toFixed(1)+' px',t(['亮度波幅 ±','Exposure ±'])+(s.strength*.39).toFixed(1)+'%'][i];
  draw(last);
 }
 const slider=$('#value');slider.oninput=()=>{s.strength=+slider.value;set(s.video)};
 root.querySelectorAll('.modes button').forEach((b,j)=>b.onclick=()=>set(j));
 $('#reset').onclick=()=>{slider.value=0;s.strength=0;set(s.video)};set(s.video);
 return {draw,tryIt(){if(!s.strength)slider.value=s.strength=76;set((s.video+1)%3);slider.focus({preventScroll:true})}};
}
function quiz(root){
 const s=demoState;
 const qs=[
 {q:['两只电阻并联，电源电压为 12 V。总电流是多少？','Two resistors are in parallel across 12 V. What is the total current?'],choices:['1.5 A','3 A','6 A'],correct:1,
 why:['两支路电流分别为 12 ÷ 6 = 2 A 和 12 ÷ 12 = 1 A，合计 3 A。','Branch currents are 12 ÷ 6 = 2 A and 12 ÷ 12 = 1 A. The sum is 3 A.'],
 svg:'<path d="M92 96V37H445V81m0 49v43H92v-62M266 37v44m0 49v43M70 96h44m-34 15h24"/><path stroke="#70f2d3" d="M266 81l-13 6 26 12-26 12 26 12-13 7M445 81l-13 6 26 12-26 12 26 12-13 7"/><text x="24" y="110">12 V</text><text x="301" y="112">6 Ω</text><text x="481" y="112">12 Ω</text><circle cx="266" cy="37" r="4"/><circle cx="266" cy="173" r="4"/>'},
 {q:['图中给出速度随时间的变化。前 6 秒的位移是多少？','What displacement does this velocity–time graph show over six seconds?'],choices:['16 m','20 m','24 m'],correct:0,
 why:['速度曲线下方是两个三角形和一个矩形，面积合计 4 + 8 + 4 = 16 m。','The two triangles and rectangle under the curve have areas 4 + 8 + 4 = 16 m.'],
 svg:'<path d="M76 18V167H528"/><path stroke-dasharray="4 6" opacity=".45" d="M76 47H360V167M218 167V47"/><path stroke="#70f2d3" fill="#47d9bf29" d="M76 167 218 47H360L502 167Z"/><text x="12" y="23">m/s</text><text x="46" y="54">4</text><text x="68" y="197">0</text><text x="213" y="197">2</text><text x="354" y="197">4</text><text x="497" y="197">6</text><text x="536" y="172">s</text>'},
 {q:['两组各有 100 个样本。随机抽取一个正例，它来自 B 组的概率是多少？','Both groups have 100 samples. What is the probability that a randomly selected positive came from B?'],choices:['25%','60%','75%'],correct:2,
 why:['A 和 B 分别有 20 和 60 个正例，因此概率为 60 ÷ (20 + 60) = 75%。','There are 20 positives in A and 60 in B. The probability is 60 ÷ (20 + 60) = 75%.'],
 svg:'<text x="52" y="78">A</text><text x="52" y="150">B</text><path stroke-width="32" stroke="#334864" d="M95 71H495M95 143H495"/><path stroke-width="32" stroke="#50d8bd" d="M95 71H175M95 143H335"/><text x="190" y="78">20</text><text x="350" y="150">60</text><text x="96" y="28">'+t(['正例数','Positive cases'])+'</text>'}
 ];
 function open(i){
  s.question=i;const q=qs[i],pick=s.answers[i];
  stage(root,t(['图文推理挑战','Visual reasoning']),t(['原创示例','Original questions'])+' · '+(i+1)+' / 3',
   '<svg class="quizgraph" viewBox="0 0 580 210" fill="none" stroke="#bed6ef" stroke-width="2.5">'+q.svg+'</svg><p class="question">'+t(q.q)+'</p><div class="answers">'+q.choices.map((x,j)=>'<button aria-pressed="'+(j===pick)+'" class="'+(pick===undefined?'':j===q.correct?'yes':j===pick?'no':'')+'">'+x+'</button>').join('')+'</div><p class="why" aria-live="polite">'+(pick===undefined?t(['选择答案，查看推理过程。','Choose an answer to reveal the reasoning.']):t(pick===q.correct?['正确。','Correct. ']:['再看一下图。','Review the diagram. '])+t(q.why))+'</p><div class="labfoot"><button id="retry">'+t(['重新作答','Retry'])+'</button><button id="next">'+t(['换一道题','Next question'])+'</button><span>'+t(['答对 ','Correct '])+qs.filter((r,j)=>r.correct===s.answers[j]).length+' / 3</span></div>');
  root.querySelectorAll('.answers button').forEach((b,j)=>b.onclick=()=>{s.answers[i]=j;open(i);root.querySelectorAll('.answers button')[j].focus({preventScroll:true})});
  $('#retry').onclick=()=>{s.answers[i]=undefined;open(i)};$('#next').onclick=()=>open((i+1)%3);
 }
 open(s.question);return {tryIt(){if(s.answers[s.question]!==undefined)open((s.question+1)%3);root.querySelector('.answers button').focus({preventScroll:true})}};
}
function compareModels(root,p){
 const s=demoState;
 function update(){
  const col=1+s.metric+2*s.level,A=p.results[0],B=p.results[s.other],m=t([['色彩','构图','光影','细节','整体'],['Color','Composition','Light','Detail','Overall']]);
  const delta=(A[col][5]-B[col][5]).toFixed(3);
  stage(root,t(['模型对比','Model comparison']),t(['论文表 ','Paper · Table '])+(1+s.level),
  '<div class="filters">'+[t([['图像级','模型级'],['Image','Model']]),['SRCC','PLCC']].map((arr,i)=>'<div class="modes">'+arr.map((x,j)=>'<button aria-pressed="'+((i?s.metric:s.level)===j)+'">'+x+'</button>').join('')+'</div>').join('')+'</div>'+
  '<div class="legend"><span>'+A[0]+'</span><select aria-label="'+t(['选择对比模型','Choose baseline'])+'">'+p.results.slice(1).map((r,i)=>'<option value="'+(i+1)+'" '+(s.other===i+1?'selected':'')+'>'+r[0]+'</option>').join('')+'</select></div>'+
  '<div class="plot">'+m.map((x,i)=>'<div class="measure"><span>'+x+'</span><div>'+[A,B].map(r=>'<i style="width:'+r[col][i]*100+'%"></i>').join('')+'</div><b>'+A[col][i].toFixed(3)+'</b><b>'+B[col][i].toFixed(3)+'</b></div>').join('')+'</div>'+
  '<div class="labfoot"><strong>'+t(['均值差 ','Mean difference '])+(delta>0?'+':'')+delta+'</strong><span>'+t(s.metric?['与人工评分的线性相关性','Linear correlation with human ratings']:['与人工评分的秩相关性','Rank correlation with human ratings'])+'</span></div>');
  root.querySelectorAll('.modes button').forEach((b,i)=>b.onclick=()=>{if(i>1)s.metric=i-2;else s.level=i;update()});
  root.querySelector('select').onchange=e=>{s.other=+e.target.value;update()};
 }
 update();return {tryIt(){s.other=s.other%(p.results.length-1)+1;update()}};
}
