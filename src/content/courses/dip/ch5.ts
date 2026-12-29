/* 第 5 讲 图像特征提取 —— 依据《第二章 图像的基础知识》pdf5 第 141–158 页（第五章 图像特征提取）整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch5: GenChapter = {
  id: 'deck5',
  no: '第5讲',
  title: '图像特征提取',
  subtitle: '局部纹理 · LBP · 梯度方向直方图 HOG · 哈尔 Haar 特征 · 积分图',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第二章 图像的基础知识》（158 页）第 5 章「图像特征提取」，PDF 第 141–158 页。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>前四讲完成了图像表示与视觉基础（第 1、2 讲）、空间域增强（第 3 讲）和图像分割（第 4 讲）；从分割出的区域与边界回到像素级的局部描述，下一个问题是：怎样把整幅像素级图像压缩成一组对分类、检测、识别真正有用的描述。本讲依据课件第五章，介绍三类经典局部特征算子：刻画局部纹理的 LBP 局部二进制模式、刻画边缘方向结构的 HOG 梯度方向直方图，以及刻画灰度反差的 Haar 哈尔特征。每一类都从定义、手算算例、优缺点与典型应用讲起，并对照三者的适用边界。特征提取是连接低层图像处理与高层模式识别的接口环节。</p>',
  toc: [
    { id: 'sec-dip5-overview', text: '5.1 图像特征提取概述', level: 2 },
    { id: 'sec-dip5-lbp-basic', text: '5.2 基本 LBP：邻域阈值化与编码', level: 2 },
    { id: 'sec-dip5-lbp-improve', text: '5.3 LBP 改进：旋转不变、多尺度邻域与 LTP', level: 2 },
    { id: 'sec-dip5-lbp-hist', text: '5.4 LBP 直方图、优缺点与应用', level: 2 },
    { id: 'sec-dip5-hog', text: '5.5 HOG 梯度方向直方图', level: 2 },
    { id: 'sec-dip5-haar', text: '5.6 Haar 特征与积分图', level: 2 },
    { id: 'sec-dip5-summary', text: '5.7 小结与自测', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip5-overview',
      heading: '5.1 图像特征提取概述',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>
            <p>在技术链「获取与表示 → 变换 → 增强 → 复原 → 编码/压缩 → 分割 → 描述与识别」中，本讲处于<strong>描述与识别</strong>的入口位置：低层处理得到的是一幅幅图像，而分类、检测、识别等任务需要的是一组紧凑、稳定、可比较的数值描述。<strong>特征提取（feature extraction）</strong>就是从像素阵列中抽取对任务有判别力的信息，把二维图像压缩成一维特征向量或特征图的过程。原始像素本身也可以当作特征，但维度高、对光照与姿态敏感，工程上通常先做局部结构化描述。</p>
            <p>课件第五章列出本讲要讲的三大算子：<strong>LBP 局部二进制模式</strong>、<strong>HOG 梯度方向直方图</strong>、<strong>Haar 哈尔变换（哈尔类特征）</strong>。三者都属于<strong>局部特征</strong>：在图像的小邻域或小矩形模板内做统计，再把局部结果汇总成整图描述；与整图一次性统计的全局特征（如整图灰度直方图、全局矩）相对应。它们关注的信息也各有侧重：LBP 刻画纹理，HOG 刻画边缘与形状的方向结构，Haar 刻画相邻区域之间的灰度反差。</p>
            <h3>5.1.1 特征在图像分析中的位置</h3>
            <p>一张自然图像可以从多个层次描述：最底层是逐像素灰度；向上一层是边缘、角点、纹理基元；再向上是局部形状与区域结构；最上层才是「这是不是人脸」「画面里有没有行人」这类语义判断。特征提取的任务，是在低层像素与高层语义之间搭一座桥：把容易受光照、噪声干扰的原始灰度，整理成对局部结构敏感、对整体明暗变化相对稳定的中间表示。</p>
            <p class="src-ai">从信息形态看，常用特征大致分三类：一是<strong>灰度统计特征</strong>，如灰度均值、方差、直方图；二是<strong>边缘与形状特征</strong>，如梯度幅值、方向、轮廓长度、矩；三是<strong>纹理特征</strong>，刻画局部灰度反复出现的空间规律。本讲的三个算子分别落在不同侧重：LBP 本质是邻域大小关系的编码，主要描述纹理；HOG 统计边缘方向的密度分布，主要描述局部形状；Haar 模板直接度量黑白矩形的灰度差，主要描述边缘、线段与中心环绕结构。</p>
            <p>课件给出的典型应用包括：LBP 广泛用于人脸识别、人脸表情识别；HOG 的典型应用是行人检测；Haar 类特征经典地用于人脸与物体检测。这些应用的共同思路是：先在局部窗口提取特征，再送入分类器（或级联检测器）判断窗口内是否包含目标。理解每个算子「对什么敏感、对什么不敏感」，比记住公式更重要。</p>
            <p class="src-ai">从特征覆盖范围看，<strong>局部特征</strong>只在图像的小邻域或小模板内统计信息，再把局部结果拼成整图描述，本讲三算子都属此类；<strong>全局特征</strong>则在整幅图像上一次性统计，例如整图灰度直方图、几何矩、频域能量分布。局部特征的优点是对局部形变、遮挡和小位移更稳健，也能保留结构的空间位置信息；缺点是维度通常更高，且需要后续汇总。从信息形态看，纹理描述灰度在空间上反复出现的规律，形状描述轮廓与区域的几何结构，边缘描述灰度的突变位置；三类算子正是从这三种信息切入。本讲不涉及兴趣点检测与局部特征匹配（如角点、斑点及其描述子），那些属于后续视觉专题。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="三类局部特征算子的分工示意：LBP 纹理、HOG 边缘方向结构、Haar 灰度反差，共同汇入分类与检测任务">
                <rect x="60" y="30" width="640" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="380" y="66" text-anchor="middle" font-size="15" fill="var(--ink)">像素阵列 → 局部特征提取 → 分类 / 检测 / 识别</text>
                <rect x="90" y="130" width="170" height="110" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="175" y="160" text-anchor="middle" font-size="14" fill="var(--ink)">LBP</text>
                <text x="175" y="184" text-anchor="middle" font-size="12" fill="var(--ink-2)">邻域大小关系编码</text>
                <text x="175" y="206" text-anchor="middle" font-size="12" fill="var(--ink-2)">侧重局部纹理</text>
                <rect x="295" y="130" width="170" height="110" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="380" y="160" text-anchor="middle" font-size="14" fill="var(--ink)">HOG</text>
                <text x="380" y="184" text-anchor="middle" font-size="12" fill="var(--ink-2)">梯度方向直方图</text>
                <text x="380" y="206" text-anchor="middle" font-size="12" fill="var(--ink-2)">侧重边缘与形状</text>
                <rect x="500" y="130" width="170" height="110" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="585" y="160" text-anchor="middle" font-size="14" fill="var(--ink)">Haar</text>
                <text x="585" y="184" text-anchor="middle" font-size="12" fill="var(--ink-2)">黑白矩形灰度差</text>
                <text x="585" y="206" text-anchor="middle" font-size="12" fill="var(--ink-2)">侧重边缘线段反差</text>
                <line x1="175" y1="130" x2="175" y2="90" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="380" y1="130" x2="380" y2="90" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="585" y1="130" x2="585" y2="90" stroke="var(--ink-2)" stroke-width="1.4"/>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-1 三大局部特征算子的分工：LBP 描述纹理、HOG 描述边缘方向结构、Haar 描述相邻区域灰度反差（依课件分类重绘）。</p>
            </figure>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>特征提取把像素阵列压缩成紧凑、稳定、可比较的数值描述，是低层处理与高层识别之间的接口。</li>
              <li>三大算子：LBP 局部二进制模式、HOG 梯度方向直方图、Haar 哈尔特征，均为局部特征。</li>
              <li>三者侧重不同：LBP 看纹理，HOG 看边缘方向结构，Haar 看矩形灰度反差；应用覆盖人脸/表情识别、行人检测、物体检测。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip5-lbp-basic',
      heading: '5.2 基本 LBP：邻域阈值化与编码',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>LBP（Local Binary Patterns，局部二值模式）</strong>由 T. Ojala、M. Pietikäinen、D. Harwood 于 1996 年提出，并于 2002 年由原作者团队总结完善。课件指出，LBP 是一种用来描述图像局部纹理特征的算子，具有旋转不变性和灰度不变性等显著特征，近些年来被广泛应用于人脸识别、人脸表情识别等领域。</p>
            <h3>5.2.1 基本思想：用邻域大小关系代替绝对灰度</h3>
            <p>基本 LBP 的做法非常朴素：对每个中心像素，取它周围的若干邻域像素，逐个与中心像素比较大小；邻域像素<strong>不小于</strong>中心就记 1，否则记 0；把这一串 0/1 按约定顺序拼成二进制串，再换算成十进制整数，作为该中心位置的 LBP 码。由于比较的只是「谁大谁小」，整幅图像整体变亮、变暗或按比例缩放时，邻域内的大小关系基本不变，这就是灰度不变性的来源。</p>
            <p>以最常见的 3×3 邻域、P=8 个邻域像素为例，设中心灰度为 i<sub>c</sub>，第 p 个邻域像素灰度为 i<sub>p</sub>，阈值化函数为：</p>
            <div class="formula">s(i<sub>p</sub> − i<sub>c</sub>) = 1，若 i<sub>p</sub> ≥ i<sub>c</sub>；否则 s = 0</div>
            <p>邻域编码按顺时针方向从左上角开始依次取值：左上、上、右上、右、右下、下、左下、左，共 8 位；二进制串按该顺序加权求和得到 LBP 码：</p>
            <div class="formula">LBP = Σ<sub>p=0…P−1</sub> s(i<sub>p</sub> − i<sub>c</sub>) · 2<sup>p</sup></div>
            <p>需要强调：<strong>二进制串的起点、遍历方向与权重方向都是约定</strong>。不同教材、不同代码库可能从正上方开始、逆时针编码，或把最高位放在不同位置；同一个邻域按不同约定会得到不同整数。做工程复现时应以所用库的文档为准；本讲按课件图例的顺序与权重讲解。</p>
            <h3>5.2.2 课件算例：3×3 窗口逐步编码</h3>
            <p>课件第 143 页给出了一个完整的 3×3 灰度窗口（原图见下图）：</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch5/lbp-encoding-example.png" alt="课件第 143 页 LBP 编码示例：3×3 灰度窗口阈值化后得到二进制串 11010011，十进制 211" loading="lazy">
              <p class="fig-cap">图 5-2 课件 LBP 编码示例：3×3 窗口中心灰度 4，八个邻域逐个与中心比较，阈值化得到 0/1 网格，二进制 11010011，十进制 211（原课件《第二章 图像的基础知识》第 143 页）。</p>
            </figure>
            <div class="src-block src-ai">
              <p><strong>逐步计算（与课件图例对照）。</strong>窗口灰度矩阵为：</p>
              <table class="tbl">
                <thead><tr><th>位置</th><th>灰度</th><th>与中心 4 比较</th><th>编码位</th></tr></thead>
                <tbody>
                  <tr><td>中心</td><td>4</td><td>—</td><td>—</td></tr>
                  <tr><td>左上</td><td>5</td><td>5 ≥ 4</td><td>1</td></tr>
                  <tr><td>上</td><td>9</td><td>9 ≥ 4</td><td>1</td></tr>
                  <tr><td>右上</td><td>1</td><td>1 &lt; 4</td><td>0</td></tr>
                  <tr><td>右</td><td>6</td><td>6 ≥ 4</td><td>1</td></tr>
                  <tr><td>右下</td><td>3</td><td>3 &lt; 4</td><td>0</td></tr>
                  <tr><td>下</td><td>2</td><td>2 &lt; 4</td><td>0</td></tr>
                  <tr><td>左下</td><td>7</td><td>7 ≥ 4</td><td>1</td></tr>
                  <tr><td>左</td><td>4</td><td>4 ≥ 4（相等记 1）</td><td>1</td></tr>
                </tbody>
              </table>
              <p>按左上→上→右上→右→右下→下→左下→左的顺序，二进制串为 <strong>1 1 0 1 0 0 1 1</strong>；按从高位到低位加权求和：1·2⁷ + 1·2⁶ + 0·2⁵ + 1·2⁴ + 0·2³ + 0·2² + 1·2¹ + 1·2⁰ = 128 + 64 + 16 + 2 + 1 = <strong>211</strong>，与课件给出的 Decimal 211 一致。注意左邻灰度恰为 4，按课件图例「不小于中心记 1」的约定，相等也记 1。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="3×3 邻域 LBP 编码顺序示意：从左上角起顺时针标出 1 到 8 的邻域位置">
                <rect x="270" y="60" width="220" height="160" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <g font-size="13" fill="var(--ink-2)" text-anchor="middle">
                  <rect x="290" y="80" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="318" y="105">① 左上</text>
                  <rect x="352" y="80" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="380" y="105">② 上</text>
                  <rect x="414" y="80" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="442" y="105">③ 右上</text>
                  <rect x="290" y="126" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="318" y="151">⑧ 左</text>
                  <rect x="352" y="126" width="56" height="40" fill="var(--deck-accent)" opacity="0.25"/>
                  <text x="380" y="151" fill="var(--ink)">中心</text>
                  <rect x="414" y="126" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="442" y="151">④ 右</text>
                  <rect x="290" y="172" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="318" y="197">⑦ 左下</text>
                  <rect x="352" y="172" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="380" y="197">⑥ 下</text>
                  <rect x="414" y="172" width="56" height="40" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="442" y="197">⑤ 右下</text>
                </g>
                <path d="M318 80 C318 40 442 40 442 80" fill="none" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 3"/>
                <text x="120" y="140" font-size="12" fill="var(--ink-2)">顺时针遍历，位权重 2⁰…2⁷ 按约定顺序分配</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-3 3×3 邻域的编码顺序与权重方向示意；具体起点与方向以所用实现为准（依课件原理重绘）。</p>
            </figure>
            <h3>5.2.3 灰度不变性从哪里来</h3>
            <p>LBP 只比较邻域与中心的大小，不使用灰度的绝对数值。若整幅图像整体乘以一个正常数、或叠加一个常数偏移，只要邻域内的大小次序没有被反转，阈值化得到的 0/1 串就不变。这使得 LBP 对整体光照变化有较强的鲁棒性。但要注意，这种不变性是<strong>相对的</strong>：噪声、局部高光、边缘两侧的剧烈反差仍可能翻转个别比较结果，因此实际使用时通常配合直方图统计与归一化，而不是单看某个像素的编码。</p>
            <p class="src-ai">与直接保存邻域灰度差值相比，阈值化把连续的差值压成 0/1 两类：大于中心记 1、小于中心记 0，丢弃了「大多少」的幅度信息。这一取舍换来的是对整体明暗的稳健性，代价是丢失对比度强弱的刻画；若任务需要区分反差强弱，可结合梯度幅值或 LTP 容忍带一起使用。理解这一取舍，有助于明白 LBP 为什么更适合纹理分类，而不适合需要精确轮廓强度的场景。</p>
            <p class="src-ai">对 P=8 的基本 LBP，二进制串共 8 位，编码取值范围为 0～255，共 256 种模式。平坦区域所有邻域都与中心接近，编码集中在少数几个值；边缘、角点、条纹等结构对应另外一些模式。把全图各像素的编码统计成直方图，就能看出该区域以哪类局部结构为主。需要注意，LBP 码本身不携带方向的绝对位置信息，编码相同的两个像素可能位于图像不同位置；空间布局要靠分区统计或后续空间金字塔来保留。</p>
            <div class="callout warn"><p class="callout-h">易错点</p>
            <ul>
              <li>LBP 码是「邻域大小关系」的编码，不是灰度均值；同一个中心在不同邻域布局下编码不同。</li>
              <li>二进制串的起点、方向、权重方向都是人为约定，跨代码库比较整数编码之前必须先核对约定。</li>
              <li>「不小于中心记 1」时相等也记 1；若实现写成「严格大于记 1」，相等邻域会得到 0，两种口径结果不同。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip5-lbp-improve',
      heading: '5.3 LBP 改进：旋转不变、多尺度邻域与 LTP',
      blocks: [
        {
          type: 'html',
          html: `
            <p>基本 3×3 LBP 直接落地有两个明显局限（课件第 146 页明确指出）：其一，3×3 的邻域系统过于局部，无法捕获大尺度的纹理结构特征；其二，矩形邻域系统不宜于旋转不变特征的设计。围绕这两点，后续发展出圆形多尺度邻域、旋转不变编码与三值模式等改进版本。</p>
            <h3>5.3.1 圆形邻域与多尺度参数 (P, R)</h3>
            <p>把方形邻域换成以中心为圆心、半径为 R 的圆形邻域，邻域采样点数为 P。课件第 146 页给出三组典型参数：<strong>(P=8, R=1.0)、(P=12, R=1.5)、(P=16, R=2.0)</strong>。R 越大，邻域覆盖的尺度越大；P 越大，圆周上采样越密。当采样点落在两个像素之间时，常用双线性插值估计该位置的灰度，再与中心比较。这样同一套编码可以在多个尺度上描述纹理，缓解「3×3 过于局部」的问题。</p>
            <p class="src-ai">圆形邻域的另一个好处是天然适应旋转：圆周上的采样点绕中心转动后，相对位置关系更容易保持一致，为下面的旋转不变编码打下基础。</p>
            <h3>5.3.2 旋转不变模式：取所有循环移位中的最小编码</h3>
            <p>基本 LBP 把二进制串按固定起点排列，图像旋转后邻域点绕中心转动，二进制串会发生循环移位，整数编码随之改变。<strong>旋转不变 LBP</strong> 的做法是：对同一个二进制串，枚举它的全部 P 种循环移位，取其中数值最小的一个作为该模式的编码。这样无论邻域点转到哪个方向，同一纹理模式都会映射到同一个编码。</p>
            <div class="src-block src-ai">
              <p><strong>课件算例（第 145 页）。</strong>原二进制码 225，即 11100001；沿圆周旋转后得到的 8 个编码分别为 240、120、60、30、15、135、195（与课件图例一致）。枚举取最小：</p>
              <ul>
                <li>8 种循环移位对应：225、195、135、15、30、60、120、240；</li>
                <li>最小值为 <strong>15</strong>，即映射后的旋转不变编码。</li>
              </ul>
              <p>课件图例底部的 mapping 环节正是这一步：把旋转前后不同的 LBP 码统一映射到同一个最小值 15。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="旋转不变 LBP 示意：同一邻域模式旋转后得到多个编码，循环移位取最小映射为同一值">
                <circle cx="150" cy="130" r="70" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>
                <g fill="var(--ink)">
                  <circle cx="150" cy="60" r="6"/><circle cx="199" cy="81" r="6"/><circle cx="220" cy="130" r="6"/>
                  <circle cx="199" cy="179" r="6"/><circle cx="150" cy="200" r="6"/><circle cx="101" cy="179" r="6"/>
                  <circle cx="80" cy="130" r="6"/><circle cx="101" cy="81" r="6"/>
                </g>
                <text x="150" y="235" text-anchor="middle" font-size="12" fill="var(--ink-2)">原始码 225</text>
                <line x1="230" y1="130" x2="330" y2="130" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="280" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">rotation</text>
                <text x="380" y="80" font-size="12" fill="var(--ink-2)">240 / 120 / 60 / 30</text>
                <text x="380" y="104" font-size="12" fill="var(--ink-2)">15 / 135 / 195</text>
                <line x1="430" y1="130" x2="530" y2="130" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="480" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">mapping</text>
                <rect x="560" y="100" width="120" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="620" y="136" text-anchor="middle" font-size="15" fill="var(--ink)">最小值 15</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-4 旋转不变 LBP：同一模式旋转后枚举全部循环移位，取最小编码作为统一标识（依课件第 145 页原理重绘）。</p>
            </figure>
            <p class="src-ai">除循环移位取最小外，文献中还常用<strong>等价模式（均匀模式，uniform pattern）</strong>压缩直方图维度：用编码中 0/1 跳变的次数衡量模式是否「均匀」，跳变次数不超过 2 的归为均匀模式，其余零星跳变归为一类。这样既保留了最常见的纹理基元，又把直方图从 2ⁿ 量级压到几十类。课件未展开这一概念，此处作为延伸理解。</p>
            <h3>5.3.3 LTP：从二值比较到三值编码</h3>
            <p>基本 LBP 在邻域灰度与中心接近时，很小的噪声就可能翻转 0/1。<strong>LTP（Local Ternary Pattern，局部三值模式）</strong>在中心附近设一个宽度为 t 的容忍带：邻域明显高于中心记 1，明显低于中心记 −1，落在容忍带内记 0。三值化函数为：</p>
            <div class="formula">s<sup>t</sup>(u, i<sub>c</sub>, t) = 1，u ≥ i<sub>c</sub> + t；0，|u − i<sub>c</sub>| ≤ t；−1，u ≤ i<sub>c</sub> − t</div>
            <p>课件第 148 页给出 LTP 算例：中心灰度 i<sub>c</sub>=54，容忍带半宽 t=5，即容忍区间 [49, 59]。灰度窗口为：</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch5/ltp-example.png" alt="课件第 148 页 LTP 三值编码示例：中心 54、t=5，得到三值串 1100(-1)(-1)00" loading="lazy">
              <p class="fig-cap">图 5-5 课件 LTP 算例：中心 54、t=5，邻域按容忍带三值化，三值码为 1100(-1)(-1)00（原课件《第二章 图像的基础知识》第 148 页，局部）。</p>
            </figure>
            <div class="src-block src-ai">
              <p><strong>逐步对照课件图例。</strong>按左上→上→右上→右→右下→下→左下→左的顺序，邻域灰度依次为 78、99、50、49、13、12、57、54：</p>
              <ul>
                <li>78、99 不小于 59，记 <strong>1</strong>；</li>
                <li>50、49、57、54 落在容忍带 [49, 59] 内，记 <strong>0</strong>；</li>
                <li>13、12 不大于 49，记 <strong>−1</strong>；</li>
                <li>三值码为 <strong>1 1 0 0 (−1) (−1) 0 0</strong>，与课件 Ternary code 1100(-1)(-1)00 一致。</li>
              </ul>
            </div>
            <p>三值码不能直接按二进制统计，课件第 149 页进一步把它拆成两个二值模式：<strong>上模式（Upper Pattern）</strong>只保留原值为 1 的位置，其余填 0；<strong>下模式（Lower Pattern）</strong>只保留原值为 −1 的位置，其余填 0。按课件图例：上模式二进制 11000000，下模式二进制 00001100。这样 LTP 可以复用 LBP 的直方图统计流程，同时用容忍带增强抗噪能力。课件指出 LTP 的优点是抗噪能力增强、辨识度更强。</p>
            <p>课件第 147 页列出的其他改进版本还包括 <strong>CLBP</strong>、<strong>CLBC</strong> 等；本讲按课件口径列名，不展开其内部构造。工程选型时可对照原始文献与所用视觉库的实现说明。总体看，改进路线围绕三个方向展开：扩大邻域尺度（圆形多尺度邻域）、消除旋转影响（循环移位取最小、等价模式压缩）、增强抗噪与分辨力（LTP 三值容忍带）；实际系统常常把几种改进组合使用。</p>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>方形 3×3 邻域过于局部、不利旋转；圆形邻域用 (P, R) 控制采样点数与尺度，非整数位置插值取灰度。</li>
              <li>旋转不变 LBP：枚举二进制串全部循环移位，取最小编码；课件例 225 映射为 15。</li>
              <li>LTP 引入容忍带 t，编码为 1/0/−1 三值，再拆成正、负两个二值模式分别统计，抗噪能力增强。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip5-lbp-hist',
      heading: '5.4 LBP 直方图、优缺点与应用',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>5.4.1 从逐点 LBP 码到整图特征</h3>
            <p>逐像素得到 LBP 码之后，还不能直接交给分类器：单点编码对位置和噪声过于敏感。标准做法是把图像划分为若干子区域（或直接在整图上），统计各 LBP 码出现的频次，形成 LBP 直方图；再把各区域直方图按顺序拼接成一个固定长度的特征向量。直方图统计的是「哪类纹理基元出现多少次」，对局部小位移和噪声更稳健。课件第 143 页下方的示意图也画出了这一链路：人脸图像经 LBP 编码得到特征直方图。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch5/lbp-face-effect.png" alt="课件第 144 页人脸处理效果：上排四张不同光照人脸，下排对应 LBP 输出近似一致" loading="lazy">
              <p class="fig-cap">图 5-6 课件人脸处理效果：上排为光照条件不同的同一人脸，下排为对应 LBP 输出；不同光照下纹理编码近似一致，体现灰度不变性（原课件《第二章 图像的基础知识》第 144 页，局部）。</p>
            </figure>
            <p>课件第 144 页的人脸效果图直观展示了这一性质：上排四张人脸整体明暗差别明显，下排对应的 LBP 纹理图却相当接近。原因正是 LBP 只比较邻域大小、不依赖绝对灰度，整体光照的平移或缩放被阈值化环节滤掉了。</p>
            <p class="src-ai">工程上常把图像划分为若干网格子块，在每个子块内单独统计 LBP 直方图，再把各块直方图拼接起来。这样既保留了纹理的空间分布（例如眼睛区、脸颊区的纹理各不相同），又避免整图直方图把位置信息完全抹平。直方图拼接后通常再做归一化，消除块面积与整体对比度的影响；若需要多尺度表达，还可以在不同分辨率层级上重复这一过程。特征向量送入分类器之前，维度由「子块数 × 每块直方图 bin 数」决定，选用等价模式压缩 bin 数可以明显降低维度。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 240" role="img" aria-label="LBP 特征汇总示意：图像划分子块，每块统计编码直方图，再拼接成整图特征向量">
                <rect x="70" y="60" width="150" height="130" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                <g stroke="var(--ink-2)" stroke-width="1">
                  <line x1="120" y1="60" x2="120" y2="190"/><line x1="170" y1="60" x2="170" y2="190"/>
                  <line x1="70" y1="103" x2="220" y2="103"/><line x1="70" y1="146" x2="220" y2="146"/>
                </g>
                <text x="145" y="215" text-anchor="middle" font-size="12" fill="var(--ink-2)">分块图像</text>
                <line x1="230" y1="125" x2="300" y2="125" stroke="var(--ink-2)" stroke-width="1.4"/>
                <g fill="var(--deck-accent)" opacity="0.7">
                  <rect x="320" y="150" width="12" height="30"/><rect x="340" y="120" width="12" height="60"/>
                  <rect x="360" y="90" width="12" height="90"/><rect x="380" y="135" width="12" height="45"/>
                  <rect x="400" y="110" width="12" height="70"/><rect x="420" y="155" width="12" height="25"/>
                </g>
                <text x="370" y="215" text-anchor="middle" font-size="12" fill="var(--ink-2)">各块 LBP 直方图</text>
                <line x1="445" y1="125" x2="515" y2="125" stroke="var(--ink-2)" stroke-width="1.4"/>
                <rect x="530" y="90" width="180" height="70" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                <text x="620" y="120" text-anchor="middle" font-size="13" fill="var(--ink)">拼接 + 归一化</text>
                <text x="620" y="142" text-anchor="middle" font-size="12" fill="var(--ink-2)">整图 LBP 特征向量</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-11 分块 LBP 直方图汇总流程：子块统计编码频次，拼接归一化后得到整图描述（依课件原理重绘）。</p>
            </figure>
            <h3>5.4.2 LBP 的优点与局限</h3>
            <div class="src-block src-ai">
              <p><strong>优点：</strong></p>
              <ul>
                <li>原理简单、计算量小，适合在嵌入式设备或大图上快速提取；</li>
                <li>对整体光照变化具有灰度不变性，对单调灰度变换较为稳健；</li>
                <li>直方图汇总后，对局部平移和小幅度姿态变化有一定容忍度；</li>
                <li>纹理刻画直观，在人脸、表情、材质分类等纹理主导的任务上表现稳定。</li>
              </ul>
              <p><strong>局限：</strong></p>
              <ul>
                <li>单点编码对噪声敏感，灰度接近中心时噪声容易翻转比较结果，需靠容忍带（LTP）或统计平滑缓解；</li>
                <li>基本邻域尺度有限，描述大尺度结构和复杂形状的能力有限；</li>
                <li>对大幅度旋转、尺度变化和非单调光照的鲁棒性有限，需要旋转不变编码、多尺度邻域等改进配合；</li>
                <li>纯纹理编码不直接表达颜色与全局形状，彩色图像通常需分通道提取后再拼接。</li>
              </ul>
            </div>
            <h3>5.4.3 与本讲另两个算子的定位对比</h3>
            <p class="src-ai">为便于选型，把 LBP、HOG、Haar 三者的侧重点放在一起对照（对比表为本站补充，结论与课件口径一致）：</p>
            <div class="src-block src-ai">
              <table class="tbl">
                <thead><tr><th>算子</th><th>统计对象</th><th>擅长描述</th><th>典型用途</th><th>主要短板</th></tr></thead>
                <tbody>
                  <tr><td>LBP</td><td>邻域与中心的大小关系</td><td>局部纹理</td><td>人脸识别、表情识别、材质分类</td><td>对噪声敏感、大尺度结构弱</td></tr>
                  <tr><td>HOG</td><td>梯度幅值在方向上的分布</td><td>边缘方向与局部形状</td><td>行人检测、物体检测</td><td>计算冗长、遮挡敏感、噪点敏感</td></tr>
                  <tr><td>Haar</td><td>黑白矩形灰度和之差</td><td>边缘、线段、中心反差</td><td>人脸/物体检测（常配级联分类器）</td><td>只对特定走向的简单结构敏感</td></tr>
                </tbody>
              </table>
            </div>
            <p>三者并非互相替代：同一套检测系统中，有时会在不同尺度、不同区域并行提取多种特征，再拼接成更完整的描述。下一节先讲基于梯度方向统计的 HOG，再讲基于矩形灰度反差的 Haar 特征。</p>
            <p class="src-ai">从落地经验看，LBP 计算开销小、对单调光照稳健，在人脸表情、材质纹理、纹理分割等纹理主导的任务中性价比很高；但当目标姿态变化大、背景杂乱或存在遮挡时，单纯 LBP 直方图的判别力会下降，常需要与颜色、梯度方向等特征拼接。复习时可以把 LBP 的每一条局限对应到一种改进手段：噪声敏感对应 LTP 容忍带，尺度受限对应圆形多尺度邻域，旋转敏感对应旋转不变编码，空间位置丢失对应分块直方图。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip5-hog',
      heading: '5.5 HOG 梯度方向直方图',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>HOG（Histogram of Oriented Gradients，梯度方向直方图）</strong>的核心观察是：在一幅图像中，局部目标的表象和形状（appearance and shape）能够被梯度或边缘的方向密度分布很好地描述。课件给出的典型应用是<strong>行人检测</strong>。与 LBP 比较邻域大小不同，HOG 先求每个像素的梯度，再在小区域内统计梯度方向的出现频次，用方向直方图刻画局部轮廓结构。</p>
            <h3>5.5.1 为什么要分成 cell 与 block</h3>
            <p>课件第 152 页指出：一般来说，只有图像区域比较小的时候，基于统计原理的直方图对该区域才有表达能力；如果区域很大，两个完全不同的图像，其 HOG 特征也可能很相似；区域较小时，这种可能性就很小。因此 HOG 采用 <strong>Pixel → Cell → Block</strong> 的层级结构：像素组成单元格（cell），单元格组成块（block），块之间滑动并相互重叠，最终把所有块的描述子拼接成整幅图像的 HOG 向量。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch5/hog-cell-block.jpg" alt="课件第 154 页 HOG 单元格与块示意：彩色方框表示重叠滑动的 block，单元格内统计梯度方向直方图" loading="lazy">
              <p class="fig-cap">图 5-7 课件 HOG 层级结构：cell 为最小统计单元，多个 cell 组成 block，block 在检测窗内滑动重叠，彩色方框表示不同位置的 block（原课件《第二章 图像的基础知识》第 154 页，局部）。</p>
            </figure>
            <h3>5.5.2 梯度计算与方向投票</h3>
            <p>对图像中每个像素，先求水平与垂直方向的梯度 I<sub>x</sub>、I<sub>y</sub>，再计算梯度幅值 M 与方向 θ（课件第 153 页公式）：</p>
            <div class="formula">M(x, y) = √(I<sub>x</sub>² + I<sub>y</sub>²)</div>
            <div class="formula">θ(x, y) = tan<sup>−1</sup>(I<sub>y</sub> / I<sub>x</sub>)，取值 ∈ [0, 360°) 或 ∈ [0, 180°)</div>
            <p>方向有两种口径：<strong>有符号方向</strong>覆盖 [0, 360°)，区分明暗边缘的朝向；<strong>无符号方向</strong>折叠到 [0, 180°)，把方向相差 180° 的梯度视为同类。行人检测等常见设定多用 9 个方向 bin、无符号方向，每个 bin 覆盖 20°。投票时，每个像素按梯度方向把幅值贡献给对应方向 bin；方向落在两个 bin 之间时，按角度距离线性插值，把幅值拆分到相邻两个 bin。</p>
            <h3>5.5.3 单元格直方图与块归一化</h3>
            <p>同一 cell 内所有像素的幅值按方向投票汇总，得到该 cell 的方向直方图。光照变化会整体抬高或压低局部梯度幅值，因此还要在 block 层面做归一化：把一个 block 内各 cell 的直方图拼接成向量，按 L1 范数或 L2 范数归一化，抵消整体明暗与对比度变化。相邻 block 相互重叠，使同一个 cell 的信息出现在多个归一化版本中，增强描述的稳健性。最终描述子由所有 block 的归一化向量按顺序拼接而成。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 240" role="img" aria-label="HOG 计算流程：预处理求梯度，cell 内方向投票，block 归一化，拼接特征向量">
                <g font-size="13" fill="var(--ink-2)" text-anchor="middle">
                  <rect x="40" y="90" width="130" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="105" y="116">图像预处理</text>
                  <text x="105" y="136">伽马/灰度化</text>
                  <rect x="210" y="90" width="130" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="275" y="116">梯度计算</text>
                  <text x="275" y="136">幅值 M、方向 θ</text>
                  <rect x="380" y="90" width="130" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="445" y="116">cell 方向直方图</text>
                  <text x="445" y="136">幅值投票到 bin</text>
                  <rect x="550" y="90" width="130" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="615" y="116">block 归一化</text>
                  <text x="615" y="136">L1 / L2 归一化</text>
                </g>
                <line x1="170" y1="120" x2="210" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="340" y1="120" x2="380" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="510" y1="120" x2="550" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="380" y="200" text-anchor="middle" font-size="12" fill="var(--ink-2)">所有 block 归一化向量按顺序拼接，得到检测窗的 HOG 描述子</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-8 HOG 计算流水线：梯度 → cell 投票 → block 归一化 → 拼接（依课件流程重绘）。</p>
            </figure>
            <h3>5.5.4 手算算例：小窗口方向投票与 L2 归一化</h3>
            <div class="src-block src-ai">
              <p><strong>AI 补充算例（依课件公式）。</strong>设某个 2×2 cell 内有 4 个像素，梯度方向分别为 10°、50°、90°、130°，幅值均为 10；采用无符号方向、9 个 bin（每 bin 20°）。四个方向都落在各自 bin 的中心，不做插值，直接把 10 投入对应 bin：</p>
              <ul>
                <li>bin 0（0–20°）：10° → 10；</li>
                <li>bin 2（40–60°）：50° → 10；</li>
                <li>bin 4（80–100°）：90° → 10；</li>
                <li>bin 6（120–140°）：130° → 10；其余 bin 为 0。</li>
              </ul>
              <p>cell 直方图 h = [10, 0, 10, 0, 10, 0, 10, 0, 0]。做 L2 归一化：先求范数 ‖h‖₂ = √(10²+10²+10²+10²) = √400 = 20；归一化后 h/20 = <strong>[0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0]</strong>。若改用 L1 归一化，先求绝对和 40，各分量除以 40，得到 [0.25, 0, 0.25, 0, 0.25, 0, 0.25, 0, 0]。</p>
              <p>若某梯度方向落在两个 bin 之间，例如 45° 位于 bin 2（40–60°）与 bin 3（60–80°）之间，按角度距离把幅值按比例拆给两个相邻 bin；这一线性插值口径可减少方向边界上的突变。</p>
            </div>
            <h3>5.5.5 特征维数计算（课件第 155 页）</h3>
            <p>课件给出的设定为：检测窗口 WinSize = 128×64 像素；块 BlockSize = 16×16 像素，在检测窗口内水平、垂直滑动步长均为 8 像素；单元格 CellSize = 8×8 像素；每个 cell 统计 9 个方向的梯度直方图。</p>
            <div class="src-block src-ai">
              <p><strong>逐步计算。</strong>检测窗内 block 数量：</p>
              <ul>
                <li>垂直方向：(128 − 16) / 8 + 1 = 15 个；</li>
                <li>水平方向：(64 − 16) / 8 + 1 = 7 个；</li>
                <li>block 总数：15 × 7 = <strong>105</strong> 个。</li>
              </ul>
              <p>每个 block 含 2×2 = 4 个 cell，每个 cell 的直方图长度为 9，因此一个检测窗口的 HOG 描述子向量长度为：</p>
              <div class="formula">105 × 4 × 9 = <strong>3780 维</strong></div>
              <p>这与课件给出的 3780 维一致。需要注意：维数随窗口尺寸、block 尺寸、步长、cell 尺寸与方向 bin 数共同决定；更换任一参数都要按同样公式重新推算。</p>
            </div>
            <h3>5.5.6 HOG 的优点与缺点</h3>
            <div class="src-block src-ai">
              <p><strong>优点（课件第 156 页口径）：</strong></p>
              <ul>
                <li>HOG 表示的是边缘（梯度）的结构特征，因此可以描述局部的形状信息；</li>
                <li>位置和方向空间的量化，一定程度上可以抑制平移和旋转带来的影响；</li>
                <li>在局部区域归一化直方图，可以部分抵消光照变化带来的影响；</li>
                <li>一定程度忽略了光照颜色对图像造成的影响，使图像所需的表征数据维度降低；</li>
                <li>分块分单元的处理方法，使图像局部像素点之间的关系得到较好表征。</li>
              </ul>
              <p><strong>缺点：</strong></p>
              <ul>
                <li>描述子生成过程冗长，导致速度慢、实时性差；</li>
                <li>很难处理遮挡问题；</li>
                <li>由于梯度的性质，该描述子对噪点相当敏感。</li>
              </ul>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-dip5-haar',
      heading: '5.6 Haar 特征与积分图',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>Haar 特征（哈尔类特征）</strong>用相邻黑白矩形的灰度反差描述局部结构。课件第 157 页指出：Haar 特征分为边缘特征、线性特征、中心特征和对角线特征，组合成特征模板；模板内有白色和黑色两种矩形，模板的特征值定义为<strong>白色矩形像素和减去黑色矩形像素和</strong>。Haar 特征值反映了图像的灰度变化情况。</p>
            <h3>5.6.1 模板类型与特征值定义</h3>
            <p>课件第 158 页把模板分为四类：<strong>边缘特征（Edge features）</strong>、<strong>线性特征（Line features）</strong>、<strong>圆心环绕特征（Center-surround features）</strong>，以及<strong>特定方向的（Special diagonal line）对角线特征</strong>。边缘与线性模板由左右或上下相邻的两个矩形构成；中心环绕模板由内部小矩形与外部环绕区域构成；对角线模板沿对角方向划分黑白区域。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch5/haar-templates.png" alt="课件第 158 页 Haar 四类模板：边缘、线性、圆心环绕与特定方向对角线特征" loading="lazy">
              <p class="fig-cap">图 5-9 课件 Haar 特征模板：A–D 为基础黑白矩形组合，下方四类分别为边缘特征、线性特征、圆心环绕特征与特定方向对角线特征（原课件《第二章 图像的基础知识》第 158 页，局部）。</p>
            </figure>
            <p>课件用脸部结构举例说明灰度反差的含义：眼睛要比脸颊颜色深，鼻梁两侧比鼻梁颜色深，嘴巴比周围颜色深。把对应方向的 Haar 模板覆到这些位置，黑矩形落在较暗区域、白矩形落在较亮区域，特征值就会给出明显的正负响应。课件同时指出：矩形特征只对一些简单的图形结构（如边缘、线段）较敏感，所以只能描述特定走向（水平、垂直、对角）的结构。</p>
            <h3>5.6.2 手算算例：小矩阵上的边缘特征</h3>
            <div class="src-block src-ai">
              <p><strong>AI 补充算例（依课件特征值定义）。</strong>设一个 4×2 的小区域，灰度矩阵为（左列较亮、右列较暗）：</p>
              <table class="tbl">
                <tbody>
                  <tr><td>30</td><td>90</td></tr>
                  <tr><td>30</td><td>90</td></tr>
                  <tr><td>30</td><td>90</td></tr>
                  <tr><td>30</td><td>90</td></tr>
                </tbody>
              </table>
              <p>取垂直边缘模板：左列白矩形、右列黑矩形。白矩形灰度和 = 30×4 = 120；黑矩形灰度和 = 90×4 = 360；特征值 = 白 − 黑 = 120 − 360 = <strong>−240</strong>。负号表示黑矩形一侧更暗；若把黑白位置对调，特征值符号相反、绝对值不变。实际检测时，模板会在图像所有位置、所有尺度上滑动，对每个位置计算一次特征值；响应显著的位置即候选结构。</p>
            </div>
            <h3>5.6.3 积分图：任意矩形灰度和 O(1) 查询</h3>
            <p>Haar 模板在每个位置、每个尺度上都要计算矩形灰度和，朴素做法逐像素累加，复杂度很高。<strong>积分图（Integral Image，求和面积表）</strong>把任意矩形的灰度和压缩为常数次查询：先预计算每个位置左上角矩形的累积和，记为 ii(x, y)；任意矩形 (x₁, y₁)–(x₂, y₂) 的灰度和由四个角点的积分图值组合得到：</p>
            <div class="formula">S = ii(x₂, y₂) − ii(x₁−1, y₂) − ii(x₂, y₁−1) + ii(x₁−1, y₁−1)</div>
            <p>这样无论矩形多大，矩形和都在 O(1) 时间内求出，模板滑动时的大量特征值计算得以加速。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="积分图矩形和示意：目标矩形灰度和由四个角点累积和组合得到">
                <rect x="120" y="60" width="260" height="150" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <rect x="190" y="100" width="120" height="70" fill="var(--deck-accent)" opacity="0.25" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="250" y="142" text-anchor="middle" font-size="12" fill="var(--ink)">目标矩形</text>
                <g font-size="12" fill="var(--ink-2)">
                  <text x="130" y="55">A 左上累积</text>
                  <text x="330" y="55">B 右上</text>
                  <text x="130" y="228">C 左下</text>
                  <text x="330" y="228">D 右下</text>
                </g>
                <text x="470" y="100" font-size="13" fill="var(--ink)">矩形和 = D − B − C + A</text>
                <text x="470" y="130" font-size="12" fill="var(--ink-2)">四角点积分图值各查一次</text>
                <text x="470" y="160" font-size="12" fill="var(--ink-2)">与矩形尺寸无关，O(1) 求和</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-10 积分图查询：目标矩形灰度和由四个角点累积和相加减得到（依积分图原理重绘）。</p>
            </figure>
            <h3>5.6.4 与级联检测的关系（概念定位）</h3>
            <p class="src-ai">课件本讲只讲 Haar 模板本身与特征值定义；在经典工程方案中，Haar 特征通常配合 AdaBoost 从大量候选模板中挑选判别力强的特征，再把若干强分类器级联成检测器：浅层快速排除明显背景，深层再精细判断。这一检测流程属于后续模式识别专题，本站只作概念定位，不展开 AdaBoost 训练与级联调度。</p>
            <p class="src-ai">需要区分两个相近概念：<strong>Haar 小波</strong>是一种基函数，由正负两个半区间的方形波构成，用于多尺度分解；<strong>Haar 类特征</strong>是在矩形模板上直接计算灰度和之差，是 Haar 小波思想在图像检测中的离散化应用，二者并不完全等同。模板数量随窗口尺寸快速增长：同一种模板形状可以在窗口内所有位置放置，并沿水平、垂直方向改变宽高，因此候选特征数量远多于模板种类；这也是必须依赖积分图加速、再由分类器筛选少数有效特征的原因。课件未给出具体特征数量公式，此处只作定性说明，不臆造精确计数。</p>
            <div class="callout warn"><p class="callout-h">Haar 特征的边界</p>
            <ul>
              <li>特征值是灰度和之差，对整体明暗偏移敏感，实际使用时常配合归一化或对比度校正。</li>
              <li>模板只覆盖水平、垂直与特定对角走向，对斜向、曲线状结构刻画能力有限。</li>
              <li>模板在所有位置与尺度上滑动，候选特征数量很大，必须靠积分图加速并由分类器筛选。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip5-summary',
      heading: '5.7 小结与自测',
      blocks: [
        {
          type: 'html',
          html: `
            <p>本讲围绕课件第五章的三大算子，梳理了从像素到局部描述的三条路线：LBP 用邻域大小关系编码纹理，HOG 用梯度方向直方图描述边缘与形状，Haar 用黑白矩形灰度反差描述简单结构。三者都属于局部特征，先在小区域统计、再汇总成整图向量，是连接低层图像处理与高层识别的中间层表示。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="第 5 讲知识地图：三大算子的统计对象、关键步骤与典型应用对照">
                <rect x="40" y="30" width="210" height="210" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                <text x="145" y="60" text-anchor="middle" font-size="14" fill="var(--ink)">LBP</text>
                <text x="145" y="92" text-anchor="middle" font-size="12" fill="var(--ink-2)">邻域大小关系编码</text>
                <text x="145" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">阈值化 → 二进制串</text>
                <text x="145" y="144" text-anchor="middle" font-size="12" fill="var(--ink-2)">直方图汇总</text>
                <text x="145" y="170" text-anchor="middle" font-size="12" fill="var(--ink-2)">改进：旋转不变 / LTP</text>
                <text x="145" y="210" text-anchor="middle" font-size="12" fill="var(--deck-accent)">人脸 / 表情识别</text>
                <rect x="275" y="30" width="210" height="210" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                <text x="380" y="60" text-anchor="middle" font-size="14" fill="var(--ink)">HOG</text>
                <text x="380" y="92" text-anchor="middle" font-size="12" fill="var(--ink-2)">梯度方向密度分布</text>
                <text x="380" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">求梯度 → bin 投票</text>
                <text x="380" y="144" text-anchor="middle" font-size="12" fill="var(--ink-2)">cell 直方图 / block 归一化</text>
                <text x="380" y="170" text-anchor="middle" font-size="12" fill="var(--ink-2)">128×64 窗 3780 维</text>
                <text x="380" y="210" text-anchor="middle" font-size="12" fill="var(--deck-accent)">行人检测</text>
                <rect x="510" y="30" width="210" height="210" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                <text x="615" y="60" text-anchor="middle" font-size="14" fill="var(--ink)">Haar</text>
                <text x="615" y="92" text-anchor="middle" font-size="12" fill="var(--ink-2)">黑白矩形灰度反差</text>
                <text x="615" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">白和 − 黑和</text>
                <text x="615" y="144" text-anchor="middle" font-size="12" fill="var(--ink-2)">积分图 O(1) 求和</text>
                <text x="615" y="170" text-anchor="middle" font-size="12" fill="var(--ink-2)">四类模板</text>
                <text x="615" y="210" text-anchor="middle" font-size="12" fill="var(--deck-accent)">人脸 / 物体检测</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-12 本讲知识地图：三算子的统计对象、关键步骤与典型应用对照（依课件口径重绘）。</p>
            </figure>
            <div class="callout key"><p class="callout-h">本讲要点</p>
            <ul>
              <li>LBP：邻域与中心比较大小，阈值化得二进制串再换算整数；灰度不变性来自只比较大小；3×3 课件例 11010011 = 211。</li>
              <li>LBP 改进：圆形多尺度邻域 (P, R)；旋转不变编码取循环移位最小值（225 → 15）；LTP 容忍带三值化后拆成正、负两个二值模式。</li>
              <li>HOG：梯度幅值与方向投票到方向 bin，cell 汇总直方图，block 做 L1/L2 归一化；128×64 窗、16×16 block、8×8 cell、9 bin 时描述子为 105×4×9 = 3780 维。</li>
              <li>Haar：特征值 = 白矩形和 − 黑矩形和；边缘、线性、中心环绕与对角线四类模板；积分图把任意矩形和降到 O(1) 查询。</li>
              <li>选型边界：LBP 擅纹理，HOG 擅边缘方向结构，Haar 擅特定走向的灰度反差；三者对噪声、旋转、尺度、遮挡的鲁棒性各有局限。</li>
            </ul></div>
            <h3>5.7.1 自测与思考题（附参考答案）</h3>
            <div class="src-block src-ai">
              <p><strong>1.</strong> 基本 LBP 为什么具有灰度不变性？整体光照增强一倍后，LBP 码是否一定不变？</p>
              <p>参考答案：LBP 只比较邻域与中心的大小，不使用绝对灰度；整体光照等比例放大或偏移时，邻域大小次序通常不变，故编码基本稳定。但这不是绝对的：噪声、局部高光或边缘两侧的剧烈反差仍可能翻转个别比较结果，因此需要直方图统计与归一化配合。</p>
              <p><strong>2.</strong> 对课件 3×3 窗口（5, 9, 1 / 4, 4, 6 / 7, 2, 3），若把相等邻域（左邻 4）按「严格大于中心记 1」处理，编码位会发生什么变化？</p>
              <p>参考答案：左邻由 1 变为 0，二进制串变为 11010010，十进制为 210。可见相等邻域的口径必须与实现约定一致，否则编码会差 1。</p>
              <p><strong>3.</strong> HOG 为什么要划分 cell 和 block？block 归一化解决什么问题？</p>
              <p>参考答案：区域越大，直方图越难区分不同图像，小 cell 统计才有表达力；block 由多个 cell 组成并相互重叠，在 block 层面做 L1/L2 归一化，可抵消局部整体明暗与对比度变化，使描述对光照更稳健。</p>
              <p><strong>4.</strong> 按课件设定（128×64 窗、16×16 block、步长 8、8×8 cell、9 方向 bin），block 数量与 HOG 向量维数各是多少？</p>
              <p>参考答案：block 数 = (128−16)/8+1 乘 (64−16)/8+1 = 15×7 = 105；向量维数 = 105×4×9 = 3780 维。</p>
              <p><strong>5.</strong> Haar 特征值如何定义？积分图为什么能加速 Haar 模板滑动？</p>
              <p>参考答案：特征值 = 白色矩形灰度和 − 黑色矩形灰度和。积分图预计算左上角累积和，任意矩形灰度和由四个角点积分图值组合得到，与矩形尺寸无关、O(1) 查询，因而模板在各位置、各尺度滑动时不必逐像素累加。</p>
            </div>
            <h3>5.7.2 延伸阅读与动手练习</h3>
            <ul>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Local_binary_patterns">Local binary patterns（维基百科）</a>，对照本讲课件例，再找一张灰度照片手写一遍 3×3 LBP 编码，并统计整图 LBP 直方图。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Histogram_of_oriented_gradients">Histogram of oriented gradients（维基百科）</a>，理解无符号/有符号方向、cell/block 归一化与行人检测设定的对应关系。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Haar-like_feature">Haar-like features（维基百科）</a>与 <a href="https://en.wikipedia.org/wiki/Integral_image">Integral image（维基百科）</a>，推导四角点累积和公式，并说明积分图把矩形求和从 O(面积) 降到 O(1) 的理由。</li>
              <li>动手练习：在 scikit-image 文档中查阅 <a href="https://scikit-image.org/docs/stable/api/skimage.feature.html#skimage.feature.local_binary_pattern">local_binary_pattern</a> 与 <a href="https://scikit-image.org/docs/stable/api/skimage.feature.html#skimage.feature.hog">hog</a> 两个接口，取同一张灰度照片分别提取 LBP 直方图与 HOG 向量，对比两者维度与对光照、旋转的响应差异。</li>
            </ul>
            <p>复习时建议抓住一条主线：特征算子对什么信息敏感、用什么统计方式汇总、对什么变化不敏感。把 LBP、HOG、Haar 放回「局部统计 → 汇总向量 → 分类检测」的框架中对照，就能在面对新特征或新任务时快速判断其适用边界。本讲与前后讲的联系：本讲与第 4 讲图像分割同属中层分析——分割给出区域与边界，本讲给出区域的局部统计描述；下一讲第 6 讲先讲《第6章 图像压缩》，第 7 讲再回到低层处理主线，用傅里叶变换把图像换到频率域。</p>`,
        },
      ],
    },
  ],
};

export default ch5;
