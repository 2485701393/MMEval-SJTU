const art={
 paused:matchMedia('(prefers-reduced-motion: reduce)').matches,
 toggle(){this.paused=!this.paused}
};
const bundled={};
const media=(id,ext)=>bundled[id+'.'+ext]||'./'+id+'.'+ext;
