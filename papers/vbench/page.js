function mount(root, api) {
const s = {video:0,strength:58};
function videoLab(root){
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
return videoLab(root.querySelector("#experiment"));
}
