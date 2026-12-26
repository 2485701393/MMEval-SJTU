// Reference studies for the demo site. Team members submit papers/<id>/paper.json.
const brand='Eval Atlas';
const projects=[
{
 id:'theval',year:2025,media:'theval',name:'THEval',kind:'face',color:'#315dfa',external:true,
 topic:['数字人评测','Digital humans'],title:['说话人视频生成评测','Talking head generation'],
 paperTitle:'THEval. Evaluation Framework for Talking Head Video Generation',
 author:'Nabyl Quignon, Baptiste Chopin, Yaohui Wang, Antitza Dantcheva · 2025',
 summary:['口型同步了，数字人就自然了吗？THEval 同时考察面部画质、动作自然度和音画同步，定位说话人视频中的细微失真。','Is lip sync enough? THEval examines facial quality, natural movement and audiovisual synchronization in generated talking heads.'],
 stats:[['85,000','生成视频','Videos'],['17','生成模型','Models'],['8','评测指标','Metrics']],
 axes:[
 ['面部质量','Facial quality','检查面部局部的生成瑕疵。清晰的背景和稳定的镜头可能让整段视频看起来不错，却掩盖了嘴部的失真。','Look for artifacts in the face itself. A sharp background and stable framing can mask distortions near the mouth.'],
 ['动作自然度','Naturalness','分别分析头部、嘴部和眉毛的动态。即使嘴唇随语音变化，眉眼和头部长期静止也会让表情显得僵硬。','Inspect head, mouth and eyebrow dynamics separately. A face may articulate words accurately while the upper face stays unnaturally still.'],
 ['音画同步','Synchronization','检查语音和嘴部运动在时间上是否匹配，把口型偏移与面部画质问题分开评估。','Compare the timing of speech and mouth movement to distinguish misalignment from visual artifacts.']],
 finding:['在论文测试的 17 个模型中，许多方法已经能较好地同步口型，但表情的丰富度和局部细节仍有提升空间。','Across the 17 models, many achieved strong lip synchronization while expressive motion and artifact-free details remained challenging.'],
 links:[['论文','Paper','https://arxiv.org/abs/2511.04520']]
},
{
 id:'vbench',year:2024,media:'vbench',name:'VBench',kind:'frames',color:'#7045df',external:true,
 topic:['视频生成评测','Video generation'],title:['视频生成质量的多维评测','Evaluating video generation'],
 paperTitle:'VBench: Comprehensive Benchmark Suite for Video Generative Models',
 author:'Ziqi Huang et al. · CVPR 2024',
 summary:['画面清晰的视频，主体可能在下一帧变了模样。VBench 将视频质量拆成独立维度，分别检验时间一致性、运动表现和语义对齐。','A sharp video can still lose its subject from one frame to the next. VBench isolates temporal consistency, motion quality and prompt alignment.'],
 stats:[['16','评测维度','Dimensions'],['2','一级类别','Categories'],['2024','CVPR 发表','CVPR']],
 axes:[
 ['时间一致性','Temporal consistency','跟踪视频中的主体与背景，检查外观是否突然改变，以及相邻帧之间是否出现异常闪烁。','Track subject and background appearance over time, looking for identity changes and unexpected flicker.'],
 ['运动表现','Motion quality','把动作幅度和运动平滑度分开考察。几乎静止的画面可能很稳定，却无法完成要求的大幅度运动。','Separate the amount of motion from its smoothness. A nearly static clip may look stable while failing a dynamic prompt.'],
 ['语义对齐','Prompt alignment','对照提示词中的物体、动作和空间关系，检查生成内容是否满足描述中的多个约束。','Check objects, actions and spatial relations against the prompt to see whether multiple constraints hold at once.']],
 finding:['VBench 为不同维度分别设计提示词和评测方法，并收集人类偏好标注，检验自动指标与人的判断是否一致。','Each dimension has its own prompts and evaluation procedure. Human preference annotations test how closely automatic scores follow human judgments.'],
 links:[['论文','Paper','https://arxiv.org/abs/2311.17982'],['项目主页','Project','https://vchitect.github.io/VBench-project/'],['代码','Code','https://github.com/Vchitect/VBench']]
},
{
 id:'mmmu',year:2023,media:'mmmu',name:'MMMU',kind:'sphere',color:'#007e94',external:true,
 topic:['多模态推理','Multimodal reasoning'],title:['跨学科多模态理解与推理','Multidisciplinary reasoning'],
 paperTitle:'MMMU: A Massive Multi-discipline Multimodal Understanding and Reasoning Benchmark for Expert AGI',
 author:'Xiang Yue et al. · 2023 preprint',
 summary:['模型能否读懂专业图表，再运用学科知识解题？MMMU 以大学课程中的真实问题，检验从视觉感知到专业推理的完整过程。','Can a model interpret a technical diagram and apply domain knowledge? MMMU uses college-level problems to test the path from perception to reasoning.'],
 stats:[['11.5K','多模态问题','Questions'],['30','学科','Subjects'],['183','细分领域','Subfields']],
 axes:[
 ['视觉感知','Visual perception','题目包含统计图、化学结构式、地图和乐谱等多种图像。模型首先要识别图中符号及其相互关系。','Charts, chemical structures, maps and musical notation require models to decode different visual symbols and relationships.'],
 ['学科知识','Domain knowledge','同一种符号在不同专业里可能代表不同概念。解题需要结合题干和所在领域解释图像。','The same symbol can carry different meanings across disciplines. The question and its domain determine how to read the visual evidence.'],
 ['多步推理','Multi-step reasoning','将题干条件与图中的信息结合，再进行计算或逻辑判断。通过分析错误，可以区分读图失败和推理失败。','Combine written conditions with visual evidence, then calculate or reason through the answer. Error analysis distinguishes misreading from faulty inference.']],
 finding:['原论文报告 GPT-4V 和 Gemini Ultra 的准确率分别为 56% 和 59%。这组结果反映论文当时的实验设置。','In the original paper, GPT-4V scored 56% and Gemini Ultra scored 59% under the authors’ evaluation protocol.'],
 links:[['论文','Paper','https://arxiv.org/abs/2311.16502'],['项目主页','Project','https://mmmu-benchmark.github.io/'],['代码','Code','https://github.com/MMMU-Benchmark/MMMU']]
}
];
