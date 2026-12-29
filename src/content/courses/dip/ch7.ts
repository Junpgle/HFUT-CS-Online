/* 第 7 讲 二维傅里叶变换 —— 主体依据樊春晓《数字图像处理及应用》第七章（pdf1 第 3–40 页）整理；FFT、Parseval 为标准补充 */
import type { GenChapter } from '../types';
import { DIP_FIG } from './figures';

const ch7: GenChapter = {
  id: 'deck7',
  no: '第7讲',
  title: '二维傅里叶变换',
  subtitle: '从一维 DFT 到二维 DFT · 频谱与相位 · 平移/旋转/卷积性质 · FFT',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《数字图像处理及应用 第七至九章》第七章，PDF 第 3–40 页；FFT 与 Parseval 定理为标准补充。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>傅里叶变换把图像从空间域换到频率域：空间域的灰度变化被分解成不同频率的正弦、余弦复指数分量。低频对应缓慢变化的整体亮度与大块区域，高频对应边缘、纹理、噪声和细节。本讲先从一维 DFT 建立定义、频谱与手算方法，再推广到二维 DFT，讨论频谱中心化、幅度与相位、可分性、平移与旋转、卷积与相关定理，最后介绍快速傅里叶变换（FFT）。这些内容是第 8 讲频域增强与第 9 讲复原的共同数学基础；第 6 讲压缩中的 DCT 变换编码与 DFT 同属正交变换，其能量集中特性同样以本讲的变换域观点来理解。</p>',
  toc: [
    { id: 'sec-dip7-1d', text: '7.1 一维傅里叶变换', level: 2 },
    { id: 'sec-dip7-2d', text: '7.2 二维离散傅里叶变换', level: 2 },
    { id: 'sec-dip7-spectrum', text: '7.3 频谱、相位与中心化', level: 2 },
    { id: 'sec-dip7-props', text: '7.4 二维 DFT 的性质', level: 2 },
    { id: 'sec-dip7-fft', text: '7.5 快速傅里叶变换', level: 2 },
    { id: 'sec-dip7-summary', text: '7.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip7-1d',
      heading: '7.1 一维傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件（樊春晓《数字图像处理及应用》第七章，PDF1 第 3–40 页）；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。FFT 与 Parseval 定理属于标准工程补充，不是第七章原文。</p></div>

            <h3>为什么要在频率域研究图像</h3>
            <p>课件开篇先回答「为什么要把图像搬到频率域」（原课件第 4 页）。空间域里直接描述灰度变化往往比较困难：一条边缘的走向、一片周期性纹理、颗粒状噪声，在像素阵列上只能逐点观察；而频率域把这些变化按「振荡快慢」分组后，谁是平滑背景、谁是尖锐细节、谁是周期干扰，一眼就能分辨。具体来说，在频率域做图像处理有四点便利：</p>
            <ul>
              <li><strong>频率成分与图像外表有明确对应关系</strong>：低频对应大面积灰度、缓慢过渡；高频对应边缘、线条、纹理和噪声。</li>
              <li><strong>一些空域表述困难的任务，频域变得直观</strong>：例如要压掉规则条纹干扰、突出水平方向线条，在频域只需选通或阻挡相应区域。</li>
              <li><strong>频域滤波可以解释空域滤波的性质</strong>：同一个滤波操作，在频域看就是对不同频率分量加权，容易判断它会保留什么、削掉什么。</li>
              <li><strong>可以先在频域试验，再回到空域实施</strong>：在频率域指定滤波器、做反变换观察结果，必要时把得到的核作为空域滤波器的设计指导；工程上一旦滤波方案选定，最终通常仍在空域实现。</li>
            </ul>

            <h3>连续傅里叶变换与一维 DFT</h3>
            <p>先看单变量连续函数 f(x) 的傅里叶变换（原课件第 5 页）。连续傅里叶变换 F(u) 与其反变换定义为：</p>
            <div class="formula"><code>F(u) = ∫<sub>−∞</sub><sup>∞</sup> f(x) e<sup>−j2πux</sup> dx</code>　，　<code>f(x) = ∫<sub>−∞</sub><sup>∞</sup> F(u) e<sup>j2πux</sup> du</code></div>
            <p>其中 u 是频率变量，j 为虚数单位。变换的含义是：f(x) 可以被分解为一系列不同频率的复指数 e<sup>j2πux</sup> 的叠加，F(u) 给出每个频率分量的权重。</p>
            <p>数字图像只能处理离散采样。设单变量离散序列 f(x)，x = 0, 1, …, M−1，其离散傅里叶变换（DFT）及反变换（原课件第 6 页）为：</p>
            <div class="formula"><code>F(u) = (1/M) Σ<sub>x=0</sub><sup>M−1</sup> f(x) e<sup>−j2πux/M</sup></code>，u = 0, 1, …, M−1</div>
            <div class="formula"><code>f(x) = Σ<sub>u=0</sub><sup>M−1</sup> F(u) e<sup>j2πux/M</sup></code>，x = 0, 1, …, M−1</div>
            <p>本讲约定<strong>正变换带 1/M（二维时为 1/MN）、反变换不带归一化因子</strong>；这条约定会一直延续到二维定义，后面讨论 F(0,0) 与卷积定理时都要保持一致。</p>
            <p>利用欧拉公式 e<sup>jθ</sup> = cos θ + j sin θ（原课件第 7 页），复指数可以展开成实部与虚部：</p>
            <div class="formula"><code>e<sup>−j2πux/M</sup> = cos(2πux/M) − j sin(2πux/M)</code></div>
            <p>因此 DFT 实际上是在序列与一组长度为 M 的正、余弦基之间做内积：实部统计序列与各余弦基的相关程度，虚部统计与正弦基的相关程度。</p>

            <h3>幅度谱、相位谱与离散采样</h3>
            <p>DFT 结果 F(u) 一般是复数，写成极坐标形式（原课件第 8 页）：<code>F(u) = |F(u)| e<sup>−jφ(u)</sup></code>。设 R(u)、I(u) 分别为 F(u) 的实部和虚部，则：</p>
            <ul>
              <li><strong>幅度谱（频率谱）</strong>：<code>|F(u)| = √(R(u)² + I(u)²)</code>，表示该频率分量的强弱；</li>
              <li><strong>相位谱</strong>：<code>φ(u) = arctan[I(u)/R(u)]</code>，表示各分量在空间中的相位（位置）关系。</li>
            </ul>
            <p>课件第 9 页还说明了离散化口径：空域样本记为 f(x) = f(x + x·Δx)，x = 0, 1, …, M−1；频域样本记为 F(u) = F(u·Δu)，u = 0, 1, …, M−1。也就是说，DFT 输出的 M 个频率点只是连续频谱上的一个采样网格，并不是频率的全部取值。</p>

            <div class="src-block src-ai">
            <h3>手算例子：四点序列的 DFT</h3>
            <p>取长度 N = 4 的序列 f(x) = [1, 0, 1, 0]，按 F(u) = (1/4) Σ f(x) e<sup>−j2πux/4</sup> 逐点计算：</p>
            <ul>
              <li>u = 0：e<sup>0</sup> = 1，F(0) = (1/4)(1 + 0 + 1 + 0) = 0.5；</li>
              <li>u = 1：x = 2 项为 e<sup>−jπ</sup> = −1，F(1) = (1/4)(1 − 1) = 0；</li>
              <li>u = 2：x = 2 项为 e<sup>−j2π</sup> = 1，F(2) = (1/4)(1 + 1) = 0.5；</li>
              <li>u = 3：x = 2 项为 e<sup>−j3π</sup> = −1，F(3) = (1/4)(1 − 1) = 0。</li>
            </ul>
            <p>即 F = [0.5, 0, 0.5, 0]，幅度谱为 |F| = [0.5, 0, 0.5, 0]。反变换验证：x = 0 处 0.5 + 0.5 = 1，x = 1 处 0.5 + 0.5·e<sup>jπ</sup> = 0，与原序列一致。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="四点序列 DFT 幅度谱示意：u=0 与 u=2 各有高度 0.5 的谱线，u=1、u=3 为零">
                <text x="380" y="28" text-anchor="middle" font-size="15" fill="var(--ink)">四点序列 [1, 0, 1, 0] 的 DFT 幅度谱</text>
                <line x1="90" y1="200" x2="700" y2="200" stroke="var(--ink-2)" stroke-width="1.4"/>
                <rect x="120" y="80" width="70" height="120" fill="var(--deck-accent)"/>
                <rect x="290" y="196" width="70" height="4" fill="var(--ink-2)"/>
                <rect x="460" y="80" width="70" height="120" fill="var(--deck-accent)"/>
                <rect x="630" y="196" width="70" height="4" fill="var(--ink-2)"/>
                <text x="155" y="70" text-anchor="middle" font-size="13" fill="var(--ink)">0.5</text>
                <text x="325" y="186" text-anchor="middle" font-size="13" fill="var(--ink-2)">0</text>
                <text x="495" y="70" text-anchor="middle" font-size="13" fill="var(--ink)">0.5</text>
                <text x="665" y="186" text-anchor="middle" font-size="13" fill="var(--ink-2)">0</text>
                <text x="155" y="222" text-anchor="middle" font-size="13" fill="var(--ink)">u = 0（直流）</text>
                <text x="325" y="222" text-anchor="middle" font-size="13" fill="var(--ink)">u = 1</text>
                <text x="495" y="222" text-anchor="middle" font-size="13" fill="var(--ink)">u = 2（最高频）</text>
                <text x="665" y="222" text-anchor="middle" font-size="13" fill="var(--ink)">u = 3</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-1 四点序列 DFT 幅度谱：u = 0 为直流分量，u = 2 为 N/2 处的最高频率（依课件定义重绘）。</p>
            </figure>
            </div>

            <h3>频率序号：正频率、负频率与共轭对</h3>
            <p>DFT 的频率序号取 u = 0, 1, …, N−1，理解时要注意三条口径：</p>
            <ul>
              <li><strong>共轭对</strong>：对实序列，F(u) 与 F(N−u) 互为共轭，即 F(N−u) = F*(u)；二者幅度相同、相位相反。</li>
              <li><strong>实际振荡周期数</strong>：序号 u 在一个周期内对应的重复次数为 min(u, N−u)。u = 0 是直流（不振荡）；u = N/2（N 为偶数）处频率最高，对应每两个采样翻转一次。</li>
              <li><strong>负频率</strong>：序号 u &gt; N/2 并不代表「比最高频更快」，而是等价于负频率 u − N。例如 N = 4 时 u = 3 对应 −1 个周期。因此「u 越大振荡越快」只在 0 ≤ u ≤ N/2 这半段成立。</li>
            </ul>
            <p class="quiz-note src-ai">勘误与辨析：旧稿曾笼统写「u 越大振荡越快」，该说法对 u &gt; N/2 不成立。DFT 把有限长序列看成周期延拓，频谱本身也是周期的；序号 u 与 N−u 是同一实信号的一对共轭频率分量，真正的频率高低要按 min(u, N−u) 判断。</p>
            <p>再区分两种频率口径：<strong>归一化数字频率</strong>为 u/N（单位：周期/采样），只与序号和长度有关；若相邻采样的物理间距为 Δx，则<strong>物理频率</strong>为 u/(N·Δx)（单位：周期/长度）。前者是算法处理的对象，后者才对应真实场景中的空间频率。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>一维 DFT 正变换带 1/M、反变换无归一化因子，把序列分解为长度 M 的正、余弦复指数基。</li>
              <li>幅度谱 |F(u)| = √(R² + I²) 描述分量强弱，相位谱 φ(u) = arctan(I/R) 描述分量位置。</li>
              <li>u 与 N−u 共轭配对，实际周期数为 min(u, N−u)；u &gt; N/2 对应负频率 u − N。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip7-2d',
      heading: '7.2 二维离散傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>二维变换的直觉：图像是方向不同的条纹叠加</h3>
            <p>一维信号沿一条轴振荡，二维图像则在平面上沿各个方向变化。课件第 11 页给出的直观图像是：一张建筑照片可以分解为竖直条纹、水平条纹、斜向条纹等一组方向、疏密不同的光栅（grating）的加权叠加；第 12 页进一步对比了一维与二维傅里叶投影——一维曲线分解为不同频率的正弦波，二维图像分解为多个倾角不同的平面波（planar wave）；第 13 页则用一个小方块演示了频谱分区：暗背景中央一个小亮方块做傅里叶变换后，频谱中心区域对应低频空间频率、四周散落高频空间频率；分别选取中心附近与外围区域做反变换，重建出的条纹在方向和疏密上各不相同。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/image-grating-decomposition.png" alt="一张建筑照片被分解为竖直、水平、斜向等方向条纹的加权叠加" loading="lazy">
              <p class="fig-cap">图 7-2 二维图像分解为不同方向、疏密的光栅条纹叠加（原课件《数字图像处理及应用》第七章 第 11 页，局部）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/planar-wave-projection.png" alt="一维曲线分解为正弦波，二维图像分解为多个倾角不同的平面波" loading="lazy">
              <p class="fig-cap">图 7-3 一维与二维傅里叶投影：二维图像由多个倾角不同的平面波叠加而成（原课件《数字图像处理及应用》第七章 第 12 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/block-spectrum-stripe-demo.png" alt="小方块经 FT 后频谱中心为低频、四周为高频，选取不同频区反变换得到方向与疏密不同的条纹" loading="lazy">
              <p class="fig-cap">图 7-13 小方块频谱与低/高频反变换演示：中心低频区、四周高频区分别选取后做 iFT，得到不同方向、疏密的条纹（原课件《数字图像处理及应用》第七章 第 13 页，局部）。</p>
            </figure>
            <p class="src-ai">读图要点：小方块本身是一个局部亮斑，空域里没有明显周期方向，因此频谱在中心直流附近集中、四周向各方向散射；频谱上一个位置对应平面波的一个方向与疏密——中心附近的低频分量反变换出粗疏条纹，外围高频分量反变换出细密条纹，斜向频点则反变换出斜条纹。这张图把「频谱位置 ↔ 条纹方向与疏密」的对应关系直观地摆在一起，是后面读真实图像频谱的基础。</p>

            <h3>连续二维傅里叶变换</h3>
            <p>对二维连续函数 f(x, y)，傅里叶变换 F(u, v) 与反变换（原课件第 14 页）为：</p>
            <div class="formula"><code>F(u, v) = ∫∫ f(x, y) e<sup>−j2π(ux + vy)</sup> dx dy</code></div>
            <div class="formula"><code>f(x, y) = ∫∫ F(u, v) e<sup>j2π(ux + vy)</sup> du dv</code></div>
            <p>u、v 分别是沿 x、y 方向的频率变量，x、y 是空间（图像）变量。二维基函数 e<sup>j2π(ux + vy)</sup> 是一组在平面上沿 (u, v) 方向传播的复指数平面波：等相位线垂直于频率向量 (u, v)，条纹疏密由 √(u² + v²) 决定，条纹方向由 u、v 的比值决定。把所有方向、所有疏密的平面波按 F(u, v) 的权重叠加，就重建出原图像；这正是课件第 11～13 页光栅、平面波与低/高频分解的数学表达。</p>
            <p>与一维对照：连续变换在整个平面上积分，数字图像只在 M × N 个采样点上求和；连续频率 u、v 可取任意实数，DFT 输出的却是 M × N 个离散频点。两个方向的频率序号相互独立，u 描述行方向变化、v 描述列方向变化，频谱图上一点 (u, v) 对应空间中一个特定方向与疏密的条纹分量。</p>

            <h3>二维 DFT 定义与归一化约定</h3>
            <p>对尺寸为 M × N 的数字图像 f(x, y)，二维 DFT 及反变换（原课件第 15 页）定义为：</p>
            <div class="formula"><code>F(u, v) = (1/MN) Σ<sub>x=0</sub><sup>M−1</sup> Σ<sub>y=0</sub><sup>N−1</sup> f(x, y) e<sup>−j2π(ux/M + vy/N)</sup></code></div>
            <div class="formula"><code>f(x, y) = Σ<sub>u=0</sub><sup>M−1</sup> Σ<sub>v=0</sub><sup>N−1</sup> F(u, v) e<sup>j2π(ux/M + vy/N)</sup></code></div>
            <p>取值范围：u = 0, 1, …, M−1，v = 0, 1, …, N−1；x、y 分别为行、列空间坐标。本讲与一维一致：<strong>正变换带 1/MN，反变换不带因子</strong>。符号上，f 是空域灰度阵列，F 是频域复阵列，R(u, v)、I(u, v) 分别为其实部、虚部。</p>
            <p>二维极坐标表示（原课件第 16 页）与一维类似：<code>F(u, v) = |F(u, v)| e<sup>−jφ(u,v)</sup></code>，幅度谱与相位谱分别为 |F(u, v)| = √(R² + I²)、φ(u, v) = arctan[I(u, v)/R(u, v)]。</p>

            <div class="src-block src-ai">
            <h3>手算例子：2 × 2 图像的 DFT</h3>
            <p>设 M = N = 2，图像 f = [[1, 0], [0, 1]]，即对角两点为 1。按 F(u, v) = (1/4) ΣΣ f(x, y) e<sup>−jπ(ux + vy)</sup> 计算：</p>
            <ul>
              <li>F(0, 0) = (1/4)(1 + 1) = 0.5；</li>
              <li>F(0, 1) = (1/4)[1·e<sup>0</sup> + 1·e<sup>−jπ</sup>] = (1/4)(1 − 1) = 0；</li>
              <li>F(1, 0) = 0；</li>
              <li>F(1, 1) = (1/4)[1 + 1·e<sup>−j2π</sup>] = 0.5。</li>
            </ul>
            <p>即直流点 F(0, 0) 与对角点 F(1, 1) 各为 0.5，其余为 0。反变换回代：(0, 0) 处 0.5 + 0.5 = 1，(1, 0) 处 0.5 + 0.5·e<sup>jπ</sup> = 0，重建出两点 1、其余 0 的原图，验证定义自洽。</p>
            </div>

            <h3>矩阵形式与可分离性</h3>
            <p>二维 DFT 可以写成矩阵形式。记 M 点复指数矩阵 W<sub>M</sub>[x, u] = e<sup>−j2πux/M</sup>，N 点矩阵 W<sub>N</sub>[y, v] = e<sup>−j2πvy/N</sup>，则：</p>
            <div class="formula"><code>F = (1/MN) · W<sub>M</sub> · f · W<sub>N</sub><sup>T</sup></code></div>
            <p class="quiz-note src-ai">勘误与辨析：矩阵式中的 1/MN 必须与求和定义一致。若 W 矩阵本身不带 1/M、1/N 因子，整体缩放就是 1/MN；写成 F = W<sub>M</sub> f W<sub>N</sub><sup>T</sup> 而省略 1/MN，结果会比正确定义大 MN 倍。教材中另一种常见约定是把 1/M 拆进 W<sub>M</sub>、1/N 拆进 W<sub>N</sub>，此时矩阵外不再写 1/MN，两种写法等价。</p>
            <p>基函数可分离：<code>e<sup>−j2π(ux/M + vy/N)</sup> = e<sup>−j2πux/M</sup> · e<sup>−j2πvy/N</sup></code>。因此二维变换可以拆成两次一维变换：先沿图像每一行做一维 DFT，得到中间阵列 F(x, v)；再沿中间阵列的每一列做一维 DFT，得到 F(u, v)。行、列顺序可以互换，反变换也按同样的可分离过程计算（详细流程见 7.4 节）。矩阵视角下，W<sub>M</sub> 是 M × M 方阵、W<sub>N</sub> 是 N × N 方阵，f 是 M × N 灰度阵列，两次矩阵乘法分别作用在行方向与列方向，与「先行后列」的一维分解一一对应。</p>
            <p>频域坐标同样要区分数字频率与物理频率：u/M、v/N 是归一化数字频率（周期/采样）；若行、列采样间距分别为 Δx、Δy，则物理频率为 u/(M·Δx)、v/(N·Δy)。课件以数字序号 u、v 为主要变量，读图时默认归一化口径。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 270" role="img" aria-label="二维 DFT 行列分解流程：f(x,y) 经行一维 DFT 得 F(x,v)，再经列一维 DFT 得 F(u,v)">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">二维 DFT 的行列可分离分解</text>
                <rect x="60" y="80" width="150" height="110" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="135" y="138" text-anchor="middle" font-size="14" fill="var(--ink)">f(x, y) 图像阵列</text>
                <line x1="210" y1="135" x2="285" y2="135" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <path d="M285 135 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <text x="247" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">行 1-D DFT</text>
                <rect x="290" y="80" width="150" height="110" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="365" y="130" text-anchor="middle" font-size="14" fill="var(--ink)">F(x, v)</text>
                <text x="365" y="150" text-anchor="middle" font-size="12" fill="var(--ink-2)">中间阵列</text>
                <line x1="440" y1="135" x2="515" y2="135" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <path d="M515 135 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <text x="477" y="118" text-anchor="middle" font-size="12" fill="var(--ink-2)">列 1-D DFT</text>
                <rect x="520" y="80" width="150" height="110" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="595" y="130" text-anchor="middle" font-size="14" fill="var(--ink)">F(u, v)</text>
                <text x="595" y="150" text-anchor="middle" font-size="12" fill="var(--ink-2)">频谱阵列</text>
                <text x="135" y="220" text-anchor="middle" font-size="12" fill="var(--ink-2)">空域像素</text>
                <text x="365" y="220" text-anchor="middle" font-size="12" fill="var(--ink-2)">先做各行</text>
                <text x="595" y="220" text-anchor="middle" font-size="12" fill="var(--ink-2)">再做各列</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-4 二维 DFT 的行列分解：先对每行做一维变换，再对每列做一维变换（依课件可分离性重绘）。</p>
            </figure>

            <p>对实图像，频谱具有共轭对称性：<code>F(−u, −v) = F*(u, v)</code>，因此幅度谱关于原点偶对称、相位谱奇对称（原课件第 19、28 页）。这一性质在 7.3 节结合频谱图详细讨论。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>二维 DFT 正变换带 1/MN、反变换无因子；u、v 为两个方向的频率变量。</li>
              <li>矩阵形式 F = (1/MN) W<sub>M</sub> f W<sub>N</sub><sup>T</sup>，缩放因子必须与求和定义一致。</li>
              <li>基函数可分离，二维变换 = 行一维变换 + 列一维变换，顺序可互换。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip7-spectrum',
      heading: '7.3 频谱、相位与中心化',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>幅度谱、功率谱与相位谱</h3>
            <p>二维 DFT 结果 F(u, v) 为复数，其极坐标表示与一维一致：幅度谱 |F(u, v)| = √(R(u, v)² + I(u, v)²)，相位谱 φ(u, v) = arctan[I/R]。课件第 17 页还定义了<strong>功率谱（能量谱）</strong>：</p>
            <div class="formula"><code>P(u, v) = |F(u, v)|² = R(u, v)² + I(u, v)²</code></div>
            <p class="quiz-note src-ai">勘误与辨析：幅度谱是 |F(u, v)|，功率谱（能量/功率分布）是 |F(u, v)|²，二者不要混为一谈。课件与后续 Parseval 定理中按能量求和时，使用的都是 |F|²，而不是 |F|。</p>
            <ul>
              <li><strong>幅度谱</strong>反映各频率分量的强弱：低频能量集中，说明图像整体平滑、大块灰度占主导；高频分量强，通常意味着边缘、纹理、细线条或噪声较多。</li>
              <li><strong>相位谱</strong>反映各分量在空间中的位置关系：同一组幅度、不同相位拼出的图像轮廓位置完全不同。只保留幅度重建图像会丢失大部分结构；保留相位、只改幅度，往往仍能认出主要轮廓。</li>
            </ul>
            <p class="src-ai">一个直观的对照实验：取两张不同图像的频谱，交换二者的相位后反变换，重建结果的轮廓与位置主要由相位决定，亮度与纹理强弱则由幅度贡献。因此「频谱图上亮不亮」只说明分量强弱，不说明边缘落在画面哪里；做图像配准、位移估计时，相位信息往往比幅度更关键。</p>

            <h3>直流分量 F(0, 0)：平均灰度</h3>
            <p>把 u = v = 0 代入正变换定义，此时复指数为 1（原课件第 18、34、35 页）：</p>
            <div class="formula"><code>F(0, 0) = (1/MN) Σ<sub>x=0</sub><sup>M−1</sup> Σ<sub>y=0</sub><sup>N−1</sup> f(x, y)</code></div>
            <p>也就是说，在<strong>正变换带 1/MN、反变换无因子</strong>的本讲约定下，F(0, 0) 等于整幅图像的平均灰度级。</p>
            <p class="quiz-note src-ai">勘误与辨析：旧稿曾写「F(0, 0) 等于平均灰度乘以 MN」，那是采用<strong>无归一化正变换</strong>（正变换不带 1/MN）时的口径。本讲课件正变换带 1/MN，因此 F(0, 0) 直接就是平均灰度；两套约定不能混用。若换用无归一化正变换，反变换才需要带 1/MN，此时直流分量为平均灰度 × MN。</p>

            <h3>共轭对称性与频谱对称</h3>
            <p>若 f(x, y) 是实函数，其傅里叶变换满足（原课件第 19、28 页）：</p>
            <div class="formula"><code>F(−u, −v) = F*(u, v)</code>，幅度 <code>|F(u, v)| = |F(−u, −v)|</code></div>
            <p>即实部关于原点偶对称、虚部奇对称，幅度谱偶对称、相位谱奇对称。课件第 29、31 页给出了两组频谱实例，下面对照原图逐条读图。</p>

            <div class="src-block src-ai">
            <h3>课件举例：周期性与共轭对称性的频谱对照（第 29、31 页）</h3>
            <p>第 29 页图（对应 Gonzalez 教材 FIGURE 4.34）先从一维讲起：一维 F(u) 的周期长度为 M，频谱关于原点对称。图中两幅一维曲线分别是：(a) 半周期频谱背靠背排在区间 [0, M−1] 内——主峰落在原点，两侧旁瓣沿 u 轴依次重复，区间左端标注 −M/2、右端标注 M−1 与 −M；(b) 把频谱整体平移后，同一个区间内显示出一个完整周期，主峰与旁瓣沿 0、M/2、M−1 排列。两幅曲线说明的是同一件事：DFT 频谱按 M 周期延拓，半周期背靠背拼接与平移后全周期，描述的是周期谱的两种排版方式。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/oned-periodic-spectrum-graphs.png" alt="一维半周期背靠背频谱与平移后的全周期频谱对照" loading="lazy">
              <p class="fig-cap">图 7-14 一维 F(u) 的周期为 M：左为半周期频谱背靠背排在 [0, M−1]，右为平移后同一区间内的完整周期（原课件《数字图像处理及应用》第七章 第 29 页，局部）。</p>
            </figure>
            <p>同页下排把这一性质推广到二维：(c) 是一幅二维图像直接计算得到的傅里叶频谱，低频分量落在阵列四个角上；(d) 是中心化后的频谱，低频集中到画面中心。两幅二维谱与上面两幅一维曲线具有相同的「背靠背、周期重复」结构，只是从一维曲线扩展成了二维阵列。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/spectrum-before-after-centering.png" alt="二维图像频谱中心化前后对照：低频从四角移到中心" loading="lazy">
              <p class="fig-cap">图 7-5 一幅二维图像的傅里叶频谱（左，未中心化）与中心化后的频谱（右），可见低频由四角集中到中心（原课件《数字图像处理及应用》第七章 第 29 页，局部）。</p>
            </figure>
            <p>第 31 页进一步标出四象限的共轭对应：未中心化频谱的四角编号为 1、2、3、4，红箭头沿对角连接——位置 1 与位置 3 互为共轭，位置 2 与位置 4 互为共轭；右半张中心化频谱把象限对调到画面中心四周，角标仍为 3、4 在上、2、1 在下。读图时沿过原点的对角线找镜像位置，即可由一个频点的幅度与相位推出其共轭点：幅度相同，相位反号。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/quadrant-conjugate-spectrum.png" alt="四个象限关于中心两两共轭对称的频谱实例，1 对 3、2 对 4" loading="lazy">
              <p class="fig-cap">图 7-6 频谱四象限共轭对称实例：对角象限 1↔3、2↔4 互为共轭位置（原课件《数字图像处理及应用》第七章 第 31 页）。</p>
            </figure>
            </div>

            <h3>频谱中心化：把直流搬到画面中心</h3>
            <p>直接计算出的 DFT，低频分量位于频谱阵列的四个角，高频在中心，与「中心低频、四周高频」的看图习惯相反。利用平移性质，对空域图像乘以 (−1)<sup>x+y</sup> 再做变换（原课件第 17、23 页）：</p>
            <div class="formula"><code>𝓕[ f(x, y) · (−1)<sup>x+y</sup> ] = F(u − M/2, v − N/2)</code></div>
            <p>这等价于把频谱整体循环平移 (M/2, N/2)，使直流分量落到 M × N 区域的几何中心。工程上也常在变换后用 fftshift 做同样的象限对调。</p>
            <p class="quiz-note src-ai">勘误与辨析：乘 (−1)<sup>x+y</sup> 等价于整数频点平移 (M/2, N/2)，<strong>只在 M、N 均为偶数时严格成立</strong>；图像尺寸为奇数时，M/2、N/2 不是整数，不存在对应的整数频点，此时应直接使用 fftshift / ifftshift 按整数循环移位重排象限，不要硬套半像素平移。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="中心化前后频谱对照：左图亮点在四角，右图亮点在中心，中间箭头表示 fftshift">
                <text x="190" y="30" text-anchor="middle" font-size="14" fill="var(--ink)">中心化前（直接 DFT）</text>
                <g stroke="var(--ink-2)" stroke-width="1.2">
                  <rect x="80" y="60" width="220" height="160" fill="var(--panel-2)"/>
                  <line x1="135" y1="60" x2="135" y2="220"/><line x1="190" y1="60" x2="190" y2="220"/><line x1="245" y1="60" x2="245" y2="220"/>
                  <line x1="80" y1="100" x2="300" y2="100"/><line x1="80" y1="140" x2="300" y2="140"/><line x1="80" y1="180" x2="300" y2="180"/>
                </g>
                <circle cx="92" cy="72" r="12" fill="var(--deck-accent)"/><circle cx="288" cy="72" r="12" fill="var(--deck-accent)"/>
                <circle cx="92" cy="208" r="12" fill="var(--deck-accent)"/><circle cx="288" cy="208" r="12" fill="var(--deck-accent)"/>
                <line x1="330" y1="140" x2="430" y2="140" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <path d="M430 140 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <text x="380" y="122" text-anchor="middle" font-size="12" fill="var(--ink-2)">fftshift</text>
                <text x="380" y="162" text-anchor="middle" font-size="12" fill="var(--ink-2)">或乘 (−1) 的 x+y 次幂</text>
                <text x="570" y="30" text-anchor="middle" font-size="14" fill="var(--ink)">中心化后</text>
                <g stroke="var(--ink-2)" stroke-width="1.2">
                  <rect x="460" y="60" width="220" height="160" fill="var(--panel-2)"/>
                  <line x1="515" y1="60" x2="515" y2="220"/><line x1="570" y1="60" x2="570" y2="220"/><line x1="625" y1="60" x2="625" y2="220"/>
                  <line x1="460" y1="100" x2="680" y2="100"/><line x1="460" y1="140" x2="680" y2="140"/><line x1="460" y1="180" x2="680" y2="180"/>
                </g>
                <circle cx="570" cy="140" r="16" fill="var(--deck-accent)"/>
                <text x="190" y="248" text-anchor="middle" font-size="12" fill="var(--ink-2)">直流分量位于四角</text>
                <text x="570" y="248" text-anchor="middle" font-size="12" fill="var(--ink-2)">直流分量位于中心</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-7 频谱中心化示意：变换前乘 (−1)<sup>x+y</sup> 或变换后 fftshift，把直流从四角移到中心（依课件原理重绘）。</p>
            </figure>

            <h3>对数显示：拉开动态范围</h3>
            <p>实际图像的直流分量往往远大于其他频率分量，直接显示幅度谱时，强直流附近的弱分量会被压成一片黑。工程上常取对数显示：<code>log(1 + |F(u, v)|)</code>，先把动态范围压缩到显示器可表达的区间，再做归一化拉伸。注意对数变换只是显示手段，不改变频谱本身的幅度与相位。</p>
            <p>把幅度谱按方向和距离读出来，可以反推图像内容：径向对称的亮环对应均匀纹理，横跨中心的亮线对应某一方向的边缘或条纹，孤立亮点往往是周期性干扰。这一读图能力将在第 8 讲频域滤波中直接使用。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>幅度谱 |F| 描述分量强弱，功率谱 |F|² 描述能量分布，相位谱描述分量位置；二者不可混淆。</li>
              <li>带 1/MN 正变换约定下，F(0, 0) 等于图像平均灰度。</li>
              <li>实图像频谱共轭对称；中心化只在 M、N 均偶时等价于平移 (M/2, N/2)，奇数尺寸用整数循环移位。</li>
              <li>log(1 + |F|) 用于压缩动态范围，便于看清弱分量。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip7-props',
      heading: '7.4 二维 DFT 的性质',
      blocks: [
        {
          type: 'html',
          html: `
            <p>二维 DFT 的性质是后续频域算法的依据。课件第 21 页列出九条：平移、分配律、尺度变换、旋转性、周期性与共轭对称性、可分离性、平均值、卷积定理、相关定理。下面按定义、含义与易错点逐条展开。</p>

            <h3>线性（分配律）</h3>
            <p>由 DFT 定义直接可得（原课件第 24 页）：对两个 M × N 图像 f、g 及标量 a、b，</p>
            <div class="formula"><code>𝓕[ a·f(x, y) + b·g(x, y) ] = a·F(u, v) + b·G(u, v)</code></div>
            <p>DFT 对加法满足分配律；但要注意它<strong>不对乘法满足分配律</strong>：空域逐点乘积 f·g 的频谱不是 F·G，乘积与卷积之间的关系由卷积定理给出。线性性质保证多个分量可以分别变换后再相加，也是频域滤波器叠加的基础。</p>

            <h3>平移性质</h3>
            <p>空域平移与频域调制互为对偶（原课件第 22、23 页）：</p>
            <div class="formula"><code>f(x − x<sub>0</sub>, y − y<sub>0</sub>) ↔ F(u, v) · e<sup>−j2π(ux<sub>0</sub>/M + vy<sub>0</sub>/N)</sup></code></div>
            <div class="formula"><code>f(x, y) · e<sup>j2π(u<sub>0</sub>x/M + v<sub>0</sub>y/N)</sup> ↔ F(u − u<sub>0</sub>, v − v<sub>0</sub>)</code></div>
            <p>第一条说明：图像整体平移只给频谱乘一个线性相位因子，<strong>幅度谱保持不变</strong>，变化的只是相位；第二条说明：空域乘复指数相当于把频谱搬移到新的频率位置。中心化公式 f(x, y)(−1)<sup>x+y</sup> ↔ F(u − M/2, v − N/2) 正是第二条取 u<sub>0</sub> = M/2、v<sub>0</sub> = N/2 的特例。</p>

            <h3>尺度变换（缩放）</h3>
            <p>给定标量 a、b，傅里叶变换对满足（原课件第 25 页）：</p>
            <div class="formula"><code>a·f(x, y) ↔ a·F(u, v)</code>；　<code>f(ax, by) ↔ (1/|ab|)·F(u/a, v/b)</code></div>
            <p>空域拉伸对应频域压缩并外推，空域压缩对应频域展宽；这与「细节越多、高频越丰富」的直觉一致。幅度整体乘以标量，频谱幅度也按同一标量缩放。</p>

            <h3>旋转性质</h3>
            <p>引入极坐标 x = r cos θ、y = r sin θ，u = ρ cos φ、v = ρ sin φ，把 f(x, y) 与 F(u, v) 写成 f(r, θ)、F(ρ, φ)（原课件第 26 页）。连续傅里叶变换下：</p>
            <div class="formula"><code>f(r, θ + θ<sub>0</sub>) ↔ F(ρ, φ + θ<sub>0</sub>)</code></div>
            <p>即空域转过角度 θ<sub>0</sub>，频谱也同向转过 θ<sub>0</sub>；频谱反向旋转同样使空域图像旋转相同角度。</p>
            <p class="quiz-note src-ai">勘误与辨析：旋转性质对<strong>连续傅里叶变换</strong>严格成立。数字图像在方形网格上做任意角度旋转时，新像素位置往往落在原网格之间，必须经插值重采样，因此旋转后的频谱只是近似同向旋转；90° 的整数倍在方形网格上可精确对应，非 90° 倍数的旋转都会引入插值误差。</p>

            <h3>周期性与共轭对称性</h3>
            <p>DFT 把有限长阵列视为周期延拓，频谱在两个方向上分别周期重复（原课件第 27 页）：</p>
            <div class="formula"><code>F(u + M, v) = F(u, v)</code>，　<code>F(u, v + N) = F(u, v)</code></div>
            <p>空域同样满足 <code>f(x + M, y) = f(x, y)</code>、<code>f(x, y + N) = f(x, y)</code>。</p>
            <p class="quiz-note src-ai">勘误与辨析：周期性要分别写成行方向周期 M、列方向周期 N 两条，不能只写联合周期 F(u + M, v + N) = F(u, v)；两个方向的周期由各自长度决定，联合周期写法会掩盖行列长度不同的情况。课件第 29、30 页的重复排列图像与周期频谱互为对应：空域被周期平铺后，频谱也沿两个方向周期重复。</p>
            <div class="src-block src-ai">
            <h3>课件举例：周期平铺照片与周期重复的频谱（第 30 页）</h3>
            <p>课件第 30 页用一张摄影师照片演示空域周期与频域周期的对应：左半幅把同一张照片平铺成 3×3 阵列，红框标出其中一幅；右半幅是该阵列的傅里叶频谱，谱斑沿行、列两个方向成组重复出现，红框同样标出其中一个周期块。这一对照说明：空域里图像被规则平铺、相当于引入了强周期性结构，频谱上就会出现沿两个方向等间距复制的谱斑；反过来，频谱上看到的等间距亮点阵列，往往对应空域中的周期纹理或重复图案。读图时注意，谱斑的复制间距与平铺周期成反比——平铺周期越小（图案重复越密），频谱上副本之间的间隔越大。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/tiled-image-periodic-spectrum.png" alt="摄影师照片平铺成 3×3 阵列，其频谱沿行列两个方向周期重复，红框各标出一个周期块" loading="lazy">
              <p class="fig-cap">图 7-15 周期平铺图像与其周期频谱：空域平铺 ⇔ 频谱沿两个方向周期复制（原课件《数字图像处理及应用》第七章 第 30 页，局部）。</p>
            </figure>
            </div>
            <p>对实图像，共轭对称写作 <code>F(u, v) = F*(−u, −v)</code>：实部偶对称、虚部奇对称，幅度谱偶对称、相位谱奇对称。利用这一对称性，实图像只需要存储一半频点，是实数 FFT 与存储优化的依据。</p>

            <h3>可分离性</h3>
            <p>由基函数可分离（见 7.2 节），二维 DFT 可拆成两次一维变换：先沿所有行做一维 DFT 得到 F(x, v)，再沿所有列做一维 DFT 得到 F(u, v)；顺序可互换，反变换同理。课件第 32、33 页给出了推导与流程图。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/separable-row-column-flow.png" alt="二维傅里叶变换全过程：行一维变换后再做列一维变换" loading="lazy">
              <p class="fig-cap">图 7-8 可分离性：f(x, y) 经行 1-D 变换得 F(x, v)，再经列 1-D 变换得 F(u, v)（原课件《数字图像处理及应用》第七章 第 33 页）。</p>
            </figure>

            <h3>平均值</h3>
            <p>由定义直接得到，图像平均值等于直流分量：<code>f̄ = F(0, 0)</code>（本讲 1/MN 正变换约定）。这一条与 7.3 节的 F(0, 0) 结论互为印证。</p>

            <h3>卷积定理</h3>
            <p>设 f、h 为 M × N 图像。课件采用的离散卷积定义自带 1/MN 归一化（原课件第 36 页）：</p>
            <div class="formula"><code>(f * h)(x, y) = (1/MN) Σ<sub>m=0</sub><sup>M−1</sup> Σ<sub>n=0</sub><sup>N−1</sup> f(m, n) h(x − m, y − n)</code></div>
            <p>在这一定义下，卷积定理精确写为：</p>
            <div class="formula"><code>f(x, y) * h(x, y) ↔ F(u, v) · H(u, v)</code></div>
            <p class="quiz-note src-ai">勘误与辨析：缩放约定必须说清。若改用通常不带 1/MN 的循环卷积定义，频域逐点相乘后做反变换会差一个 1/MN 因子，即 <code>IDFT(F · H) = (1/MN)(f * h)</code>，需要再乘 MN（或把反变换归一化）才能得到空域卷积。本讲课件的卷积自带 1/MN，因此 f*h ↔ F·H 直接成立；读其他教材或代码时，先确认它用的是哪一套约定。</p>
            <p>卷积定理是空域滤波与频域滤波之间的纽带：空域卷积 = 频域逐点相乘。大核直接卷积计算量大，搬到频域只需两次 DFT、一次逐点乘、一次反 DFT；第 8 讲的低通、高通滤波器都在这一定理上实现。</p>
            <div class="src-block src-ai">
            <h3>补零长度：避免周期卷积环绕</h3>
            <p>DFT 是周期卷积，不补零时图像边缘会沿周期方向「卷」到另一侧。设 f 尺寸 M × N、h 尺寸 P × Q，做线性卷积至少要把两者补零到：</p>
            <ul>
              <li><code>L<sub>x</sub> ≥ M + P − 1</code>，<code>L<sub>y</sub> ≥ N + Q − 1</code>；</li>
              <li>再在不小于该下界的前提下选 2 的幂或其他高效 FFT 长度。</li>
            </ul>
            <p>两个同尺寸 M × N 数组卷积，需要补到 (2M − 1) × (2N − 1)。补零后再做 DFT、逐点相乘、反变换，截取有效区域即可。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="卷积定理流程：f 与 h 分别 DFT 得 F、H，逐点相乘后 IDFT 得卷积结果">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">卷积定理：空域卷积 = 频域逐点相乘</text>
                <rect x="70" y="60" width="120" height="70" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="130" y="100" text-anchor="middle" font-size="14" fill="var(--ink)">f(x, y)</text>
                <line x1="190" y1="95" x2="250" y2="95" stroke="var(--deck-accent)" stroke-width="1.6"/><path d="M250 95 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <rect x="255" y="60" width="120" height="70" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="315" y="100" text-anchor="middle" font-size="14" fill="var(--ink)">F(u, v)</text>
                <rect x="70" y="180" width="120" height="70" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="130" y="220" text-anchor="middle" font-size="14" fill="var(--ink)">h(x, y)</text>
                <line x1="190" y1="215" x2="250" y2="215" stroke="var(--deck-accent)" stroke-width="1.6"/><path d="M250 215 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <rect x="255" y="180" width="120" height="70" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="315" y="220" text-anchor="middle" font-size="14" fill="var(--ink)">H(u, v)</text>
                <circle cx="470" cy="155" r="22" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <text x="470" y="161" text-anchor="middle" font-size="16" fill="var(--deck-accent)">⊙</text>
                <line x1="375" y1="95" x2="448" y2="148" stroke="var(--deck-accent)" stroke-width="1.4"/>
                <line x1="375" y1="215" x2="448" y2="162" stroke="var(--deck-accent)" stroke-width="1.4"/>
                <line x1="492" y1="155" x2="555" y2="155" stroke="var(--deck-accent)" stroke-width="1.6"/><path d="M555 155 l-10 -6 v12 z" fill="var(--deck-accent)"/>
                <rect x="560" y="120" width="130" height="70" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="625" y="150" text-anchor="middle" font-size="13" fill="var(--ink)">IDFT</text>
                <text x="625" y="170" text-anchor="middle" font-size="13" fill="var(--ink-2)">f * h</text>
                <text x="315" y="150" text-anchor="middle" font-size="12" fill="var(--ink-2)">DFT</text>
                <text x="315" y="240" text-anchor="middle" font-size="12" fill="var(--ink-2)">DFT</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-9 卷积定理流程：两路 DFT 后逐点相乘，再反变换得到空域卷积（依课件定理重绘）。</p>
            </figure>

            <h3>相关定理与自相关</h3>
            <p>两个 M × N 函数 f、h 的相关运算用于衡量两图像在各偏移位置的相似程度。相关定理（原课件第 37 页）为：</p>
            <div class="formula"><code>f(x, y) ⋆ h(x, y) ↔ F*(u, v) · H(u, v)</code></div>
            <p>其中 F* 是 F 的共轭。自相关（原课件第 38 页）取 h = f：</p>
            <div class="formula"><code>f(x, y) ⋆ f(x, y) ↔ |F(u, v)|²</code></div>
            <p>自相关的频谱就是功率谱，这也是功率谱可用于描述图像自身重复结构的原因。相关定理的缩放约定与卷积定理一致：课件自带 1/MN 定义时 F*·H 精确对应相关；无 1/MN 约定下反变换同样差 1/MN 因子。</p>
            <p>课件第 39 页先点明相关的重要应用在于匹配：f 是原始图像，h 是感兴趣的物体或区域（模板）；逐位置做相关后，若两函数匹配，相关值会在 f 中相应点的位置达到最大。第 40 页给出完整的匹配例子（对应 Gonzalez 教材 FIGURE 4.41）。</p>
            <div class="src-block src-ai">
            <h3>课件举例：「UTK」文字上的模板匹配（第 40 页）</h3>
            <p>原图 f 为黑底白字的「UTK」，模板 h 为字母「T」。按相关定理在频域完成匹配，原图与模板先分别补零延拓到相同尺寸，避免 DFT 周期环绕；逐位置比较模板与图像子区的相似程度后，得到相关函数图像。图中各子图依次为：</p>
            <ul>
              <li><strong>(a) 图像 f</strong>：黑底白字「UTK」，待找目标所在；</li>
              <li><strong>(b) 模板 h</strong>：单独取出的字母「T」；</li>
              <li><strong>(c)(d) 延拓图像</strong>：补零后的 f 与 h，阵列尺寸对齐，供频域相关运算使用；</li>
              <li><strong>(e) 相关函数图像</strong>：模板滑过各位置得到的相关值分布，与 T 字形吻合的位置出现亮峰，红圈标出峰值点；</li>
              <li><strong>(f) 水平灰度剖面线</strong>：过相关最大值点作水平剖面，曲线最高点标注 Highest correlation value，该峰位置即模板 T 在原图中的对应位置。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch7/correlation-matching-example.png" alt="模板 T 在 UTK 图像上做相关匹配：相关函数图像亮峰与剖面线最高点对应最佳匹配位置" loading="lazy">
              <p class="fig-cap">图 7-10 相关性匹配举例：子图 (a) 图像、(b) 模板、(c)(d) 补零延拓、(e) 相关函数图像、(f) 过峰值点的水平剖面线，相关值最大处即最佳匹配位置（原课件《数字图像处理及应用》第七章 第 40 页，局部）。</p>
            </figure>
            <p>判读要点：相关值越大，表示模板与该位置子区越相似；实际场景中光照不均、整体亮度变化会抬升或压低所有位置的相关值，直接用原始相关容易误匹配，工程上常用归一化互相关（把子区与模板各自减去均值并按能量归一化）再找峰值。本讲课件只给出相关定理与匹配示意，归一化处理属于后续匹配方法的补充内容。</p>
            </div>

            <div class="src-block src-ai">
            <h3>Parseval 定理（标准补充）</h3>
            <p>能量守恒关系（本讲 1/MN 正变换、无因子反变换约定）：</p>
            <div class="formula"><code>Σ<sub>x</sub>Σ<sub>y</sub> |f(x, y)|² = MN · Σ<sub>u</sub>Σ<sub>v</sub> |F(u, v)|²</code></div>
            <p>空域总能量等于频域各分量 |F|² 之和乘以 MN。Parseval 定理可用于滤波前后的误差分析、衡量被抑制分量带走的能量；注意求和项是功率谱 |F|²，不是幅度谱 |F|。该定理属于标准信号处理补充，不在第七章原文内。</p>
            </div>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>线性、平移、尺度、旋转、周期、共轭对称、可分离、平均值、卷积、相关九条性质是频域算法的直接依据。</li>
              <li>平移只改相位不改幅度；周期性分写 F(u+M, v) 与 F(u, v+N) 两条。</li>
              <li>卷积定理的 1/MN 约定必须与定义一致；线性卷积补零至少到 M+P−1、N+Q−1。</li>
              <li>相关定理 F*·H 用于模板匹配；自相关频谱为功率谱 |F|²。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip7-fft',
      heading: '7.5 快速傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>直接计算的复杂度</h3>
            <p>按 DFT 定义直接计算长度为 N 的一维变换，每个 F(u) 都要 N 次复数乘加，共 N 个频点，复杂度为 O(N²)。推广到 M × N 二维图像，逐点直接计算复杂度为 O(M²N²)。以 512 × 512 图像为例，百万量级的复数乘加在早期计算机上难以实时完成。快速傅里叶变换（FFT）利用复指数的周期性与对称性减少重复计算，是 DFT 能够用于图像处理的工程前提。</p>

            <h3>基-2 FFT 的递归拆分</h3>
            <p>基-2 FFT（Cooley–Tukey 思路）把长度 N 的序列按下标奇偶拆成两个长度 N/2 的子序列，分别做 DFT 后再组合：</p>
            <div class="formula"><code>F(u) = F<sub>偶</sub>(u) + W<sub>N</sub><sup>u</sup> · F<sub>奇</sub>(u)</code>，其中 <code>W<sub>N</sub> = e<sup>−j2π/N</sup></code></div>
            <p>递归拆到单点为止。每层把 N 个点两两组合（蝶形运算），共 log<sub>2</sub> N 层，复杂度由 O(N²) 降到 O(N log N)。复杂度计数很直接：每层有 N/2 个蝶形、每个蝶形一次复数乘法与两次加法，共 log<sub>2</sub> N 层，总复数乘加约为 (N/2)·log<sub>2</sub> N 量级。拆分之所以能减少重复计算，是因为旋转因子 W<sub>N</sub><sup>u</sup> 具有周期性（W<sub>N</sub><sup>u+N</sup> = W<sub>N</sub><sup>u</sup>）与对称性（W<sub>N</sub><sup>u+N/2</sup> = −W<sub>N</sub><sup>u</sup>），同一批因子在不同子变换中反复出现，无需每次重算。</p>
            <p>二维 FFT 借助可分离性：先对每行做一维 FFT，再对每列做一维 FFT。行方向 M 行各做 N 点变换、列方向 N 列各做 M 点变换，总复杂度 O(MN(log M + log N))。二维 FFT 与二维 DFT 得到的频谱完全一致，FFT 只改变计算方式，不改变定义、归一化约定与频谱含义。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="四点基-2 蝶形分解：左侧四个输入节点经两级蝶形组合到右侧四个输出节点">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">基-2 FFT 的蝶形分解（N = 4）</text>
                <g stroke="var(--ink-2)" stroke-width="1.3">
                  <line x1="90" y1="50" x2="330" y2="90"/><line x1="90" y1="110" x2="330" y2="90"/>
                  <line x1="90" y1="170" x2="330" y2="190"/><line x1="90" y1="230" x2="330" y2="190"/>
                  <line x1="390" y1="90" x2="630" y2="50"/><line x1="390" y1="90" x2="630" y2="110"/>
                  <line x1="390" y1="190" x2="630" y2="170"/><line x1="390" y1="190" x2="630" y2="230"/>
                </g>
                <g fill="var(--deck-accent)">
                  <circle cx="90" cy="50" r="8"/><circle cx="90" cy="110" r="8"/><circle cx="90" cy="170" r="8"/><circle cx="90" cy="230" r="8"/>
                  <circle cx="330" cy="90" r="8"/><circle cx="330" cy="190" r="8"/>
                  <circle cx="630" cy="50" r="8"/><circle cx="630" cy="110" r="8"/><circle cx="630" cy="170" r="8"/><circle cx="630" cy="230" r="8"/>
                </g>
                <text x="70" y="54" text-anchor="end" font-size="12" fill="var(--ink-2)">x(0)</text>
                <text x="70" y="114" text-anchor="end" font-size="12" fill="var(--ink-2)">x(1)</text>
                <text x="70" y="174" text-anchor="end" font-size="12" fill="var(--ink-2)">x(2)</text>
                <text x="70" y="234" text-anchor="end" font-size="12" fill="var(--ink-2)">x(3)</text>
                <text x="330" y="76" text-anchor="middle" font-size="12" fill="var(--ink-2)">N/2 点 DFT</text>
                <text x="330" y="212" text-anchor="middle" font-size="12" fill="var(--ink-2)">N/2 点 DFT</text>
                <text x="650" y="54" font-size="12" fill="var(--ink-2)">F(0)</text>
                <text x="650" y="114" font-size="12" fill="var(--ink-2)">F(1)</text>
                <text x="650" y="174" font-size="12" fill="var(--ink-2)">F(2)</text>
                <text x="650" y="234" font-size="12" fill="var(--ink-2)">F(3)</text>
                <text x="210" y="40" text-anchor="middle" font-size="12" fill="var(--ink-2)">第一级</text>
                <text x="510" y="40" text-anchor="middle" font-size="12" fill="var(--ink-2)">第二级</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-11 N = 4 的两级蝶形：奇偶拆分后各做 N/2 点 DFT，再用旋转因子组合（依基-2 原理重绘）。</p>
            </figure>
            <p class="quiz-note src-ai">勘误与辨析：把 N 点拆成两个 N/2 点递归，要求 N = 2<sup>k</sup>（基-2）。长度不是 2 的幂时，工程上有三条路：补零到最近的 2 的幂、采用混合基 FFT，或用 Bluestein 算法处理任意长度。不要假设所有尺寸都能直接做基-2 拆分。</p>

            <h3>工程实现要点</h3>
            <ul>
              <li><strong>补零到高效长度</strong>：卷积前按 7.4 节的 M+P−1、N+Q−1 下界补零，再选 2 的幂或库支持的高效长度，既提速又避免周期卷积环绕。</li>
              <li><strong>中心化</strong>：可在变换前乘 (−1)<sup>x+y</sup>，也可在变换后用 fftshift 对调象限；奇数尺寸按整数循环移位处理。</li>
              <li><strong>实数优化</strong>：实图像频谱共轭对称，可用实数 FFT 只计算一半频点，存储与计算量近似减半。</li>
              <li><strong>显示</strong>：幅度谱取 log(1 + |F|) 并归一化，否则强直流会掩盖弱高频分量。</li>
            </ul>
            <div class="src-block src-ai">
            <p>下面是 NumPy 中等价的二维 FFT 调用流程（示意，≤12 行）：</p>
            <pre class="code"><code>import numpy as np
F = np.fft.fft2(f)          # 二维 DFT（行列可分离）
F = np.fft.fftshift(F)      # 低频移到中心
mag = np.log1p(np.abs(F))   # 对数压缩动态范围
# 频域滤波：F_filtered = F * H
f_back = np.fft.ifft2(np.fft.ifftshift(F_filtered))</code></pre>
            <p>逐行对应：fft2 按先行后列完成二维变换；fftshift 把低频移到中心便于观察；log1p 即 log(1 + |F|)，压缩动态范围；频域滤波在频谱上逐点乘滤波器 H；ifftshift 先把频谱还原到未中心化的排列，再 ifft2 反变换回空域。需要注意，NumPy 的 FFT 采用无归一化正变换、反变换带 1/MN 的约定，与本讲课件口径相反，手算对照时要先把因子位置对齐。</p>
            </div>
            <p>使用 FFT 时常见的三个坑：一是长度不是 2 的幂又未补零，基-2 例程会自动降级或报错；二是正、反变换归一化约定不一致，导致反变换结果整体放大或缩小 MN 倍；三是滤波前未补零到线性卷积长度，边缘出现周期环绕。这三点分别对应本节的拆分条件、7.4 节的缩放约定与补零长度。</p>
            <p>从工程效果看，FFT 把频域滤波从「理论可行」变成「实时可用」：空域大核卷积的复杂度随核尺寸平方增长，而频域路线两次 FFT、一次逐点乘、一次反 FFT 的复杂度只与图像尺寸的 N log N 量级有关。核越大、图像越规则，频域路线的优势越明显；核很小（如 3 × 3、5 × 5）时，空域直接卷积反而更省内存、更简单，这也是第 8 讲会对比空域与频域滤波取舍的原因。</p>

            <h3>本讲为什么要学 FFT</h3>
            <p>本讲重点不是手算蝶形，而是理解频域处理的整条链路：在频域可以直观分离低频与高频、设计低通/高通/带阻滤波器；借助卷积定理把大核卷积变成逐点乘法；也可以用频谱分析噪声与周期性干扰。FFT 只是把这些变换做得足够快的工具。需要说明：FFT 算法与 Parseval 定理属于标准信号处理补充，不是第七章原文；课件第七章主体是 DFT 定义、频谱与性质。学习时先把 DFT 定义与性质吃透，再把 FFT 视为加速实现，不要把蝶形细节当成变换本身。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>直接 DFT 为 O(N²)，基-2 FFT 降到 O(N log N)；二维 FFT 为 O(MN(log M + log N))。</li>
              <li>基-2 拆分要求 N = 2<sup>k</sup>；任意长度用混合基、Bluestein 或补零到 2 的幂。</li>
              <li>工程上配合补零、中心化、实数优化与对数显示使用二维 FFT。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip7-summary',
      heading: '7.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <p>本讲沿「一维 DFT → 二维 DFT → 频谱与相位 → 性质与定理 → FFT」的路线展开。二维 DFT 把图像分解为不同方向、不同疏密的复指数平面波：低频集中整体亮度与大块区域，高频对应边缘、纹理与噪声；幅度谱描述分量强弱，相位谱描述分量位置。可分离性、卷积定理、平移与旋转性质是后续频域滤波与压缩的基础，FFT 只是把这些计算加速的实现手段。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="本讲知识地图：二维 DFT 分支为定义、频谱、性质、卷积相关与 FFT 五条主线">
                <text x="380" y="30" text-anchor="middle" font-size="15" fill="var(--ink)">二维傅里叶变换知识地图</text>
                <ellipse cx="380" cy="150" rx="110" ry="34" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <text x="380" y="156" text-anchor="middle" font-size="14" fill="var(--ink)">二维 DFT</text>
                <g stroke="var(--ink-2)" stroke-width="1.3">
                  <line x1="300" y1="130" x2="150" y2="70"/><line x1="300" y1="170" x2="150" y2="230"/>
                  <line x1="460" y1="130" x2="610" y2="70"/><line x1="460" y1="170" x2="610" y2="230"/>
                  <line x1="380" y1="184" x2="380" y2="250"/>
                </g>
                <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3">
                  <rect x="60" y="48" width="180" height="44" rx="6"/><rect x="60" y="208" width="180" height="44" rx="6"/>
                  <rect x="520" y="48" width="180" height="44" rx="6"/><rect x="520" y="208" width="180" height="44" rx="6"/>
                  <rect x="290" y="250" width="180" height="40" rx="6"/>
                </g>
                <text x="150" y="75" text-anchor="middle" font-size="13" fill="var(--ink)">定义与矩阵形式</text>
                <text x="150" y="235" text-anchor="middle" font-size="13" fill="var(--ink)">频谱 · 相位 · 中心化</text>
                <text x="610" y="75" text-anchor="middle" font-size="13" fill="var(--ink)">平移 · 尺度 · 旋转 · 周期</text>
                <text x="610" y="235" text-anchor="middle" font-size="13" fill="var(--ink)">卷积 / 相关定理 · 匹配</text>
                <text x="380" y="275" text-anchor="middle" font-size="13" fill="var(--ink)">FFT 与行列分解</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-12 本讲知识地图：五条主线之间由可分离性与卷积定理串联（依课件结构重绘）。</p>
            </figure>

            <div class="src-block src-ai">
            <h3>自测与思考题（附参考答案）</h3>
            <ol>
              <li><strong>写出 M × N 图像二维 DFT 的正变换与反变换，并说明 1/MN 放在哪一侧。</strong><br>
              参考答案：正变换 <code>F(u, v) = (1/MN) ΣΣ f(x, y) e<sup>−j2π(ux/M + vy/N)</sup></code>，反变换 <code>f(x, y) = ΣΣ F(u, v) e<sup>j2π(ux/M + vy/N)</sup></code>；本讲约定归一化因子 1/MN 在正变换，反变换不带因子。此约定下 F(0, 0) 等于图像平均灰度。</li>
              <li><strong>图像整体向右平移 10 个像素后，幅度谱与相位谱分别如何变化？</strong><br>
              参考答案：由平移性质，空域平移只给频谱乘线性相位因子 e<sup>−j2π(ux<sub>0</sub>/M + vy<sub>0</sub>/N)</sup>，幅度谱不变，相位谱增加一个与 u、v 有关的线性相位项；因此基于幅度谱的特征对平移不敏感，要恢复位置必须保留相位。</li>
              <li><strong>两个 M × N 数组做线性卷积，DFT 补零至少到多大尺寸？不补零会出现什么现象？</strong><br>
              参考答案：补到 (2M − 1) × (2N − 1)（一般地 L<sub>x</sub> ≥ M+P−1、L<sub>y</sub> ≥ N+Q−1），再选 2 的幂等高效长度。不补零时 DFT 做的是周期卷积，图像边缘会沿周期方向环绕到另一侧，产生卷绕伪影。</li>
              <li><strong>为什么幅度谱 |F| 不能称为能量谱？Parseval 定理按什么量求和？</strong><br>
              参考答案：幅度谱是 |F|，能量/功率谱是 |F|²；Parseval 定理 Σ|f|² = MN Σ|F|² 按功率谱 |F|² 求和。直流分量 F(0, 0) 在本讲约定下为平均灰度，不是平均灰度乘 MN。</li>
              <li><strong>连续傅里叶变换的旋转性质在数字图像上为何通常只是近似？什么角度可以精确对应？</strong><br>
              参考答案：数字图像在方形网格上，任意角度旋转后的像素位置落在网格之间，需要插值重采样，频谱只是近似同向旋转；90° 的整数倍在方形网格上可精确对应，不引入插值误差。</li>
            </ol>
            </div>

            <div class="src-block src-ai">
            <h3>延伸阅读与动手练习</h3>
            <ul>
              <li>阅读维基百科 <a href="https://en.wikipedia.org/wiki/Discrete_Fourier_transform">Discrete Fourier transform</a> 与 <a href="https://en.wikipedia.org/wiki/Fast_Fourier_transform">Fast Fourier transform</a>，核对 DFT 定义、共轭对称性与基-2 复杂度。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Convolution_theorem">Convolution theorem</a> 与 <a href="https://en.wikipedia.org/wiki/Parseval%27s_theorem">Parseval&#39;s theorem</a>，注意不同教材在正/反变换上的归一化差异，以及卷积定理对应的 1/MN 因子位置。</li>
              <li>动手练习：用 NumPy 的 <a href="https://numpy.org/doc/stable/reference/generated/numpy.fft.fft2.html">fft2</a> 与 <a href="https://numpy.org/doc/stable/reference/generated/numpy.fft.fftshift.html">fftshift</a> 对一张灰度图做二维 FFT，分别显示中心化前后的对数幅度谱；再构造一个竖直条纹模板，观察频谱上对应方向的亮线。</li>
              <li>动手练习：取两个小阵列按定义手算 2 × 2 DFT，再用 FFT 库结果对照；尝试把阵列补零到 4 × 4 后观察频谱插值效果，体会补零与线性卷积长度的关系。</li>
            </ul>
            </div>

            <h3>与前后讲次的联系</h3>
            <p>前面第 3～5 讲完成了空间域增强与中层分析（分割、特征提取），第 6 讲则从编码与压缩的角度先行用到了 DCT 变换编码；从本讲开始回到低层处理的变换域主线：第 8 讲将直接使用卷积定理与频谱读图能力，设计理想、巴特沃思、高斯低通与高通滤波器，讨论截止频率、阶数与振铃的关系；第 9 讲在频域做带阻、陷波滤波与复原。第 6 讲的 DCT 与 DFT 同属正交变换族，其能量集中特性是 JPEG 压缩的基础，学完本讲后可回看第 6 讲 6.5 节。建议回看课件第 3–40 页，对照本讲性质表逐条巩固。</p>
            <p>本讲主体覆盖课件第七章的一维/二维连续与离散傅里叶变换定义、极坐标频谱、共轭对称、中心化、九条性质、卷积与相关定理及匹配实例；FFT 算法、Parseval 定理与手算算例为标准补充，用于把定义和性质落到可计算、可验证的层面。复习时建议按「定义 → 频谱怎么读 → 性质怎么用 → 定理怎么算 → 工程怎么实现」的顺序自查，每个结论都能写出公式、说清归一化约定与成立条件。</p>

            <div class="callout key"><p class="callout-h">检查点回顾</p><ul>
              <li>能否写出二维 DFT 正反变换并指出 1/MN 归一化位置？</li>
              <li>为什么频谱要中心化？(−1)<sup>x+y</sup> 与 fftshift 在奇数尺寸下如何处理？</li>
              <li>卷积定理的缩放约定有哪两套？补零长度如何计算？</li>
              <li>二维 FFT 复杂度是多少？为什么先做行变换再做列变换？</li>
              <li>幅度谱与功率谱差一个什么平方关系？交换两张图像的相位后，重建结果主要保留谁的信息？</li>
            </ul></div>`,
        },
      ],
    },
  ],
};

export default ch7;
