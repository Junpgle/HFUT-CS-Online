/* 第 8 讲 频域图像增强 —— 依据「数字图像处理及应用-第七八九章」第八章整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch8: GenChapter = {
  id: 'deck8',
  no: '第8讲',
  title: '频域图像增强',
  subtitle: '频域滤波流程 · 理想/巴特沃思/高斯低通与高通 · 振铃 · 高频提升与高频加强',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《数字图像处理及应用 第七至九章》第八章，PDF 第 41–104 页（8.4 节引用的附件第 44 页 16 级→10 级直方图均衡化例题，属第 3 章空域增强技术，完整解答见第 3 讲 3.4.3 节）。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>频域增强的核心思想是：先通过傅里叶变换把图像拆成不同频率的分量，再用滤波器函数 H(u, v) 放大或抑制某些频率，最后反变换回空间域。低通滤波保留整体亮度、抑制细节与噪声；高通滤波保留边缘、抑制缓慢变化的背景。滤波器的形状和截止频率决定了「平滑多少、锐化多少」，也决定了是否出现振铃。本讲承接第 7 讲的二维 DFT 与卷积定理，第八章对应课件为 pdf1 第 41–104 页。</p>',
  toc: [
    { id: 'sec-dip8-flow', text: '8.1 频域滤波的基本流程', level: 2 },
    { id: 'sec-dip8-low', text: '8.2 低通滤波：平滑与去噪', level: 2 },
    { id: 'sec-dip8-high', text: '8.3 高通滤波：锐化与边缘', level: 2 },
    { id: 'sec-dip8-emphasis', text: '8.4 高频提升与组合增强', level: 2 },
    { id: 'sec-dip8-practice', text: '8.5 滤波器比较与工程要点', level: 2 },
    { id: 'sec-dip8-summary', text: '8.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip8-flow',
      heading: '8.1 频域滤波的基本流程',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>

            <h3>为什么要在频率域做增强</h3>
            <p>第 7 讲已经建立了二维傅里叶变换：一幅图像的灰度起伏可以分解成若干不同频率、不同方向的正弦/余弦分量。把图像拿到频率域处理，主要有三方面理由（对应课件第 42 页）：</p>
            <ul>
              <li><strong>频率成分与空间外表有明确对应关系</strong>：一些在空间域表述起来很绕的增强任务（例如「压掉周期性条纹」「只保留某一尺度以下的结构」），在频率域里只是保留或剪掉某一块频谱，变得非常普通；</li>
              <li><strong>滤波在频率域更直观</strong>：滤波器函数 H(u, v) 长什么样、通哪一段、拦哪一段，一目了然，也便于解释空间域模板为什么会产生模糊、振铃等性质；</li>
              <li><strong>便于试验和全面控制参数</strong>：给定一个问题，可以先在频率域迅速试出截止频率、滤波器族、阶数等参数；一旦找到合适的滤波器，工程上通常再回到空间域用更小的模板或硬件实现。</li>
            </ul>
            <p class="src-ai">需要提醒：频域设计并不等于频域部署。大核卷积在频率域用乘法实现更划算，而 3×3、5×5 这类小核在空间域直接卷积往往更快；两条路由性能和核的大小决定，本讲后续会反复对照。</p>

            <h3>频率分量与图像空间特征的对应</h3>
            <p>中心化之后，频谱原点 <code>(u, v) = (M/2, N/2)</code> 对应直流分量。最慢的变化就是整幅图的平均灰度（课件第 43 页）：</p>
            <div class="formula"><code>F(0, 0) = (1/MN) Σ<sub>x=0</sub><sup>M-1</sup> Σ<sub>y=0</sub><sup>N-1</sup> f(x, y) = 整幅图像的平均灰度</code></div>
            <p>从原点向外走（课件第 44 页）：低频对应图像的<strong>慢变化分量</strong>，如大片背景、平缓的灰度过渡；越往高频走，对应<strong>变化越快的灰度级</strong>，如边缘、纹理、噪声等尖锐部分。记住这条对应关系，后面所有低通、高通滤波器的效果都能由此推出。</p>

            <h3>频域滤波的六个标准步骤</h3>
            <p>频域滤波的标准流程（课件第 45、47 页）如下，与第 7 讲的中心化、DFT 衔接：</p>
            <ol>
              <li>用 <code>(−1)<sup>x+y</sup></code> 乘以输入图像，把频谱中心平移到频率矩形的原点；</li>
              <li>计算上一步结果的二维 DFT，得到 <code>F(u, v)</code>；</li>
              <li>用滤波器函数 <code>H(u, v)</code> 逐元素乘以 <code>F(u, v)</code>，得到 <code>G(u, v) = H(u, v) · F(u, v)</code>；</li>
              <li>计算上一步结果的反 DFT；</li>
              <li>取反变换结果的实部（理想情况下虚部应接近 0，残留的只是数值误差）；</li>
              <li>再乘 <code>(−1)<sup>x+y</sup></code>，抵消第 1 步的平移，得到增强图像 <code>g(x, y)</code>。</li>
            </ol>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="频域滤波六步流程：输入图像、中心化、DFT、乘滤波器、反 DFT、取实部并反中心化">
                <defs><marker id="arr41" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <rect x="20" y="95" width="108" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="74" y="120" text-anchor="middle">输入图像</text>
                  <text x="74" y="140" text-anchor="middle" fill="var(--ink-2)">f(x, y)</text>
                  <line x1="128" y1="125" x2="158" y2="125" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="162" y="95" width="108" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="216" y="120" text-anchor="middle">中心化</text>
                  <text x="216" y="140" text-anchor="middle" fill="var(--ink-2)">(−1)<tspan baseline-shift="super" font-size="12">x+y</tspan></text>
                  <line x1="270" y1="125" x2="300" y2="125" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="304" y="95" width="108" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="358" y="120" text-anchor="middle">DFT</text>
                  <text x="358" y="140" text-anchor="middle" fill="var(--ink-2)">F(u, v)</text>
                  <line x1="412" y1="125" x2="442" y2="125" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="446" y="95" width="108" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="500" y="120" text-anchor="middle">乘滤波器</text>
                  <text x="500" y="140" text-anchor="middle" fill="var(--ink-2)">H·F = G</text>
                  <line x1="554" y1="125" x2="584" y2="125" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="588" y="95" width="108" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="642" y="118" text-anchor="middle">反 DFT</text>
                  <text x="642" y="138" text-anchor="middle" fill="var(--ink-2)">取实部、反中心化</text>
                </g>
                <text x="380" y="205" text-anchor="middle" font-size="13" fill="var(--ink-2)">增强图像 g(x, y)：频域乘法 ↔ 空间域卷积（卷积定理）</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-1 频域滤波六步流程示意（依课件第 47 页 FIGURE 4.5 原理重绘）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/freq-domain-flow.jpg" alt="课件 FIGURE 4.5 频域滤波基本步骤流程图" loading="lazy">
              <p class="fig-cap">图 8-2 频域滤波的基本步骤：预处理 → 傅里叶变换 → 乘滤波器 H(u, v) → 反傅里叶变换 → 后处理（原课件《数字图像处理及应用》第八章 第 47 页）。</p>
            </figure>

            <h3>逐元素相乘与卷积定理</h3>
            <p>第 3 步的相乘是<strong>逐元素（element-wise）相乘</strong>：H 的第一个元素乘 F 的第一个元素，第二个乘第二个，依此类推（课件第 46 页）。一般 F 的元素是复数，而 H 的元素取实数；实数 H 只改变各频率分量的幅度，<strong>不改变相位</strong>——这一点很重要，因为图像的结构信息很大程度上保存在相位里。</p>
            <p>频域滤波之所以能等价于空间域滤波，依据是卷积定理（课件第 54、55 页）：空间域卷积对应频域乘积，反之频域乘积对应空间域卷积。</p>
            <div class="formula"><code>f(x, y) * h(x, y)  ↔  F(u, v) · H(u, v)</code></div>
            <p class="src-ai">缩放约定提醒：本讲课件沿用离散卷积自带 1/MN 因子的定义，在该定义下上述对应式精确成立；若采用通常不带 1/MN 的循环卷积，反变换结果会相差 MN 倍，需要在空域补乘 MN 或把反变换归一化。这一点与第 7 讲卷积/相关定理的说明一致。</p>
            <p>反过来，频域两个函数相乘对应空间域卷积。于是设计一个频域滤波器 H，就等价于在空间域找到一个核 h，二者是一对傅里叶变换对。</p>

            <h3>冲激与冲激响应：为什么滤波器在空域是一个「模板」</h3>
            <p>课件第 56–58 页用冲激函数把这件事讲透：在 <code>(x<sub>0</sub>, y<sub>0</sub>)</code> 处强度为 A 的冲激只在该点取 A、其余全为 0。按本讲带 1/MN 的正变换定义，原点处单位冲激 <code>δ(x, y)</code> 的傅里叶变换为常数 <code>1/MN</code>：</p>
            <div class="formula"><code>𝔽[δ(x, y)] = (1/MN) Σ<sub>x=0</sub><sup>M-1</sup> Σ<sub>y=0</sub><sup>N-1</sup> δ(x, y) e<sup>−j2π(ux/M+vy/N)</sup> = 1/MN</code></div>
            <p class="src-ai">若改用无归一化的正变换定义，该常数为 1；本讲与第 7 讲一致，统一采用带 1/MN 的口径。若空间域滤波器核为 h(x, y)，其傅里叶变换就是 H(u, v)，那么：</p>
            <ul>
              <li>冲激 <code>A δ(x − x<sub>0</sub>, y − y<sub>0</sub>)</code> 的频谱为 <code>A e<sup>−j2π(u x<sub>0</sub>/M + v y<sub>0</sub>/N)</sup></code>；</li>
              <li>滤波结果 <code>f * h</code> 可以理解为：在原图每个灰度冲激处，复制一个 h 的形状，再按灰度叠加。</li>
            </ul>
            <p>这也解释了后面要反复见到的现象：频域滤波器截止越陡，对应的空域核 h 旁瓣越多，叠到边缘上就形成亮暗相间的波纹。课件第 59 页还指出一条实用路线：可以先在频率域直观地指定滤波器，反变换得到 h 后，再以它为指导在空间域构造更小的模板。</p>

            <h3>三类基本滤波器与陷波滤波</h3>
            <p>课件第 48 页把基本滤波器分为：陷波（notch）滤波器、低通（平滑）滤波器、高通（锐化）滤波器。陷波滤波器在原点处挖一个凹陷：除直流点取 0 外其余频率保持 1（课件第 49 页），即 <code>H(0, 0) = 0</code>、其余 <code>H(u, v) = 1</code>。由于平均灰度被置零，结果图整体灰度下降；它主要用来识别由某些局部化频率成分引起的空间图像效果，例如周期性条纹噪声。低通与高通是本讲主体，下面两节分别展开。</p>

            <h3>例：同一原图的低通、高通与陷波效果对照</h3>
            <p>课件第 52 页 FIGURE 4.7 用同一张 SEM 芯片显微图做低通与高通对照：左侧是原图；中间上下分别是低通、高通两族频域传递函数曲面；右侧上排是低通滤波结果（模糊），下排是高通滤波结果（锐化）。低通压掉高频后，芯片表面的细微颗粒、细长引线边缘被抹平，整体呈柔和灰面；高通保留高频后，平缓背景被压暗，引线、焊点、颗粒轮廓被勾出来。两族函数满足互补关系 <code>H<sub>hp</sub> = 1 − H<sub>lp</sub></code>，效果方向正好相反。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/lowpass-highpass-demo.jpg" alt="同一原图的低通模糊结果与高通锐化结果对照" loading="lazy">
              <p class="fig-cap">图 8-14 低通与高通滤波举例：原图、低通/高通传递函数曲面、低通模糊结果与高通锐化结果（原课件《数字图像处理及应用》第八章 第 52 页）。</p>
            </figure>
            <p>课件第 50 页的陷波演示是另一组对照：左图为原始显微图，右图为陷波滤波结果。除直流点外其余频率保持不变，图像结构仍在，但整幅图的平均灰度被置零，背景明显变暗；这类处理用来识别由某些局部化频率成分引起的空间效果，例如周期性条纹。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/notch-filter-dark.jpg" alt="陷波滤波使整幅图像整体灰度降低" loading="lazy">
              <p class="fig-cap">图 8-15 陷波滤波演示：直流分量被置零后整体平均灰度级降低（原课件《数字图像处理及应用》第八章 第 50 页）。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-dip8-low',
      heading: '8.2 低通滤波：平滑与去噪',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>任务直觉：衰减高频，保留低频</h3>
            <p>边缘和噪声等尖锐变化处于傅里叶变换的高频段；把高频成分衰减掉，图像就变得平滑（课件第 65 页）。设频率点 <code>(u, v)</code> 到频谱中心的距离为</p>
            <div class="formula"><code>D(u, v) = √[(u − M/2)<sup>2</sup> + (v − N/2)<sup>2</sup>]</code></div>
            <p><code>D<sub>0</sub></code> 为截止频率。本讲介绍三种低通滤波器：理想低通（ILPF）、巴特沃思低通（BLPF）、高斯低通（GLPF），三者的通带形状从「最硬」过渡到「最软」。</p>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>滤波器</th><th>传递函数 H(u, v)</th><th>过渡带</th><th>空域表现</th></tr></thead>
              <tbody>
                <tr><td>理想低通 ILPF</td><td>D ≤ D<sub>0</sub> 时 H = 1；D &gt; D<sub>0</sub> 时 H = 0</td><td>矩形硬切，最陡</td><td>振铃明显，实际很少直接使用</td></tr>
                <tr><td>巴特沃思低通 BLPF（n 阶）</td><td><code>H = 1 / [1 + (D/D<sub>0</sub>)<sup>2n</sup>]</code></td><td>随阶数 n 可调，介于两者之间</td><td>n 越大越接近理想，振铃越强</td></tr>
                <tr><td>高斯低通 GLPF</td><td><code>H = exp[−D<sup>2</sup>/(2D<sub>0</sub><sup>2</sup>)]</code></td><td>钟形，最平缓</td><td>没有旁瓣，无明显振铃</td></tr>
              </tbody>
            </table>
            </div>

            <h3>截止频率选多大：功率谱视角</h3>
            <p>课件第 68 页用功率谱决定 D<sub>0</sub>。功率谱为 <code>P(u, v) = |F(u, v)|<sup>2</sup> = R<sup>2</sup> + I<sup>2</sup></code>。以频谱中心为圆心、半径 D<sub>0</sub> 的圆所包含的功率占总功率的百分比为：</p>
            <div class="formula"><code>α = 100 · [ Σ<sub>圆内</sub> P(u, v) ] / [ Σ<sub>全部</sub> P(u, v) ]</code></div>
            <p>课件第 69 页 FIGURE 4.11 是一张 500×500 测试图及其傅里叶频谱，频谱上叠加了半径 5、15、30、80、230 像素的同心圆，各圆分别包含 92.0%、94.6%、96.4%、98.0%、99.5% 的图像功率。把这些数字按课件口径对照：半径 5 已经圈住 92.0% 的功率，半径 15 圈住 94.6%，半径 30 圈住 96.4%，半径 80 圈住 98.0%，半径 230 圈住 99.5%。可见图像能量高度集中在低频；截止频率越低，砍掉的功率越多，模糊也越重。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/ilpf-spectrum-power-circles.jpg" alt="500×500 测试图频谱与五个截止半径圆及功率占比" loading="lazy">
              <p class="fig-cap">图 8-16 理想低通截止频率的功率谱判据：半径 5、15、30、80、230 的圆分别包含 92.0%、94.6%、96.4%、98.0%、99.5% 的功率（原课件《数字图像处理及应用》第八章 第 69 页）。</p>
            </figure>

            <h3>理想低通滤波器与振铃</h3>
            <p>理想低通把 D<sub>0</sub> 之外的高频全部截断（课件第 66、67 页）。它在频域是一个圆盘形硬窗。课件第 70 页给出同一原图在 D<sub>0</sub> = 5、15、30、80、230 下的结果：半径越小模糊越重，半径越大越接近原图；同时各幅结果的边缘两侧都出现明暗相间的波纹，即<strong>振铃（ringing）</strong>。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/ilpf-ringing.jpg" alt="理想低通滤波器在不同截止半径下的滤波结果与振铃现象" loading="lazy">
              <p class="fig-cap">图 8-3 理想低通滤波举例：D<sub>0</sub> 越小模糊越大，各结果边缘可见振铃波纹（原课件《数字图像处理及应用》第八章 第 70 页）。</p>
            </figure>
            <p>振铃的来源可以从空域核理解（课件第 71 页 FIGURE 4.13）：理想低通的空域点扩散函数从一个亮点开始，向外呈一圈圈明亮圆环；把这个核在原图每个冲激处复制叠加，边缘两侧就被盖上同心环纹，表现为过冲与振荡。课件用一个五点冲激做演示：黑色背景上 5 个明亮像素看作冲激 f(x, y)；与空域核 h(x, y) 卷积后，等价于在每个冲激位置复制一个 h 的同心环形状再叠加，五个核相互交叠，环纹在亮暗交界两侧尤其明显，这就是振铃现象在空域上的直接来源。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/ilpf-psf-impulse-convolution.jpg" alt="ILPF 空域点扩散函数、五点冲激及其卷积叠加的振铃机理" loading="lazy">
              <p class="fig-cap">图 8-17 振铃机理：半径 5 的 ILPF 空域核呈同心圆环；五点冲激与该核卷积后，在每个冲激处复制环核叠加，形成环纹（原课件《数字图像处理及应用》第八章 第 71 页）。</p>
            </figure>
            <p class="quiz-note src-ai">概念辨析：一维类比下，频域矩形窗对应的空域核是 sinc 函数；二维圆对称理想低通的空域 PSF 是 jinc（一阶贝塞尔函数型），径向旁瓣同样造成明暗波纹，二者不要混为一谈。本讲凡提到「矩形窗 ↔ sinc」，均指一维类比。</p>

            <h3>巴特沃思低通：用阶数调节软硬</h3>
            <p>n 阶巴特沃思低通（课件第 72 页）没有理想滤波器那样明显的截断，通带与阻带之间平滑过渡：</p>
            <div class="formula"><code>H(u, v) = 1 / [ 1 + (D(u, v)/D<sub>0</sub>)<sup>2n</sup> ]</code></div>
            <p>手算算例：当 <code>D = D<sub>0</sub></code>，括号内为 1，故 <code>H = 1/(1+1) = 0.5</code>（最大值在 D = 0 处为 1）。再取 n = 2：D = 2D<sub>0</sub> 时 <code>H = 1/(1+16) ≈ 0.059</code>；D = 0.5D<sub>0</sub> 时 <code>H = 1/(1+1/16) ≈ 0.941</code>。阶数 n 越大，曲线在 D<sub>0</sub> 附近越陡，越接近理想低通。</p>
            <p>课件第 73、75 页对比了阶数 n = 1、2、5、20 的空域模板与灰度剖面：n = 1 无振铃和负值；n = 2 轻微振铃和负值；n = 5 振铃和负值明显；n = 20 已与 ILPF 相似。二阶 BLPF 通常处于「有效低通」和「可接受振铃」之间，是实用中常用的折中。</p>
            <p>课件第 74 页 FIGURE 4.15 给出二阶 BLPF 在半径 5、15、30、80、230 下的完整结果：半径 5 时大面积模糊、细节基本消失；半径 15、30 时大块灰面恢复、细条纹仍被平滑；半径 80、230 时结果与原图接近。与同半径的 ILPF 结果相比，BLPF 过渡更平缓，边缘两侧的环纹明显减轻。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/blpf-radius-results.jpg" alt="二阶巴特沃思低通在五个截止半径下的滤波结果" loading="lazy">
              <p class="fig-cap">图 8-18 二阶 BLPF 滤波结果：截止半径 5、15、30、80、230，半径越小模糊越重，过渡较 ILPF 平缓（原课件《数字图像处理及应用》第八章 第 74 页）。</p>
            </figure>

            <h3>高斯低通：最平滑的过渡</h3>
            <p>高斯低通（课件第 76 页）定义为：</p>
            <div class="formula"><code>H(u, v) = exp[ −D<sup>2</sup> / (2D<sub>0</sub><sup>2</sup>) ]</code></div>
            <p>手算算例：D = D<sub>0</sub> 时 <code>H = e<sup>−1/2</sup> ≈ 0.607</code>；D = 2D<sub>0</sub> 时 <code>H = e<sup>−2</sup> ≈ 0.135</code>。高斯函数的傅里叶变换仍是高斯，空域核同样是高斯、没有旁瓣，因此 GLPF 不产生振铃。课件第 79 页指出：GLPF 达不到同截止频率二阶 BLPF 的平滑强度；若需要严格控制通带与阻带之间的过渡，选 BLPF，代价是可能出现振铃。</p>
            <p>课件第 78 页 FIGURE 4.18 是 GLPF 在半径 5、15、30、80、230 下的结果：同样半径越小模糊越重，但整组结果看不到 ILPF 那样的同心环纹；与同截止频率的二阶 BLPF 相比，GLPF 保留的高频更多、平滑力度略弱，换来的是无明显振铃。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/glpf-radius-results.jpg" alt="高斯低通在五个截止半径下的滤波结果" loading="lazy">
              <p class="fig-cap">图 8-19 GLPF 滤波结果：截止半径 5、15、30、80、230，过渡最平缓、无明显振铃（原课件《数字图像处理及应用》第八章 第 78 页）。</p>
            </figure>

            <h3>三种低通传递函数的曲线对照</h3>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 320" role="img" aria-label="理想、巴特沃思、高斯三种低通滤波器传递函数径向曲线对照">
                <g font-size="13" fill="var(--ink)">
                  <line x1="90" y1="260" x2="700" y2="260" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="90" y1="30" x2="90" y2="260" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="700" y="280" text-anchor="middle">D/D<tspan baseline-shift="sub" font-size="12">0</tspan></text>
                  <text x="70" y="35" text-anchor="middle">H</text>
                  <line x1="395" y1="30" x2="395" y2="260" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 4"/>
                  <text x="395" y="280" text-anchor="middle">1</text>
                  <path d="M 90 50 L 395 50 L 395 260 L 700 260" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="580" y="70" fill="var(--ink-2)">理想 ILPF（硬切）</text>
                  <path d="M 90 50 Q 240 55 395 155 Q 540 250 700 258" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
                  <text x="560" y="150" fill="var(--ink-2)">BLPF n = 2</text>
                  <path d="M 90 50 Q 260 70 395 130 Q 560 225 700 250" fill="none" stroke="var(--ink-2)" stroke-width="1.8" stroke-dasharray="6 3"/>
                  <text x="560" y="210" fill="var(--ink-2)">GLPF（钟形）</text>
                  <circle cx="395" cy="155" r="4" fill="var(--deck-accent)"/>
                  <text x="250" y="150" fill="var(--ink-2)">D=D<tspan baseline-shift="sub" font-size="12">0</tspan> 时 BLPF=0.5</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-4 三种低通传递函数径向剖面：截止越陡，空域旁瓣与振铃越强（依课件第 67、73、77 页重绘）。</p>
            </figure>

            <h3>频域滤波器与空域模板的配对</h3>
            <p>课件第 60、61 页给出高斯对：频域高斯低通 <code>H(u) = A e<sup>−u<sup>2</sup>/(2σ<sup>2</sup>)</sup></code> 对应空域 <code>h(x) = √(2π)σ A e<sup>−2π<sup>2</sup>σ<sup>2</sup>x<sup>2</sup></sup></code>；高斯高通则是两个幅度、宽度不同的高斯之差（A &gt; B，两个 σ 不同），空域核同时含正值与负值。二维情形可由两个一维高斯可分离相乘得到。</p>
            <p>课件第 62 页的低通结论值得记住：H 的轮廓越宽，h 的轮廓越窄，反之亦然；σ 趋于无穷时 H 趋于常数、h 趋于冲激。两个域中的低通值都为正，所以空域可用全正系数模板（如均值模板）实现；截止频率越低，滤掉的细节越多、图像越模糊，对应空域模板越宽、越大。</p>

            <h3>低通滤波的典型应用</h3>
            <p>课件第 80–83 页给出三类应用：</p>
            <ul>
              <li><strong>字符识别预处理</strong>：打印、传真、复印文本常有字符失真、断裂，低通滤波可桥接断裂笔画，为机器识别提供更干净的输入；</li>
              <li><strong>印刷出版柔化人像</strong>：课件第 82 页用 D<sub>0</sub> = 100、80 的 GLPF 处理人像，放大区域可见皮肤细纹减少、小斑点被抹平；D<sub>0</sub> 越小细纹减少越多，但面部细节损失也越重；</li>
              <li><strong>卫星与航空图像</strong>：课件第 83 页用 D<sub>0</sub> = 30、10 的 GLPF 压制扫描线等细密条纹，尽量模糊次要细节而保留大的可识别特征，简化感兴趣结构的分析；</li>
              <li><strong>改善量化不足的虚假轮廓</strong>：BLPF 常用于平滑因灰度级数过少产生的梯状轮廓，通常平滑效果好于 ILPF 且振铃更轻。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/character-repair-glpf.jpg" alt="高斯低通滤波桥接断裂字符的实例" loading="lazy">
              <p class="fig-cap">图 8-5 字符识别预处理：左侧为低分辨率断裂字符，右侧为 D<sub>0</sub> = 80 的高斯低通滤波后笔画被连接（原课件《数字图像处理及应用》第八章 第 81 页）。</p>
            </figure>
            <p>课件第 82 页 FIGURE 4.20 是一幅 1028×732 的人像：原图之外分别用 D<sub>0</sub> = 100、D<sub>0</sub> = 80 的 GLPF 滤波，右上角放大的眼部区域可见皮肤细纹与小斑点被抹平；D<sub>0</sub> 从 100 降到 80，细纹减少更多，同时面部五官细节也损失更重，柔化程度需要在「磨皮」与「保细节」之间权衡。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/glpf-face-fine-lines.jpg" alt="高斯低通处理人像，D0=100 与 D0=80 下皮肤细纹减少对比" loading="lazy">
              <p class="fig-cap">图 8-20 人像柔化：原图、D<sub>0</sub> = 100 与 D<sub>0</sub> = 80 的 GLPF 结果，放大区域可见皮肤细纹减少（原课件《数字图像处理及应用》第八章 第 82 页）。</p>
            </figure>
            <p>课件第 83 页 FIGURE 4.21 是一幅带明显扫描线的图像（NOAA 提供）：D<sub>0</sub> = 30 的 GLPF 已能压掉细密扫描线，D<sub>0</sub> = 10 进一步模糊次要细节，而大块可识别特征仍保留。这类低通滤波的目的不是追求清晰，而是尽量模糊不重要的小尺度结构，简化后续对大尺度目标的分析。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/glpf-scan-line-suppress.jpg" alt="高斯低通压制扫描线，D0=30 与 D0=10 结果对比" loading="lazy">
              <p class="fig-cap">图 8-21 扫描线压制：原图、D<sub>0</sub> = 30 与 D<sub>0</sub> = 10 的 GLPF 结果，细密条纹被抑制而大特征保留（原课件《数字图像处理及应用》第八章 第 83 页）。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-dip8-high',
      heading: '8.3 高通滤波：锐化与边缘',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>与低通互补：H<sub>hp</sub> = 1 − H<sub>lp</sub></h3>
            <p>高通滤波抑制低频（整体亮度与缓慢变化），保留高频（边缘、细节、噪声），效果是锐化（课件第 51、84 页）。三种高通滤波器与低通一一互补：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>滤波器</th><th>传递函数 H(u, v)</th><th>特点</th></tr></thead>
              <tbody>
                <tr><td>理想高通 IHPF</td><td>D &gt; D<sub>0</sub> 时 H = 1；D ≤ D<sub>0</sub> 时 H = 0</td><td>截止最陡，振铃最明显</td></tr>
                <tr><td>巴特沃思高通 BHPF（n 阶）</td><td><code>H = 1 / [1 + (D<sub>0</sub>/D)<sup>2n</sup>]</code></td><td>由对应 BLPF 取 1 − H<sub>lp</sub> 得到，过渡可调</td></tr>
                <tr><td>高斯高通 GHPF</td><td><code>H = 1 − exp[−D<sup>2</sup>/(2D<sub>0</sub><sup>2</sup>)]</code></td><td>过渡最平缓，无明显振铃</td></tr>
              </tbody>
            </table>
            </div>
            <p>课件第 89 页给出 BHPF 的推导：它就是互补低通取余，<code>H<sub>hp</sub> = 1 − H<sub>lp</sub></code>，把 BLPF 公式中的 D/D<sub>0</sub> 倒过来即可。第 90、92 页的结果显示：BHPF 比 IHPF 平滑得多，GHPF 又比 BHPF、IHPF 更平滑，排序与低通一致。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/ihpf-ringing.jpg" alt="理想高通滤波在 D0=15、30、80 下的结果与振铃" loading="lazy">
              <p class="fig-cap">图 8-6 理想高通滤波结果：D<sub>0</sub> = 15、30、80，前两幅的振铃问题十分明显（原课件《数字图像处理及应用》第八章 第 88 页）。</p>
            </figure>

            <h3>三种高通传递函数与空间表示</h3>
            <p>课件第 85、86 页把三种高通并排给出透视图、滤波器图像和径向剖面：理想高通边缘最硬，高斯高通过渡最平滑，巴特沃思高通介于理想的尖锐与高斯的完全光滑之间。空域上，高通模板同时包含正值和负值，这与低通模板的全正系数形成对照——这也是课件第 63 页强调的要点。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="普通高通、高频提升与高频加强传递函数剖面对照">
                <g font-size="13" fill="var(--ink)">
                  <line x1="90" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="90" y1="30" x2="90" y2="250" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="700" y="270" text-anchor="middle">D/D<tspan baseline-shift="sub" font-size="12">0</tspan></text>
                  <text x="70" y="35" text-anchor="middle">H</text>
                  <line x1="90" y1="150" x2="700" y2="150" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 4"/>
                  <text x="60" y="154" text-anchor="end">1</text>
                  <path d="M 90 250 L 395 250 L 395 60 L 700 60" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="560" y="50" fill="var(--ink-2)">普通高通 H<tspan baseline-shift="sub" font-size="12">hp</tspan>（直流 0）</text>
                  <path d="M 90 150 L 395 150 L 395 60 L 700 60" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
                  <text x="560" y="100" fill="var(--ink-2)">高频提升 A=2（直流 1）</text>
                  <path d="M 90 190 L 395 190 L 395 60 L 700 60" fill="none" stroke="var(--ink-2)" stroke-width="1.8" stroke-dasharray="6 3"/>
                  <text x="560" y="195" fill="var(--ink-2)">HFE a=0.5, b=1.5（直流 0.5）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-7 高通、高频提升与 HFE 的直流增益差异：抬高的低频基线对应保留的整体亮度（依课件第 85、101、103 页重绘）。</p>
            </figure>
            <p>课件第 90 页 FIGURE 4.25 是二阶 BHPF 在 D<sub>0</sub> = 15、30、80 下的结果，第 92 页 FIGURE 4.26 是 GHPF 在同样三档截止频率下的结果。横向比较结论一致：BHPF 的结果比 IHPF 平滑得多，GHPF 又比 BHPF、IHPF 更平滑；过渡带越软，边缘两侧的环纹越轻。与空间域算子对照（课件第 51 页）：高通对应梯度算子、拉普拉斯算子一类的微分锐化，低通对应均值滤波一类的平滑处理。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/bhpf-radius-results.jpg" alt="二阶巴特沃思高通在 D0=15、30、80 下的滤波结果" loading="lazy">
              <p class="fig-cap">图 8-22 二阶 BHPF 结果：D<sub>0</sub> = 15、30、80，比理想高通平滑得多（原课件《数字图像处理及应用》第八章 第 90 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/ghpf-radius-results.jpg" alt="高斯高通在 D0=15、30、80 下的滤波结果" loading="lazy">
              <p class="fig-cap">图 8-23 GHPF 结果：D<sub>0</sub> = 15、30、80，比 BHPF、IHPF 结果更平滑（原课件《数字图像处理及应用》第八章 第 92 页）。</p>
            </figure>

            <h3>振铃与噪声放大要分开看</h3>
            <div class="callout warn"><p class="callout-h">易错点 / 辨误</p>
            <p>振铃是频域硬截止在空域核旁瓣上的表现，主要来自理想与高阶巴特沃思滤波器；<strong>高斯高通过渡平滑，本身没有明显振铃</strong>。另一方面，所有高通滤波器都会放大噪声——噪声落在高频段，被一同保留甚至增强。这种颗粒变粗、背景出现麻点，是高通的共性副作用，常被误当成「振铃」。判断时看边缘两侧有没有周期性亮暗环纹：有环纹才是振铃，单纯噪声放大不是。</p></div>
            <p class="src-ai">课件第 63 页还指出：高通对应的空域滤波器同时包含正值和负值（与低通的全正系数模板形成对照）；频率域可以很直观地指定滤波器，而空间域滤波效果取决于模板大小，工程上小模板更常用。</p>

            <h3>频率域的拉普拉斯算子</h3>
            <p>拉普拉斯是二阶微分算子，专门突出灰度突变。由傅里叶变换的微分性质（课件第 93 页）：对 <code>∂f/∂x</code> 作变换对应 <code>j2πu F(u, v)</code>，二阶偏导对应 <code>(j2πu)<sup>2</sup> F</code>，于是</p>
            <div class="formula"><code>ℒf = ∇<sup>2</sup>f = ∂<sup>2</sup>f/∂x<sup>2</sup> + ∂<sup>2</sup>f/∂y<sup>2</sup>  ↔  −(2π)<sup>2</sup>(u<sup>2</sup> + v<sup>2</sup>) F(u, v)</code></div>
            <p>在 DFT 离散序号下，(2π)<sup>2</sup> 类缩放因子被吸收进归一化约定，常简写为 <code>H<sub>ℒ</sub>(u, v) = −(u<sup>2</sup> + v<sup>2</sup>)</code>。中心化后（课件第 94 页）原点在 <code>(M/2, N/2)</code>：</p>
            <div class="formula"><code>H<sub>ℒ</sub>(u, v) = −[ (u − M/2)<sup>2</sup> + (v − N/2)<sup>2</sup> ]</code></div>
            <p>把 <code>H<sub>ℒ</sub>F</code> 反变换回来就得到空域的 <code>∇<sup>2</sup>f</code>；课件第 95 页给出该频域算子反变换得到的空域模板，剖面呈中心负、四周正的形态，对应常用的负中心模板：</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="拉普拉斯频域传递函数与负中心空域模板对照">
                <g font-size="13" fill="var(--ink)">
                  <text x="170" y="40" text-anchor="middle">空域负中心模板（3×3）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="100" y="60" width="140" height="140" fill="var(--panel-2)"/>
                    <line x1="146.7" y1="60" x2="146.7" y2="200"/><line x1="193.3" y1="60" x2="193.3" y2="200"/>
                    <line x1="100" y1="106.7" x2="240" y2="106.7"/><line x1="100" y1="153.3" x2="240" y2="153.3"/>
                  </g>
                  <text x="123" y="95" text-anchor="middle">0</text><text x="170" y="95" text-anchor="middle">1</text><text x="217" y="95" text-anchor="middle">0</text>
                  <text x="123" y="142" text-anchor="middle">1</text><text x="170" y="142" text-anchor="middle" fill="var(--deck-accent)" font-weight="bold">−4</text><text x="217" y="142" text-anchor="middle">1</text>
                  <text x="123" y="189" text-anchor="middle">0</text><text x="170" y="189" text-anchor="middle">1</text><text x="217" y="189" text-anchor="middle">0</text>
                  <text x="480" y="40" text-anchor="middle">频域传递函数 H<tspan baseline-shift="sub" font-size="12">ℒ</tspan> = −(u² + v²)</text>
                  <path d="M 330 200 Q 480 60 630 200" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <line x1="330" y1="200" x2="630" y2="200" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="330" y="220" text-anchor="middle">u</text><text x="630" y="220" text-anchor="middle">v</text>
                  <text x="480" y="255" text-anchor="middle" fill="var(--ink-2)">向下开口的抛物面：频率越高，负向放大越多</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-8 拉普拉斯频域算子与负中心空域模板对照（依课件第 94、95 页原理重绘）。</p>
            </figure>
            <p class="src-ai">课件第 95 页 FIGURE 4.27 给出完整的对应链：左上是频域拉普拉斯三维曲面，右上是它的图像表示；经反 DFT 得到空域拉普拉斯结果，放大原点后可见灰度剖面呈中心负、两侧正的尖峰；最终对应 3×3 负中心模板 <code>[0, 1, 0; 1, −4, 1; 0, 1, 0]</code>。可以核验模板系数之和：0 + 1 + 0 + 1 − 4 + 1 + 0 + 1 + 0 = 0，直流增益为 0——这正是纯拉普拉斯/高通结果整体偏暗的原因，与第 99 页的高频提升动机相呼应。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/laplacian-freq-to-spatial-mask.jpg" alt="频域拉普拉斯曲面反变换为空域 3×3 负中心模板与灰度剖面" loading="lazy">
              <p class="fig-cap">图 8-24 频域拉普拉斯到空域模板：频域曲面、反变换空域结果、中心灰度剖面与 3×3 模板 [0,1,0; 1,−4,1; 0,1,0]（原课件《数字图像处理及应用》第八章 第 95 页）。</p>
            </figure>

            <h3>锐化组合的符号约定</h3>
            <p>拉普拉斯结果同时含正值与负值（课件第 97 页月球图像实例），显示前通常要标定到 0–255。把拉普拉斯分量叠加回原图时，符号取决于模板约定：</p>
            <ul>
              <li>采用<strong>负中心模板</strong>（中心 −4）或 <code>H<sub>ℒ</sub> = −(u<sup>2</sup> + v<sup>2</sup>)</code> 约定时，锐化图像为 <code>g = f − ∇<sup>2</sup>f</code>；</li>
              <li>只有采用<strong>正中心模板</strong>（中心 +4）或 <code>+(u<sup>2</sup> + v<sup>2</sup>)</code> 约定时，才写 <code>g = f + ℒf</code>。</li>
            </ul>
            <p class="quiz-note src-ai">勘误说明：源课件第 93、95 页给出的是负号传递函数与负中心模板，第 96 页却写成 <code>g = f + ∇<sup>2</sup>f</code>，两处符号约定本身不一致。按负中心模板应写 <code>g = f − ∇<sup>2</sup>f</code>；阅读其他教材时先确认模板中心符号，再判断加号还是减号。</p>

            <p>课件第 97 页 FIGURE 4.28 用月球北极图像演示完整过程：(a) 原图；(b) 拉普拉斯滤波后图像，同时具有正值和负值；(c) 标定后的图像，负值映到暗端、正值映到亮端；(d) 把标定后的拉普拉斯分量按符号约定叠回原图得到的增强图像。直接显示 (b) 会出现正负灰度混叠，必须先标定，才能清楚看到陨石坑、山脊等突变边缘；叠加后高频轮廓被保留，整体背景仍由原图维持。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/laplacian-moon-enhance.jpg" alt="月球北极图像拉普拉斯滤波、标定与叠加增强四面板" loading="lazy">
              <p class="fig-cap">图 8-25 拉普拉斯增强实例：原图、拉普拉斯滤波结果、标定后图像、原图叠加拉普拉斯分量的增强图像（原课件《数字图像处理及应用》第八章 第 97 页）。</p>
            </figure>

            <h3>高通的副作用与使用边界</h3>
            <p>高通/锐化会放大噪声，也会在边缘两侧产生光晕（过冲）。若原图噪声较大，先低通去噪再锐化通常比直接高通稳妥。对医学、遥感等需要定量判读的图像，锐化要谨慎，避免把伪影当成真实结构；第 9 讲复原还会在空域与频域之间继续权衡退化模型与噪声。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip8-emphasis',
      heading: '8.4 高频提升与组合增强',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>为什么简单高通不够亮</h3>
            <p>高通滤波器滤掉了零频率成分，而 <code>F(0, 0)</code> 正是平均灰度（课件第 99 页）。所以单纯高通结果的背景平均强度接近黑色，细节虽然出来了，整幅图却发灰发黑。解决思路是把原始图像（或一个常数偏置）加回过滤结果，让直流分量不被完全消除——这就是高频提升与高频加强一族方法的动机。</p>

            <p>课件第 53 页已经给出过预告：普通高通把 F(0, 0) 置零，结果几乎没有平滑灰度细节且整体偏暗；给滤波器加上一个常数（约为滤波器高度一半），让零频率不被完全消除，就是最朴素的高频加强思路。下图从左到右依次是原图、普通高通结果、加常数改进后的结果：中间结果背景发黑、只剩边缘；改进后整体灰度恢复，细节同时保留。下面两族方法把这条思路写成明确的参数形式。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/highpass-improved-constant.jpg" alt="普通高通偏暗与加常数高频加强改进结果对照" loading="lazy">
              <p class="fig-cap">图 8-26 高通偏暗与高频加强预告：原图、普通高通结果（偏暗）、加常数改进后的结果（原课件《数字图像处理及应用》第八章 第 53 页）。</p>
            </figure>

            <h3>钝化掩蔽（unsharp masking）</h3>
            <p>课件第 100 页先定义钝化掩蔽：从一幅图像减去它自身的模糊图像，得到的锐化图像就是掩蔽（mask）。在频率域，模糊图像来自低通，故</p>
            <div class="formula"><code>f<sub>hp</sub>(x, y) = f(x, y) − f<sub>lp</sub>(x, y)，  H<sub>mask</sub>(u, v) = 1 − H<sub>lp</sub>(u, v)</code></div>
            <p>掩蔽里保留的正是原图与模糊版之间的差异，即边缘和细节；把它按比例叠回原图，就完成锐化。</p>

            <h3>高频提升（high-boost）一族</h3>
            <p>高频提升在钝化掩蔽基础上给原图一个权重 A（课件第 100、101 页）：</p>
            <div class="formula"><code>g = A·f − f<sub>lp</sub> = (A − 1)·f + f<sub>hp</sub>，  H<sub>hb</sub>(u, v) = (A − 1) + H<sub>hp</sub> = A − H<sub>lp</sub></code></div>
            <p>参数约定：<code>A ≥ 1</code>；直流增益为 <code>H<sub>hb</sub>(0, 0) = A − 1</code>。</p>
            <ul>
              <li><code>A = 1</code>：退化为普通高通滤波；</li>
              <li><code>A = 2</code>：直流增益为 1，输出保留原图的整体亮度，同时叠加高频分量；</li>
              <li><code>A = 2.7</code>：直流增益为 1.7，结果会按设计整体提亮——不能笼统地说高频提升「既保留整体亮度」，提亮程度由 A 决定。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/highboost-a-parameters.jpg" alt="高频提升滤波 A=2 与 A=2.7 两组参数对比" loading="lazy">
              <p class="fig-cap">图 8-9 高频提升滤波实例：(a) 输入图像，(b) 拉普拉斯图像，(c) A = 2，(d) A = 2.7；A 越大整体越亮（原课件《数字图像处理及应用》第八章 第 102 页）。</p>
            </figure>

            <p>课件第 101 页给出等价推导：由 <code>H<sub>hp</sub> = 1 − H<sub>lp</sub></code>，高频提升传递函数也可写成 <code>H<sub>hb</sub>(u, v) = (A − 1) + H<sub>hp</sub> = A − H<sub>lp</sub></code>。这两种写法是同一滤波器：前者说明「保留 A−1 倍原图再叠高通」，后者说明「A 倍原图减去低通模糊版」。</p>

            <h3>高频加强（high-frequency emphasis, HFE）一族</h3>
            <p>课件第 103 页给出更一般的两参数形式：</p>
            <div class="formula"><code>H<sub>hfe</sub>(u, v) = a + b·H<sub>hp</sub>(u, v)，  a ≥ 0，b &gt; a</code></div>
            <p>直流增益为 <code>H<sub>hfe</sub>(0, 0) = a</code>：a 的作用是让零频率不被滤波器滤掉；b 控制高频被加强的程度，<code>b &gt; 1</code> 时高频得到明显增强。若要单位直流增益（不改变整体亮度），需取 <code>a = 1</code>，此时要求 <code>b &gt; 1</code>。</p>
            <p class="src-ai">代入数值核验：取 <code>a = 0.5、b = 1.5</code>，低频处 <code>H<sub>hp</sub> = 0</code>，故 <code>H = 0.5</code>（背景保留一半）；高频处 <code>H<sub>hp</sub> = 1</code>，故 <code>H = 0.5 + 1.5 = 2.0</code>（高频加倍增强）。若取 <code>a = 1、b = 1.5</code>，直流增益为 1（整体亮度不变），高频增益为 <code>1 + 1.5 = 2.5</code>。对照高频提升：<code>A = 2.7</code> 时直流增益 <code>A − 1 = 1.7</code>，即结果会按设计整体提亮，而不是维持原亮度。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>族</th><th>传递函数</th><th>参数条件</th><th>直流增益</th><th>说明</th></tr></thead>
              <tbody>
                <tr><td>普通高通</td><td>H<sub>hp</sub></td><td>—</td><td>0</td><td>背景接近黑色</td></tr>
                <tr><td>高频提升 H<sub>hb</sub></td><td>(A − 1) + H<sub>hp</sub> = A − H<sub>lp</sub></td><td>A ≥ 1</td><td>A − 1</td><td>A = 2 单位增益；A = 2.7 按设计提亮</td></tr>
                <tr><td>高频加强 H<sub>hfe</sub></td><td>a + b·H<sub>hp</sub></td><td>a ≥ 0，b &gt; a</td><td>a</td><td>单位直流需 a = 1、b &gt; 1；b 越大高频越强</td></tr>
              </tbody>
            </table>
            </div>
            <p class="quiz-note src-ai">参数族对照：源课件第 100 页（高频提升）与第 103 页（高频加强）两处参数条件表述存在冲突。本讲按通行定义拆成两族：高频提升是 HFE 的特例（取 a = A − 1、b = 1 即退回高频提升）；一般 HFE 保留独立的 a、b 两个参数，不要把两族条件混写。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="原图分解为低频与高频，高频提升按比例叠回原图">
                <g font-size="13" fill="var(--ink)">
                  <text x="150" y="45" text-anchor="middle">原图 f</text>
                  <rect x="90" y="65" width="120" height="70" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="150" y="105" text-anchor="middle">f = f<tspan baseline-shift="sub" font-size="12">lp</tspan> + f<tspan baseline-shift="sub" font-size="12">hp</tspan></text>
                  <line x1="220" y1="100" x2="270" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="275" y="65" width="120" height="70" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="335" y="95" text-anchor="middle">低频 f<tspan baseline-shift="sub" font-size="12">lp</tspan></text>
                  <text x="335" y="115" text-anchor="middle" fill="var(--ink-2)">平滑背景</text>
                  <rect x="430" y="65" width="120" height="70" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="490" y="95" text-anchor="middle">高频 f<tspan baseline-shift="sub" font-size="12">hp</tspan></text>
                  <text x="490" y="115" text-anchor="middle" fill="var(--ink-2)">边缘细节</text>
                  <line x1="560" y1="100" x2="610" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr41)"/>
                  <rect x="615" y="65" width="120" height="70" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="675" y="95" text-anchor="middle">g = (A−1)f + f<tspan baseline-shift="sub" font-size="12">hp</tspan></text>
                  <text x="675" y="115" text-anchor="middle" fill="var(--ink-2)">锐化输出</text>
                  <text x="380" y="200" text-anchor="middle" fill="var(--ink-2)">HFE：g 频谱 = a·F(低频保留) + b·F(高频增强)</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-10 钝化掩蔽与高频提升的分解示意（依课件第 100–103 页原理重绘）。</p>
            </figure>

            <h3>补充例题：16 级灰度直方图均衡化到 10 级（附件第 44 页，详见第 3 讲 3.4.3 节）</h3>
            <p class="quiz-note src-ai">交叉引用：本题取自附件《第二章 图像的基础知识.pdf》第 44 页（该页页脚标注「第 3 章 空域增强技术」，属空域增强）。第 3 讲 3.4.3 节已经给出完整题目、例题页截图、逐级 CDF 映射表、合并步骤与易错点，是主讲解版本，这里不再重复展开。本节组合增强（先频域高频加强、再直方图均衡化）只需要结论：<code>Q<sub>j</sub> = 0.03, 0.06, 0.10, 0, 0.20, 0.20, 0.10, 0, 0.20, 0.11</code>（<code>j = 0…9</code>），<code>ΣQ = 1.00</code>；要核对逐级 CDF 与映射表（0→0，1→0，2→1，3→2，4→4，5→5，6→5，7→5，8→5，9→5，10→5，11→5，12→6，13→8，14→9，15→9），请回看第 3 讲 3.4.3 节。</p>
            <h3>组合增强实例：胸部 X 光</h3>
            <p>课件第 104 页 FIGURE 4.30 是高频加强与直方图均衡化混合增强的经典例子，四个面板的顺序必须分清：</p>
            <ol>
              <li><strong>(a) 原图</strong>：胸部 X 光图像；</li>
              <li><strong>(b) 巴特沃思高通单独滤波的对照结果</strong>：只做高通，背景偏暗、纹理被突出；</li>
              <li><strong>(c) 对原图做高频加强（HFE）的结果</strong>：保留整体亮度的同时增强高频；</li>
              <li><strong>(d) 对 (c) 再做直方图均衡化的结果</strong>：全局对比度被拉开。</li>
            </ol>
            <p>其中 (b) 与 (c) 是<strong>并列的两种方案</strong>，不是串联；真正前后相接的是 (c) → (d)：先频域高频加强负责局部细节，再用直方图均衡化负责全局对比度。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/chest-xray-emphasis.jpg" alt="胸部 X 光：原图、巴特沃思高通、高频加强、高频加强加直方图均衡化四面板" loading="lazy">
              <p class="fig-cap">图 8-11 胸部 X 光混合增强：(a) 原图；(b) Butterworth 高通对照；(c) 高频加强结果；(d) 对 (c) 做直方图均衡化的结果（原课件《数字图像处理及应用》第八章 第 104 页）。</p>
            </figure>
            <p class="src-ai">这条流水线说明频域增强不必单打独斗：高通/高频提升负责局部对比度，直方图均衡化负责全局灰度分布，两者组合往往比单一方法更有效。需要注意，高频加强仍然会放大噪声，b 越大噪声和伪影越明显，参数要按图像内容调整，「更锐」不等于「更好」。</p>
            <p>从参数效果看，A 或 b 越大，边缘和细节被抬得越高，同时背景噪声、压缩块效应也越明显；a 控制保留的整体亮度，a 过小会重新回到普通高通的偏暗状态。实际调参时通常先固定 a = 1（单位直流增益），再从小往大调 b 观察细节与噪声的平衡点；医学图像等需要保留原始灰度定量关系的场景，还要记录滤波器参数，避免增强后灰度不可复原。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip8-practice',
      heading: '8.5 滤波器比较与工程要点',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>三种滤波器家族的取舍</h3>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>维度</th><th>理想 ILPF / IHPF</th><th>巴特沃思 BLPF / BHPF</th><th>高斯 GLPF / GHPF</th></tr></thead>
              <tbody>
                <tr><td>截止陡峭程度</td><td>最陡，矩形硬切</td><td>可调，由阶数 n 控制</td><td>最平缓，钟形过渡</td></tr>
                <tr><td>振铃</td><td>最明显</td><td>随 n 增大而增强；n = 2 折中常用</td><td>基本没有</td></tr>
                <tr><td>空域核</td><td>无限支撑，环瓣明显</td><td>支撑范围随阶数变化</td><td>高斯核，可分离卷积</td></tr>
                <tr><td>计算实现</td><td>频域乘法简单，空域模板不实用</td><td>中等，工程常用</td><td>简单，可拆成两个一维卷积</td></tr>
                <tr><td>典型用途</td><td>理论分析、对照实验</td><td>需要可调过渡带的平滑/锐化</td><td>平滑去噪、避免伪影的场景</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <img src="${DIP_FIG}ch8/blpf-order-psf.jpg" alt="巴特沃思低通 n=1、2、5、20 的空域模板与灰度剖面对比" loading="lazy">
              <p class="fig-cap">图 8-12 同截止频率 D<sub>0</sub> 下 BLPF 阶数对比：n = 1 无振铃，n = 2 轻微振铃，n = 5 明显振铃，n = 20 接近 ILPF（原课件《数字图像处理及应用》第八章 第 75 页）。</p>
            </figure>

            <h3>卷积定理回顾：空间卷积与频域乘积</h3>
            <p>课件第 54 页定义了 M×N 两函数的离散卷积：<code>(f*h)(x, y) = (1/MN) Σ Σ f(m, n) h(x−m, y−n)</code>；空间域模板卷积则是在 M×N 图像上用邻域加权和 <code>g(x, y) = Σ Σ w(s, t) f(x+s, y+t)</code>。按课件自带的 1/MN 卷积定义，卷积定理写成 <code>f*h ↔ F·H</code>，频域逐点相乘后反变换即得空间域卷积结果。</p>
            <p>课件第 56–58 页用冲激把这条链补完整：原点单位冲激 δ(x, y) 的频谱为常数 1/MN（同一 1/MN 归一化约定）；空间域滤波器核 h(x, y) 与其频域 H(u, v) 互为傅里叶变换对。于是频域里改 H，等价于在空域里换 h；滤波结果可理解为在原图每个灰度冲激处复制一个 h 的形状再叠加。这也是为什么频域设计出的硬截止 H，反变换后会得到带环瓣的 h。</p>

            <h3>频域与空域怎么选</h3>
            <p>课件第 59、63 页的对照可以归纳为：</p>
            <ul>
              <li><strong>频域优势</strong>：全局、直观，便于指定通带/阻带和试参数；适合处理周期性噪声、大尺度模糊、特定方向纹理，以及空间域难以表达的大核卷积；</li>
              <li><strong>空域优势</strong>：局部、快速，小核卷积、边缘保留滤波、自适应滤波在空域更自然，便于硬件实时实现；</li>
              <li><strong>常见协作路线</strong>：先在频域设计滤波器、反变换得到空域核的形状，再据此构造小模板，或直接在频域完成大核处理。</li>
            </ul>

            <h3>常见误区清单</h3>
            <div class="src-block src-ai">
            <ul>
              <li><strong>把噪声放大当成振铃</strong>：振铃是边缘两侧的周期性亮暗环纹，来自硬截止旁瓣；颗粒变粗、背景麻点是所有高通共有的噪声放大，高斯高通也会放大噪声但不产生振铃。</li>
              <li><strong>把二维 ILPF 的空域核说成 sinc</strong>：一维矩形窗对应 sinc；二维圆盘窗对应 jinc（一阶贝塞尔型），径向旁瓣同样造成波纹，叙述时至少标明「一维类比」。</li>
              <li><strong>混淆高频提升与 HFE 的参数条件</strong>：高频提升只有 A 一个参数（直流增益 A−1）；HFE 有 a、b 两个参数（直流增益 a，b &gt; a），单位直流增益需 a = 1。</li>
              <li><strong>拉普拉斯叠加符号写反</strong>：负中心模板配 g = f − ∇²f，正中心模板才配 g = f + ℒf；动手前先确认模板中心符号。</li>
              <li><strong>把截止频率当成「绝对分界线」</strong>：只有理想滤波器是硬分界，BLPF、GLPF 在 D<sub>0</sub> 两侧都是连续过渡，D<sub>0</sub> 只是衰减到某一水平的位置。</li>
            </ul>
            </div>

            <h3>工程实现要点清单</h3>
            <ul>
              <li><strong>中心化对齐</strong>：H(u, v) 必须与中心化后的频谱对齐，否则通带会偏到一角，滤波方向完全错误；</li>
              <li><strong>补零避免环绕</strong>：两数组做线性卷积时，长度至少补到 M+P−1、N+Q−1，再选高效 FFT 长度；否则周期延拓会把图像边缘卷到另一侧；</li>
              <li><strong>实数输出</strong>：反变换后取实部，虚部只应包含数值误差，不应残留结构性虚部；</li>
              <li><strong>边界不连续</strong>：频域默认图像周期延拓，边界灰度跳变会产生伪影，可先做镜像或复制填充再变换；</li>
              <li><strong>噪声评估</strong>：高通和锐化都会放大噪声，先判断噪声类型与水平，必要时预平滑；</li>
              <li><strong>参数口径</strong>：截止频率 D<sub>0</sub> 按频率半径解释，阶数 n 只对巴特沃思有意义；比较不同族结果时保持 D<sub>0</sub> 一致。</li>
            </ul>

            <h3>手算算例汇总</h3>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>算例</th><th>代入</th><th>结果</th></tr></thead>
              <tbody>
                <tr><td>BLPF，D = D<sub>0</sub>，任意 n</td><td>H = 1/(1+1)</td><td>H = 0.5</td></tr>
                <tr><td>BLPF，n = 2，D = 2D<sub>0</sub></td><td>H = 1/(1+2<sup>4</sup>)</td><td>H ≈ 0.059</td></tr>
                <tr><td>GLPF，D = D<sub>0</sub></td><td>H = e<sup>−1/2</sup></td><td>H ≈ 0.607</td></tr>
                <tr><td>GLPF，D = 2D<sub>0</sub></td><td>H = e<sup>−2</sup></td><td>H ≈ 0.135</td></tr>
                <tr><td>高频提升 A = 2</td><td>直流增益 A − 1</td><td>1（保留整体亮度）</td></tr>
                <tr><td>HFE，单位直流增益</td><td>取 a = 1，b &gt; 1</td><td>直流增益 1，高频增强</td></tr>
              </tbody>
            </table>
            </div>
            <p class="src-ai">一维核展开对照（课件第 60、61 页）：高斯低通频域 <code>H(u) = A e<sup>−u<sup>2</sup>/(2σ<sup>2</sup>)</sup></code> 对应空域 <code>h(x) = √(2π)σ A e<sup>−2π<sup>2</sup>σ<sup>2</sup>x<sup>2</sup></sup></code>；高斯高通则是两个高斯之差（A &gt; B，σ<sub>1</sub>、σ<sub>2</sub> 不同），空域核同时含正值与负值。二维可由两个一维高斯可分离相乘得到。</p>
            <p class="src-ai">与前后讲的联系：本讲的中心化、DFT、补零长度和卷积缩放约定都承接第 7 讲二维傅里叶变换；频域滤波器 H 的设计方法会在第 9 讲复原中再次出现——维纳滤波等频域复原滤波器同样写成 H(u, v) 与 F(u, v) 相乘，只是 H 的目标从「增强」改为「逆退化并抑制噪声」。理解本讲「频域乘法 ↔ 空域卷积」的对应，是进入复原章节的前提。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip8-summary',
      heading: '8.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>知识脉络</h3>
            <p>本讲沿「变换 → 滤波 → 锐化 → 组合增强」展开：流程是中心化 → DFT → 乘 H → IDFT → 取实部 → 反中心化；低通保留低频、平滑去噪，高通保留高频、锐化边缘；理想滤波器最陡但振铃明显，高斯最平滑但过渡最缓，巴特沃思介于其间且可用阶数调节；拉普拉斯在频域是二阶微分对应的抛物面传递函数；单纯高通会压黑背景，需用高频提升或高频加强把原图/常数偏置加回，再可与直方图均衡化组合。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 330" role="img" aria-label="第 8 讲知识结构：频域滤波流程、低通高通三家族、高频提升与组合增强">
                <g font-size="13" fill="var(--ink)">
                  <rect x="290" y="20" width="180" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="50" text-anchor="middle">频域滤波六步流程</text>
                  <line x1="380" y1="70" x2="220" y2="110" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="380" y1="70" x2="540" y2="110" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="120" y="110" width="200" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="220" y="140" text-anchor="middle">低通：平滑 / 去噪</text>
                  <rect x="440" y="110" width="200" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="540" y="140" text-anchor="middle">高通：锐化 / 边缘</text>
                  <line x1="220" y1="160" x2="220" y2="195" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="540" y1="160" x2="540" y2="195" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="90" y="195" width="260" height="50" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="220" y="225" text-anchor="middle">ILPF · BLPF(n) · GLPF</text>
                  <rect x="410" y="195" width="260" height="50" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="540" y="225" text-anchor="middle">IHPF · BHPF · GHPF · 拉普拉斯</text>
                  <line x1="380" y1="70" x2="380" y2="270" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 4"/>
                  <rect x="270" y="270" width="220" height="45" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="298" text-anchor="middle">高频提升 / 高频加强 → 组合增强</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-13 本讲知识结构总图（依课件第八章目录与结论重绘）。</p>
            </figure>

            <p>本讲对应课件第八章第 41–104 页：先讲频域增强的动机、频率成分与空间特征的对应、六步流程与卷积定理（第 41–59 页）；再讲理想、巴特沃思、高斯低通的定义、截止频率、阶数影响、振铃与应用实例（第 60–83 页）；随后讲三类高通、频域拉普拉斯与锐化组合（第 84–97 页）；最后讲钝化掩蔽、高频提升、高频加强及与直方图均衡化的组合实例（第 98–104 页）。复习时建议按「流程 → 低通 → 高通 → 提升/组合」的顺序对照课件原图过一遍。</p>
            <div class="callout key"><p class="callout-h">本讲要点速记</p>
            <ul>
              <li>频域滤波六步：中心化 → DFT → 乘 H → IDFT → 取实部 → 反中心化；逐元素相乘，H 为实数、保留相位。</li>
              <li>低通三族：ILPF 硬切振铃最重，BLPF 阶数可调，GLPF 最平滑无振铃；截止越低模糊越重。</li>
              <li>高通是低通互补：H<sub>hp</sub> = 1 − H<sub>lp</sub>；拉普拉斯是二阶微分对应的抛物面高通。</li>
              <li>高频提升 g = (A−1)f + f<sub>hp</sub>；HFE 为 H = a + b·H<sub>hp</sub>；直流增益分别为 A−1 与 a。</li>
              <li>组合增强分工：频域锐化负责局部对比度，直方图均衡化负责全局灰度分布。</li>
            </ul></div>

            <h3>自测与思考题（附参考答案）</h3>
            <div class="src-block src-ai">
            <ol>
              <li><strong>为什么频域滤波要先乘 (−1)<sup>x+y</sup>？不中心化会怎样？</strong><br>
              答：DFT 的直流分量默认在阵列左上角，中心化把频谱搬到矩形中心，便于按到中心的距离 D(u, v) 设计圆对称滤波器；不中心化时通带会按四角分布，滤波器需要相应改到角落，否则通拦错位。</li>
              <li><strong>理想低通为什么会振铃？高斯低通为什么不会？</strong><br>
              答：理想低通频域硬切，空域核为 jinc 型（一维类比为 sinc），带径向旁瓣，叠到边缘形成亮暗环纹；高斯函数的傅里叶变换仍是高斯，空域核没有旁瓣，因此无明显振铃。</li>
              <li><strong>高通滤波后图像为什么整体偏暗？高频提升如何解决？</strong><br>
              答：高通置零直流分量，而 F(0, 0) 是平均灰度，故背景接近黑色。高频提升取 g = (A−1)f + f<sub>hp</sub>，或更一般的 HFE 取 H = a + b·H<sub>hp</sub>，保留直流分量（a 或 A−1），再按 b 增强高频。</li>
              <li><strong>写出 BLPF 与 GLPF 在 D = D<sub>0</sub> 处的传递函数值。</strong><br>
              答：BLPF 为 0.5；GLPF 为 e<sup>−1/2</sup> ≈ 0.607。</li>
              <li><strong>胸部 X 光例子中 (b) 与 (c) 是什么关系？哪两幅是串联？</strong><br>
              答：(b) 巴特沃思高通对照与 (c) 高频加强是并列方案；串联的是 (c) → (d)，即对高频加强结果再做直方图均衡化。</li>
              <li><strong>为什么陷波滤波器会使整幅图整体变暗？它适合解决什么问题？</strong><br>
              答：陷波把原点直流置零，平均灰度被去掉，结果背景下降；它适合定位并去除由局部化频率成分引起的周期性条纹、规则纹理等空间效果。</li>
              <li><strong>同一张图分别用二阶 BLPF 和 GLPF、相同 D<sub>0</sub> 平滑，哪幅更模糊？为什么？</strong><br>
              答：二阶 BLPF 通常平滑更强；GLPF 过渡更缓、同截止频率下保留的高频更多，平滑力度弱于二阶 BLPF，代价是不产生振铃。</li>
            </ol>
            </div>

            <h3>延伸阅读与动手练习</h3>
            <div class="src-block src-ai">
            <ul>
              <li>阅读卷积定理与傅里叶变换对：<a href="https://en.wikipedia.org/wiki/Convolution_theorem">Convolution theorem（Wikipedia）</a>、<a href="https://en.wikipedia.org/wiki/Laplace_operator">Laplace operator（Wikipedia）</a>。</li>
              <li>了解振铃背后的吉布斯现象：<a href="https://en.wikipedia.org/wiki/Gibbs_phenomenon">Gibbs phenomenon（Wikipedia）</a>；高通与高频加强的背景：<a href="https://en.wikipedia.org/wiki/High-pass_filter">High-pass filter（Wikipedia）</a>；组合增强中的直方图均衡化：<a href="https://en.wikipedia.org/wiki/Histogram_equalization">Histogram equalization（Wikipedia）</a>。</li>
              <li>动手练习：用 <a href="https://numpy.org/doc/stable/reference/generated/numpy.fft.fft2.html">numpy.fft.fft2</a> 对一张灰度图做 DFT，分别实现 ILPF、二阶 BLPF、GLPF，固定 D<sub>0</sub> 比较模糊程度与边缘波纹；再把 BLPF 阶数改为 1、5、20，观察空域模板旁瓣变化。</li>
              <li>动手练习：选一张纹理较多的照片，依次实现普通高通、A = 2 与 A = 2.7 的高频提升，以及 a = 1、b = 1.5 的 HFE，对比整体亮度与噪声放大情况；最后叠加直方图均衡化，复现课件 FIGURE 4.30 的流水线。</li>
            </ul>
            </div>
            <p>复习时重点把握三条主线：一是滤波器形状（理想/巴特沃思/高斯）与振铃、平滑力度的对应；二是低通与高通的互补关系；三是高频提升、HFE 中直流增益与高频增强参数的分工。能对着空白纸画出六步流程、三种低通曲线剖面和高频提升分解式，即说明本讲内容已经掌握。</p>
            <p>下一讲从「增强」转向「复原」：先建立退化模型，再按噪声类型选择空域或频域滤波器；本讲的频域滤波工具会在维纳滤波等频域复原方法中继续使用。</p>`,
        },
      ],
    },
  ],
};

export default ch8;
