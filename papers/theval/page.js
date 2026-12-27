function mount(root, api) {
const s = {lag:180};
function talkingHead(root){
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
return talkingHead(root.querySelector("#experiment"));
}
