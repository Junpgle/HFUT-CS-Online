/* 第 9 讲 图像复原 —— 依据「数字图像处理及应用-第七八九章」第九章整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch9: GenChapter = {
  id: 'deck9',
  no: '第9讲',
  title: '图像复原',
  subtitle: '退化模型 · 噪声模型 · 均值与顺序统计滤波 · 自适应中值 · 带阻与陷波',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《数字图像处理及应用 第七至九章》第九章，PDF 第 105–165 页。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>图像复原与图像增强的目标不同：增强追求「看起来更好」，复原则希望根据退化过程的模型，尽量恢复原始图像。本讲先建立线性位置不变的退化模型 <code>g = h * f + n</code>，再按噪声类型选择空域或频域滤波：均值族适合高斯、均匀等随机噪声，中值与顺序统计适合脉冲噪声，自适应中值兼顾去噪与保边，带阻/陷波则针对周期性干扰。重点是「先判断退化类型，再选方法」，而不是盲目套用某一个滤波器。</p>',
  toc: [
    { id: 'sec-dip9-model', text: '9.1 退化与复原模型', level: 2 },
    { id: 'sec-dip9-noise', text: '9.2 常见噪声模型', level: 2 },
    { id: 'sec-dip9-spatial', text: '9.3 空域滤波复原', level: 2 },
    { id: 'sec-dip9-adaptive', text: '9.4 自适应与频域复原', level: 2 },
    { id: 'sec-dip9-compare', text: '9.5 复原与增强的边界', level: 2 },
    { id: 'sec-dip9-summary', text: '9.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip9-model',
      heading: '9.1 退化与复原模型',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件《数字图像处理及应用》第九章；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件《数字图像处理及应用》第 N 页」出处。</p></div>

            <h3>一、什么是图像退化，什么是复原</h3>
            <p>成像过程中，由于成像系统各种因素的影响，图像质量出现降低，这一过程称为<strong>退化</strong>。课件列举的常见退化原因包括：成像系统的散焦（离焦模糊）、成像设备与物体之间的相对运动（运动模糊）、成像器材的固有缺陷，以及外部环境的干扰等。复原的任务则是反过来：把退化过程加以估计、建立数学模型，再补偿退化过程造成的失真，尽量找回原始图像。</p>
            <p>图像复原与第 3 讲空域增强、第 8 讲频域增强的目的相近——都是改善图像质量，但出发点不同。<strong>图像增强主要是一个主观过程</strong>：依据人的视觉偏好做对比度拉伸、锐化或伪彩色，提供给用户乐意接收的图像；<strong>图像复原主要是一个客观过程</strong>：追求在退化模型下恢复原始图像的最优估计，评价可以借助均方误差、峰值信噪比等客观指标。增强可以不依赖模型，凭经验规则突出感兴趣的信息；复原则必须先回答「图像是怎么被弄坏的」。</p>
            <p class="src-ai">把复原理解为退化的逆过程，可以分成三种情形：退化过程确知（例如已知是匀速直线运动模糊，或已知噪声类型与方差）时，逆过程有可能进行；实际情况经常是退化过程并不完全知晓，这种复原称为<strong>盲目复原</strong>，需要先从观测图像中估计退化函数或噪声统计量；此外，模糊与噪声往往同时存在，二者耦合在一起，进一步给复原带来困难和不确定性，这也是复原算法比增强规则更依赖先验假设的原因。</p>

            <h3>二、退化 / 复原过程的数学模型</h3>
            <p>课件给出的标准模型如下面框图所示：输入图像 <code>f(x, y)</code> 经过退化函数 <code>H</code>（退化系统），再叠加外加噪声 <code>η(x, y)</code>，得到退化图像 <code>g(x, y)</code>；复原滤波器根据 <code>g(x, y)</code>（以及对 <code>H</code>、噪声的了解）输出原始图像的估计 <code>f̂(x, y)</code>。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 230" role="img" aria-label="退化与复原过程框图：f 经退化函数 H 与噪声叠加得到 g，再经复原滤波器得到 f 估计">
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="70" width="100" height="70" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="80" y="102" fill="var(--ink)" text-anchor="middle" font-weight="700">f(x, y)</text>
                  <text x="80" y="124" fill="var(--ink-2)" text-anchor="middle">原始图像</text>
                  <line x1="130" y1="105" x2="186" y2="105" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr)"/>
                  <rect x="190" y="70" width="150" height="70" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="265" y="102" fill="var(--ink)" text-anchor="middle" font-weight="700">退化函数 H</text>
                  <text x="265" y="124" fill="var(--ink-2)" text-anchor="middle">模糊 / 失真系统</text>
                  <line x1="340" y1="105" x2="396" y2="105" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr)"/>
                  <circle cx="420" cy="105" r="18" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="420" y="111" fill="var(--ink)" text-anchor="middle" font-weight="700">+</text>
                  <line x1="420" y1="52" x2="420" y2="84" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr)"/>
                  <text x="420" y="42" fill="var(--ink-2)" text-anchor="middle">噪声 η(x, y)</text>
                  <line x1="438" y1="105" x2="494" y2="105" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr)"/>
                  <rect x="498" y="70" width="110" height="70" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="553" y="102" fill="var(--ink)" text-anchor="middle" font-weight="700">g(x, y)</text>
                  <text x="553" y="124" fill="var(--ink-2)" text-anchor="middle">退化图像</text>
                  <line x1="608" y1="105" x2="646" y2="105" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr)"/>
                  <rect x="650" y="70" width="90" height="70" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="695" y="98" fill="var(--ink)" text-anchor="middle" font-weight="700">复原</text>
                  <text x="695" y="118" fill="var(--ink)" text-anchor="middle" font-weight="700">滤波器</text>
                  <text x="300" y="188" fill="var(--ink-2)" text-anchor="middle">退化过程</text>
                  <line x1="120" y1="170" x2="380" y2="170" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <text x="620" y="188" fill="var(--ink-2)" text-anchor="middle">复原过程</text>
                  <line x1="500" y1="170" x2="700" y2="170" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <defs><marker id="dip5-arr" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="var(--ink-2)"/></marker></defs>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-1 退化 / 复原过程模型：原始图像经退化函数与噪声叠加得到观测图像，复原滤波器输出原始图像的估计（依课件第 109 页原理图重绘）。</p>
            </figure>

            <p>如果系统 <code>H</code> 是一个<strong>线性、位置不变</strong>的过程，退化图像可以写成空间域上的卷积形式：</p>
            <div class="formula"><code>g(x, y) = h(x, y) * f(x, y) + n(x, y)</code></div>
            <p>其中 <code>f(x, y)</code> 是原始图像，<code>h(x, y)</code> 是退化函数的空间描述（也叫点扩散函数），<code>*</code> 表示卷积，<code>n(x, y)</code> 是加性噪声，<code>g(x, y)</code> 是观测到的退化图像。根据卷积定理，空间域上的卷积等同于频率域上的乘积，变换到频域后：</p>
            <div class="formula"><code>G(u, v) = H(u, v) · F(u, v) + N(u, v)</code></div>
            <p class="src-ai">模型把退化清楚地分成两类：一类是由 <code>h</code> 引起的<strong>模糊</strong>，例如离焦模糊、运动模糊；另一类是由 <code>n</code> 引起的<strong>噪声</strong>。本讲后面的空域滤波主要处理「只有噪声、没有模糊」的情形（此时 <code>g = f + n</code>，频域 <code>G = F + N</code>）；频域滤波主要处理周期性噪声；若模糊与噪声同时存在，才需要逆滤波、维纳滤波等更复杂的复原方法。</p>

            <div class="callout warn"><p class="callout-h">易错点：模型假设的边界</p>
            <p>「线性、位置不变」是一个重要假设：同一个退化核在图像各处相同。实际镜头可能在画面边缘产生不同的模糊，运动模糊也可能随目标深度变化；这时模型只能近似使用，或者把图像分块处理。理解假设的边界，比记住公式更重要：离开模型前提谈「逆滤波恢复」，结论就站不住。</p></div>

            <p class="src-ai">用一个最简单的一维情形建立直觉：若退化核 <code>h</code> 是全 1 的恒等核（没有模糊），则 <code>g = f + n</code>，复原就是从带噪观测中估计 <code>f</code>；若 <code>h</code> 是一个平均核（邻域被平均过），则观测同时包含模糊与噪声，复原需要先「反卷积」再抑噪，顺序与代价都不同。本讲 9.3、9.4 节的空域滤波器，都是在 <code>h</code> 近似恒等、退化主要表现为噪声的前提下设计的。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip9-noise',
      heading: '9.2 常见噪声模型',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一、噪声从哪里来</h3>
            <p>数字图像的噪声主要来源于图像的获取过程和传输过程。<strong>获取环节</strong>的噪声来自传感器质量与环境条件，例如低照度下光子数不足、高温带来的传感器热噪声、电子电路噪声；<strong>传输环节</strong>的噪声来自信道干扰，例如通过无线网络传输的图像会受到光照或其它大气因素的干扰。噪声在像素上表现为不该有的随机灰度起伏，建模时通常用概率密度函数（PDF）描述噪声灰度值 <code>z</code> 的分布。</p>

            <h3>二、六种重要噪声的概率密度函数</h3>
            <p>课件介绍了高斯、瑞利、伽马（爱尔兰）、指数、均匀、脉冲（椒盐）六类噪声。下面逐个给出 PDF、均值与方差；公式中 <code>z</code> 表示噪声灰度，参数按课件取值。</p>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>噪声类型</th><th>概率密度函数 p(z)</th><th>均值 μ 与方差 σ²</th><th>形态特征</th></tr></thead>
              <tbody>
                <tr><td>高斯噪声</td><td><code>p(z) = 1/√(2πσ²) · e<sup>−(z−μ)²/2σ²</sup></code></td><td>μ 为均值，σ² 为方差</td><td>对称钟形，几乎每个像素都偏离真实值</td></tr>
                <tr><td>瑞利噪声</td><td><code>p(z) = (2/b)(z−a) e<sup>−(z−a)²/b</sup></code>，z ≥ a；z &lt; a 时为 0</td><td>μ = a + √(πb/4)；σ² = b(4−π)/4</td><td>曲线向右偏斜，起点位移为 a</td></tr>
                <tr><td>伽马（爱尔兰）噪声</td><td><code>p(z) = a<sup>b</sup> z<sup>b−1</sup>/(b−1)! · e<sup>−az</sup></code>，z ≥ 0；z &lt; 0 时为 0</td><td>μ = b/a；σ² = b/a²</td><td>单边正偏态，峰值靠左</td></tr>
                <tr><td>指数噪声</td><td><code>p(z) = a e<sup>−az</sup></code>，z ≥ 0；z &lt; 0 时为 0，a &gt; 0</td><td>μ = 1/a；σ² = 1/a²</td><td>从纵轴单调衰减，是伽马分布 b=1 的特例</td></tr>
                <tr><td>均匀噪声</td><td><code>p(z) = 1/(b−a)</code>，a ≤ z ≤ b；其它为 0</td><td>μ = (a+b)/2；σ² = (b−a)²/12</td><td>区间内等概率，幅值有界</td></tr>
                <tr><td>脉冲噪声</td><td><code>p(z) = P<sub>a</sub>（z = a）；P<sub>b</sub>（z = b）；其它为 0</code></td><td>只在 a、b 两个离散取值上有概率质量</td><td>仅少数像素被改成极大或极小值</td></tr>
              </tbody>
            </table>
            </div>

            <p><strong>高斯噪声</strong>的 PDF 是最常见的正态分布：约 70% 的值落在 [μ−σ, μ+σ] 区间内，约 95% 落在 [μ−2σ, μ+2σ] 区间内。它源于电子电路噪声以及低照明度或高温带来的传感器噪声，是均值类滤波器最主要的处理对象。</p>
            <p><strong>瑞利噪声</strong>的 PDF 从 z = a 处开始上升、峰值后向右尾部延伸，曲线相对高斯分布偏斜；<strong>伽马噪声</strong>与<strong>指数噪声</strong>都属于单边正偏态分布，指数分布是伽马分布当形状参数 b=1 时的特殊情况；这两类分布常用于激光成像噪声的建模。<strong>均匀噪声</strong>在 [a, b] 区间内等概率出现，常作为模拟随机数产生器的基础模型。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="五类连续噪声与脉冲噪声的概率密度曲线对比示意">
                <g font-family="var(--font)" font-size="12">
                  <line x1="80" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="80" y1="30" x2="80" y2="250" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="700" y="268" fill="var(--ink-2)" text-anchor="end">z（灰度）</text>
                  <text x="70" y="36" fill="var(--ink-2)" text-anchor="end">p(z)</text>
                  <path d="M 180 250 Q 230 60 300 60 Q 370 60 420 250" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <text x="300" y="50" fill="var(--ink)" text-anchor="middle">高斯（对称钟形）</text>
                  <path d="M 120 250 Q 150 120 210 150 Q 280 200 360 250" fill="none" stroke="var(--ink-2)" stroke-width="1.8"/>
                  <text x="170" y="110" fill="var(--ink-2)">瑞利（右偏）</text>
                  <path d="M 100 70 L 130 120 Q 180 190 260 235 L 300 250" fill="none" stroke="var(--ink-2)" stroke-width="1.8" stroke-dasharray="6 4"/>
                  <text x="120" y="58" fill="var(--ink-2)">指数（单调衰减）</text>
                  <rect x="430" y="120" width="170" height="130" fill="none" stroke="var(--ink-2)" stroke-width="1.8"/>
                  <text x="515" y="112" fill="var(--ink-2)" text-anchor="middle">均匀（水平直线）</text>
                  <line x1="560" y1="250" x2="560" y2="80" stroke="var(--deck-accent)" stroke-width="2.4"/>
                  <line x1="660" y1="250" x2="660" y2="140" stroke="var(--deck-accent)" stroke-width="2.4"/>
                  <text x="560" y="270" fill="var(--ink-2)" text-anchor="middle">a</text>
                  <text x="660" y="270" fill="var(--ink-2)" text-anchor="middle">b</text>
                  <text x="610" y="72" fill="var(--ink-2)" text-anchor="middle">脉冲（两个尖峰）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-2 六类噪声 PDF 的形态对比：高斯对称、瑞利与伽马右偏、指数单调衰减、均匀为水平矩形、脉冲为两个离散尖峰（依课件第 113 页曲线族重绘）。</p>
            </figure>

            <h3>三、脉冲（椒盐）噪声的特殊形态</h3>
            <p>脉冲噪声只在少数像素上出现：如果 <code>P<sub>a</sub></code> 或 <code>P<sub>b</sub></code> 为零，称为<strong>单极脉冲</strong>；如果二者均不为零，则称为<strong>双极脉冲噪声</strong>，也就是常说的<strong>椒盐噪声</strong>。脉冲可以为正，也可以为负；标定之后，正脉冲被数字化为最大值（白点，即「盐」salt），负脉冲被数字化为最小值（黑点，即「椒」pepper），中间灰度基本不变。</p>
            <p class="src-ai">理解两类噪声的视觉差别，直接决定后面滤波器的选择：高斯噪声几乎让每个像素都偏离真实值，偏离幅度连续分布，用邻域平均可以把随机起伏互相抵消；脉冲噪声只改动极少数极值点，均值会把黑白点「抹开」成灰色斑，而中值可以直接把极端值剔除。课件第 121 页给出的典型对应是：高斯噪声对应电子电路与传感器热噪声，伽马与指数分布对应激光成像，均匀分布作为随机数模型，脉冲噪声对应成像中的短暂干扰（如错误的开关操作）。</p>

            <h3>四、噪声图像与直方图的对照（课件第 122–125 页）</h3>
            <p>课件先用一幅由简单、恒定区域组成、仅有 3 个灰度级变化的测试图（第 122 页，FIGURE 5.3）作为噪声叠加基底：背景方块、灰色方块与中心圆盘各对应一个恒定灰度级，这样叠加噪声后，直方图上的峰谷位置可以直接读出噪声灰度的分布。随后分别在这幅基底上叠加六类噪声，得到样本图像及其直方图（第 123、124 页，FIGURE 5.4）。</p>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/noise-test-pattern.png" alt="由三个恒定灰度级区域组成的噪声模型测试图" loading="lazy">
              <p class="fig-cap">图 9-3 噪声模型测试图：背景方块、灰色方块与中心圆盘三个恒定灰度级，作为六类噪声的叠加基底（原课件《数字图像处理及应用》第 122 页）。</p>
            </figure>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/noise-gaussian-rayleigh-gamma-histograms.png" alt="高斯、瑞利、伽马噪声样本图像及其直方图对照" loading="lazy">
              <p class="fig-cap">图 9-4 高斯、瑞利、伽马噪声样本图像与对应直方图：高斯直方图近似对称钟形，瑞利与伽马直方图向右偏斜（原课件《数字图像处理及应用》第 123 页）。</p>
            </figure>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/noise-exponential-uniform-impulse-histograms.png" alt="指数、均匀、椒盐噪声图像及其直方图对照" loading="lazy">
              <p class="fig-cap">图 9-5 指数、均匀、椒盐噪声样本图像与对应直方图：指数直方图单调衰减，均匀直方图为区间平顶，椒盐直方图只在最暗与最亮两端出现尖峰（原课件《数字图像处理及应用》第 124 页）。</p>
            </figure>

            <p class="src-ai">对照读图的方法：先看图像整体起伏，再把直方图主峰位置、对称性与尾部形状和本节第二小节的 PDF 曲线逐一对应。高斯噪声的直方图围绕中间灰度近似对称；瑞利、伽马噪声的直方图峰值偏左、右侧拖尾；指数噪声从高到低单调衰减；均匀噪声在区间内形成平顶；椒盐噪声几乎不贡献中间灰度，直方图只在两端各留一条尖峰。正是这种直方图差异，使我们在肉眼难以区分连续噪声时，仍能借助统计量判断噪声类型。</p>

            <p>课件由此得出结论：前面五种连续噪声的图像在目视上并没有显著不同，但它们的直方图具有明显区别；椒盐噪声则一眼可见黑白斑点。因此判断噪声类型时，不能只看画面观感，要结合直方图、局部方差与已知成像条件。实际图像常是混合噪声，例如高斯噪声叠加椒盐噪声，单一滤波器往往不够，需要组合方法或自适应方法（见 9.3、9.4 节）。</p>
            <p class="src-ai">除上述随机噪声外，课件第 126 页还提到<strong>周期噪声</strong>：它在图像获取中由电力或机电干扰产生，在频谱上表现为一对或多对规则亮点，可以通过频率域滤波显著减少，9.4 节的带阻与陷波滤波器正是为此设计。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip9-spatial',
      heading: '9.3 空域滤波复原',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一、前提：唯一退化是噪声</h3>
            <p>当图像的唯一退化是噪声（没有模糊）时，退化模型简化为 <code>g(x, y) = f(x, y) + n(x, y)</code>，频域为 <code>G(u, v) = F(u, v) + N(u, v)</code>。空域滤波复原的思路是：以待处理像素为中心取一个 m×n 的邻域 <code>S<sub>xy</sub></code>，用邻域内像素 <code>g(s, t)</code> 的某种统计量估计中心像素的真实灰度。课件把空域滤波器分为三类：<strong>均值滤波器</strong>（算术、几何、谐波、逆谐波）、<strong>顺序统计滤波器</strong>（中值、最大值、最小值、中点、修正阿尔法均值）和<strong>自适应滤波器</strong>（自适应局部噪声消除、自适应中值，见 9.4 节）。</p>

            <h3>二、均值滤波器族</h3>
            <p><strong>算术均值滤波器</strong>对邻域取平均：</p>
            <div class="formula"><code>f̂(x, y) = (1/mn) · Σ<sub>(s,t)∈Sxy</sub> g(s, t)</code></div>
            <p>它在平滑结果的同时减少了噪声，但也会模糊边缘。<strong>几何均值滤波器</strong>取邻域像素的几何平均：</p>
            <div class="formula"><code>f̂(x, y) = [ Π<sub>(s,t)∈Sxy</sub> g(s, t) ]<sup>1/mn</sup></code></div>
            <p>几何均值达到的平滑度可以与算术均值相比，但滤波过程中丢失的图像细节更少，相对更锐化。<strong>谐波均值滤波器</strong>为：</p>
            <div class="formula"><code>f̂(x, y) = mn / Σ<sub>(s,t)∈Sxy</sub> [ 1/g(s, t) ]</code></div>
            <p>谐波均值对「盐」（亮）噪声效果好，但不适用于「胡椒」（暗）噪声，也善于处理高斯噪声。<strong>逆谐波均值滤波器</strong>引入阶数 Q：</p>
            <div class="formula"><code>f̂(x, y) = Σ g(s,t)<sup>Q+1</sup> / Σ g(s,t)<sup>Q</sup></code></div>
            <p>Q 称为滤波器的阶数：当 Q 为正数时用于消除「胡椒」（暗）噪声，当 Q 为负数时用于消除「盐」（亮）噪声，但不能同时消除椒盐噪声；当 Q=0 时退化为算术均值滤波器，当 Q=−1 时退化为谐波均值滤波器。</p>

            <p class="quiz-note src-ai">定义域提醒（原课件未展开）：几何均值、谐波均值以及 Q&lt;0 的逆谐波均值都要求邻域内灰度 <code>g &gt; 0</code>。8 位含 0 的图像不能直接套用：几何均值只要邻域内有一个 0，乘积就被 0 吞没；谐波均值会遇到除零；Q&lt;0 的逆谐波在 0 处无定义。实际使用时需要先说明零值处理方式（加小常数偏移、或改用 Q&gt;0 的形式）；Q&gt;0 的逆谐波均值可以处理 0 值。</p>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>滤波器</th><th>统计量</th><th>更适合的噪声</th><th>主要局限</th></tr></thead>
              <tbody>
                <tr><td>算术均值</td><td>邻域算术平均</td><td>高斯、均匀等随机噪声</td><td>边缘一起被模糊</td></tr>
                <tr><td>几何均值</td><td>邻域几何平均</td><td>高斯、均匀随机噪声</td><td>细节保留略好于算术均值；含 0 图像需先处理</td></tr>
                <tr><td>谐波均值</td><td>调和平均</td><td>盐（亮）噪声、高斯噪声</td><td>不适合胡椒（暗）噪声；要求 g &gt; 0</td></tr>
                <tr><td>逆谐波均值</td><td>加权幂平均，Q 控极性</td><td>Q&gt;0 去椒（暗），Q&lt;0 去盐（亮）</td><td>必须事先知道噪声极性以选择 Q 符号；不能同时去椒盐</td></tr>
              </tbody>
            </table>
            </div>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/mean-arithmetic-geometric-comparison.png" alt="原图、高斯噪声污染图、3×3 算术均值与几何均值滤波结果对照" loading="lazy">
              <p class="fig-cap">图 9-6 被均值为 0、方差为 400 的高斯噪声污染的图像：3×3 算术均值与几何均值结果对照，几何均值相对更清晰（原课件《数字图像处理及应用》第 133 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 1（课件第 133 页，FIGURE 5.7）：高斯噪声下的算术均值与几何均值对照。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>一幅 X 光电路板原图，被均值为 0、方差为 400 的加性高斯噪声污染；分别用 3×3 算术均值滤波器与 3×3 几何均值滤波器复原，比较二者的平滑效果与清晰度。</li>
              <li><strong>思路：</strong>高斯噪声在每个像素上产生连续起伏，正负偏离在邻域内互相抵消，平均后噪声起伏随邻域增大而下降；几何均值对邻域内的小灰度值更敏感，压低暗点的同时比算术均值少抹掉一些细节。</li>
              <li><strong>结果：</strong>两种滤波器都把颗粒状噪声压下去了；几何均值的结果相对算术均值更清晰，电路板走线与元件轮廓保留得更好。方差 400 对应标准差 20，即噪声灰度大致在真值 ±20 附近起伏，3×3 平均后起伏进一步减小。</li>
              <li><strong>易错点：</strong>均值类方法在降噪的同时把边缘一起模糊；几何均值要求邻域灰度大于 0（见本节定义域提醒），含 0 的图像要先做偏移处理。</li>
            </ul>
            </div>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/anti-harmonic-pepper-salt-results.jpg" alt="胡椒噪声经 Q=1.5 逆谐波、盐噪声经 Q=−1.5 逆谐波处理结果对照" loading="lazy">
              <p class="fig-cap">图 9-7 逆谐波均值滤波对照：概率 0.1 胡椒噪声用 3×3、Q=1.5 处理，概率 0.1 盐噪声用 3×3、Q=−1.5 处理（原课件《数字图像处理及应用》第 134 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 2（课件第 134 页，FIGURE 5.8）：逆谐波均值的极性选择。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>左图为概率 0.1 的「胡椒」（暗）噪声干扰图像，右图为概率 0.1 的「盐」（亮）噪声干扰图像；分别用 3×3 逆谐波均值滤波器处理，阶数取 Q=1.5 与 Q=−1.5。</li>
              <li><strong>思路：</strong>逆谐波均值 <code>Σg<sup>Q+1</sup>/Σg<sup>Q</sup></code> 按幂次给邻域灰度加权：Q&gt;0 时大灰度值权重更高，输出偏亮，正好替换掉黑色椒点；Q&lt;0 时小灰度值权重更高，输出偏暗，正好替换掉白色盐点。</li>
              <li><strong>结果：</strong>Q=1.5 的滤波器清除了暗椒点；Q=−1.5 的滤波器清除了亮盐点。若把 Q 符号用反，亮盐点会被 Q&gt;0 进一步放大、暗椒点会被 Q&lt;0 进一步放大，噪声反而更严重。</li>
              <li><strong>易错点：</strong>逆谐波不能同时消除椒盐噪声，必须事先判断噪声极性再选 Q 的符号；Q=0 退化为算术均值，Q=−1 退化为谐波均值；Q&lt;0 的形式要求邻域灰度 g&gt;0。</li>
            </ul>
            </div>

            <h3>三、顺序统计滤波器</h3>
            <p>顺序统计滤波器不做平均，而是把邻域灰度排序后取某个次序的统计量。<strong>中值滤波器</strong>取邻域灰度的中位数：</p>
            <div class="formula"><code>f̂(x, y) = median<sub>(s,t)∈Sxy</sub> { g(s, t) }</code></div>
            <p>在相同尺寸下，中值滤波器比起均值滤波器引起的模糊更少，对单极或双极脉冲噪声非常有效。<strong>最大值滤波器</strong>取邻域最大值，用于发现图像中的最亮点，可有效过滤「胡椒」（暗）噪声；<strong>最小值滤波器</strong>取邻域最小值，可有效过滤「盐」（亮）噪声。<strong>中点滤波器</strong>结合顺序统计与求平均：</p>
            <div class="formula"><code>f̂(x, y) = (1/2) [ max g(s,t) + min g(s,t) ]</code></div>
            <p><strong>修正后的阿尔法均值滤波器</strong>：在邻域内去掉最高灰度值的 d/2 个和最低灰度值的 d/2 个像素，对剩余的 mn−d 个像素 <code>g<sub>r</sub>(s, t)</code> 取平均：</p>
            <div class="formula"><code>f̂(x, y) = (1/(mn−d)) · Σ<sub>剩余像素</sub> g<sub>r</sub>(s, t)</code></div>
            <p>当 d=0 时退化为算术均值滤波器；当 d=(mn−1) 时退化为中值滤波器；d 取其它值时适用于包含多种噪声的混合情况，例如高斯噪声和椒盐噪声同时存在的场景。</p>

            <p class="quiz-note src-ai">阿尔法均值的退化条件需要写准：d 取偶数；只有当窗口像素数 mn 为奇数且 d=mn−1 时，阿尔法均值才退化为中值滤波器；偶数窗口（mn 为偶数）取 d=mn−2 时，得到的是两个中间灰度的平均。不要把「窗口为奇数」写成阿尔法均值的通用前提，它只是退化为中值的条件之一。</p>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/max-min-filter-results.png" alt="胡椒噪声经最大值滤波器、盐噪声经最小值滤波器处理结果对照" loading="lazy">
              <p class="fig-cap">图 9-8 最大值与最小值滤波器对照：上排为胡椒噪声与盐噪声原图，下排左为最大值滤波器处理结果、下排右为最小值滤波器处理结果（原课件《数字图像处理及应用》第 142 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 3（课件第 142 页，FIGURE 5.11）：最大值与最小值滤波器的极性对照。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>上排左为「胡椒」暗噪声图像，上排右为「盐」亮噪声图像；分别用 3×3 最大值滤波器与 3×3 最小值滤波器处理，观察哪种顺序统计能清除对应极性的脉冲。</li>
              <li><strong>思路：</strong>最大值滤波器取邻域最亮值，暗椒点落在邻域内会被周围亮值替换；最小值滤波器取邻域最暗值，亮盐点会被周围暗值替换。</li>
              <li><strong>结果：</strong>最大值滤波后黑色椒点消失，最小值滤波后白色盐点消失；二者属于极端顺序统计，副作用是会抬高暗区或压低亮区，细线与小目标可能被改变形状，通常只用于特定极性脉冲的专项清除。</li>
            </ul>
            </div>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/mixed-noise-filter-comparison.png" alt="高斯加椒盐混合噪声下算术均值、几何均值、中值与修正阿尔法均值滤波器结果对照" loading="lazy">
              <p class="fig-cap">图 9-9 混合噪声滤波对照：均值 0、方差 800 的高斯噪声再叠加 P<sub>a</sub>=P<sub>b</sub>=0.1 椒盐噪声；算术均值与几何均值作用不好（×），中值与 5×5 修正后阿尔法均值滤波器有效（√）（原课件《数字图像处理及应用》第 143 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 4（课件第 143 页，FIGURE 5.12）：高斯加椒盐混合噪声的滤波对照。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>图像先被均值为 0、方差为 800 的噪声干扰，再叠加 P<sub>a</sub>=P<sub>b</sub>=0.1 的椒盐噪声；比较算术均值、几何均值、中值、5×5 修正后阿尔法均值滤波器（课件标注 d=5）四类结果。</li>
              <li><strong>思路：</strong>混合噪声里既有连续高斯起伏、又有离散极值点；均值族会把黑白极值摊成灰斑，顺序统计与截尾平均则先剔除极值再估计中心灰度。</li>
              <li><strong>结果：</strong>算术均值与几何均值作用不好（课件打 ×）；中值滤波器有效；5×5 修正后的阿尔法均值滤波器有效（课件打 √）。按通行定义 d 取偶数（两端各去掉 d/2 个极值），课件此处标注 d=5，引用时以通行定义为准。</li>
              <li><strong>易错点：</strong>混合噪声不要只选均值族；窗口越大降噪越强，但细节损失越多，5×5 已属较大窗口。</li>
            </ul>
            </div>

            <p class="quiz-note src-ai">中点滤波器的适用噪声需辨正：课件第 139 页称中点滤波器对高斯和均匀随机分布这类噪声有最好的效果；它<strong>不宜当作脉冲噪声的去噪方案</strong>。中点只压缩极值，会把干净邻域拉成灰斑：例如 3×3 邻域内干净值均为 100、混入一个 255 的盐点，中点输出为 (255+100)/2 = 177.5，干净像素反而被拉向灰色。处理脉冲噪声应优先选中值或顺序统计类方法。</p>

            <h3>四、手算算例：一个 3×3 邻域</h3>
            <p class="src-ai">下面用一个 3×3 邻域手算各滤波器输出（灰度为 0–255），中心像素被一个 255 的盐点污染，其余 8 个像素均为 100：</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="3×3 邻域算例：八个 100 与一个 255，对比各滤波器输出">
                <g font-family="var(--font)" font-size="13">
                  <g>
                    <rect x="80" y="50" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="140" y="50" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="200" y="50" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="80" y="110" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="140" y="110" width="60" height="60" fill="var(--deck-accent)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="200" y="110" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="80" y="170" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="140" y="170" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="200" y="170" width="60" height="60" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <text x="110" y="86" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="170" y="86" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="230" y="86" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="110" y="146" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="170" y="146" fill="var(--ink)" text-anchor="middle" font-weight="700">255</text>
                    <text x="230" y="146" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="110" y="206" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="170" y="206" fill="var(--ink)" text-anchor="middle">100</text>
                    <text x="230" y="206" fill="var(--ink)" text-anchor="middle">100</text>
                  </g>
                  <g fill="var(--ink)">
                    <text x="360" y="70">算术均值：(8×100 + 255)/9 ≈ 117.2</text>
                    <text x="360" y="105">中值：排序后第 5 个 = 100</text>
                    <text x="360" y="140">最大值 = 255；最小值 = 100</text>
                    <text x="360" y="175">中点 = (255 + 100)/2 = 177.5</text>
                    <text x="360" y="210" fill="var(--ink-2)">中值把盐点剔除；中点被极值拉成灰斑</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-10 3×3 邻域手算算例（干净值 100 + 盐点 255）：算术均值被抬到约 117.2，中值仍为 100，中点被拉到 177.5（依课件第 136–139 页公式计算）。</p>
            </figure>

            <p class="src-ai">再看一个邻域灰度更接近真实画面的 3×3 窗口（灰度 0–255），中心是一个 255 的盐点，其余 8 个像素在 105–130 之间；排序后序列为 105、110、115、118、120、122、125、130、255。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="3×3 邻域算例：中心盐点 255，其余像素 105 到 130，排序后中位数为 120">
                <g font-family="var(--font)" font-size="13">
                  <g>
                    <rect x="70" y="50" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="126" y="50" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="182" y="50" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="70" y="106" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="126" y="106" width="56" height="56" fill="var(--deck-accent)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="182" y="106" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="70" y="162" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="126" y="162" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="182" y="162" width="56" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <text x="98" y="84" fill="var(--ink)" text-anchor="middle">120</text>
                    <text x="154" y="84" fill="var(--ink)" text-anchor="middle">130</text>
                    <text x="210" y="84" fill="var(--ink)" text-anchor="middle">110</text>
                    <text x="98" y="140" fill="var(--ink)" text-anchor="middle">125</text>
                    <text x="154" y="140" fill="var(--ink)" text-anchor="middle" font-weight="700">255</text>
                    <text x="210" y="140" fill="var(--ink)" text-anchor="middle">115</text>
                    <text x="98" y="196" fill="var(--ink)" text-anchor="middle">105</text>
                    <text x="154" y="196" fill="var(--ink)" text-anchor="middle">118</text>
                    <text x="210" y="196" fill="var(--ink)" text-anchor="middle">122</text>
                  </g>
                  <line x1="290" y1="134" x2="320" y2="134" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#dip5-arr4)"/>
                  <g>
                    <rect x="330" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="368" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="406" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="444" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="482" y="106" width="38" height="56" fill="var(--deck-accent)" stroke="var(--ink-2)" stroke-width="1.4"/>
                    <rect x="520" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="558" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="596" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <rect x="634" y="106" width="38" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                    <text x="349" y="140" fill="var(--ink)" text-anchor="middle">105</text>
                    <text x="387" y="140" fill="var(--ink)" text-anchor="middle">110</text>
                    <text x="425" y="140" fill="var(--ink)" text-anchor="middle">115</text>
                    <text x="463" y="140" fill="var(--ink)" text-anchor="middle">118</text>
                    <text x="501" y="140" fill="var(--ink)" text-anchor="middle" font-weight="700">120</text>
                    <text x="539" y="140" fill="var(--ink)" text-anchor="middle">122</text>
                    <text x="577" y="140" fill="var(--ink)" text-anchor="middle">125</text>
                    <text x="615" y="140" fill="var(--ink)" text-anchor="middle">130</text>
                    <text x="653" y="140" fill="var(--ink)" text-anchor="middle">255</text>
                  </g>
                  <text x="501" y="190" fill="var(--ink-2)" text-anchor="middle">中位数：排序后第 5 个 = 120</text>
                  <defs><marker id="dip5-arr4" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="var(--ink-2)"/></marker></defs>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-11 第二个 3×3 邻域算例：排序后极端值 105 与 255 排在头尾，中位数落在 120（依课件第 136–140 页公式计算）。</p>
            </figure>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>滤波器</th><th>代入计算</th><th>输出</th><th>说明</th></tr></thead>
              <tbody>
                <tr><td>算术均值</td><td>1200 / 9</td><td>≈ 133.3</td><td>盐点把平均值整体抬高</td></tr>
                <tr><td>几何均值</td><td>(120·130·110·125·255·115·105·118·122)<sup>1/9</sup></td><td>≈ 128.4</td><td>小于算术均值，细节保留略好</td></tr>
                <tr><td>谐波均值</td><td>9 / Σ(1/g)</td><td>≈ 125.1</td><td>对亮盐点更敏感，输出偏低</td></tr>
                <tr><td>反谐波 Q=1.5</td><td>Σg<sup>2.5</sup> / Σg<sup>1.5</sup></td><td>≈ 157.5</td><td>去椒方向，遇到盐点反而被拉高</td></tr>
                <tr><td>反谐波 Q=−1.5</td><td>Σg<sup>−0.5</sup> / Σg<sup>−1.5</sup></td><td>≈ 122.6</td><td>去盐方向，最接近中值</td></tr>
                <tr><td>中值</td><td>排序后第 5 个</td><td>120</td><td>极值排在头尾，不进入中位数</td></tr>
                <tr><td>最大值 / 最小值</td><td>max / min</td><td>255 / 105</td><td>极端顺序统计</td></tr>
                <tr><td>中点</td><td>(255 + 105) / 2</td><td>180.0</td><td>被极值拉向灰色</td></tr>
                <tr><td>阿尔法均值 d=2</td><td>去掉 255 与 105，余 7 个求平均</td><td>120.0</td><td>截尾平均，接近中值</td></tr>
              </tbody>
            </table>
            </div>

            <p class="src-ai">这个窗口里唯一的极值是盐点 255：按课件极性，Q=−1.5 才是去盐方向，输出 122.6 最接近中值 120；Q=1.5 是去椒方向，在本窗口反而把输出拉到 157.5。这与第 134 页实验一致——逆谐波的 Q 符号必须对准噪声极性。从两个算例还可看出顺序统计的直觉：排序后极端值排在头尾，中值落在序列中部，天然不受单个极值支配；均值则把极值按比例分摊到整个邻域。课件第 141 页的实验显示，对 <code>P<sub>a</sub>=P<sub>b</sub>=0.1</code> 的脉冲噪声，3×3 中值滤波器处理一次后噪声明显减少，第二次、第三次处理后脉冲噪声全部消除。</p>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/median-filter-iterative-result.png" alt="脉冲噪声图像经三次 3×3 中值滤波器迭代处理的结果" loading="lazy">
              <p class="fig-cap">图 9-12 中值滤波器迭代效果：0.1 概率椒盐噪声经第一次、第二次、第三次 3×3 中值处理后逐步清除（原课件《数字图像处理及应用》第 141 页）。</p>
            </figure>

            <p class="quiz-note src-ai">固定中值的成立前提（原课件第 149 页补充）：只有当窗口内脉冲像素少于一半（低密度，源稿经验为 <code>p<sub>a</sub>, p<sub>b</sub> &lt; 0.2</code>）时，中位数才不受极端值支配；噪声密度升高后，固定窗口的中值会失效，这正是引入自适应中值滤波器（9.4 节）的动机。</p>

            <div class="callout warn"><p class="callout-h">常见误区</p>
            <ul>
              <li>不要用均值滤波器处理椒盐噪声：极值会被分摊成灰斑，应选中值或顺序统计。</li>
              <li>逆谐波均值的 Q 符号对应噪声极性：Q&gt;0 去暗（椒），Q&lt;0 去亮（盐），选反方向会放大对应噪声。</li>
              <li>窗口越大去噪越强，但边缘与细节损失越多；固定窗口是空域滤波器的共同代价。</li>
            </ul>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-dip9-adaptive',
      heading: '9.4 自适应与频域复原',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一、自适应滤波器总览</h3>
            <p>前面的均值与顺序统计滤波器使用固定窗口、固定规则；自适应滤波器的行为变化基于由 m×n 矩形窗口 S<sub>xy</sub> 定义区域内图像的统计特性。与前述滤波器相比，自适应方法性能更优，但也增加了算法复杂性。课件介绍两类：自适应局部噪声消除滤波器与自适应中值滤波器。</p>

            <h3>二、自适应局部噪声消除滤波器</h3>
            <p>自适应局部噪声消除滤波器的响应基于以下四个量：<code>g(x, y)</code> 为噪声图像在该点的值；<code>σ<sub>η</sub>²</code> 为噪声方差；<code>m<sub>L</sub></code> 为窗口 S<sub>xy</sub> 上像素的局部均值；<code>σ<sub>L</sub>²</code> 为窗口 S<sub>xy</sub> 上像素的局部方差。基于上述假定的自适应表达式为：</p>
            <div class="formula"><code>f̂(x, y) = g(x, y) − (σ<sub>η</sub>² / σ<sub>L</sub>²) · [ g(x, y) − m<sub>L</sub> ]</code></div>
            <p>除噪声方差 <code>σ<sub>η</sub>²</code> 外，其它参数都可以从 S<sub>xy</sub> 中的像素计算出来，因此唯一需要知道或估计的未知量是噪声方差。滤波器的预期性能可分三种情形理解：</p>
            <ul>
              <li>若噪声方差 <code>σ<sub>η</sub>² ≈ 0</code>，滤波器返回 <code>g(x, y)</code>，这等同于在 g 无噪声时返回原始图像 f；</li>
              <li>若局部方差与噪声方差高度相关，滤波器返回 g(x, y) 的一个近似值；</li>
              <li>若 <code>σ<sub>L</sub>² ≈ σ<sub>η</sub>²</code>，滤波器返回区域 S<sub>xy</sub> 上像素的算术均值，即用局部平均降低噪声。</li>
            </ul>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/adaptive-local-noise-vs-mean.png" alt="7×7 算术均值、几何均值与自适应局部噪声消除滤波器结果对照" loading="lazy">
              <p class="fig-cap">图 9-13 均值为 0、方差为 1000 的高斯噪声下，7×7 算术均值、几何均值与自适应滤波器结果对照，自适应结果更加尖锐（原课件《数字图像处理及应用》第 148 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 5（课件第 148 页，FIGURE 5.13）：高方差高斯噪声下的自适应局部噪声消除对照。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>被均值为 0、方差为 1000 的加性高斯噪声污染的图像；所有滤波器尺寸同为 7×7，分别用算术均值、几何均值与自适应局部噪声消除滤波器处理，比较细节保留程度。</li>
              <li><strong>思路：</strong>自适应表达式按局部方差 σ<sub>L</sub>² 与噪声方差 σ<sub>η</sub>² 的比值收缩中心像素偏离局部均值的量：平坦区域局部方差接近噪声方差，输出退回局部平均；细节区域局部方差大，输出更多保留原值，从而避免把边缘一起磨平。</li>
              <li><strong>结果：</strong>三种滤波器都抑制了高斯颗粒噪声；自适应滤波器的结果比固定算术均值、几何均值更加尖锐，走线与元件轮廓保留更好。代价是每个窗口都要估计局部均值与方差，算法复杂性高于固定模板。</li>
            </ul>
            </div>

            <h3>三、自适应中值滤波器</h3>
            <p>传统（固定窗口）中值滤波器只能处理空间密度不大的冲激噪声（<code>p<sub>a</sub>, p<sub>b</sub> &lt; 0.2</code>）；自适应中值滤波器可以处理具有更大概率的冲激噪声，并在平滑非冲激噪声时保存细节，传统中值滤波器难以做到这一点。其主要目的是：除去椒盐（冲激）噪声、平滑其它非冲激噪声、减少物体边界细化或粗化等失真。</p>
            <p>先定义符号：<code>z<sub>min</sub></code> 为 S<sub>xy</sub> 中灰度级最小值，<code>z<sub>max</sub></code> 为最大值，<code>z<sub>med</sub></code> 为中值，<code>z<sub>xy</sub></code> 为坐标 (x, y) 上的灰度级，<code>S<sub>max</sub></code> 为允许的最大窗口尺寸。算法分 A、B 两层：</p>

            <div class="src-block src-ai">
            <p><strong>A 层（找一个非脉冲的中值）：</strong>令 A1 = z<sub>med</sub> − z<sub>min</sub>，A2 = z<sub>med</sub> − z<sub>max</sub>。</p>
            <ul>
              <li>若 A1 &gt; 0 且 A2 &lt; 0（即 z<sub>min</sub> &lt; z<sub>med</sub> &lt; z<sub>max</sub>），说明中值不是脉冲，转到 B 层；</li>
              <li>否则增大窗口尺寸；若窗口尺寸 ≤ S<sub>max</sub>，重复 A 层；若窗口已到 S<sub>max</sub> 仍不满足 A 层条件，<strong>输出当前 z<sub>med</sub> 并结束，不再进入 B 层</strong>。</li>
            </ul>
            <p><strong>B 层（判断当前像素是否为脉冲）：</strong>令 B1 = z<sub>xy</sub> − z<sub>min</sub>，B2 = z<sub>xy</sub> − z<sub>max</sub>。</p>
            <ul>
              <li>若 B1 &gt; 0 且 B2 &lt; 0（即 z<sub>min</sub> &lt; z<sub>xy</sub> &lt; z<sub>max</sub>），说明 z<sub>xy</sub> 不是脉冲，输出 z<sub>xy</sub>；</li>
              <li>否则说明 z<sub>xy</sub> 等于 z<sub>min</sub> 或 z<sub>max</sub>，输出 z<sub>med</sub>。</li>
            </ul>
            </div>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 430" role="img" aria-label="自适应中值滤波器两层判断流程：A 层判断中值是否脉冲，B 层判断当前像素是否脉冲">
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="280" y="15" width="200" height="46" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="380" y="43" fill="var(--ink)" text-anchor="middle">窗口 S<tspan baseline-shift="sub">xy</tspan> 统计 z<tspan baseline-shift="sub">min</tspan> / z<tspan baseline-shift="sub">max</tspan> / z<tspan baseline-shift="sub">med</tspan></text>
                  <line x1="380" y1="61" x2="380" y2="86" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <polygon points="380,90 480,130 380,170 280,130" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="126" fill="var(--ink)" text-anchor="middle">A 层：z<tspan baseline-shift="sub">min</tspan> &lt; z<tspan baseline-shift="sub">med</tspan> &lt; z<tspan baseline-shift="sub">max</tspan> ?</text>
                  <text x="380" y="144" fill="var(--ink-2)" text-anchor="middle">中值不是脉冲？</text>
                  <line x1="280" y1="130" x2="190" y2="130" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <text x="232" y="120" fill="var(--ink-2)">否</text>
                  <rect x="60" y="100" width="130" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="125" y="125" fill="var(--ink)" text-anchor="middle">增大窗口</text>
                  <text x="125" y="145" fill="var(--ink-2)" text-anchor="middle">≤ S<tspan baseline-shift="sub">max</tspan> 则回 A 层</text>
                  <line x1="125" y1="160" x2="125" y2="210" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <polygon points="125,214 210,250 125,286 40,250" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="125" y="246" fill="var(--ink)" text-anchor="middle">已到 S<tspan baseline-shift="sub">max</tspan> ?</text>
                  <line x1="210" y1="250" x2="270" y2="250" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <text x="238" y="240" fill="var(--ink-2)">是</text>
                  <rect x="270" y="222" width="180" height="56" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="360" y="246" fill="var(--ink)" text-anchor="middle">输出当前 z<tspan baseline-shift="sub">med</tspan>，结束</text>
                  <text x="360" y="266" fill="var(--ink-2)" text-anchor="middle">不再进入 B 层</text>
                  <line x1="380" y1="170" x2="380" y2="196" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <text x="396" y="188" fill="var(--ink-2)">是</text>
                  <polygon points="380,200 480,240 380,280 280,240" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="236" fill="var(--ink)" text-anchor="middle">B 层：z<tspan baseline-shift="sub">min</tspan> &lt; z<tspan baseline-shift="sub">xy</tspan> &lt; z<tspan baseline-shift="sub">max</tspan> ?</text>
                  <line x1="480" y1="240" x2="560" y2="240" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <text x="516" y="230" fill="var(--ink-2)">是</text>
                  <rect x="560" y="212" width="150" height="56" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="635" y="246" fill="var(--ink)" text-anchor="middle">输出 z<tspan baseline-shift="sub">xy</tspan>（保留原值）</text>
                  <line x1="380" y1="280" x2="380" y2="316" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr2)"/>
                  <text x="396" y="304" fill="var(--ink-2)">否</text>
                  <rect x="290" y="316" width="180" height="56" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="380" y="350" fill="var(--ink)" text-anchor="middle">输出 z<tspan baseline-shift="sub">med</tspan> 替换当前像素</text>
                  <defs><marker id="dip5-arr2" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="var(--ink-2)"/></marker></defs>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-14 自适应中值滤波器两层判断流程：A 层确认中值非脉冲后才进入 B 层；窗口扩到 S<sub>max</sub> 仍失败时直接输出当前中值并结束（依课件第 152 页算法重绘）。</p>
            </figure>

            <p class="quiz-note src-ai">保细节只是倾向，不是保证：自适应扩窗通常减少对细节的平滑，但全常数或平台区域会一直扩到 S<sub>max</sub>；位于局部极值、细线、平台边界的非噪声像素仍可能被中值替换。S<sub>max</sub> 限制的是最大窗口与计算代价，并不保证完全保边。</p>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/adaptive-median-vs-7x7-median.png" alt="0.25 概率椒盐噪声下 7×7 中值与 S_max=7 自适应中值结果对照" loading="lazy">
              <p class="fig-cap">图 9-15 椒盐概率 P<sub>a</sub>=P<sub>b</sub>=0.25：7×7 固定中值与 S<sub>max</sub>=7 自适应中值结果对照，自适应结果更锐化（原课件《数字图像处理及应用》第 153 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 6（课件第 153 页，FIGURE 5.14）：高密度椒盐噪声下的自适应中值对照。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>被 P<sub>a</sub>=P<sub>b</sub>=0.25 椒盐噪声污染的图像；分别用 7×7 固定中值滤波器与 S<sub>max</sub>=7 的自适应中值滤波器处理，比较残余噪声与细节保留。</li>
              <li><strong>思路：</strong>0.25 的脉冲密度已超出固定中值经验上的低密度前提（p<sub>a</sub>, p<sub>b</sub> &lt; 0.2）：固定窗口内脉冲像素偏多时，中位数本身可能被极值拉偏。自适应中值先在小窗口判断中值是否为脉冲，不是脉冲才检查当前像素；是脉冲则逐步扩大窗口，直到中值可靠或达到 S<sub>max</sub>。</li>
              <li><strong>结果：</strong>7×7 固定中值仍有噪声残余，并把走线等细节磨平；S<sub>max</sub>=7 的自适应中值结果更锐化，黑椒点与盐点清除更干净。需要注意：自适应只是通常减少细节平滑，并不保证完全保边（见本节辨误）。</li>
            </ul>
            </div>

            <h3>四、频域滤波复原：周期噪声</h3>
            <p>周期噪声在频谱上表现为一对或多对规则亮点，适合在频率域处理。<strong>带阻滤波器</strong>阻止某一确定频率范围内的信号通过，而允许其它频率范围内的信号通过；按传递函数分为理想带阻、巴特沃思带阻和高斯带阻三类。设 D(u, v) 为频率点到频谱中心的距离，D<sub>0</sub> 为频带中心半径，W 为频带宽度，理想带阻滤波器为：</p>
            <div class="formula"><code>H(u, v) = 1（D &lt; D<sub>0</sub>−W/2 或 D &gt; D<sub>0</sub>+W/2）；0（D<sub>0</sub>−W/2 ≤ D ≤ D<sub>0</sub>+W/2）</code></div>
            <p>巴特沃思带阻滤波器（阶数 n）与高斯带阻滤波器的过渡比理想型平缓，振铃相应更弱。课件第 158 页给出理想、1 阶巴特沃思、高斯三种带阻滤波器的透视图：理想型在频带边界处截断最陡，巴特沃思次之，高斯型过渡最圆滑。<strong>带通滤波器</strong>与带阻互补：<code>H<sub>bp</sub>(u, v) = 1 − H<sub>br</sub>(u, v)</code>。</p>

            <p><strong>陷波滤波器</strong>阻止或通过事先定义的中心频率邻域内的频率。由于傅里叶变换对实函数是对称的，陷波滤波器必须以关于原点对称的形式成对出现；如果陷波位于原点处，则以它本身形式出现。理想陷波带阻在 (u<sub>0</sub>, v<sub>0</sub>) 与 (−u<sub>0</sub>, −v<sub>0</sub>) 两个中心各设一个半径 D<sub>0</sub> 的阻止域；巴特沃思与高斯陷波按同一对称位置构造。当 u<sub>0</sub>=v<sub>0</sub>=0 时，这三个陷波带阻滤波器变为高通滤波器；对应的陷波带通滤波器 <code>H = 1 − H<sub>notch-reject</sub></code>，在 u<sub>0</sub>=v<sub>0</sub>=0 时变为低通滤波器。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="带阻环形频带与陷波成对阻止域的半径示意">
                <g font-family="var(--font)" font-size="12.5">
                  <circle cx="210" cy="140" r="100" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <circle cx="210" cy="140" r="72" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <circle cx="210" cy="140" r="46" fill="none" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="5 4"/>
                  <text x="210" y="260" fill="var(--ink-2)" text-anchor="middle">带阻：环形频带（半径 D<sub>0</sub>，宽度 W）被抑制</text>
                  <line x1="210" y1="140" x2="210" y2="40" stroke="var(--ink-2)" stroke-width="1"/>
                  <circle cx="520" cy="100" r="34" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="2"/>
                  <circle cx="620" cy="180" r="34" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="2"/>
                  <line x1="520" y1="100" x2="620" y2="180" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 4"/>
                  <circle cx="570" cy="140" r="4" fill="var(--ink-2)"/>
                  <text x="520" y="92" fill="var(--ink)" text-anchor="middle">(u<sub>0</sub>, v<sub>0</sub>)</text>
                  <text x="620" y="200" fill="var(--ink)" text-anchor="middle">(−u<sub>0</sub>, −v<sub>0</sub>)</text>
                  <text x="570" y="260" fill="var(--ink-2)" text-anchor="middle">陷波：关于原点成对的两个阻止域</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-16 带阻环形频带与陷波成对阻止域示意：周期噪声亮点落在环内或陷波小圆内时被抑制（依课件第 156、163 页公式重绘）。</p>
            </figure>

            <figure class="fig">
              <img src="${DIP_FIG}ch9/bandreject-nasa-sinusoidal.png" alt="正弦噪声污染图像、频谱、4 阶巴特沃思带阻滤波器与滤波后图像" loading="lazy">
              <p class="fig-cap">图 9-17 被正弦（周期）噪声污染的图像及其傅里叶频谱，经 4 阶巴特沃思带阻滤波器处理后周期条纹被消除（原课件《数字图像处理及应用》第 159 页）。</p>
            </figure>

            <div class="src-block src-ai">
            <p><strong>例题 7（课件第 159 页，FIGURE 5.16）：正弦周期噪声的巴特沃思带阻处理。</strong></p>
            <ul>
              <li><strong>已知与所求：</strong>一幅 NASA 月球场景图像被正弦（周期性）噪声污染，画面上叠加规则条纹；同时给出该图像的傅里叶频谱，用 4 阶巴特沃思带阻滤波器处理。</li>
              <li><strong>思路：</strong>单一频率的正弦干扰在频谱上表现为关于原点对称的一对亮点；带阻滤波器在对应半径 D<sub>0</sub>、宽度 W 的环形频带上把传递函数置零附近，亮点被抑制后再反变换回空域。巴特沃思型过渡平缓，比理想带阻振铃更弱。</li>
              <li><strong>结果：</strong>滤波后图像中的周期条纹被消除，场景纹理恢复；频谱中原干扰亮点随之消失。直流分量（频谱原点）不在阻止域内，整体亮度不会被误伤；若陷波位置定不准，也可能把真实纹理一起滤掉。</li>
            </ul>
            </div>

            <p class="src-ai">延伸：如果退化函数 H 已知，还可以用逆滤波或维纳滤波估计 f：逆滤波直接在频域做 G/H，但对噪声极其敏感；维纳滤波在最小均方误差意义下平衡信号复原与噪声放大，需要信号与噪声的功率谱比作为先验。本讲课件重点在噪声模型与空域/频域滤波，逆滤波与维纳滤波可作为后续专题阅读。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip9-compare',
      heading: '9.5 复原与增强的边界',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一、复原与增强的差别</h3>
            <p>复原与增强经常被混用，但二者目标、依据和评价方式都不同。第 3 讲的直方图均衡、锐化与第 8 讲的高频提升、高频加强、伪彩色等属于增强：偏主观地突出感兴趣的信息；本讲的均值/中值/自适应滤波、带阻/陷波属于复原：依据退化模型与噪声统计，求原始图像的最优估计。</p>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>维度</th><th>图像增强</th><th>图像复原</th></tr></thead>
              <tbody>
                <tr><td>目标</td><td>改善视觉效果，突出感兴趣信息</td><td>根据退化模型恢复原始图像</td></tr>
                <tr><td>依据</td><td>视觉特性、经验规则</td><td>退化函数、噪声模型、先验统计</td></tr>
                <tr><td>评价</td><td>偏主观，因人而异</td><td>可客观评价（均方误差、峰值信噪比等）</td></tr>
                <tr><td>典型方法</td><td>直方图均衡、锐化、高频提升、伪彩色</td><td>均值/中值/顺序统计/自适应滤波、带阻/陷波、逆滤波、维纳滤波</td></tr>
                <tr><td>模型依赖</td><td>可不依赖退化模型</td><td>需要判断模糊与噪声类型，建模后再补偿</td></tr>
              </tbody>
            </table>
            </div>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="增强与复原两条路线对照：主观规则对比客观模型">
                <g font-family="var(--font)" font-size="13">
                  <rect x="60" y="50" width="280" height="150" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="200" y="86" fill="var(--ink)" text-anchor="middle" font-weight="700">图像增强（第 3、8 讲）</text>
                  <text x="200" y="120" fill="var(--ink-2)" text-anchor="middle">视觉偏好 · 经验规则</text>
                  <text x="200" y="150" fill="var(--ink-2)" text-anchor="middle">对比度拉伸 / 锐化 / 伪彩色</text>
                  <text x="200" y="180" fill="var(--ink-2)" text-anchor="middle">输出：人乐意接收的图像</text>
                  <rect x="420" y="50" width="280" height="150" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="560" y="86" fill="var(--ink)" text-anchor="middle" font-weight="700">图像复原（本讲）</text>
                  <text x="560" y="120" fill="var(--ink-2)" text-anchor="middle">退化模型 · 噪声统计</text>
                  <text x="560" y="150" fill="var(--ink-2)" text-anchor="middle">均值 / 中值 / 自适应 / 带阻陷波</text>
                  <text x="560" y="180" fill="var(--ink-2)" text-anchor="middle">输出：原始图像的最优估计</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-18 增强与复原两条路线对照：前者从主观偏好出发，后者从退化模型出发（依课件第 107 页对比整理）。</p>
            </figure>

            <h3>二、工程中二者如何串联</h3>
            <p>实际工程中，复原与增强常常串联使用：先去噪（复原），再增强对比度（增强），最后才进入压缩编码。顺序不是固定的，取决于噪声、动态范围和目标。例如医学影像通常先去噪再锐化，避免把噪声一起放大；遥感图像可能先做辐射校正（复原），再做对比度增强。若先锐化再抑噪，边缘噪声会被增强得更明显，这是流水线顺序上的常见错误。</p>

            <h3>三、滤波器选型的三个问题</h3>
            <p class="src-ai">选择滤波器时，先依次回答三个问题：</p>
            <ul>
              <li><strong>噪声是什么类型？</strong>高斯、均匀等连续随机噪声优先均值族（算术、几何、谐波、逆谐波）；脉冲椒盐噪声优先中值与顺序统计；高斯加椒盐的混合噪声考虑阿尔法均值或自适应方法。</li>
              <li><strong>是否需要保边？</strong>同样尺寸下中值比均值模糊少；自适应中值在低密度到中密度脉冲下兼顾去噪与细节，但保边只是倾向，细线与平台边界仍可能受损。</li>
              <li><strong>是否存在周期性干扰？</strong>频谱上有规则亮点时，用带阻或陷波抑制周期成分；定位不准的陷波会把真实纹理一起滤掉，需要保留直流分量避免整体变暗。</li>
            </ul>

            <div class="callout warn"><p class="callout-h">易错点：不要把所有退化都当中值滤波</p>
            <p>均值处理不了椒盐极值，中值处理连续高斯噪声不如平均平滑；逆谐波的 Q 符号选错会放大对应极性噪声；中点滤波器不是脉冲去噪工具。没有一种滤波器适合所有退化，理解模型与噪声统计比记住参数更重要。</p></div>

            <h3>四、客观评价与盲目复原</h3>
            <p class="src-ai">复原之所以被称为客观过程，是因为它可以借助原始图像（或标准测试图）计算量化指标：均方误差（MSE）逐像素度量估计与真值的偏差，峰值信噪比（PSNR）由 MSE 换算为分贝尺度，结构相似度（SSIM）进一步比较局部亮度、对比度与结构相关性。增强结果通常没有真值可对照，好坏取决于观看者偏好；复原结果则可以在同一批测试图上比较不同滤波器的指标差异。需要注意，指标高不等于观感一定好，客观评价与主观评价需要结合使用。</p>
            <p class="src-ai">还有一类边界情形：退化过程并不知晓，复原只能先从观测图像估计退化函数或噪声统计量，这就是课件提到的盲目复原。本讲的空域滤波器大多不直接估计 h，只针对噪声建模；当模糊与噪声同时存在且 h 未知时，问题会明显更困难，往往需要反复估计模型、再补偿失真，不能套用单一平滑模板解决。</p>
            <p class="src-ai">与第 3、8 讲对照着看更容易分清：第 3 讲的直方图均衡只改变灰度分布，不关心图像为什么偏暗；第 8 讲的高频提升放大高频分量，目的是让边缘看起来更突出。它们都不回答「原始像素应该是多少」。复原滤波器则始终围绕观测模型 g = f + n（或 g = h*f + n）组织输出：均值类估计邻域真实灰度，中值类剔除被污染的极值点，频域方法定位并抑制规则干扰。两者在工程流水线中前后衔接，但概念上不要互相替代。</p>

            <p class="src-ai">与技术链的衔接：本讲处于「获取与表示 → 变换 → 增强 → 复原 → 编码/压缩」链条的复原环节。第 7 讲的傅里叶变换与卷积定理是频域带阻、陷波的数学基础；第 8 讲的频域增强与本讲频域复原共用同一套频率域工具，区别只在传递函数的设计目标。下一讲进入编码/压缩，讨论如何把像素表示变成码流表示。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip9-summary',
      heading: '9.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一、知识小结</h3>
            <p>复原从退化模型出发：<code>g = h * f + n</code> 把模糊（h）与噪声（n）分开处理；频域对应 <code>G = H·F + N</code>。噪声类型决定滤波器选择：高斯、均匀等连续随机噪声用均值族，脉冲椒盐噪声用中值与顺序统计，混合噪声用阿尔法均值或自适应方法，周期噪声用带阻/陷波。固定窗口越大越平滑，但细节损失越多；自适应方法试图在去噪与保边之间取得平衡，代价是计算复杂性上升。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 330" role="img" aria-label="退化类型到滤波器选择的决策树示意">
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="300" y="15" width="160" height="46" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="43" fill="var(--ink)" text-anchor="middle" font-weight="700">退化类型判断</text>
                  <line x1="380" y1="61" x2="380" y2="86" stroke="var(--ink-2)" stroke-width="1.6"/>
                  <line x1="160" y1="86" x2="600" y2="86" stroke="var(--ink-2)" stroke-width="1.6"/>
                  <line x1="160" y1="86" x2="160" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr3)"/>
                  <line x1="320" y1="86" x2="320" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr3)"/>
                  <line x1="480" y1="86" x2="480" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr3)"/>
                  <line x1="620" y1="86" x2="620" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#dip5-arr3)"/>
                  <rect x="60" y="110" width="200" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="160" y="136" fill="var(--ink)" text-anchor="middle">高斯 / 均匀随机</text>
                  <text x="160" y="158" fill="var(--ink-2)" text-anchor="middle">算术 / 几何 / 谐波均值</text>
                  <rect x="250" y="110" width="140" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="320" y="136" fill="var(--ink)" text-anchor="middle">脉冲椒盐</text>
                  <text x="320" y="158" fill="var(--ink-2)" text-anchor="middle">中值 / 最大最小</text>
                  <rect x="410" y="110" width="140" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="480" y="136" fill="var(--ink)" text-anchor="middle">混合噪声</text>
                  <text x="480" y="158" fill="var(--ink-2)" text-anchor="middle">阿尔法 / 自适应中值</text>
                  <rect x="560" y="110" width="120" height="60" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="620" y="136" fill="var(--ink)" text-anchor="middle">周期干扰</text>
                  <text x="620" y="158" fill="var(--ink-2)" text-anchor="middle">带阻 / 陷波</text>
                  <line x1="160" y1="170" x2="160" y2="210" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="320" y1="170" x2="320" y2="210" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="480" y1="170" x2="480" y2="210" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="620" y1="170" x2="620" y2="210" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="80" y="210" width="160" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="160" y="240" fill="var(--ink-2)" text-anchor="middle">连续起伏被平均抵消</text>
                  <rect x="250" y="210" width="140" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="320" y="240" fill="var(--ink-2)" text-anchor="middle">极值不进中位数</text>
                  <rect x="410" y="210" width="140" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="480" y="240" fill="var(--ink-2)" text-anchor="middle">按局部统计自适应</text>
                  <rect x="560" y="210" width="120" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="620" y="240" fill="var(--ink-2)" text-anchor="middle">抑制频谱亮点</text>
                  <defs><marker id="dip5-arr3" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="var(--ink-2)"/></marker></defs>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-19 复原滤波器选型决策树：先判噪声类型，再在均值族、顺序统计、自适应与频域方法之间选择（依本讲内容整理）。</p>
            </figure>

            <h3>二、自测与思考题（附参考答案）</h3>
            <div class="src-block src-ai">
            <ol>
              <li><strong>写出退化模型的空间域与频率域形式，并说明 h 与 n 分别代表什么。</strong><br>参考答案：空间域 <code>g(x, y) = h(x, y) * f(x, y) + n(x, y)</code>；频域 <code>G(u, v) = H(u, v)·F(u, v) + N(u, v)</code>。h（H）是退化函数/点扩散函数，描述模糊或失真系统；n（N）是加性噪声。</li>
              <li><strong>椒盐噪声为什么不适合算术均值滤波？中值滤波为什么相对保边？</strong><br>参考答案：椒盐噪声只在少数像素上取极大/极小值，均值会把极值按比例分摊到邻域，形成灰斑；中值取排序后中部的灰度，极端值排在头尾、不进入中位数，因此单个极值不会拉偏输出，相同尺寸下引起的模糊比均值小。</li>
              <li><strong>逆谐波均值的 Q 取正、取负分别去除哪种脉冲噪声？Q=0、Q=−1 分别退化成什么滤波器？</strong><br>参考答案：Q&gt;0 去除胡椒（暗）噪声，Q&lt;0 去除盐（亮）噪声；Q=0 退化为算术均值滤波器，Q=−1 退化为谐波均值滤波器。</li>
              <li><strong>自适应中值滤波的 A、B 两层分别判断什么？窗口扩到 S<sub>max</sub> 仍不满足 A 层条件时怎么办？</strong><br>参考答案：A 层判断 z<sub>min</sub> &lt; z<sub>med</sub> &lt; z<sub>max</sub>，确认中值本身不是脉冲；B 层判断 z<sub>min</sub> &lt; z<sub>xy</sub> &lt; z<sub>max</sub>，确认当前像素不是脉冲。若窗口已到 S<sub>max</sub> 仍不满足 A 层，输出当前 z<sub>med</sub> 并结束，不再进入 B 层。</li>
              <li><strong>带阻滤波与陷波滤波有什么区别？处理周期噪声时为什么要保留直流分量？</strong><br>参考答案：带阻抑制某个环形频带（中心半径 D<sub>0</sub>、带宽 W），陷波抑制关于原点成对的若干个小邻域（特定频率点）。直流分量对应图像整体亮度，陷波/带阻若误伤原点附近频率，整体亮度会变暗；u<sub>0</sub>=v<sub>0</sub>=0 时陷波带阻退化为高通。</li>
            </ol>
            </div>

            <h3>三、本讲应掌握的基本功</h3>
            <div class="src-block src-ai">
            <ul>
              <li>能写出退化模型的空间域与频域形式，说清 h（退化函数/点扩散函数）与 n（加性噪声）各自的作用，以及「线性、位置不变」假设的边界。</li>
              <li>能对照六类噪声的 PDF 说出形态差别：高斯对称钟形、瑞利与伽马右偏、指数单调衰减、均匀为矩形、脉冲为两端尖峰，并知道各自典型来源。</li>
              <li>能对给定 3×3 邻域手算算术均值、中值、最大值、最小值与中点，判断极值点对各统计量的影响；记得几何均值、谐波均值与 Q&lt;0 逆谐波要求灰度大于 0。</li>
              <li>能复述自适应中值的两层判断与终止分支，说明固定中值只在低密度脉冲（经验 p<sub>a</sub>, p<sub>b</sub> &lt; 0.2）下可靠，以及自适应方法保细节只是倾向而非保证。</li>
              <li>能区分带阻（环形频带）与陷波（成对阻止域），说明周期噪声在频谱上的表现，以及直流分量不能被误伤的原因。</li>
            </ul>
            </div>
            <p class="src-ai">复习时建议把课件第 133、141、148、153、159 页的实验图重新看一遍：先不看结论，根据噪声类型猜哪一种滤波器更合适，再对照图中结果验证自己的判断。公式不必死背，但每个滤波器的输入统计量、适用噪声与局限要能说出来；遇到混合噪声或模糊加噪声的情形，先判断主导退化，再选工具，而不是先套一个平滑模板。</p>

            <h3>四、延伸阅读与动手练习</h3>
            <ul>
              <li>阅读维基百科 <a href="https://en.wikipedia.org/wiki/Median_filter">Median filter</a> 词条，理解中值滤波的排序原理与边界处理；再结合 <a href="https://en.wikipedia.org/wiki/Noise_reduction">Noise reduction</a> 对比不同降噪策略的适用场景。</li>
              <li>查阅 <a href="https://scikit-image.org/docs/stable/api/skimage.filters.html">scikit-image filters 文档</a> 与 <a href="https://scikit-image.org/docs/stable/api/skimage.restoration.html">skimage.restoration 文档</a>，找到中值滤波、逆谐波/维纳复原对应的接口，在一幅带噪测试图上观察窗口尺寸与噪声密度的影响。</li>
              <li>动手练习：对同一幅图像分别叠加高斯噪声与椒盐噪声，比较算术均值、几何均值、中值、阿尔法均值在不同窗口下的输出与模糊程度；再构造一组正弦周期条纹，观察带阻/陷波前后频谱亮点与画面条纹的变化。</li>
              <li>延伸专题：阅读 <a href="https://en.wikipedia.org/wiki/Wiener_deconvolution">Wiener deconvolution</a> 词条，了解模糊与噪声同时存在时，维纳滤波如何在最小均方误差意义下平衡复原与抑噪。</li>
            </ul>

            <p>下一讲进入图像编码/压缩：把图像从「像素表示」变成「码流表示」，用冗余、预测和变换解释 JPEG 的工作原理。</p>`,
        },
      ],
    },
  ],
};

export default ch9;
