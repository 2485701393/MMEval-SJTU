function mount(root, api) {
const s = {question:0,answers:[]};
function quiz(root){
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
return quiz(root.querySelector("#experiment"));
}
