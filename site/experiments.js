const art={
 paused:matchMedia('(prefers-reduced-motion: reduce)').matches,
 toggle(){this.paused=!this.paused}
};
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
