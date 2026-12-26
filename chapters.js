// Optional chapter copy for each project. The order matches the three video segments.
const chapters={
 theval:{
  question:['口型对得上，表情就自然吗？','Does lip sync make a face feel real?'],
  lead:['一个人说话时，眉毛、眼睛和头部会一起传递语气。THEval 把这些变化与画质、同步性分开评估，让数字人的细微失真更容易被发现。','A speaker’s brows, eyes and head convey more than mouth movement. THEval examines motion, quality and timing separately.'],
  film:['从一张脸到三类信号','Three signals in one face'],
  scenes:[
   ['定位面部','Locate the face','定位眼睛、鼻梁和面部轮廓，为逐帧观察提供参照。画面上的点位是人工放置的示意标记。','Eye, nose and contour landmarks give a reference for comparing frames. These markers are illustrative.'],
   ['观察表情','Study expression','观察左右眉眼区域。真实视频中，可以检查两侧动作的强度和时序是否自然。','Watch the brow and eye regions. In real footage their motion and timing help characterize expression.'],
   ['对齐时间','Align the signals','两条合成曲线从相差 240 毫秒逐渐对齐。关注峰值出现的时刻，而非曲线的高度。','Two synthetic signals move from a 240 ms offset into alignment. Compare when the peaks occur.']],
  task:['把两条信号对齐','Bring the signals into sync'],
  guide:['播放合成元音，拖动滑块让动作信号提前或延后。竖线经过两条曲线的峰值时，观察它们是否重合。肖像是静态的，偏移量只作用于模拟信号。','Play the vowel sample and shift the motion signal. Watch the peaks cross the playhead. The portrait stays still and only the synthetic timing changes.'],
  conclusion:['同步只是自然感的一部分','Timing is only part of realism'],
  limit:['同步指标可以定位语音与动作之间的时间差。要了解表情是否生动，还需分别观察眉眼、头部运动和局部画质。','Timing can reveal a delay. Expressiveness also depends on brow movement, head motion and local visual fidelity.']},
 vbench:{
  question:['每一帧都清晰，为什么视频还是不自然？','Sharp frames, uneven motion'],
  lead:['当主体转动，忽然停顿的一帧、轮廓的轻微漂移，都可能打断连续感。VBench 用独立维度描述视频模型的不同失误。','When a subject rotates, one held frame or a drifting contour can interrupt the illusion of motion. VBench examines these failures independently.'],
  film:['同一段运动，三种失真','One motion, three distortions'],
  scenes:[
   ['运动采样','Sampling','左边连续旋转，右边每秒只更新五次。对比同一时刻两个物体的朝向。','The left object rotates continuously. The right updates five times per second. Compare their orientations.'],
   ['位置抖动','Jitter','保持旋转速度一致，只在右侧加入水平方向的偏移。下方的轨迹显示短时波动。','The rotations match, but a horizontal shift affects the right object. The trace reveals the variation.'],
   ['亮度波动','Exposure','转动方式不变，只改变右侧画面亮度，观察表面反光和整体明暗之间的区别。','The rotation stays the same while exposure changes on the right. Separate this from the moving highlights.']],
  task:['隔离一种干扰','Isolate a single artifact'],
  guide:['先移除干扰，再选择卡顿、抖动或亮度波动。逐渐增加强度，观察哪种变化最先影响观看体验。这里使用实时三维渲染，不运行视频生成模型。','Clear the effect, choose a distortion and raise its intensity. These are real-time renders, independent of any generation model.'],
  conclusion:['不同失误需要不同的测试','Different failures need different tests'],
  limit:['静止画面可以很稳定，但也可能漏掉提示词要求的动作。需要同时检查运动幅度、平滑程度和语义匹配。','A still image may be stable yet omit the requested action. Consider motion extent, smoothness and prompt alignment together.']},
 mmmu:{
  question:['读懂一张图，离解出一道题还有多远？','From reading a chart to solving a problem'],
  lead:['识别符号只完成了第一步。MMMU 将视觉线索放进真实的大学课程问题，要求模型结合领域知识和题干条件完成推理。','Reading symbols is the first step. MMMU places visual evidence inside college-level problems that require subject knowledge and reasoning.'],
  film:['速度曲线里的位移','Displacement under a curve'],
  scenes:[
   ['读坐标','Read the axes','横轴是时间，纵轴是速度。标出加速、匀速和减速三个区间。','Time runs horizontally and velocity vertically. Identify the three motion intervals.'],
   ['拆解区域','Split the area','将曲线下方的面积拆成两个三角形和一个矩形，分别得到 4、8 和 4。','Two triangles and one rectangle give areas of 4, 8 and 4.'],
   ['核对单位','Check the units','三个面积相加得到 16。速度乘时间的单位是米，因此位移为 16 米。','The three areas sum to 16. Velocity times time gives a displacement of 16 meters.']],
  task:['从图中找出解题依据','Find the visual evidence'],
  guide:['依次挑战电路、运动学和条件概率。选择答案后会显示计算过程，再试着判断错误发生在读图、选公式还是计算。三道题均为本站原创。','Solve three original questions on circuits, mechanics and probability. Compare your reasoning with the worked solutions.'],
  conclusion:['读图和推理可能分别出错','Perception and reasoning can fail separately'],
  limit:['这些数字是原论文的历史结果。网页练习仅说明题型，不能当作 MMMU 测试集或用来估算模型成绩。','These historical scores come from the original paper. The practice questions do not reproduce its test set or estimate benchmark performance.']}
};
