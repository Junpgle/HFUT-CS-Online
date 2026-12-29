/* 第 4 讲 图像分割 —— 主体依据《第二章 图像的基础知识》pdf5 第 82–140 页（第 4 章 图像分割）整理；Otsu 手算例、算子对比表、自测题为本站补充 */
import type { GenChapter } from '../types';
import { DIP_FIG } from './figures';

const ch4: GenChapter = {
  id: 'deck4',
  no: '第4讲',
  title: '图像分割',
  subtitle: '阈值 · 边缘 · 区域 · 图论 · 水平集 · CV/LCV 模型',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第二章 图像的基础知识》（158 页）第 4 章「图像分割」，PDF 第 82–140 页。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>图像分割把一幅数字图像划分成若干互不交迭、内部特征相似的区域，是从像素级低层处理走向区域、边界与目标识别的中层环节。本讲按课件顺序依次介绍分割的概念与应用、基于阈值的方法、基于边缘的微分算子（含 Roberts、Prewitt、Sobel、Kirsch、Laplacian）、基于区域与图论的方法，以及基于能量泛函的水平集方法、Chan-Vese（CV）模型与 Local Chan-Vese（LCV）模型。课件第 108 页的 Sobel 与拉普拉斯矩阵例题在本讲逐步复算，并给出 Otsu 最大类间方差的可手算小例。</p>',
  toc: [
    { id: 'sec-dip4-overview', text: '4.1 图像分割概述', level: 2 },
    { id: 'sec-dip4-threshold', text: '4.2 基于阈值的分割', level: 2 },
    { id: 'sec-dip4-edge-model', text: '4.3 边缘模型与梯度', level: 2 },
    { id: 'sec-dip4-edge-operators', text: '4.4 常用边缘检测算子', level: 2 },
    { id: 'sec-dip4-edge-example', text: '4.5 例题：Sobel 与拉普拉斯处理 5×5 矩阵', level: 2 },
    { id: 'sec-dip4-region', text: '4.6 基于区域、图论与学习的分割', level: 2 },
    { id: 'sec-dip4-levelset', text: '4.7 能量泛函与水平集方法', level: 2 },
    { id: 'sec-dip4-cv-lcv', text: '4.8 CV 模型与 LCV 模型', level: 2 },
    { id: 'sec-dip4-summary', text: '4.9 小结与自测', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip4-overview',
      heading: '4.1 图像分割概述',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件《第二章 图像的基础知识》（pdf5 第 82–140 页）；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>

            <h3>什么是图像分割</h3>
            <p>课件第 83 页给出的定义是：根据灰度、颜色、纹理、形状等特征，把图像划分成若干互不交迭的区域，使得这些特征在同一区域内呈现出相似性，而在不同区域间呈现出明显的差异。换句话说，分割要回答的问题是：<strong>哪些像素属于同一个目标（或背景），目标与背景之间的边界在哪里</strong>。输入是整幅像素阵列，输出是带区域标号的像素图、一组闭合边界曲线，或二者兼有。</p>
            <p>在图像处理的技术链上，分割处于承上启下的中层位置：前面的获取、表示、增强、复原、压缩都还停留在「逐像素或逐块改造灰度」的层面；分割第一次把像素组织成有意义的区域，为后续的特征提取、描述与识别提供对象。没有可靠的分割，目标检测、测量、跟踪与场景理解都失去了对象基础。</p>

            <h3>为什么分割是一个经典难题</h3>
            <p>课件第 84 页明确指出：图像分割是学术界公认的将会长期存在的经典难题，到目前为止还不存在一种通用的图像分割方法。从一般意义上说，只有在对图像内容彻底理解的情况下，才能产生完美的分割。工程上常常需要借助约束来降低难度，例如控制背景环境的复杂程度，或者在预处理阶段增强待分割目标的可分性。</p>
            <p class="src-ai">理解这条边界很重要：分割算法能利用的依据只有像素灰度、颜色、纹理以及它们之间的空间关系；当目标与背景在这些特征上高度重叠、边界模糊、存在阴影或遮挡时，低层方法往往会失效，需要引入形状先验、模型拟合或高层语义知识。这也是本讲后面依次出现阈值、边缘、区域、图论、水平集等多条路线的原因——每条路线只在一类可分性条件下有效。</p>

            <h3>分割的应用领域</h3>
            <p>课件第 85 页把分割的典型应用概括为：工农业生产自动化、生物特征识别、医学图像分析、光学字符识别、智能交通管理、智能安全监控等。例如工业流水线需要从背景中定位工件并测量尺寸；医学影像需要把器官、病灶或细胞轮廓从灰度场中分离出来；交通监控需要划分车辆、行人与路面；字符识别先把文字笔画从纸面背景中切出。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/applications.png" alt="图像分割在工农业生产自动化、生物特征识别、医学图像分析、光学字符识别、智能交通管理与智能安全监控等领域的应用" loading="lazy">
              <p class="fig-cap">图 4-1 图像分割的主要应用领域（原课件《第二章 图像的基础知识》第 85 页，局部）。</p>
            </figure>

            <h3>课件的方法分类</h3>
            <p>课件第 86 页把本讲涉及的方法分为六类：基于阈值的分割方法、基于边缘的分割方法、基于区域的分割方法、基于图论的分割方法、基于深度学习的分割方法，以及基于水平集的分割方法。前三类直接在空域利用灰度、梯度或相似性；图论把分割转化为图上的最优切割；水平集方法用能量泛函和偏微分方程描述曲线演化；深度学习方法则通过卷积网络逐像素学习类别。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="图像分割方法分类树：阈值、边缘、区域、图论、深度学习、水平集六类分支">
                <text x="380" y="30" text-anchor="middle" font-size="15" fill="var(--ink)">图像分割方法分类（依课件第 86 页重绘）</text>
                <line x1="380" y1="46" x2="380" y2="76" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="90" y1="76" x2="670" y2="76" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="90" y1="76" x2="90" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="206" y1="76" x2="206" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="322" y1="76" x2="322" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="438" y1="76" x2="438" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="554" y1="76" x2="554" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="670" y1="76" x2="670" y2="104" stroke="var(--ink-2)" stroke-width="1.4"/>
                <rect x="40" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="90" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">阈值法</text>
                <text x="90" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">灰度二值化</text>
                <rect x="156" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="206" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">边缘法</text>
                <text x="206" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">微分算子</text>
                <rect x="272" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="322" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">区域法</text>
                <text x="322" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">生长 / 合并</text>
                <rect x="388" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="438" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">图论法</text>
                <text x="438" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">最小切割</text>
                <rect x="504" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="554" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">深度学习</text>
                <text x="554" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">语义分割</text>
                <rect x="620" y="104" width="100" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                <text x="670" y="128" text-anchor="middle" font-size="13" fill="var(--ink)">水平集</text>
                <text x="670" y="148" text-anchor="middle" font-size="12" fill="var(--ink-2)">能量泛函</text>
                <text x="380" y="216" text-anchor="middle" font-size="12" fill="var(--ink-2)">本讲顺序：8.2 阈值 → 8.3–8.5 边缘 → 8.6 区域 / 图论 / 学习 → 8.7–8.8 水平集</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-2 课件六类分割方法与本讲章节的对应关系（依课件分类重绘）。</p>
            </figure>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>分割是按灰度、颜色、纹理、形状等特征把图像划分为互不交迭、内部相似区域的过程。</li>
              <li>分割是低层处理到中层分析的桥梁，输出区域标号或闭合边界。</li>
              <li>不存在通用分割方法；工程上常通过限制背景、增强目标等手段降低难度。</li>
              <li>课件路线：阈值、边缘、区域、图论、深度学习、水平集。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-threshold',
      heading: '4.2 基于阈值的分割',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>简单阈值分割：把灰度压成两类</h3>
            <p>阈值法是最直接的一类分割。课件第 87、88 页先讨论只具有两类区域的简单图像：选定一个灰度阈值 T，把所有灰度小于 T 的像素置为背景（0），其余像素置为目标（255）：</p>
            <div class="formula"><code>g(x, y) = 0　（f(x, y) &lt; T）；g(x, y) = 255　（f(x, y) ≥ T）</code></div>
            <p>课件指出，这类方法适用于目标灰度值均匀地分布在背景灰度值之外的图像，也就是直方图上目标与背景各自聚成一簇、中间有可分间隔的情形。它的缺点是：<strong>忽略了图像中目标的空间结构信息</strong>，只逐像素比较灰度，不考虑相邻像素是否属于同一区域；当灰度在目标内部不均匀、或背景随位置渐变时，单一全局阈值会把目标切碎或把背景并入目标。</p>
            <p>阈值选得合不合理，直接决定二值图的成败。课件第 89 页用同一幅带环形颗粒的图像对比了三个阈值：T = 91 时圆环轮廓基本完整；T = 130 时背景噪声被大量并入黑色区域，颗粒粘连；T = 43 时圆环边缘被削薄、部分缺口断开。可见阈值偏高或偏低都会改变目标的形状与面积。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/threshold-results.png" alt="同一幅环形颗粒图像在阈值 T=91、T=130、T=43 下的三种二值化结果对比" loading="lazy">
              <p class="fig-cap">图 4-3 不同阈值对阈值化结果的影响：(a) 原始图像；(b) T = 91；(c) T = 130；(d) T = 43（原课件《第二章 图像的基础知识》第 89 页）。</p>
            </figure>

            <h3>直方图与阈值选择的直观依据</h3>
            <p>阈值法的依据是灰度直方图：横轴为灰度级，纵轴为该灰度级的像素数。课件第 90 页给出了一幅灰度图像的直方图窗口，可见像素主要集中在若干灰度峰附近。若目标与背景在直方图上形成两个明显的峰、峰之间有低谷，阈值就宜取在谷底附近；若直方图是单峰或平坦的，全局阈值往往难以奏效。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/gray-histogram.png" alt="一幅灰度图像的灰度直方图，灰度级集中在若干峰附近" loading="lazy">
              <p class="fig-cap">图 4-4 灰度图像的直方图（原课件《第二章 图像的基础知识》第 90 页，局部）。</p>
            </figure>

            <h3>课件给出的四种阈值确定方法</h3>
            <p><strong>1）P 参数法（目标面积已知）</strong>（课件第 91 页）：设图像中目标所占面积 s<sub>w</sub> 与图像总面积 s 之比为 P = s<sub>w</sub>/s，背景面积比为 1 − P。设低灰度为背景、高灰度为目标，统计灰度值不大于 t 的像元数占总像元数之比，当该累计比例达到 P 时，对应的灰度 t 就可作为阈值。该方法的应用场合是图纸、公文等对象面积可以事先估计的图像。</p>
            <p><strong>2）峰谷法（状态法）</strong>（课件第 92 页）：统计灰度直方图，若直方图呈双峰且有明显的谷，则把谷底对应的灰度 t 作为阈值：g(i, j) = 0（f ≤ t），g(i, j) = 1（f &gt; t）。它适用于目标和背景灰度差较大、有明显谷的情况。改进思路是采用灰度加权构造新的直方图，以得到更大的峰谷比，让低谷更易辨认。</p>
            <p><strong>3）全局门限处理法（迭代阈值）</strong>（课件第 93 页）：以直方图视觉为基础，试探性地迭代更新阈值：</p>
            <ol>
              <li>选择 t 的初始估计值，通常取图像平均灰度；</li>
              <li>用阈值 t 把图像分为 C<sub>1</sub>、C<sub>2</sub> 两部分；</li>
              <li>计算区域 C<sub>1</sub>、C<sub>2</sub> 中所有像素的平均值 m<sub>1</sub>、m<sub>2</sub>；</li>
              <li>计算新阈值 t = (m<sub>1</sub> + m<sub>2</sub>) / 2；</li>
              <li>重复步骤 2 到 4，直到迭代所得 t 值之差小于事先定义的参数 ε。</li>
            </ol>
            <p><strong>4）最大类间方差法（Otsu 方法）</strong>（课件第 94 页）：假定图像 f(i, j) 的灰度区间为 [0, L−1]，选阈值 t 把像元分为 C<sub>1</sub>、C<sub>2</sub> 两组。记总像元数为 w<sub>1</sub> + w<sub>2</sub>，整体灰度均值 m = (m<sub>1</sub>w<sub>1</sub> + m<sub>2</sub>w<sub>2</sub>) / (w<sub>1</sub> + w<sub>2</sub>)；其中 C<sub>1</sub>（f &lt; t）像元数 w<sub>1</sub>、灰度均值 m<sub>1</sub>、均方差 σ<sub>1</sub>²；C<sub>2</sub>（f &gt; t）像元数 w<sub>2</sub>、灰度均值 m<sub>2</sub>、均方差 σ<sub>2</sub>²。组内方差为 σ<sub>w</sub>² = w<sub>1</sub>σ<sub>1</sub>² + w<sub>2</sub>σ<sub>2</sub>²，组间方差为：</p>
            <div class="formula"><code>σ<sub>B</sub>² = w<sub>1</sub>(m<sub>1</sub> − m)² + w<sub>2</sub>(m<sub>2</sub> − m)² = w<sub>1</sub>w<sub>2</sub>(m<sub>1</sub> − m<sub>2</sub>)²</code></div>
            <p>分析口径：组内方差越小，组内像素越相似；组间方差越大，两组差别越大。结论是 σ<sub>B</sub>²/σ<sub>w</sub>² 的值越大，分割效果越好；改变 t 的取值，使该比值最大所对应的 t 就是阈值。课件同时指出缺点：Otsu 不能反映图像的几何结构，有时判断标准与人的视觉不一致。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="双峰直方图与 Otsu 阈值示意：左右两个峰分别对应背景与目标，阈值取在谷底附近">
                <text x="380" y="28" text-anchor="middle" font-size="15" fill="var(--ink)">双峰直方图与阈值位置（依课件峰谷法 / Otsu 原理重绘）</text>
                <line x1="80" y1="220" x2="700" y2="220" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="80" y1="220" x2="80" y2="50" stroke="var(--ink-2)" stroke-width="1.4"/>
                <path d="M 80 218 Q 130 214 160 120 Q 180 60 210 120 Q 240 190 300 210 Q 360 214 400 205 Q 450 180 480 100 Q 500 60 520 100 Q 550 170 600 210 Q 650 216 700 218" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <line x1="360" y1="60" x2="360" y2="220" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="6 4"/>
                <text x="360" y="244" text-anchor="middle" font-size="13" fill="var(--ink)">阈值 t（谷底附近）</text>
                <text x="180" y="244" text-anchor="middle" font-size="13" fill="var(--ink-2)">背景峰</text>
                <text x="510" y="244" text-anchor="middle" font-size="13" fill="var(--ink-2)">目标峰</text>
                <text x="60" y="60" text-anchor="middle" font-size="12" fill="var(--ink-2)">像素数</text>
                <text x="690" y="244" text-anchor="middle" font-size="12" fill="var(--ink-2)">灰度级</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-5 双峰直方图：两个峰越分离、谷底越深，阈值法越容易得到干净的二值图。</p>
            </figure>

            <div class="src-block src-ai">
            <h3>可手算的 Otsu 小例：4×4 灰度图</h3>
            <p>下面用一幅 4×4、灰度级 0–5 的小图演示类间方差的计算过程（课件只给判据、未给完整数值例，本例为本站补充）。图像为：</p>
            <div class="formula"><code>
              [0 0 1 1]　[0 2 2 1]　[3 3 4 4]　[3 4 4 5]
            </code></div>
            <p>像素总数 N = 16。各灰度级计数：灰度 0 有 3 个，1 有 3 个，2 有 2 个，3 有 3 个，4 有 4 个，5 有 1 个。对每个候选阈值 t，把灰度 ≤ t 的像素归入 C<sub>1</sub>、其余归入 C<sub>2</sub>，按 w<sub>1</sub>w<sub>2</sub>(m<sub>1</sub> − m<sub>2</sub>)² 计算类间方差，结果如下（数值由 Python 复算）：</p>
            <table class="tbl">
              <thead><tr><th>阈值 t</th><th>w<sub>1</sub></th><th>w<sub>2</sub></th><th>m<sub>1</sub></th><th>m<sub>2</sub></th><th>σ<sub>B</sub>²</th></tr></thead>
              <tbody>
                <tr><td>0</td><td>0.188</td><td>0.812</td><td>0.00</td><td>2.85</td><td>1.234</td></tr>
                <tr><td>1</td><td>0.375</td><td>0.625</td><td>0.50</td><td>3.40</td><td>1.971</td></tr>
                <tr><td>2</td><td>0.500</td><td>0.500</td><td>0.88</td><td>3.75</td><td><strong>2.066（最大）</strong></td></tr>
                <tr><td>3</td><td>0.688</td><td>0.312</td><td>1.45</td><td>4.20</td><td>1.619</td></tr>
                <tr><td>4</td><td>0.938</td><td>0.062</td><td>2.13</td><td>5.00</td><td>0.482</td></tr>
              </tbody>
            </table>
            <p>类间方差在 t = 2 时最大，故 Otsu 阈值取 t = 2：灰度 0、1、2 判为背景，灰度 3、4、5 判为目标。手算时注意：m<sub>1</sub>、m<sub>2</sub> 是各组内部像素的平均灰度，不是组内灰度级的算术平均；w<sub>1</sub>、w<sub>2</sub> 是组内像素占总像素的比例。</p>
            </div>

            <div class="callout warn"><p class="callout-h">易错点</p>
            <ul>
              <li>全局阈值只适合目标与背景灰度可分、且背景亮度基本均匀的图像；背景渐变时应改用局部阈值或自适应阈值。</li>
              <li>Otsu 最大化的是「两组均值之差」的统计量，不包含形状、位置信息；目标内部有孔洞、细轮廓时，二值图仍可能断裂。</li>
              <li>迭代阈值法的初值取平均灰度即可，结果对初值不敏感，但终止参数 ε 要兼顾精度与计算量。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-edge-model',
      heading: '4.3 边缘模型与梯度',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>边缘的定义与分类</h3>
            <p>课件第 95、96 页把边缘分割建立在「边缘灰度值会呈现阶跃型或屋顶型变化」这一观测基础上。<strong>边缘</strong>定义为：图像中像素灰度有阶跃变化或屋顶变化的那些像素的集合。按灰度剖面形状，边缘分为两类：</p>
            <ul>
              <li><strong>阶跃状边缘</strong>：剖面从一个灰度水平在很短距离内跳到另一个灰度水平，如目标与背景的直边；</li>
              <li><strong>屋顶状边缘</strong>：剖面灰度先上升到峰值、再回落，呈尖顶或棱形，如细线、山脊状亮带。</li>
            </ul>
            <p>课件第 97、98 页进一步用一阶导数与二阶导数刻画边缘位置：</p>
            <ul>
              <li>对阶跃边缘，一阶导数在由暗变明的位置处有一个向上的阶跃（峰值），其它位置为 0，因此可用一阶导数幅度值检测边缘存在，幅度峰值一般对应边缘位置；二阶导数在阶跃上升区有一个向上脉冲、下降区有一个向下脉冲，两脉冲之间有一个过零点，其位置对应原图像中的边缘位置，二阶导数在过零点附近的符号还可判断边缘像素落在暗区还是明区。</li>
              <li>脉冲状剖面的一阶导数形状与阶跃边缘的二阶导数形状相同；它的两个二阶导数过零点分别对应脉冲的上升沿与下降沿，检测这两个过零点即可确定脉冲范围。屋顶状边缘可看作脉冲底部展开得到，其二阶导数过零点用于确定屋顶位置。</li>
            </ul>
            <p>把两类剖面放在一起比较：阶跃边缘两侧灰度不同，边缘宽度由成像模糊程度决定；屋顶边缘本身是一条亮（暗）带，剖面先升后降，两个过零点分别对应亮带的两个侧边。理解导数关系时要记住对应关系：<strong>一阶导极值 ≈ 边缘中心线，二阶导过零 ≈ 边缘两侧边界</strong>。图像噪声本质是高频小起伏，一阶梯度和二阶拉普拉斯都会把这些起伏放大成伪边缘，这也是后面各算子反复强调「先平滑、再检测」的原因。</p>
            <p class="src-ai">从信息利用角度看，边缘检测只看局部邻域的灰度变化，不判断该变化属于目标轮廓还是噪声、纹理；因此边缘图通常是「候选边界」，后续需要阈值化、非极大值抑制、边缘连接或区域合并才能形成完整目标轮廓。这一节的导数模型是后面 Roberts、Prewitt、Sobel、Kirsch 与 Laplacian 各算子的共同依据：一阶算子近似 ∂f/∂x、∂f/∂y，二阶算子近似 ∂²f/∂x² + ∂²f/∂y²。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="阶跃边缘的灰度剖面、一阶导数峰值与二阶导数过零点示意">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">阶跃边缘与一、二阶导数（依课件第 97–98 页重绘）</text>
                <text x="150" y="60" text-anchor="middle" font-size="13" fill="var(--ink-2)">灰度剖面 f</text>
                <path d="M 60 110 L 180 110 L 220 70 L 300 70" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                <text x="380" y="60" text-anchor="middle" font-size="13" fill="var(--ink-2)">一阶导数 f′</text>
                <path d="M 300 110 L 340 110 L 360 70 L 380 110 L 420 110" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <text x="600" y="60" text-anchor="middle" font-size="13" fill="var(--ink-2)">二阶导数 f″</text>
                <path d="M 520 110 L 555 110 L 565 78 L 580 110 L 595 110 L 605 142 L 620 110 L 660 110" fill="none" stroke="var(--ink-2)" stroke-width="1.6"/>
                <line x1="380" y1="150" x2="380" y2="240" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="5 4"/>
                <text x="380" y="262" text-anchor="middle" font-size="12" fill="var(--ink)">峰值 / 过零点对应边缘位置</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-6 一阶导数在边缘处取极值，二阶导数在边缘处过零；这是梯度算子与拉普拉斯算子的设计依据。</p>
            </figure>

            <h3>梯度：边缘强度与方向</h3>
            <p>课件第 100 页给出梯度算子。函数 f(x, y) 在 (x, y) 处的梯度是一个向量：</p>
            <div class="formula"><code>∇f = [∂f/∂x, ∂f/∂y]</code></div>
            <p>梯度向量的大小为 G = [(∂f/∂x)² + (∂f/∂y)²]<sup>1/2</sup>；工程上常用两种近似：G ≈ |∂f<sub>x</sub>| + |∂f<sub>y</sub>|，或 G ≈ max(|∂f<sub>x</sub>|, |∂f<sub>y</sub>|)。梯度的方向角为 φ(x, y) = tan<sup>−1</sup>(∂f<sub>y</sub>/∂f<sub>x</sub>)。用最朴素的邻域差分模板表示时，x 方向取相邻像素差 [−1, 1]，y 方向取 [−1; 1]。</p>
            <p>为了检测边缘点，选取适当阈值 T，对梯度图像做二值化：g(x, y) = 1（Grad(x, y) ≥ T），g(x, y) = 0（其它），这样就形成一幅边缘二值图像。课件指出这类朴素梯度算子的特点：仅计算相邻像素的灰度差，对噪声比较敏感，无法抑止噪声的影响。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>边缘是灰度阶跃或屋顶变化的像素集合；阶跃边缘对应一阶导峰值、二阶导过零。</li>
              <li>梯度向量给出边缘强度（幅值）与方向（方向角）；幅值可用欧氏距离、L1 或 max 近似。</li>
              <li>梯度图像经阈值二值化得到边缘图；朴素差分对噪声敏感。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-edge-operators',
      heading: '4.4 常用边缘检测算子',
      blocks: [
        {
          type: 'html',
          html: `
            <p>课件第 99 页列出可用一阶、二阶局部微分算子检测图像边缘，常用的有梯度算子、Roberts、Prewitt、Sobel、Kirsch、Laplacian，以及 N（Nevitia）方向算子族。下面按课件顺序给出各算子的模板、特点与适用口径。</p>

            <h3>Roberts 算子（2×2 对角差分）</h3>
            <p>课件第 101 页：Roberts 用 2×2 邻域沿两条对角线做差分：</p>
            <div class="formula"><code>f<sub>x</sub>′ = |f(x+1, y+1) − f(x−1, y−1)|　，　f<sub>y</sub>′ = |f(x−1, y+1) − f(x+1, y−1)|</code></div>
            <p>模板为两个对角方向上的 −1 与 +1。特点：与梯度算子检测边缘的方法类似，对噪声敏感，但效果较梯度算子略好。由于模板只跨对角两格，定位偏斜，对陡峭边缘响应较好。</p>

            <h3>Prewitt 算子（3×3 均值差分）</h3>
            <p>课件第 102 页：Prewitt 用 3×3 邻域，x、y 两个方向模板分别为：</p>
            <div class="formula"><code>
              G<sub>x</sub> = [−1 0 1; −1 0 1; −1 0 1]　，　G<sub>y</sub> = [−1 −1 −1; 0 0 0; 1 1 1]
            </code></div>
            <p>公式形式为 f<sub>x</sub>′ = |f(x+1,y−1)+f(x+1,y)+f(x+1,y+1) − f(x−1,y−1)−f(x−1,y)−f(x−1,y+1)|，y 方向同理。特点：在检测边缘的同时，能抑止噪声的影响——因为一行（列）三个像素先求和再差分，相当于做了轻度平均。</p>

            <h3>Sobel 算子（3×3 带权差分）</h3>
            <p>课件第 103 页：Sobel 在 Prewitt 的基础上对中心行（列）加权 2，模板为：</p>
            <div class="formula"><code>
              G<sub>x</sub> = [−1 0 1; −2 0 2; −1 0 1]　，　G<sub>y</sub> = [−1 −2 −1; 0 0 0; 1 2 1]
            </code></div>
            <p>对应公式：f<sub>x</sub>′ = |f(x+1,y−1)+2f(x+1,y)+f(x+1,y+1) − f(x−1,y−1)−2f(x−1,y)−f(x−1,y+1)|，f<sub>y</sub>′ 对上下行做类似差分。特点：对 4 邻域采用带权方法计算差分，能进一步抑止噪声；但检测出的边缘较宽。Sobel 是工程上最常用的一阶边缘算子之一。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="Sobel 两个 3×3 模板：x 方向左右差分，y 方向上下差分，中心权重为 2">
                <text x="220" y="30" text-anchor="middle" font-size="14" fill="var(--ink)">Gx：左右差分（中心列加权 2）</text>
                <text x="540" y="30" text-anchor="middle" font-size="14" fill="var(--ink)">Gy：上下差分（中心行加权 2）</text>
                <g font-size="14" fill="var(--ink)" text-anchor="middle">
                  <rect x="120" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="186" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="252" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <rect x="120" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="186" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="252" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <rect x="120" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="186" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="252" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="153" y="84">−1</text><text x="219" y="84">0</text><text x="285" y="84">1</text>
                  <text x="153" y="140">−2</text><text x="219" y="140">0</text><text x="285" y="140">2</text>
                  <text x="153" y="196">−1</text><text x="219" y="196">0</text><text x="285" y="196">1</text>
                  <rect x="440" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="506" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="572" y="50" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <rect x="440" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="506" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="572" y="106" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <rect x="440" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="506" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/><rect x="572" y="162" width="66" height="56" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="473" y="84">−1</text><text x="539" y="84">−2</text><text x="605" y="84">−1</text>
                  <text x="473" y="140">0</text><text x="539" y="140">0</text><text x="605" y="140">0</text>
                  <text x="473" y="196">1</text><text x="539" y="196">2</text><text x="605" y="196">1</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-7 Sobel 两个方向模板：中心位置权重为 2，其余邻域权重为 1（依课件第 103 页重绘）。</p>
            </figure>

            <h3>Kirsch 算子（八方向方向算子）</h3>
            <p>课件第 104、105 页：Kirsch 算子是方向算子，用八组 3×3 模板覆盖 0°、45°、…、315° 八个方向，模板系数由 3、−5 与中心 0 组成（如第一组 [−5 3 3; −5 0 3; −5 3 3]）。各方向间夹角为 45°。对每个模板计算响应，取最大响应作为边缘强度，其对应方向作为边缘方向；若考虑最大值的符号来确定边缘方向，利用模板对称性，只要前四个模板即可。</p>

            <h3>Laplacian 算子（二阶各向同性差分）</h3>
            <p>课件第 106、107 页：二维函数 f(x, y) 的拉普拉斯是一个二阶微分，定义为 ∇²f = [∂²f/∂x², ∂²f/∂y²]，离散形式为：</p>
            <div class="formula"><code>∇²f(x, y) = f(x+1,y) + f(x−1,y) + f(x,y+1) + f(x,y−1) − 4f(x, y)</code></div>
            <p>数字形式模板的基本要求是：作用于中心像素的系数为负数，周围像素系数为正数，系数之和必为 0。3×3 区域经验上最常用的形式是 [0 1 0; 1 −4 1; 0 1 0]。课件给出的分析：</p>
            <ul>
              <li><strong>优点</strong>：各向同性，线性和位移不变；对细线和孤立点检测效果较好。</li>
              <li><strong>缺点</strong>：对噪声敏感，对噪声有双倍加强作用；不能检测边缘的方向；常产生双像素的边缘。</li>
            </ul>
            <p>由于梯度算子和 Laplace 算子都对噪声敏感，一般在用它们检测边缘前要先对图像进行平滑。课件第 105 页还列出了 Nevitia（N）方向算子族，属于多方向二阶差分模板，本讲不展开模板细节。</p>

            <div class="src-block src-ai">
            <h3>算子对比（本站整理）</h3>
            <table class="tbl">
              <thead><tr><th>算子</th><th>阶数 / 模板</th><th>噪声抑制</th><th>方向信息</th><th>主要特点</th></tr></thead>
              <tbody>
                <tr><td>梯度差分</td><td>一阶，2 邻域</td><td>弱</td><td>有（x、y）</td><td>计算最省，噪声敏感</td></tr>
                <tr><td>Roberts</td><td>一阶，2×2 对角</td><td>弱</td><td>有（对角）</td><td>定位偏斜，对陡峭边缘响应好</td></tr>
                <tr><td>Prewitt</td><td>一阶，3×3 均值差分</td><td>中</td><td>有（x、y）</td><td>邻域求和轻度平均，抑噪</td></tr>
                <tr><td>Sobel</td><td>一阶，3×3 中心加权 2</td><td>较强</td><td>有（x、y）</td><td>工程最常用，边缘略宽</td></tr>
                <tr><td>Kirsch</td><td>一阶，8 方向模板</td><td>中</td><td>8 方向</td><td>同时给出强度与方向</td></tr>
                <tr><td>Laplacian</td><td>二阶，3×3</td><td>弱（噪声双倍加强）</td><td>无方向</td><td>各向同性，适合细线/孤立点，常出双边缘</td></tr>
              </tbody>
            </table>
            <p class="quiz-note src-ai">补充说明：课件未列入但工程上常见的 LOG（Laplacian of Gaussian）先高斯平滑再做拉普拉斯，Canny 算子在梯度幅值、非极大值抑制与双阈值连接上进一步改进；二者可作为 Sobel、Laplacian 的后续延伸阅读。</p>
            </div>

            <div class="callout warn"><p class="callout-h">易错点</p>
            <ul>
              <li>一阶算子给出边缘强度与方向；二阶算子（拉普拉斯）只反映灰度曲率变化，本身不带方向，且符号约定（中心负还是中心正）不同文献可能相反，比较结果时要先统一模板。</li>
              <li>模板系数必须满足零和（差分算子对常数灰度响应为 0）；拉普拉斯模板中心负、邻域正，系数和为 0。</li>
              <li>噪声明显的图像直接套拉普拉斯会放大噪点，先平滑再检测。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-edge-example',
      heading: '4.5 例题：Sobel 与拉普拉斯处理 5×5 矩阵',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="src-block src-ai">
            <h3>例题（课件第 108 页）</h3>
            <p><strong>题目：</strong>用 Sobel 算子和拉普拉斯算子处理以下 5×5 矩阵（原课件《第二章 图像的基础知识》第 108 页）。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/sobel-laplacian-matrix.png" alt="课件第 108 页待处理的 5×5 灰度矩阵" loading="lazy">
              <p class="fig-cap">图 4-8 课件第 108 页原矩阵：行 r1–r5、列 c1–c5（原课件《第二章 图像的基础知识》第 108 页，局部）。</p>
            </figure>
            <p>按行、列编号记录原矩阵 F：</p>
            <table class="tbl">
              <thead><tr><th></th><th>c1</th><th>c2</th><th>c3</th><th>c4</th><th>c5</th></tr></thead>
              <tbody>
                <tr><th>r1</th><td>5</td><td>5</td><td>1</td><td>6</td><td>4</td></tr>
                <tr><th>r2</th><td>7</td><td>5</td><td>2</td><td>7</td><td>7</td></tr>
                <tr><th>r3</th><td>5</td><td>8</td><td>16</td><td>7</td><td>5</td></tr>
                <tr><th>r4</th><td>6</td><td>16</td><td>8</td><td>23</td><td>6</td></tr>
                <tr><th>r5</th><td>9</td><td>8</td><td>1</td><td>4</td><td>5</td></tr>
              </tbody>
            </table>

            <h3>模板与边界假设</h3>
            <p>本讲采用课件第 103、106 页的模板：</p>
            <ul>
              <li>Sobel G<sub>x</sub>（左右差分）：[−1 0 1; −2 0 2; −1 0 1]；Sobel G<sub>y</sub>（上下差分）：[−1 −2 −1; 0 0 0; 1 2 1]。</li>
              <li>拉普拉斯：[0 1 0; 1 −4 1; 0 1 0]，即 ∇²f = 上 + 下 + 左 + 右 − 4×中心。</li>
              <li><strong>边界处理</strong>：矩阵为 5×5，3×3 模板只能覆盖内部 3×3 位置（中心位于 r2–r4、c2–c4）；外圈 r1、r5、c1、c5 不参与卷积（不外扩、不补零、不做镜像），因此下面结果表只列内部 3×3。</li>
              <li><strong>幅值口径</strong>：课件第 100 页给出 G = √(G<sub>x</sub>²+G<sub>y</sub>²)、G ≈ |G<sub>x</sub>|+|G<sub>y</sub>|、G ≈ max(|G<sub>x</sub>|, |G<sub>y</sub>|) 三种口径；本例主表用 L1 幅值 |G<sub>x</sub>|+|G<sub>y</sub>|，并附欧氏幅值供对照。所有数值由 Python 按上述模板复算。</li>
            </ul>
            <p>需要说明：课件原题只写「用 Sobel 算子和拉普拉斯算子处理以下矩阵」，未附模板与解答步骤，也未指定边界填充方式。本讲按课件第 103、106 页给出的标准模板与「只算内部可用位置」的口径完成计算；若课堂上采用八邻域拉普拉斯模板、或对外圈补零/镜像，外圈结果会不同，做题时应先写明所用模板与边界假设。</p>

            <h3>第一步：Sobel 的 x、y 方向响应</h3>
            <p>以中心 r2c2（灰度 5）为例，其 3×3 邻域为 [5 5 1; 7 5 2; 5 8 16]：</p>
            <ul>
              <li>G<sub>x</sub> = (−1·5 + 0·5 + 1·1) + (−2·7 + 0·5 + 2·2) + (−1·5 + 0·8 + 1·16) = −4 − 10 + 11 = <strong>−3</strong>；</li>
              <li>G<sub>y</sub> = (−1·5 − 2·5 − 1·1) + (0·7 + 0·5 + 0·2) + (1·5 + 2·8 + 1·16) = −16 + 21 = <strong>21</strong>。</li>
            </ul>
            <p>再核对 r3c4（灰度 7），邻域为 [2 7 7; 16 7 5; 8 23 6]：G<sub>x</sub> = (−2 + 0 + 7) + (−32 + 0 + 10) + (−8 + 0 + 6) = 5 − 22 − 2 = <strong>−19</strong>；G<sub>y</sub> = (−2 − 14 − 7) + (16 + 14 + 5) + (8 + 46 + 6) = −23 + 35 + 60 = <strong>37</strong>，与结果表一致。逐格计算全部内部位置，G<sub>x</sub> 与 G<sub>y</sub> 响应如下（行 r2–r4，列 c2–c4）：</p>
            <table class="tbl">
              <thead><tr><th>G<sub>x</sub></th><th>c2</th><th>c3</th><th>c4</th></tr></thead>
              <tbody>
                <tr><th>r2</th><td>−3</td><td>4</td><td>2</td></tr>
                <tr><th>r3</th><td>19</td><td>7</td><td>−19</td></tr>
                <tr><th>r4</th><td>7</td><td>9</td><td>−11</td></tr>
              </tbody>
            </table>
            <table class="tbl">
              <thead><tr><th>G<sub>y</sub></th><th>c2</th><th>c3</th><th>c4</th></tr></thead>
              <tbody>
                <tr><th>r2</th><td>21</td><td>34</td><td>18</td></tr>
                <tr><th>r3</th><td>27</td><td>39</td><td>37</td></tr>
                <tr><th>r4</th><td>−11</td><td>−33</td><td>−21</td></tr>
              </tbody>
            </table>

            <h3>第二步：梯度幅值</h3>
            <p>按 L1 口径 |G| = |G<sub>x</sub>| + |G<sub>y</sub>|：</p>
            <table class="tbl">
              <thead><tr><th>|G|（L1）</th><th>c2</th><th>c3</th><th>c4</th></tr></thead>
              <tbody>
                <tr><th>r2</th><td>24</td><td>38</td><td>20</td></tr>
                <tr><th>r3</th><td>46</td><td>46</td><td>56</td></tr>
                <tr><th>r4</th><td>18</td><td>42</td><td>32</td></tr>
              </tbody>
            </table>
            <p>对照欧氏口径 G = √(G<sub>x</sub>² + G<sub>y</sub>²)（保留一位小数）：</p>
            <table class="tbl">
              <thead><tr><th>|G|（L2）</th><th>c2</th><th>c3</th><th>c4</th></tr></thead>
              <tbody>
                <tr><th>r2</th><td>21.2</td><td>34.2</td><td>18.1</td></tr>
                <tr><th>r3</th><td>33.0</td><td>39.6</td><td>41.6</td></tr>
                <tr><th>r4</th><td>13.0</td><td>34.2</td><td>23.7</td></tr>
              </tbody>
            </table>
            <p>两种口径下响应最大的位置基本一致：r3c4（L1 = 56）、r3c2 与 r3c3（L1 = 46）、r4c3（L1 = 42）附近梯度较强，对应矩阵中部 16、23 等亮像素与周围暗像素之间的过渡带。</p>

            <h3>第三步：拉普拉斯响应</h3>
            <p>以中心 r3c3（灰度 16）为例：上 r2c3 = 2、下 r4c3 = 8、左 r3c2 = 8、右 r3c4 = 7，∇²f = 2 + 8 + 8 + 7 − 4×16 = 25 − 64 = <strong>−39</strong>。逐格计算：</p>
            <table class="tbl">
              <thead><tr><th>∇²f</th><th>c2</th><th>c3</th><th>c4</th></tr></thead>
              <tbody>
                <tr><th>r2</th><td>2</td><td>21</td><td>−6</td></tr>
                <tr><th>r3</th><td>10</td><td>−39</td><td>23</td></tr>
                <tr><th>r4</th><td>−34</td><td>24</td><td>−67</td></tr>
              </tbody>
            </table>
            <p>拉普拉斯响应的正负号表示中心相对于四邻域是「谷」还是「峰」：中心明显高于邻域时响应为负（如 r3c3 的 16、r4c4 的 23），中心低于邻域时响应为正。实际取边缘时常看响应绝对值是否超过阈值，或结合零交叉点判断边缘位置。</p>
            <p>把两组结果对照起来看：Sobel 幅值较强的位置（r3c2、r3c3、r3c4、r4c3）与拉普拉斯绝对值较大的位置（r3c3 = −39、r4c2 = −34、r4c4 = −67、r3c4 = 23）基本落在同一批亮暗过渡带上，说明一阶强度与二阶曲率在这里互相印证；二者数值大小不能直接比较，需要各自设定阈值。若继续做边缘二值化，可先给定幅值阈值 T，把 |G| ≥ T 的像素标为边缘点，再按方向连接成边界。</p>

            <h3>易错点与联系</h3>
            <ul>
              <li>模板方向不要混：G<sub>x</sub> 统计左右列之差，G<sub>y</sub> 统计上下行之差；模板转置或变号只会改变响应符号，不影响幅值，但会影响方向判断。</li>
              <li>拉普拉斯只取四邻域（不含对角）；若改用八邻域模板 [−1 −1 −1; −1 8 −1; −1 −1 −1]，结果数值会不同，做题时必须先写明模板。</li>
              <li>外圈像素无法形成 3×3 邻域；课件未给补边约定，本例按「只算内部位置」处理，不要在结果表里给外圈填 0 并误当作卷积结果。</li>
              <li>Sobel 响应与拉普拉斯响应不直接可比：前者是一阶梯度强度，后者是二阶曲率；边缘判别时通常先平滑，再按梯度幅值或拉普拉斯零交叉定位。</li>
            </ul>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-region',
      heading: '4.6 基于区域、图论与学习的分割',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>基于区域的分割：按相似性合并像素</h3>
            <p>课件第 109 页把区域法概括为：将图像按照相似性准则分成不同的区域。与阈值法逐像素判灰度不同，区域法同时利用像素的灰度与空间邻接关系，主要有两类做法。</p>
            <p><strong>种子区域生长法</strong>：根据预先定义的生长准则，把像素点或者子区域合并成为更大的区域。三个要素是：<strong>种子点</strong>（起始像素或小区域）、<strong>相似准则</strong>（灰度差、灰度均值、纹理或颜色距离达到多少才算同类）、<strong>停止条件</strong>（邻域内没有满足准则的像素，或区域达到预定大小）。生长过程从种子出发，逐个考察邻接像素，满足准则就并入区域，直到无法再扩展。</p>
            <p><strong>区域分裂合并法</strong>：将图像任意分成若干互不相交的区域，再按照相关准则对这些区域进行分裂或者合并——区域内部不均匀就继续分裂，相邻区域相似就合并。课件配图（第 109 页）展示了一个 4×4 编号网格逐步分裂、合并、最终标号为 ①–⑤ 五个区域的过程：先把整图按一致性条件拆分，再把相邻且同质的块并起来。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/split-merge-demo.png" alt="区域分裂合并示意图：4×4 编号网格经分裂、合并后形成五个标号区域" loading="lazy">
              <p class="fig-cap">图 4-9 区域分裂合并的网格演化过程（原课件《第二章 图像的基础知识》第 109 页，局部）。</p>
            </figure>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="区域生长流程：种子点出发，按相似准则并入邻接像素，直到停止条件">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">种子区域生长流程（依课件原理重绘）</text>
                <g font-size="12" fill="var(--ink-2)">
                  <rect x="60" y="80" width="150" height="80" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="135" y="112" text-anchor="middle" font-size="13" fill="var(--ink)">1. 选种子点</text>
                  <text x="135" y="134" text-anchor="middle">初始区域 R</text>
                  <rect x="305" y="80" width="150" height="80" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="380" y="112" text-anchor="middle" font-size="13" fill="var(--ink)">2. 考察邻接像素</text>
                  <text x="380" y="134" text-anchor="middle">按相似准则比较</text>
                  <rect x="550" y="80" width="150" height="80" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="625" y="112" text-anchor="middle" font-size="13" fill="var(--ink)">3. 满足则并入</text>
                  <text x="625" y="134" text-anchor="middle">更新 R 与准则</text>
                  <line x1="210" y1="120" x2="305" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="455" y1="120" x2="550" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                </g>
                <text x="380" y="210" text-anchor="middle" font-size="13" fill="var(--ink-2)">停止条件：邻域内无满足相似准则的像素，或区域达到预定大小</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-10 区域生长的三步循环：种子、邻接比较、并入扩展。</p>
            </figure>

            <h3>基于图论的分割</h3>
            <p>课件第 110 页：图论方法把图像分割问题与图的最小切割问题相关联。把像素看作图的节点，相邻像素之间按灰度差异赋予边权，通过移除特定的边（切割），把图划分为若干子图，从而实现分割。课件配图给出了带源点 s、汇点 t 的网格图与切割边示意。该类方法对目标的形状不敏感，常见方法包括最小支撑树方法、Normalized Cut（归一化切割）方法、Min-Max Cut 方法、Graph Cut 方法等。缺点是运算时间过长。</p>

            <h3>基于深度学习的语义分割</h3>
            <p>课件第 111 页以语义分割为例：输入图像经过 FCN-8s、CRF-RNN 等网络，逐像素给出类别标号，再与 Ground Truth（真值）对照。与前面的阈值、边缘、区域方法不同，语义分割不靠手工设计的灰度准则，而是从标注数据中学习类别特征，能区分「人、自行车、椅子、马、牛」等不同语义类别。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/semantic-segmentation.jpg" alt="语义分割示例：输入图像、FCN-8s 结果、CRF-RNN 结果与真值对照" loading="lazy">
              <p class="fig-cap">图 4-11 语义分割结果对照：Input Image、FCN-8s、CRF-RNN、Ground Truth（原课件《第二章 图像的基础知识》第 111 页，局部）。</p>
            </figure>
            <p class="src-ai">补充区分：语义分割只区分像素类别，同一类别的多个物体仍连成一片；实例分割进一步把同一类别的不同个体分开；全景分割则同时要求类别与个体。课件配图中骑车人、自行车、椅子等按颜色区分，属于语义分割的展示口径。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>区域生长依赖种子、相似准则与停止条件；分裂合并按一致性条件拆分、按相似性合并。</li>
              <li>图论分割把像素建成图，以最小切割划分区域，对形状不敏感但计算量大。</li>
              <li>语义分割逐像素分类，依赖学习得到的类别特征；实例分割进一步区分同类个体。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-levelset',
      heading: '4.7 能量泛函与水平集方法',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>从活动轮廓到能量泛函</h3>
            <p>课件第 112、113 页把基于能量泛函的分割思路概括为：使用连续曲线来表达目标边缘，定义一个能量泛函，使其自变量包括该曲线；分割过程转变为求解能量泛函最小值的过程，当能量达到最小时的曲线位置就是目标轮廓所在。按曲线表示方式，活动轮廓模型分为参数活动轮廓模型（parametric active contour model）与几何活动轮廓模型（geometric active contour model），后者的代表就是水平集方法。</p>

            <h3>水平集的来历与基本思想</h3>
            <p>课件第 114 页：水平集方法由 Osher 和 Sethian 提出，最初用于描述火苗外形的变化。基本思想是：由三维连续值曲面中具有同值的点表示平面上的闭合曲线，一般用零值的点表示曲线。也就是说，平面上的演化轮廓 C 被嵌入到一个更高一维的函数 φ(x, y) 中，C 就是 φ 的零水平集 φ(x, y) = 0；函数大于 0 的区域与小于 0 的区域分别位于曲线两侧。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="水平集隐式曲面示意：三维曲面的零等值线对应平面上的闭合轮廓">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">水平集：零等值线表示演化轮廓（依课件第 114、117 页重绘）</text>
                <path d="M 180 220 Q 260 120 380 150 Q 500 180 580 100 L 580 220 Z" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4" opacity="0.7"/>
                <path d="M 260 170 Q 340 110 440 150 Q 500 175 540 140" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
                <text x="400" y="120" text-anchor="middle" font-size="13" fill="var(--ink)">φ = 0 水平集（目标轮廓 C）</text>
                <text x="220" y="250" text-anchor="middle" font-size="12" fill="var(--ink-2)">φ &gt; 0：曲线一侧</text>
                <text x="520" y="250" text-anchor="middle" font-size="12" fill="var(--ink-2)">φ &lt; 0：曲线另一侧</text>
                <line x1="150" y1="220" x2="610" y2="220" stroke="var(--ink-2)" stroke-width="1.2"/>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-12 把轮廓藏在高一维的曲面里：曲面演化时，零等值线自动分裂、合并，无需显式跟踪曲线节点。</p>
            </figure>

            <h3>水平集方法的特点</h3>
            <p>课件第 115 页总结了三条优点：</p>
            <ul>
              <li>用隐式表达的演化曲线（面）能自然地改变拓扑结构，可以分割图像中具有复杂形状的目标对象；</li>
              <li>避免了对闭合曲线（面）演化过程的跟踪，将曲线（面）的演化转化成一个纯粹的偏微分方程数值求解问题；</li>
              <li>有较强的数学背景作为理论支撑，可以很容易扩展到高维情况。</li>
            </ul>
            <p>课件第 116、117 页同时对照了传统参数活动轮廓（Snake）存在的问题：分割结果对初始曲线的位置和形状较为敏感；难以分割凹陷区域处的目标；容易收敛到局部极值点；不能灵活地处理曲线拓扑结构的变化；能量泛函依赖曲线参数的选择，与物体的几何形状无关。引入水平集的目的，就是为曲线提供一种隐式表达方式：z = φ(x, y)，φ = 0 为曲线，φ &gt; 0 与 φ &lt; 0 分属两侧。</p>

            <h3>数值计算的一般步骤</h3>
            <p>课件第 119 页给出水平集方法的数值计算流程：</p>
            <ol>
              <li>构造出关于水平集的能量泛函；</li>
              <li>用变分法对这个能量泛函求解极小值；</li>
              <li>利用曲线演化理论所得到的公式，得到水平集随时间的演化方程（步骤 2 与步骤 3 所得式子二者等价）；</li>
              <li>利用离散差分法求解步骤 3 中得到的曲线演化方程；</li>
              <li>检查方程的解（最终的水平集）是否稳定。</li>
            </ol>

            <h3>水平集方法的分类</h3>
            <p>课件第 120 页按所利用的信息划分：边缘型水平集方法使用局部边缘信息；区域型水平集方法使用区域描述信息；混合型水平集方法同时使用局部和区域信息；多相分割使用多个水平集函数或层级演化方式。快速实现途径包括窄带法等；此外还有基于形状先验信息的水平集方法，即建立形状先验模型来约束演化结果。</p>

            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>能量泛函分割：把轮廓位置表示为曲线，最小化能量泛函得到目标轮廓。</li>
              <li>水平集用高一维函数的零等值线表示轮廓，隐式处理拓扑变化，转化为 PDE 数值求解。</li>
              <li>标准流程：构造能量 → 变分求极小 → 得演化方程 → 差分求解 → 检查稳定性。</li>
              <li>按信息来源分为边缘型、区域型、混合型与多相水平集。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-cv-lcv',
      heading: '4.8 CV 模型与 LCV 模型',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>Chan-Vese（CV）模型的提出动机</h3>
            <p>课件第 121 页：边缘型水平集方法依赖目标边缘的梯度信息，对于没有明显梯度变化或者梯度无意义的弱边缘，逼近效果不理想，对噪声敏感。Chan-Vese（CV）模型面向另一类图像：可以分割梯度无意义或边缘模糊的图像，能检测内部轮廓，对噪声不敏感。课件标注的原始文献为 Chan T, Vese LA. 2001. Active contours without edges. IEEE Transactions on Image Processing, 10(2):266-277。配图对比了测地线活动轮廓对弱边缘图像的分割结果，以及 CV 模型对弱边缘和含有内部轮廓目标的分割结果。</p>
            <p>课件第 122 页也列出了 CV 模型自身的局限：不能分割具有灰度不均匀性质（intensity inhomogeneity）的图像；对初始轮廓的设置有一定依赖性；存在重新初始化（re-initialization）问题。</p>

            <h3>CV 模型的能量构成</h3>
            <p>课件第 123 页：CV 模型把 Mumford-Shah 模型的解 u 简化为一个分段常值函数。设轮廓 C 内部灰度用常值 c<sub>1</sub> 表示、外部用常值 c<sub>2</sub> 表示，能量泛函为：</p>
            <div class="formula"><code>E<sup>CV</sup>(c<sub>1</sub>, c<sub>2</sub>, C) = μ·Length(C) + λ<sub>1</sub>∫<sub>inside(C)</sub> |u<sub>0</sub>(x,y) − c<sub>1</sub>|² dxdy + λ<sub>2</sub>∫<sub>outside(C)</sub> |u<sub>0</sub>(x,y) − c<sub>2</sub>|² dxdy</code></div>
            <p>其中 μ·Length(C) 是<strong>规约项</strong>，约束轮廓长度尽量短、避免出现细碎边界；两个积分是<strong>保真项</strong>，分别衡量内部像素与内部常值 c<sub>1</sub>、外部像素与外部常值 c<sub>2</sub> 的偏离程度。引入水平集函数 φ 后，长度项写成狄拉克函数 δ<sub>ε</sub> 正则化形式 μ·∫δ<sub>ε</sub>(φ)|∇φ| dxdy；保真项写成海氏函数 H<sub>ε</sub> 正则化形式，内部用 H<sub>ε</sub>(φ)、外部用 1 − H<sub>ε</sub>(φ) 加权。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="CV 模型能量项示意：长度规约项约束轮廓，内部外部保真项分别贴近 c1 与 c2">
                <text x="380" y="26" text-anchor="middle" font-size="15" fill="var(--ink)">CV 模型能量项构成（依课件第 123 页重绘）</text>
                <circle cx="220" cy="140" r="70" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <text x="220" y="136" text-anchor="middle" font-size="13" fill="var(--ink)">内部 c1</text>
                <text x="220" y="158" text-anchor="middle" font-size="12" fill="var(--ink-2)">保真项 λ1</text>
                <text x="430" y="100" font-size="13" fill="var(--ink)">μ·Length(C)</text>
                <text x="430" y="124" font-size="12" fill="var(--ink-2)">规约项：轮廓尽量短、光滑</text>
                <text x="430" y="160" font-size="13" fill="var(--ink)">外部 c2</text>
                <text x="430" y="184" font-size="12" fill="var(--ink-2)">保真项 λ2</text>
                <text x="220" y="230" text-anchor="middle" font-size="12" fill="var(--ink-2)">轮廓两侧分别用常值灰度拟合，偏离越小能量越低</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-13 CV 能量 = 轮廓长度规约 + 内部/外部常值拟合保真。</p>
            </figure>
            <p>课件第 124 页：通过求解能量泛函对应的 Euler-Lagrange 方程，可以得到水平集演化方程；给定初始条件 φ(x, y, 0) = φ<sub>0</sub>(x, y) 与边界条件后，按离散格式迭代更新水平集函数。CV 模型不依赖边缘梯度，因此弱边缘、内部轮廓也能被轮廓包围。</p>

            <h3>灰度不均匀与 LCV 模型的动机</h3>
            <p>课件第 127 页把灰度不均匀效应建模为：在原始图像域 X 里加入一个空间变化的光滑函数场 B，得到 X′ = BX + N。灰度不均匀在图像域中缓慢变化，在频域中一般集中在低频区域；非边缘像素点受灰度不均匀效应影响比较大。全局常值拟合的 CV 模型在这种图像上会失效，因此需要引入局部信息。</p>
            <p>课件第 125 页：Local Chan-Vese（LCV）模型把全局和局部信息融合在一起，属于混合型水平集方法，分割可不受图像中灰度不均匀效应的影响。能量形式为：</p>
            <div class="formula"><code>E<sup>LCV</sup> = α·E<sup>G</sup> + β·E<sup>L</sup> + E<sup>R</sup></code></div>
            <p>其中 E<sup>G</sup> 为全局项、E<sup>L</sup> 为局部项、E<sup>R</sup> 为规则化项；α、β 是权衡全局项和局部项效应的两个正值参数。</p>
            <ul>
              <li><strong>全局项（全局保真项）</strong>（课件第 126 页）：与 CV 保真项同构，用整幅图像的内部、外部常值拟合；全局能量最小对应轮廓两侧整体灰度差异最大化。</li>
              <li><strong>局部项（局部保真项）</strong>（课件第 128 页）：在局部窗口内用卷积平均得到局部灰度，比较局部拟合值与局部常值；灰度不均匀是缓慢变化的，图像在较小局部区域中灰度仍保持均匀，总的目标灰度分布与背景灰度分布不同。如果目标像素灰度比分域内背景像素高，则其灰度必然也会比局部均值高。</li>
              <li><strong>规则化项</strong>（课件第 129–131 页）：长度惩罚项 L(C) = ∮|∇H(φ)| dxdy，对曲线长度变化形成约束，使演化曲线在总能量最小时尽量短；距离惩罚项 P(φ) = ∫½(|∇φ| − 1)² dxdy，衡量水平集函数与符号距离函数的相似性，避免水平集的重新初始化。规则化项整体写作 E<sup>R</sup> = μ·Length(C) + ν·P(φ)。</li>
            </ul>

            <h3>参数取值、纹理表达与终止准则</h3>
            <p>课件第 132 页给出 α、β 的取值口径：灰度分布均匀的图像，α 应接近或等于 β，全局项和局部项作用基本相同；灰度分布不均匀的图像，α 应小于 β，使局部项的效果得到进一步加强。</p>
            <p>课件第 135、136 页讨论纹理信息：针对图像类型选择合适的纹理表达形式，并从原始图像中抽取对应纹理信息，再把分割看作对目标函数的优化或求极值问题。Gabor 滤波器会引入过多冗余信息、产生大量特征通道；结构张量相关表达在固定尺度上与所有 Gabor 滤波器具有相同的纹理判别性能，且具有旋转不变性。扩展型结构张量（EST）在每个尺度上产生六个特征通道，其中三个特征通道含有灰度信息；用所有特征通道的均值替换源图像，作为水平集模型的输入。</p>
            <p>课件第 137 页给出水平集演化的终止准则：当曲线长度变化的绝对值 |L(C) − L(C−1)| 在一个给定的迭代次数阈值 r 里一直小于事先设置的阈值 ε<sub>min</sub>，则水平集演化应该终止。课件第 133、134 页列出了固定水平集函数时 c<sub>1</sub>、c<sub>2</sub>、d<sub>1</sub>、d<sub>2</sub> 的表达式与对应的水平集演化方程、Neumann 边界条件，属于模型实现细节，本讲不逐式展开。</p>

            <h3>课件实验结果</h3>
            <p>课件第 138 页展示了 LCV 模型的两组实验：第一行是灰度均匀的人工噪声图像，从初始轮廓经 20 次迭代到 40 次迭代，轮廓逐步贴近六个亮斑；第二行是真实 DNA 通道图像，从初始轮廓经 10 次迭代到 25 次迭代，逐个包围亮斑。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/lcv-experiments.png" alt="LCV 模型分割人工噪声图像与真实 DNA 通道图像的迭代过程" loading="lazy">
              <p class="fig-cap">图 4-14 LCV 模型实验：上排人工噪声图像（40 次迭代），下排真实 DNA 通道图像（25 次迭代）（原课件《第二章 图像的基础知识》第 138 页）。</p>
            </figure>
            <p>课件第 139 页对比了 CV 模型与 LCV 模型分割三幅真实灰度不均匀血管图像的结果：中间列为 CV 模型结果（迭代 50、100、74 次），边缘在灰度渐变处偏移或漏检；右列为 LCV 模型结果（迭代 34、36 次），轮廓更贴合血管。第 140 页进一步对比 LBF 模型与 LCV 模型在同类血管图像上的结果，LCV 轮廓在分叉与弯曲处更连续。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch4/cv-lcv-vessels.png" alt="CV 模型与 LCV 模型分割灰度不均匀血管图像的实验对比" loading="lazy">
              <p class="fig-cap">图 4-15 CV 模型与 LCV 模型分割三幅灰度不均匀血管图像的实验对比（原课件《第二章 图像的基础知识》第 139 页，局部）。</p>
            </figure>

            <div class="callout warn"><p class="callout-h">易错点与口径</p>
            <ul>
              <li>CV 模型拟合的是分段常值区域，不能处理灰度在目标内部渐变的图像；这类场景要靠局部项（LCV）或局部拟合模型。</li>
              <li>α、β 的大小方向不要记反：均匀图像二者接近；不均匀图像局部项为主，β 相对更大。</li>
              <li>课件按模型原始口径陈述能量项与边界条件；本讲未补充论文中的数值实现细节，复现时应以模型原文与所用代码为准。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-dip4-summary',
      heading: '4.9 小结与自测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲知识脉络</h3>
            <p>图像分割把像素组织成区域或轮廓，课件按六条路线展开：阈值法看灰度直方图；边缘法用微分算子找灰度突变；区域法按相似性生长或分裂合并；图论法把分割建成最小切割；深度学习法逐像素学习类别；水平集与 CV/LCV 模型把轮廓演化写成能量泛函的极小化问题。前四类方法多为局部、显式的空域操作，水平集一类方法是隐式、连续模型，能处理拓扑变化与复杂形状。</p>
            <div class="callout key"><p class="callout-h">核心结论</p><ul>
              <li>阈值分割的关键是阈值选择：P 参数法、峰谷法、迭代全局门限法、Otsu 最大类间方差法各有适用条件。</li>
              <li>一阶算子（Roberts、Prewitt、Sobel、Kirsch）给出边缘强度与方向；二阶拉普拉斯反映曲率、不带方向，且对噪声双倍敏感。</li>
              <li>区域生长三要素：种子、相似准则、停止条件；分裂合并按一致性条件拆分、按相似性合并。</li>
              <li>水平集用零等值线表示轮廓，规避显式拓扑跟踪；CV 模型用分段常值拟合，LCV 融合全局与局部信息以对抗灰度不均匀。</li>
            </ul></div>

            <div class="src-block src-ai">
            <h3>自测与思考题（附参考答案）</h3>
            <p><strong>1.</strong> 一幅图像的直方图呈明显双峰、中间有深谷，应优先选用哪种阈值方法？若直方图平坦、单峰，全局阈值法为什么容易失效？</p>
            <p>参考答案：优先用峰谷法（谷底取阈值），也可用 Otsu 自动选阈值。直方图平坦或单峰时，目标与背景灰度在统计上不可分，单一阈值无法把两类像素分开，二值图会出现大量误分，需要局部阈值、边缘或区域方法。</p>
            <p><strong>2.</strong> Sobel 模板 G<sub>x</sub> = [−1 0 1; −2 0 2; −1 0 1] 中，中心列权重为 2 起到什么作用？为什么 Sobel 比 Prewitt 更能抑止噪声？</p>
            <p>参考答案：中心行（列）权重 2 突出邻域中心位置的差分贡献，使模板在加权差分的同时保留邻域平均效果；Prewitt 对三行（列）等权求和，Sobel 对中心加权 2，等价于更强的局部平滑，因而进一步抑止噪声，代价是检测出的边缘略宽。</p>
            <p><strong>3.</strong> 拉普拉斯模板 [0 1 0; 1 −4 1; 0 1 0] 为什么要求中心为负、邻域为正且系数和为 0？对常数灰度图像的响应是多少？</p>
            <p>参考答案：差分算子必须对常数灰度（平坦区域）响应为 0，所以系数和为 0；中心负、邻域正是二阶曲率的标准符号约定。常数图像四邻域等于中心，∇²f = 4f − 4f = 0。</p>
            <p><strong>4.</strong> CV 模型的能量由哪几部分构成？它为什么能检测梯度不明显的内部轮廓？灰度不均匀图像上 CV 为什么会失效，LCV 如何补救？</p>
            <p>参考答案：CV 能量 = μ·Length(C) 长度规约项 + λ<sub>1</sub> 内部常值拟合保真项 + λ<sub>2</sub> 外部常值拟合保真项。它不依赖边缘梯度，只比较轮廓两侧与各自常值的偏离，因此弱边缘、内部轮廓也能被包围。灰度不均匀时同一侧灰度整体漂移，全局常值拟合失真；LCV 在全局项之外加入局部窗口拟合项与规则化项，用局部均匀性对抗缓慢变化的灰度偏置。</p>
            <p><strong>5.</strong> 区域生长法选定种子点后，相似准则选择不当会出现哪两类典型错误？</p>
            <p>参考答案：准则过松会把背景或邻近目标并入区域，造成区域粘连、过分割的反面（欠分割）；准则过严会把同一目标切碎，区域内部断裂。种子位置、灰度差阈值与停止条件需要配合图像对比度调整。</p>
            </div>

            <h3>延伸阅读与动手练习</h3>
            <ul>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Otsu%27s_method">Otsu's method（维基百科）</a>，对照本讲 4×4 小例，理解类间方差最大化与直方图双峰之间的关系。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Sobel_operator">Sobel operator</a>、<a href="https://en.wikipedia.org/wiki/Canny_edge_detector">Canny edge detector</a> 与 <a href="https://en.wikipedia.org/wiki/Laplacian_of_Gaussian">Laplacian of Gaussian</a>，比较一阶梯度、二阶过零与非极大值抑制、双阈值连接的差别。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Region_growing">Region growing</a>、<a href="https://en.wikipedia.org/wiki/Watershed_(image_processing)">Watershed</a> 与 <a href="https://en.wikipedia.org/wiki/Graph_cut">Graph cut</a>，把区域法与图论法的分割依据对照起来。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Level_set_method">Level set method</a> 与 <a href="https://en.wikipedia.org/wiki/Active_contour_model">Active contour model</a>，理解参数活动轮廓与几何活动轮廓的区别。</li>
              <li>动手练习：在 scikit-image 文档中查阅 <a href="https://scikit-image.org/docs/stable/api/skimage.filters.html#skimage.filters.threshold_otsu">threshold_otsu</a> 与 <a href="https://scikit-image.org/docs/stable/api/skimage.segmentation.html">skimage.segmentation</a>，取一张灰度照片分别用全局阈值、Otsu、Sobel 边缘和区域生长思路处理，对比边缘连续性与区域完整性。</li>
            </ul>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 220" role="img" aria-label="本讲六条分割路线总览：阈值、边缘、区域、图论、学习、水平集，各自依据与输出">
                <text x="380" y="28" text-anchor="middle" font-size="15" fill="var(--ink)">第 4 讲分割路线总览</text>
                <g font-size="12" fill="var(--ink-2)" text-anchor="middle">
                  <rect x="40" y="70" width="105" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="92" y="100" font-size="13" fill="var(--ink)">阈值</text><text x="92" y="124">灰度分布</text><text x="92" y="142">二值区域</text>
                  <rect x="165" y="70" width="105" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="217" y="100" font-size="13" fill="var(--ink)">边缘</text><text x="217" y="124">灰度梯度</text><text x="217" y="142">候选边界</text>
                  <rect x="290" y="70" width="105" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="342" y="100" font-size="13" fill="var(--ink)">区域</text><text x="342" y="124">邻接相似性</text><text x="342" y="142">合并区域</text>
                  <rect x="415" y="70" width="105" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="467" y="100" font-size="13" fill="var(--ink)">图论</text><text x="467" y="124">边权切割</text><text x="467" y="142">子图划分</text>
                  <rect x="540" y="70" width="105" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="592" y="100" font-size="13" fill="var(--ink)">学习</text><text x="592" y="124">类别特征</text><text x="592" y="142">像素标号</text>
                  <rect x="640" y="70" width="80" height="80" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="680" y="100" font-size="13" fill="var(--ink)">水平集</text><text x="680" y="124">能量极小</text><text x="680" y="142">闭合轮廓</text>
                </g>
                <text x="380" y="190" text-anchor="middle" font-size="12" fill="var(--ink-2)">选择路线前先判断：目标与背景在灰度、梯度、邻接相似性还是语义上可分</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-16 本讲六条分割路线的依据与输出对照。</p>
            </figure>
            <p>复习时建议把每条方法对应到「它利用什么特征、输出什么、失效条件是什么」三句话上：阈值利用灰度分布，边缘利用灰度梯度，区域利用邻接相似性，图论利用边权，水平集利用能量极小化。遇到新图像先判断可分性条件，再选择合适的分割路线。本讲与前后讲的联系：第 3 讲空域增强在像素级改善对比度、抑制噪声，为阈值与边缘检测准备了更干净的输入；本讲把像素划分为区域与边界，下一讲第 5 讲在这些局部描述之上提取 LBP、HOG、Haar 特征；第 6 讲对应《第6章 图像压缩》，第 7 讲起转入变换域主线。</p>`,
        },
      ],
    },
  ],
};

export default ch4;
