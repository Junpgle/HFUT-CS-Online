/* 第 3 讲 空域增强技术 —— 依据《第二章 图像的基础知识》pdf5 第 22–81 页（第 3 章）整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch3: GenChapter = {
  id: 'deck3',
  no: '第3讲',
  title: '空域增强技术：点映射、直方图变换与滤波',
  subtitle: '空域与频域 · 直接灰度映射 · 直方图均衡化与规定化 · 线性/非线性平滑 · 锐化 · 局部增强',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第二章 图像的基础知识》（158 页）第 3 章「空域增强技术」，PDF 第 22–81 页。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>本讲讨论<strong>空间域（空域）内直接对像素灰度进行操作</strong>的一类增强方法：不把图像变换到频率域，而是在像素阵列上完成映射、统计与邻域运算。先建立空域增强的分类框架（点运算与邻域运算、平滑与锐化），再依次讲直接灰度映射、直方图均衡化与规定化、线性与非线性平滑、梯度锐化，最后落到基于局部统计量的局部增强。每一类方法都配可手算的数值例题；直方图均衡化与第 8 讲频域增强中的组合增强互相呼应。</p>',
  toc: [
    { id: 'sec-dip3-overview', text: '3.1 空域增强概述与分类', level: 2 },
    { id: 'sec-dip3-point', text: '3.2 直接灰度映射', level: 2 },
    { id: 'sec-dip3-hist-basics', text: '3.3 直方图与均衡化原理', level: 2 },
    { id: 'sec-dip3-hist-eq', text: '3.4 离散均衡化计算与随堂测验', level: 2 },
    { id: 'sec-dip3-hist-spec', text: '3.5 直方图规定化与作业', level: 2 },
    { id: 'sec-dip3-smooth', text: '3.6 线性平滑滤波', level: 2 },
    { id: 'sec-dip3-nonlinear', text: '3.7 非线性滤波与锐化', level: 2 },
    { id: 'sec-dip3-local', text: '3.8 局部增强', level: 2 },
    { id: 'sec-dip3-summary', text: '3.9 小结与自测', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip3-overview',
      heading: '3.1 空域增强概述与分类',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件《第二章 图像的基础知识》第 22–81 页；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>

            <h3>3.1.1 为什么需要图像增强：增强与恢复的区别</h3>
            <p>在各类图像系统中，成像、复制、扫描、传输及显示等环节总会造成图像质量下降：细节被噪声淹没、对比度不足、边缘被模糊、亮度分布不均。改善质量的方法大体分成两类：<strong>图像增强</strong>与<strong>图像恢复</strong>。</p>
            <p>课件对增强的定位是：<strong>不考虑图像降质的原因</strong>，只将图像中感兴趣的特征有选择地突出（增强），衰减其不需要的特征；改善后的图像不一定去逼近原图像。从质量评价观点看，增强的目标是提高图像的可懂度，突出图像特征，便于后续处理。图像恢复则不同：它要针对降质的具体原因建模（例如已知运动模糊或噪声类型），试图逆推原始图像，属于第 9 讲复原的范围。</p>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>增强是「按主观目标改造画面」，不要求复原；恢复是「按退化模型逆推原图像」。</li>
              <li>增强可以在空域或频域进行；本讲只讲空域，频域增强见第 8 讲。</li>
            </ul></div>

            <h3>3.1.2 空域：点运算与邻域运算</h3>
            <p>课件把<strong>空域</strong>定义为由像素组成的空间。空域增强的操作可以按「用到多大范围的像素」分成两类：</p>
            <ul>
              <li><strong>点操作（点运算）</strong>：每个输出像素的灰度只由对应输入像素的灰度决定，典型形式为 <code>g(x,y) = E_H[f(x,y)]</code>。灰度点操作按一条映射曲线改写灰度；几何操作则把坐标映射到 <code>(x′,y′)=(x,y)</code> 形式，改变像素位置。直方图变换也属于点运算的统计版本。</li>
              <li><strong>模板操作（邻域运算 / 滤波）</strong>：输出像素由它本身及其邻域像素的灰度共同决定，一般形式为 <code>z = w₀z₀ + w₁z₁ + … + wₘzₘ = Σ wᵢzᵢ</code>，其中 <code>wᵢ</code> 是模板系数，<code>zᵢ</code> 是模板覆盖下的邻域灰度。</li>
            </ul>
            <p>按处理目标，空域方法又可分为<strong>平滑</strong>（模糊、消除噪声）与<strong>锐化</strong>（增强边缘与细节）。平滑多用低通思路，锐化多用高通思路；这一划分与第 8 讲频域中的低通、高通滤波一一对应，只是实现位置不同。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="空域增强方法分类树：点运算与邻域运算两大分支">
                <g font-size="14" fill="var(--ink)">
                  <rect x="300" y="20" width="160" height="46" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="48" text-anchor="middle">空域增强</text>
                  <line x1="380" y1="66" x2="180" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="380" y1="66" x2="580" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="90" y="104" width="180" height="44" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="180" y="131" text-anchor="middle">点运算（逐像素）</text>
                  <rect x="490" y="104" width="180" height="44" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="580" y="131" text-anchor="middle">邻域运算（滤波）</text>
                  <line x1="180" y1="148" x2="120" y2="186" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="180" y1="148" x2="240" y2="186" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="40" y="186" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="115" y="211" text-anchor="middle">直接灰度映射</text>
                  <rect x="180" y="186" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="255" y="211" text-anchor="middle">直方图变换</text>
                  <line x1="580" y1="148" x2="500" y2="186" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="580" y1="148" x2="580" y2="186" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="580" y1="148" x2="660" y2="186" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="420" y="186" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="495" y="211" text-anchor="middle">线性平滑</text>
                  <rect x="510" y="186" width="140" height="40" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="580" y="211" text-anchor="middle">非线性滤波</text>
                  <rect x="620" y="186" width="120" height="40" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="680" y="211" text-anchor="middle">锐化</text>
                  <text x="380" y="268" text-anchor="middle" fill="var(--ink-2)">平滑对应低通（去噪、保大趋势），锐化对应高通（提边缘、细节）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-1 空域增强方法分类：点运算与邻域运算两大分支，再按平滑/锐化细分（依课件第 26–27、61 页原理重绘）。</p>
            </figure>

            <h3>3.1.3 模板卷积与相关：翻转问题与边界延拓</h3>
            <p>邻域运算在工程上常被称为<strong>模板卷积</strong>。课件第 28 页用一个 5×5 二值图像和 3×3 模板演示：模板为 <code>[[1,0,1],[0,1,0],[1,0,1]]</code>，滑到左上角窗口时按系数加权求和，得到的第一个特征值为 4。需要注意<strong>卷积（convolution）与相关（correlation）的差别</strong>：严格定义下，卷积要先把模板在水平、竖直两个方向各旋转 180°，再滑动相乘求和；相关则直接把模板盖在窗口上相乘求和。若模板关于中心对称（例如全 1 平均模板、高斯模板），翻转前后相同，两种运算结果一致；若模板不对称（如差分锐化模板），翻转与否会改变方向。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="卷积模板先旋转180度，相关直接滑动的对比示意">
                <g font-size="13" fill="var(--ink)">
                  <text x="120" y="30" text-anchor="middle">原模板 w</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="70" y="46" width="40" height="40" fill="var(--panel-2)"/><rect x="110" y="46" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="46" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="70" y="86" width="40" height="40" fill="var(--panel-2)"/><rect x="110" y="86" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="86" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="70" y="126" width="40" height="40" fill="var(--panel-2)"/><rect x="110" y="126" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="126" width="40" height="40" fill="var(--panel-2)"/>
                  </g>
                  <text x="90" y="71" text-anchor="middle">1</text><text x="130" y="71" text-anchor="middle">0</text><text x="170" y="71" text-anchor="middle">1</text>
                  <text x="90" y="111" text-anchor="middle">0</text><text x="130" y="111" text-anchor="middle">1</text><text x="170" y="111" text-anchor="middle">0</text>
                  <text x="90" y="151" text-anchor="middle">1</text><text x="130" y="151" text-anchor="middle">0</text><text x="170" y="151" text-anchor="middle">1</text>
                  <line x1="210" y1="96" x2="290" y2="96" stroke="var(--deck-accent)" stroke-width="1.8" marker-end="url(#arr71)"/>
                  <text x="250" y="82" text-anchor="middle">卷积：旋转 180°</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="300" y="46" width="40" height="40" fill="var(--panel-2)"/><rect x="340" y="46" width="40" height="40" fill="var(--panel-2)"/><rect x="380" y="46" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="300" y="86" width="40" height="40" fill="var(--panel-2)"/><rect x="340" y="86" width="40" height="40" fill="var(--panel-2)"/><rect x="380" y="86" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="300" y="126" width="40" height="40" fill="var(--panel-2)"/><rect x="340" y="126" width="40" height="40" fill="var(--panel-2)"/><rect x="380" y="126" width="40" height="40" fill="var(--panel-2)"/>
                  </g>
                  <text x="320" y="71" text-anchor="middle">1</text><text x="360" y="71" text-anchor="middle">0</text><text x="400" y="71" text-anchor="middle">1</text>
                  <text x="320" y="111" text-anchor="middle">0</text><text x="360" y="111" text-anchor="middle">1</text><text x="400" y="111" text-anchor="middle">0</text>
                  <text x="320" y="151" text-anchor="middle">1</text><text x="360" y="151" text-anchor="middle">0</text><text x="400" y="151" text-anchor="middle">1</text>
                  <text x="350" y="186" text-anchor="middle" fill="var(--ink-2)">本模板关于中心对称，翻转后不变</text>
                  <text x="590" y="70" text-anchor="middle">相关：不翻转，直接滑动</text>
                  <text x="590" y="100" text-anchor="middle">窗口灰度 × 模板系数，求和赋给中心</text>
                  <text x="590" y="130" text-anchor="middle">对称模板下卷积与相关结果相同</text>
                </g>
                <defs><marker id="arr71" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--deck-accent)"/></marker></defs>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-2 卷积与相关的翻转差别：卷积先把模板旋转 180°，相关直接滑动；中心对称模板两者等价（依课件第 28 页模板重绘）。</p>
            </figure>
            <p class="src-ai">模板滑到图像边缘时，窗口会超出画面，需要做<strong>边界延拓</strong>：常见做法有补零、边缘复制、镜像反射和周期延拓四种。补零最省事，但会在边缘引入一圈暗边；复制与镜像对自然图像更稳妥；周期延拓在周期纹理上可用。课件没有展开边界处理，实际编程时必须先确定延拓方式，否则边缘像素的输出会与教材算例对不上。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-point',
      heading: '3.2 直接灰度映射',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.2.1 什么是直接灰度映射</h3>
            <p>直接灰度映射是最简单的一类点操作：把 <code>f(x,y)</code> 中的每个像素灰度按 <code>E_H</code> 操作直接变换以得到 <code>g(x,y)</code>，输出像素只依赖同一位置的输入灰度，不涉及邻域。课件第 30 页用一组蓝绿棋盘格和一条单调曲线 <code>E_H(s)</code> 演示：曲线把输入灰度区间 R、Y、G、B 逐段映到输出区间，映射后棋盘格的配色随之改变。因为每个像素独立处理，映射的计算量很小，适合做全局亮度、反差和色阶调整。</p>

            <p>课件第 30 页的棋盘格例还说明：映射前后像素位置没有变，变的只是每个格子的灰度；同一位置在输入图中是蓝、绿两色，在输出图中变成红、绿两色。判断一个操作属于点运算还是邻域运算，标准就是输出像素是否只依赖自身灰度——只依赖自身的是点运算，需要周围像素参与的是邻域滤波。</p>

            <h3>3.2.2 常见映射曲线与适用场景</h3>
            <p class="src-ai">课件第 30 页只给出了通用单调曲线；下面按通行教材列出工程中最常用的几类映射，便于对照课件理解。设输入灰度 <code>r</code>、输出灰度 <code>s</code>，灰度范围为 0…L−1（8 位图即 0…255）。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>映射类型</th><th>表达式</th><th>作用与适用场景</th></tr></thead>
              <tbody>
                <tr><td>线性恒等</td><td>s = r</td><td>不改变灰度，仅作对照基准</td></tr>
                <tr><td>线性拉伸</td><td>s = a·r + b</td><td>a&gt;1 拉开反差，适合偏灰、发闷的图像；a&lt;1 压缩反差；b 整体平移亮度</td></tr>
                <tr><td>反对比度（负片）</td><td>s = L − 1 − r</td><td>黑白颠倒，适合医学底片、文字反白与暗部细节观察</td></tr>
                <tr><td>对数映射</td><td>s = c·ln(1 + r)</td><td>压缩高灰度、抬升暗部，适合动态范围很大、暗部细节看不清的图像（如频谱图）</td></tr>
                <tr><td>幂次（γ）映射</td><td>s = c·r<sup>γ</sup></td><td>γ&lt;1 抬暗部、压高光；γ&gt;1 压暗部、提高光；显示设备的 γ 校正即属此类</td></tr>
                <tr><td>分段线性 / 阈值切片</td><td>按区间分段或二值化</td><td>突出某一灰度区间，抑制其余区间，常用于目标分割前的灰度强调</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 320" role="img" aria-label="线性、负片、对数与幂次灰度映射曲线族对比">
                <g font-size="13" fill="var(--ink)">
                  <line x1="90" y1="270" x2="690" y2="270" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="90" y1="40" x2="90" y2="270" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="690" y="290" text-anchor="end">输入灰度 r</text>
                  <text x="70" y="48" text-anchor="end">输出 s</text>
                  <line x1="90" y1="270" x2="690" y2="70" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="6,5"/>
                  <text x="600" y="90" fill="var(--ink-2)">恒等 s=r</text>
                  <line x1="90" y1="70" x2="690" y2="270" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="560" y="250" fill="var(--deck-accent)">负片 s=L−1−r</text>
                  <path d="M90,270 C 220,268 330,210 430,150 C 520,100 610,80 690,74" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                  <text x="300" y="180" fill="var(--ink)">对数 / γ&lt;1</text>
                  <path d="M90,74 C 180,80 260,120 350,180 C 450,230 560,262 690,270" fill="none" stroke="var(--ink-2)" stroke-width="1.6" stroke-dasharray="3,4"/>
                  <text x="430" y="225" fill="var(--ink-2)">γ&gt;1</text>
                  <text x="390" y="305" text-anchor="middle" fill="var(--ink-2)">曲线越靠近对角线上方，暗部被抬升；越靠近下方，暗部被压低</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-3 常见灰度映射曲线族：恒等、负片、对数/低 γ 与高 γ 曲线在输入-输出坐标系中的位置（依课件第 30 页曲线原理重绘）。</p>
            </figure>

            <h3>3.2.3 手工数值例</h3>
            <p class="src-ai">以 8 位灰度（0…255）为例，取输入灰度 <code>r = 100</code>：</p>
            <ul class="src-block src-ai">
              <li>线性拉伸 <code>s = 1.5r</code>：<code>s = 150</code>，未越界，反差被拉开；若算得 300，则截断到 255。</li>
              <li>负片 <code>s = 255 − r</code>：<code>s = 155</code>，亮暗互换。</li>
              <li>幂次 <code>γ = 0.5</code>（取 <code>c = 255</code>，先归一化 <code>r/255</code>）：<code>s = 255·√(100/255) ≈ 160</code>，暗部被抬升。</li>
              <li>对数 <code>s = c·ln(1+r)</code>：系数 <code>c</code> 按输出范围标定，暗部低灰度被相对放大，高灰度被压缩。</li>
            </ul>
            <h3>3.2.4 映射的实现与边界处理</h3>
            <p class="src-ai">工程上直接灰度映射通常用一张<strong>查找表（LUT）</strong>实现：8 位图像只有 256 个输入灰度，先按曲线算出 0…255 每个输入对应的输出值存成表，逐像素查表替换。这样曲线计算只做一次，处理整幅图像时只需查表，速度很快。若曲线算得输出超出 [0,255]，需要截断到量程边界；幂次、对数映射建议先归一化到 [0,1] 计算，再乘回 255。</p>
            <p>点运算只改灰度、不改空间位置，也不会凭空产生细节：被噪声淹没或根本没记录到的暗部信息，映射只能重新分配现有灰度，不能补回丢失的内容。若图像主要问题是对比度分布不合理，应优先考虑 7.3 起的直方图方法；映射曲线更适合对整体亮度、色阶做定向调整。</p>
            <div class="callout warn"><p class="callout-h">易错点 / 辨误</p>
            <p>映射曲线必须先确定灰度归一化范围：幂次与对数运算通常先把灰度除以 255 归一化到 [0,1]，算完再乘回量程；直接对 0…255 做 γ 次幂会让数值范围失控。分段线性映射要注意区间衔接处不要出现逆序，保证整条曲线单调，避免灰度次序被打乱。</p></div>
            <p>延伸阅读：<a href="https://en.wikipedia.org/wiki/Gamma_correction">Gamma correction（维基百科）</a>，理解显示链路中 γ 校正的作用。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-hist-basics',
      heading: '3.3 直方图与均衡化原理',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.3.1 直方图是什么</h3>
            <p>直方图是图像的一种统计表达，反映图像中灰度的分布情况。课件第 32–33 页给出定义：设图像中某种灰度 <code>rₖ</code> 的像素数为 <code>nₖ</code>，<code>n</code> 是图像像素总数，则灰度级 <code>rₖ</code> 对应的频数（概率）为：</p>
            <div class="formula"><code>p(rₖ) = nₖ / n，　k = 0, 1, 2, …, L − 1</code></div>
            <p>直方图把每个灰度级与它出现的频数（或概率）之间的统计关系画成柱状图。它反映图像中各灰度的含量，但<strong>不反映空间信息</strong>：两张灰度分布完全相同的图像，像素排列可以完全不同。正因为如此，改变直方图可以改善图像质量，而不会（也不需要）保留原像素的位置关系。</p>
            <p>课件第 34 页给出一张显微镜结构图与其直方图：横轴灰度级、纵轴频数，由柱峰位置可以直观看出图像灰度集中在哪个范围。第 35 页把基本图像类型与直方图形状对应起来：暗图像的直方图集中在低灰度端，亮图像集中在高灰度端，低对比度图像挤在一个窄区间内，高对比度图像分布宽、跨度大。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/hist-four-types.png" alt="暗图像、低对比度、亮图像、高对比度四种图像及其直方图对照" loading="lazy">
              <p class="fig-cap">图 3-4 四种基本类型图像的直方图：暗图偏左、亮图偏右、低对比度集中、高对比度分散（原课件《第二章 图像的基础知识》第 35 页）。</p>
            </figure>

            <h3>3.3.2 均衡化的基本思想</h3>
            <p>直方图均衡化（Histogram Flattening / Equalization）指图像经灰度变换后，使得灰度的概率密度分布变为常数，即均匀分布。其基本思想是：把变换原始图像的直方图为均匀分布，从而<strong>扩大像素灰度值的动态范围</strong>，增强图像整体对比度（反差）。直观上，灰度挤在窄区间里时画面发灰；均衡化把这些灰度摊开到更宽的量程上，原本接近的明暗被拉开。</p>
            <p>作为映射函数，增强函数 <code>E_H(r)</code> 需满足两个条件：第一，在 <code>0 ≤ r ≤ L − 1</code> 范围内为单值单增函数，保证各灰度级变换后仍保持排列次序（不会把亮变暗、把暗变亮）；第二，变换前后灰度值范围一致，输出仍落在原量程内。</p>

            <h3>3.3.3 连续情形：用累积分布函数做映射</h3>
            <p>连续图像中，灰度 <code>r</code> 的概率密度为 <code>pᵣ(r)</code>，累积分布函数（CDF）定义为：</p>
            <div class="formula"><code>s = E_H(r) = ∫₀ʳ pᵣ(w) dw</code></div>
            <p>课件第 39–40 页给出推导：变换后输出灰度 <code>s</code> 的概率密度由变量代换得到 <code>pₛ(s) = pᵣ(r)·dr/ds</code>。由于 <code>ds/dr = pᵣ(r)</code>，于是 <code>dr/ds = 1/pᵣ(r)</code>，代入得：</p>
            <div class="formula"><code>pₛ(s) = pᵣ(r) · 1/pᵣ(r) = 1</code></div>
            <p>即输出灰度在 [0,1] 上服从均匀分布：CDF 映射把任意形状的输入直方图「摊平」为一条水平直线。这就是均衡化之所以有效，又不需要知道具体图像内容的原因——它只依赖灰度的累积分布。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="偏斜直方图经 CDF 映射变为均匀直方图的示意">
                <g font-size="13" fill="var(--ink)">
                  <text x="120" y="30" text-anchor="middle">原始直方图（偏斜集中）</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1">
                    <rect x="60" y="150" width="18" height="60"/><rect x="82" y="120" width="18" height="90"/><rect x="104" y="90" width="18" height="120"/><rect x="126" y="140" width="18" height="70"/><rect x="148" y="170" width="18" height="40"/><rect x="170" y="190" width="18" height="20"/>
                  </g>
                  <line x1="190" y1="170" x2="260" y2="170" stroke="var(--deck-accent)" stroke-width="1.8" marker-end="url(#arr73)"/>
                  <text x="225" y="156" text-anchor="middle">CDF 映射</text>
                  <text x="400" y="30" text-anchor="middle">累积分布 CDF</text>
                  <path d="M330,210 L350,180 L370,150 L390,125 L410,105 L430,90 L450,80 L470,74 L490,70" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <line x1="500" y1="170" x2="560" y2="170" stroke="var(--deck-accent)" stroke-width="1.8" marker-end="url(#arr73)"/>
                  <text x="640" y="30" text-anchor="middle">均衡化后（近似均匀）</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1">
                    <rect x="580" y="120" width="18" height="90"/><rect x="602" y="118" width="18" height="92"/><rect x="624" y="122" width="18" height="88"/><rect x="646" y="119" width="18" height="91"/><rect x="668" y="121" width="18" height="89"/>
                  </g>
                  <text x="380" y="240" text-anchor="middle" fill="var(--ink-2)">原始灰度集中在窄区间；CDF 把累积概率摊到全量程，输出直方图近似水平</text>
                </g>
                <defs><marker id="arr73" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--deck-accent)"/></marker></defs>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-5 均衡化流程：偏斜直方图经 CDF 映射后近似均匀分布（依课件第 37–40 页原理重绘）。</p>
            </figure>

            <h3>3.3.4 连续例题：已知概率密度求均衡化后的密度</h3>
            <p><strong>题目（复原课件第 41 页表述）：</strong>已知一幅图灰度级的概率分布密度 <code>pᵣ(r) = −2r + 2（0 ≤ r ≤ 1）</code>，其余为 0，对其进行直方图均衡化，求均衡化后的概率密度。</p>
            <p><strong>思路：</strong>连续均衡化的实质是求变换函数 <code>E_H(r)</code>，即 CDF；再通过变量代换求出输出密度 <code>pₛ(s)</code>。</p>
            <p><strong>第 1 步：求 CDF 映射。</strong></p>
            <div class="formula"><code>s = E_H(r) = ∫₀ʳ pᵣ(w) dw = ∫₀ʳ (−2w + 2) dw = −r² + 2r</code></div>
            <p><strong>第 2 步：反解 r 关于 s 的表达式。</strong>由 <code>s = −r² + 2r</code> 整理得 <code>(r − 1)² = 1 − s</code>，即 <code>r = 1 ± √(1 − s)</code>。为保证 <code>r ∈ [0,1]</code> 且映射单调，<strong>取减号</strong>：</p>
            <div class="formula"><code>r = 1 − √(1 − s)</code></div>
            <p><strong>第 3 步：求导数与输出密度。</strong></p>
            <div class="formula"><code>dr/ds = 1 / (2√(1 − s))</code></div>
            <p>把 <code>r = 1 − √(1−s)</code> 代回原密度：<code>pᵣ(r) = −2r + 2 = 2√(1 − s)</code>。于是：</p>
            <div class="formula"><code>pₛ(s) = pᵣ(r) · dr/ds = 2√(1 − s) · 1/(2√(1 − s)) = 1</code></div>
            <p><strong>结果：</strong>输出灰度在 [0,1] 上均匀分布，密度恒为 1，与 7.3.3 的推导一致。课件原图同时画出了 <code>pᵣ(r)</code> 的斜直线、<code>s=E_H(r)</code> 的上凸曲线和水平直线 <code>pₛ(s)</code> 三个小图，可对照阅读。</p>
            <div class="callout warn"><p class="callout-h">易错点</p>
            <p>反解二次方程时有两个根，必须按单调性和取值范围取舍；本题取减号得到 <code>r = 1 − √(1−s)</code>，若误取加号会得到超出 [0,1] 的非单调分支。变量代换公式中不要漏掉 <code>dr/ds</code> 这一项。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-dip3-hist-eq',
      heading: '3.4 离散均衡化计算与随堂测验',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.4.1 离散累积直方图公式</h3>
            <p>数字图像是离散的，均衡化映射用累积直方图实现。课件第 42 页给出：</p>
            <div class="formula"><code>sₖ = E_H(rₖ) = Σ<sub>j=0…k</sub> nⱼ/n = Σ<sub>j=0…k</sub> p(rⱼ)</code></div>
            <p>即把从 0 到 <code>k</code> 的各级概率逐项累加。离散映射同样满足：<code>sₖ</code> 是 <code>rₖ</code> 的单值单增函数；灰度取值范围一致，<code>0 ≤ sₖ ≤ 1</code>；并把原分布转换为近似均匀分布。算完累加值后，还要按课件第 43 页的约定取整扩展：</p>
            <div class="formula"><code>s′ₖ = int[(L − 1)·sₖ + 0.5]</code></div>
            <p>这是四舍五入取整（先乘量程 <code>L−1</code>，再加 0.5 后截去小数），把 [0,1] 内的累积概率映射到整数灰度级。下面三个例题都按这一口径计算。</p>

            <h3>3.4.2 例题：8 级灰度均衡化计算列表（课件第 43 页）</h3>
            <p><strong>题目：</strong>一幅 8 级灰度图像，原始直方图概率 <code>rₖ = 0.19, 0.25, 0.21, 0.16, 0.08, 0.06, 0.03, 0.02</code>（<code>k = 0…7</code>），求均衡化后的直方图。</p>
            <p><strong>思路：</strong>先逐项累加得 CDF，再乘 <code>L−1 = 7</code> 四舍五入得到映射级，最后把映射到同一新灰度的原概率相加。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>原灰度 k</th><th>原始概率 rₖ</th><th>累积 sₖ（CDF）</th><th>7·sₖ</th><th>映射 s′ₖ = int(7·sₖ+0.5)</th></tr></thead>
              <tbody>
                <tr><td>0</td><td>0.19</td><td>0.19</td><td>1.33</td><td>1</td></tr>
                <tr><td>1</td><td>0.25</td><td>0.44</td><td>3.08</td><td>3</td></tr>
                <tr><td>2</td><td>0.21</td><td>0.65</td><td>4.55</td><td>5</td></tr>
                <tr><td>3</td><td>0.16</td><td>0.81</td><td>5.67</td><td>6</td></tr>
                <tr><td>4</td><td>0.08</td><td>0.89</td><td>6.23</td><td>6</td></tr>
                <tr><td>5</td><td>0.06</td><td>0.95</td><td>6.65</td><td>7</td></tr>
                <tr><td>6</td><td>0.03</td><td>0.98</td><td>6.86</td><td>7</td></tr>
                <tr><td>7</td><td>0.02</td><td>1.00</td><td>7.00</td><td>7</td></tr>
              </tbody>
            </table>
            </div>
            <p><strong>映射关系：</strong>0→1；1→3；2→5；3,4→6；5,6,7→7。按映射合并概率：</p>
            <ul>
              <li><code>Q₁ = 0.19</code>；<code>Q₃ = 0.25</code>；<code>Q₅ = 0.21</code>；</li>
              <li><code>Q₆ = 0.16 + 0.08 = 0.24</code>；<code>Q₇ = 0.06 + 0.03 + 0.02 = 0.11</code>；其余级别为 0。</li>
            </ul>
            <p><strong>结果：</strong>均衡化直方图为 <code>Q = [0, 0.19, 0, 0.25, 0, 0.21, 0.24, 0.11]</code>（级别 0…7），<code>ΣQ = 1.00</code>，与课件第 43 页列表及图 (c) 一致。</p>
            <p class="quiz-note src-ai">离散均衡化不可能让每个级别概率恰好相等：整数映射把若干原灰度合并到同一新级别，因此输出仍有高低峰，部分级别为空。这与连续情形 pₛ(s)=1 的「完全均匀」是近似关系，不要把离散结果画成水平直线。</p>

            <h3>3.4.3 例题：16 级灰度均衡化到 10 级（与第 8 讲交叉）</h3>
            <p><strong>题目（课件第 44 页）：</strong>有一幅图像，共有 16 级灰度，其直方图分布为 <code>Pᵢ</code>（<code>i = 0,1,…,15</code>），求经直方图均衡化后、量化级别为 10 级的灰度图像直方图分布 <code>Qⱼ</code>；<code>Pᵢ</code>、<code>Qⱼ</code> 为分布概率，即灰度出现次数与总点数之比。</p>
            <div class="formula"><code>Pᵢ = 0.03, 0, 0.06, 0.10, 0.20, 0.11, 0, 0, 0, 0.03, 0, 0.06, 0.10, 0.20, 0.11, 0</code></div>
            <p><strong>思路要点：</strong>输出只有 10 级，映射公式里应乘 <code>10 − 1 = 9</code>，而不是原图的 16−1=15；<code>Pᵢ</code> 已是概率，不要再除以 16。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/hist-equalization-16to10-example.png" alt="16级灰度直方图均衡化到10级的例题题干与Pi数据" loading="lazy">
              <p class="fig-cap">图 3-6 例题题干：16 级灰度图像均衡化到 10 级，求输出直方图 Q<sub>i</sub>（原课件《第二章 图像的基础知识》第 44 页，页脚为第 3 章 空域增强技术）。</p>
            </figure>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>i</th><th>Pᵢ</th><th>CDF</th><th>9·CDF</th><th>映射 L(i)</th><th>i</th><th>Pᵢ</th><th>CDF</th><th>9·CDF</th><th>映射 L(i)</th></tr></thead>
              <tbody>
                <tr><td>0</td><td>0.03</td><td>0.03</td><td>0.27</td><td>0</td><td>8</td><td>0</td><td>0.50</td><td>4.50</td><td>5</td></tr>
                <tr><td>1</td><td>0</td><td>0.03</td><td>0.27</td><td>0</td><td>9</td><td>0.03</td><td>0.53</td><td>4.77</td><td>5</td></tr>
                <tr><td>2</td><td>0.06</td><td>0.09</td><td>0.81</td><td>1</td><td>10</td><td>0</td><td>0.53</td><td>4.77</td><td>5</td></tr>
                <tr><td>3</td><td>0.10</td><td>0.19</td><td>1.71</td><td>2</td><td>11</td><td>0.06</td><td>0.59</td><td>5.31</td><td>5</td></tr>
                <tr><td>4</td><td>0.20</td><td>0.39</td><td>3.51</td><td>4</td><td>12</td><td>0.10</td><td>0.69</td><td>6.21</td><td>6</td></tr>
                <tr><td>5</td><td>0.11</td><td>0.50</td><td>4.50</td><td>5</td><td>13</td><td>0.20</td><td>0.89</td><td>8.01</td><td>8</td></tr>
                <tr><td>6</td><td>0</td><td>0.50</td><td>4.50</td><td>5</td><td>14</td><td>0.11</td><td>1.00</td><td>9.00</td><td>9</td></tr>
                <tr><td>7</td><td>0</td><td>0.50</td><td>4.50</td><td>5</td><td>15</td><td>0</td><td>1.00</td><td>9.00</td><td>9</td></tr>
              </tbody>
            </table>
            </div>
            <p>合并到输出级别 <code>j = 0…9</code>：</p>
            <ul>
              <li><code>Q₀ = P₀+P₁ = 0.03</code>；<code>Q₁ = P₂ = 0.06</code>；<code>Q₂ = P₃ = 0.10</code>；<code>Q₃ = 0</code>；</li>
              <li><code>Q₄ = P₄ = 0.20</code>；<code>Q₅ = P₅+P₆+P₇+P₈+P₉+P₁₀+P₁₁ = 0.11+0+0+0+0.03+0+0.06 = 0.20</code>；</li>
              <li><code>Q₆ = P₁₂ = 0.10</code>；<code>Q₇ = 0</code>；<code>Q₈ = P₁₃ = 0.20</code>；<code>Q₉ = P₁₄+P₁₅ = 0.11</code>。</li>
            </ul>
            <div class="formula"><code>Qⱼ = 0.03, 0.06, 0.10, 0, 0.20, 0.20, 0.10, 0, 0.20, 0.11（j = 0…9），ΣQ = 1.00</code></div>
            <p class="quiz-note src-ai">交叉说明：本题取自附件《第二章 图像的基础知识》第 44 页（页脚标注第 3 章 空域增强技术），与第 8 讲 8.4 节组合增强处的引用为<strong>同一题</strong>，答案完全一致；本讲作为直方图均衡化的主讲解给出完整版本，第 8 讲 8.4 节仅保留指向本节的交叉引用。易错点：① 乘 9 不乘 15；② 概率已是归一化值，不要再除 16；③ 空级别必须显式写 0；④ 输出下标是新级别 0…9，不是原输入 i。</p>

            <h3>3.4.4 随堂测验：9 级灰度均衡化（课件第 58 页）</h3>
            <p><strong>题目：</strong>有一幅图像共有 9 级灰度，概率 <code>pᵢ = 0.03, 0.05, 0.03, 0.36, 0.27, 0.01, 0.05, 0.12, 0.08</code>（<code>i = 0…8</code>），对图像进行直方图均衡化处理。</p>
            <p><strong>第 1 步：校验概率之和。</strong><code>0.03+0.05+0.03+0.36+0.27+0.01+0.05+0.12+0.08 = 1.00</code>。</p>
            <p><strong>第 2 步：逐项累加 CDF，乘 <code>L−1 = 8</code> 四舍五入映射。</strong></p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>i</th><th>pᵢ</th><th>CDF</th><th>8·CDF</th><th>映射级</th></tr></thead>
              <tbody>
                <tr><td>0</td><td>0.03</td><td>0.03</td><td>0.24</td><td>0</td></tr>
                <tr><td>1</td><td>0.05</td><td>0.08</td><td>0.64</td><td>1</td></tr>
                <tr><td>2</td><td>0.03</td><td>0.11</td><td>0.88</td><td>1</td></tr>
                <tr><td>3</td><td>0.36</td><td>0.47</td><td>3.76</td><td>4</td></tr>
                <tr><td>4</td><td>0.27</td><td>0.74</td><td>5.92</td><td>6</td></tr>
                <tr><td>5</td><td>0.01</td><td>0.75</td><td>6.00</td><td>6</td></tr>
                <tr><td>6</td><td>0.05</td><td>0.80</td><td>6.40</td><td>6</td></tr>
                <tr><td>7</td><td>0.12</td><td>0.92</td><td>7.36</td><td>7</td></tr>
                <tr><td>8</td><td>0.08</td><td>1.00</td><td>8.00</td><td>8</td></tr>
              </tbody>
            </table>
            </div>
            <p><strong>第 3 步：合并概率。</strong>映射关系 0→0；1,2→1；3→4；4,5,6→6；7→7；8→8。</p>
            <ul>
              <li><code>Q₀ = 0.03</code>；<code>Q₁ = 0.05+0.03 = 0.08</code>；<code>Q₄ = 0.36</code>；</li>
              <li><code>Q₆ = 0.27+0.01+0.05 = 0.33</code>；<code>Q₇ = 0.12</code>；<code>Q₈ = 0.08</code>；其余级别为 0。</li>
            </ul>
            <div class="formula"><code>Q = [0.03, 0.08, 0, 0, 0.36, 0, 0.33, 0.12, 0.08]，ΣQ = 1.00</code></div>
            <p class="quiz-note src-ai">本题最大概率集中在第 3、4 级（0.36、0.27），均衡化后分别落到 4、6 两级；第 5、6 级概率很小，被并入第 6 级。取整口径与课件第 43 页一致（四舍五入）；若改用截断取整，个别映射会不同，需在答题时说明口径。</p>

            <h3>3.4.5 增强实例与观察</h3>
            <p>课件第 45 页给出均衡化实例：图 (a) 图像较暗且灰度动态范围较小，对应直方图 (b) 中灰度分布集中；图 (c) 对比度增加、细节清晰、灰度动态范围扩大，对应直方图 (d) 灰度分布较均匀。第 46 页指出均衡化的实质：<strong>减少图像的灰度级数目以换取对比度扩大</strong>；同时它不能把同一灰度值的各个像素变换到不同灰度级——同一输入灰度永远映射到同一输出灰度。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/hist-equal-lion.png" alt="直方图均衡化前后的狮子图像及其对照直方图" loading="lazy">
              <p class="fig-cap">图 3-7 直方图均衡化实例：(a) 较暗、动态范围小的原图；(b) 集中的原图直方图；(c) 对比度与细节改善后的图像；(d) 较均匀的输出直方图（原课件《第二章 图像的基础知识》第 45 页）。</p>
            </figure>
            <p class="src-ai">观察要点：均衡化对暗图、低对比度图改善最明显；如果原图直方图已经比较分散，均衡化反而可能把已有层次拉乱。它是一种全局操作，整幅图用同一条 CDF 映射，无法只加强某一局部区域——这正是后面局部增强要解决的问题。</p>

            <h3>3.4.6 工程实现：MatLab 与通行库</h3>
            <p>课件第 47 页给出 MatLab 对应函数：<code>imhist(I)</code> 显示图像直方图；<code>J = histeq(I)</code> 做直方图均衡化；典型流程是读入 <code>rice.tif</code>，用 <code>subplot(2,2,1)…(2,2,4)</code> 并排显示原图、原图直方图、均衡图与均衡直方图。通行 Python 库中，<a href="https://scikit-image.org/docs/stable/api/skimage.exposure.html">scikit-image 的 exposure 模块</a>提供 <code>equalize_hist</code> 等对应接口，原理与本讲的 CDF 映射一致。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-hist-spec',
      heading: '3.5 直方图规定化与作业',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.5.1 为什么需要直方图规定化</h3>
            <p>均衡化有优点也有局限：优点是<strong>自动增强整个图像的对比度</strong>，不需要人为指定分布；缺点是具体增强效果不易控制，处理结果总是得到全局均衡化的直方图，无法定向加强某一灰度范围。实际中经常需要把直方图变换成<strong>指定的形状</strong>，这就是直方图规定化（Histogram Matching，也称直方图匹配）：变换图像灰度直方图为指定分布，从而有选择地增强某个灰度范围内的对比度。</p>

            <h3>3.5.2 规定化的三个步骤</h3>
            <p>课件第 49 页给出借助均衡化桥梁实现规定映射的流程：</p>
            <ol>
              <li>对原始直方图进行灰度均衡化，得到原图像的均衡映射；</li>
              <li>规定需要的直方图，计算能使规定直方图均衡化的变换；</li>
              <li>将原始直方图对应映射到规定直方图，即把所有 <code>pᵣ(rᵢ)</code> 对应到 <code>p_z(zⱼ)</code>。</li>
            </ol>
            <p class="src-ai">思路上可以理解为两次均衡化搭桥：先把原图映到均匀分布，再把目标分布映到同一个均匀分布；两条 CDF 在均匀分布处对接，就能得到原图到目标分布的映射。实现离散映射时，关键是按什么规则把原灰度级对应到规定灰度级，课件给出 SML 与 GML 两种规则。</p>

            <h3>3.5.3 SML 单映射与 GML 组映射规则</h3>
            <ul>
              <li><strong>单映射规则 SML（Single Mapping Law）</strong>：先从小到大依次找到使累积概率差绝对值最小的 <code>k</code> 和 <code>l</code>，把 <code>pᵣ(rₖ)</code> 对应到 <code>p_z(zₗ)</code>。每个原灰度级分别对应，方法简单直观，但有时会有较大的取整误差。</li>
              <li><strong>组映射规则 GML（Group Mapping Law）</strong>：设 <code>l</code> 为整数函数，满足 <code>0 ≤ l(0) &lt; … &lt; l(N−1) ≤ M−1</code>，把连续的原灰度级成组、连续的规定灰度级成组，使两组累积概率差达到最小后对应。成组对应通常比逐点对应误差更小。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/sml-gml-mapping.png" alt="SML 单映射与 GML 组映射的累积直方图色带对应示意" loading="lazy">
              <p class="fig-cap">图 3-8 单映射（上）与组映射（下）示意：原始累积直方图与规定累积直方图两条色带的对应连线（原课件《第二章 图像的基础知识》第 53 页）。</p>
            </figure>

            <h3>3.5.4 例题：8 级直方图规定化完整计算列表（课件第 52 页）</h3>
            <p><strong>题目：</strong>原始直方图 <code>rₖ = 0.19, 0.25, 0.21, 0.16, 0.08, 0.06, 0.03, 0.02</code>（<code>k = 0…7</code>）；规定直方图在 <code>z₃=0.2</code>、<code>z₅=0.6</code>、<code>z₇=0.2</code>，其余级别为 0。分别按 SML、GML 求映射关系与变换后直方图。</p>
            <p><strong>第 1 步：计算原始与规定的累积直方图。</strong></p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>级别</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead>
              <tbody>
                <tr><td>原始概率 rₖ</td><td>0.19</td><td>0.25</td><td>0.21</td><td>0.16</td><td>0.08</td><td>0.06</td><td>0.03</td><td>0.02</td></tr>
                <tr><td>原始 CDF</td><td>0.19</td><td>0.44</td><td>0.65</td><td>0.81</td><td>0.89</td><td>0.95</td><td>0.98</td><td>1.00</td></tr>
                <tr><td>规定概率</td><td>0</td><td>0</td><td>0</td><td>0.2</td><td>0</td><td>0.6</td><td>0</td><td>0.2</td></tr>
                <tr><td>规定 CDF</td><td>0</td><td>0</td><td>0</td><td>0.2</td><td>0.2</td><td>0.8</td><td>0.8</td><td>1.00</td></tr>
              </tbody>
            </table>
            </div>
            <p><strong>第 2 步（SML）：</strong>把每个原 CDF 分别匹配到最接近的规定 CDF。0.19→0.2（z₃），0.44→0.2（z₃），0.65→0.8（z₅），0.81→0.8（z₅），0.89→0.8（z₅），0.95→1.0（z₇），0.98→1.0（z₇），1.00→1.0（z₇）。</p>
            <ul>
              <li>SML 映射：0,1→3；2,3,4→5；5,6,7→7。</li>
              <li>SML 结果：<code>Q₃ = 0.19+0.25 = 0.44</code>；<code>Q₅ = 0.21+0.16+0.08 = 0.45</code>；<code>Q₇ = 0.06+0.03+0.02 = 0.11</code>。</li>
            </ul>
            <p><strong>第 3 步（GML）：</strong>把连续原灰度级成组对应到连续规定灰度级。按课件分组：0→3；1,2,3→5；4,5,6,7→7。</p>
            <ul>
              <li>GML 映射：0→3；1,2,3→5；4,5,6,7→7。</li>
              <li>GML 结果：<code>Q₃ = 0.19</code>；<code>Q₅ = 0.25+0.21+0.16 = 0.62</code>；<code>Q₇ = 0.08+0.06+0.03+0.02 = 0.19</code>。</li>
            </ul>
            <p>课件第 54 页四幅直方图与上述结果一致：(a) 原始直方图；(b) 规定直方图；(c) SML 结果 0.44/0.45/0.11；(d) GML 结果 0.19/0.62/0.19。</p>
            <p class="quiz-note src-ai">GML 分组口径说明：标准教材中 GML 按「组内累积概率与目标组累积概率最接近」划组；本讲跟随课件第 52 页的实际分组（1,2,3 并入 z₅、4,5,6,7 并入 z₇）。若改用阈值式切分，第 3 级（CDF 0.81）可能被划入下一组，结果会略有不同，答题时需注明采用的分组规则。</p>

            <h3>3.5.5 映射误差比较（课件第 56 页）</h3>
            <p>映射误差定义为对应映射间数值差值（取绝对值）的和。用上例数据：</p>
            <p><strong>SML：</strong></p>
            <div class="formula"><code>|0.44−0.2| + |(0.89−0.44)−(0.8−0.2)| + |(1−0.89)−(1−0.80)| = 0.24 + 0.15 + 0.09 = 0.48</code></div>
            <p><strong>GML：</strong></p>
            <div class="formula"><code>|0.2−0.19| + |(0.81−0.19)−(0.8−0.2)| + |(1−0.81)−(1−0.80)| = 0.01 + 0.02 + 0.01 = 0.04</code></div>
            <p>两种口径复算一致；GML 成组对应的误差 0.04 明显小于 SML 的 0.48，说明成组映射在离散级别较粗时更接近目标分布。</p>

            <h3>3.5.6 规定化与均衡化的对比</h3>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>对比项</th><th>直方图均衡化</th><th>直方图规定化</th></tr></thead>
              <tbody>
                <tr><td>分布目标</td><td>固定为均匀分布</td><td>人为指定的任意分布</td></tr>
                <tr><td>控制程度</td><td>自动增强，效果不易控制</td><td>有选择地增强，须给定目标直方图</td></tr>
                <tr><td>输出结果</td><td>总得到全局均衡的结果</td><td>得到特定增强结果</td></tr>
                <tr><td>适用场景</td><td>暗图、低对比度图的通用改善</td><td>需要突出特定灰度区间、匹配参考图像色调</td></tr>
              </tbody>
            </table>
            </div>

            <h3>3.5.7 作业详解：9 级灰度规定化（课件第 59 页）</h3>
            <p><strong>题目：</strong>同一幅 9 级灰度图像，概率 <code>pᵢ = 0.03, 0.05, 0.03, 0.36, 0.27, 0.01, 0.05, 0.12, 0.08</code>（<code>i = 0…8</code>）；规定直方图为 <code>q₂=0.3</code>、<code>q₅=0.3</code>、<code>q₇=0.4</code>，其余级别为 0。给出规定化处理结果。</p>
            <p><strong>第 1 步：列原始 CDF 与规定 CDF。</strong></p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>级别</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr></thead>
              <tbody>
                <tr><td>原始概率</td><td>0.03</td><td>0.05</td><td>0.03</td><td>0.36</td><td>0.27</td><td>0.01</td><td>0.05</td><td>0.12</td><td>0.08</td></tr>
                <tr><td>原始 CDF</td><td>0.03</td><td>0.08</td><td>0.11</td><td>0.47</td><td>0.74</td><td>0.75</td><td>0.80</td><td>0.92</td><td>1.00</td></tr>
                <tr><td>规定概率</td><td>0</td><td>0</td><td>0.3</td><td>0</td><td>0</td><td>0.3</td><td>0</td><td>0.4</td><td>0</td></tr>
                <tr><td>规定 CDF</td><td>0</td><td>0</td><td>0.3</td><td>0.3</td><td>0.3</td><td>0.6</td><td>0.6</td><td>1.0</td><td>1.0</td></tr>
              </tbody>
            </table>
            </div>
            <p><strong>第 2 步（SML）：</strong>逐点匹配最近规定 CDF。0.03、0.08、0.11 最近 0（z₀）；0.47、0.74、0.75 最近 0.6（z₅）；0.80 与 0.6、1.0 距离相等，按归 z₇ 处理；0.92、1.00 归 z₇。</p>
            <ul>
              <li>SML 映射：0,1,2→0；3,4,5→5；6,7,8→7。</li>
              <li>SML 结果：<code>Q₀ = 0.03+0.05+0.03 = 0.11</code>；<code>Q₅ = 0.36+0.27+0.01 = 0.64</code>；<code>Q₇ = 0.05+0.12+0.08 = 0.25</code>，ΣQ = 1.00。</li>
            </ul>
            <p><strong>第 3 步（GML）：</strong>成组对应：0,1,2→2；3→5；4,5,6,7,8→7。</p>
            <ul>
              <li>GML 结果：<code>Q₂ = 0.11</code>；<code>Q₅ = 0.36</code>；<code>Q₇ = 0.27+0.01+0.05+0.12+0.08 = 0.53</code>，ΣQ = 1.00。</li>
            </ul>
            <p class="quiz-note src-ai">课件未给出本题答案，以上按标准 SML/GML 口径计算。两处需注意：① 第 6 级 CDF 0.80 与目标 0.6、1.0 等距，SML 平局归向任一方向都会改变 Q₅、Q₇ 的分配（若归 z₅，则 Q₅=0.69、Q₇=0.20）；② GML 分组依赖组累积概率匹配口径，不同教材分组可能略有差别。答题时应写明所用规则与取整方式。</p>
            <p>延伸阅读：<a href="https://en.wikipedia.org/wiki/Histogram_equalization">Histogram equalization（维基百科）</a>，对照均衡化与规定化的 CDF 映射关系。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-smooth',
      heading: '3.6 线性平滑滤波',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.6.1 滤波概念与分类</h3>
            <p>利用像素本身及其邻域像素的灰度关系进行增强的方法常称为<strong>滤波（Filtering）</strong>，在图像空间借助模板进行邻域操作。课件第 61 页给出两种分类：按运算性质分为线性（如邻域平均）与非线性（如中值滤波）；按处理目标分为平滑（模糊、消除噪声）与锐化（增强边缘细节）。平滑对应低通思路，锐化对应高通思路。</p>
            <p>邻域运算的一般形式为 <code>R = k₀s₀ + k₁s₁ + … + k₈s₈</code>，其中 <code>kᵢ</code> 是模板系数，<code>sᵢ</code> 是模板覆盖下的邻域灰度。线性滤波的输出是邻域灰度的加权和，运算性质满足线性可加性。</p>

            <h3>3.6.2 邻域平均模板</h3>
            <p>线性平滑滤波最基本的形式是邻域平均。课件第 63 页指出：系数都是正的；所有系数之和为 1，以保持灰度值范围不变。3×3 邻域平均模板为全 1 矩阵，使用时除以窗口像素数 9：</p>
            <div class="formula"><code>z = (1/M) Σ<sub>i=0…M−1</sub> kᵢsᵢ，　全 1 模板：(1/9)·[[1,1,1],[1,1,1],[1,1,1]]</code></div>
            <p>邻域平均把窗口内灰度取平均，随机起伏的噪声互相抵消，画面整体变平滑；代价是边缘和细线被一并抹平，产生模糊。</p>

            <h3>3.6.3 模板大小与边缘效应</h3>
            <p>课件第 64 页对比了原始图、噪声图以及 3×3、5×5、7×7、9×9、11×11 平滑结果：模板尺寸增大时，对噪声的消除效果增强，但图像变得更模糊，边缘细节减少。平滑能力与保细节是一对权衡——窗口越大，纳入平均的像素越多，噪声方差被压得越低，但边缘越容易被邻域内的不同灰度拉平。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/smooth-mask-size.png" alt="不同尺寸模板邻域平均后的平滑效果对照" loading="lazy">
              <p class="fig-cap">图 3-9 空域平滑滤波效果：模板由 3×3 增大到 11×11，去噪增强但边缘细节逐渐减少（原课件《第二章 图像的基础知识》第 64 页）。</p>
            </figure>
            <p class="src-ai">模板滑到图像边缘时窗口超出画面，需要边界延拓（补零、复制、镜像、周期）；不同延拓方式只影响边缘一圈像素的输出。窗口尺寸的选择通常从 3×3 起步，观察噪声与细节的平衡后再决定是否加大；医学、遥感等需要保留边缘的场景，常改用加权模板或非线性方法。</p>

            <h3>3.6.4 加权平均与高斯模板</h3>
            <p>邻域平均中各像素权重相同；加权平均则让不同位置取不同系数。一般认为：离模板中心越近的像素对滤波贡献越大，所以中心系数大、周围系数小。课件第 65 页给出的实用取值是：最外周边系数为 1，内部系数成正比例增加，中间系数最大，示例模板为：</p>
            <div class="formula"><code>(1/16)·[[1,2,1],[2,4,2],[1,2,1]]</code></div>
            <p>系数和为 16，使用时除以 16，保证输出灰度量程不变。<span class="src-tag src-ai">AI 辅助理解</span>这一权重分布与二维高斯函数形状一致：中心高、向四周递减，因此它是 3×3 高斯平滑模板的近似；更大的高斯模板可按 <code>G(x,y) = (1/2πσ²)·exp[−(x²+y²)/2σ²]</code> 计算系数并归一化。高斯平滑在去噪的同时比全 1 平均更少地拉硬边缘，是后续很多图像处理流程的基础步骤。</p>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>模板</th><th>权重特点</th><th>平滑表现</th><th>边缘影响</th></tr></thead>
              <tbody>
                <tr><td>全 1 平均（1/9）</td><td>邻域等权</td><td>去噪简单直接</td><td>边缘被均匀拉平，模糊较明显</td></tr>
                <tr><td>加权 / 高斯模板</td><td>中心高、四周递减</td><td>去噪同时保留更多中心细节</td><td>边缘过渡更柔和，硬边损失更小</td></tr>
                <tr><td>大窗口模板</td><td>纳入更多像素</td><td>噪声方差下降更多</td><td>细线、尖角与小目标更容易被抹掉</td></tr>
              </tbody>
            </table>
            </div>
            <p class="src-ai">高斯模板的参数 <code>σ</code> 控制权重下降快慢：σ 越小，权重越集中在中心，越接近保留细节；σ 越大，权重越平均，平滑越强。模板尺寸应与 σ 配合，通常取约 3σ 范围即可覆盖主要权重，过大的窗口只会增加计算量。线性平滑本质上是低通滤波，频率域中的低通滤波与它在效果上对应，只是实现位置不同（见第 8 讲）。</p>

            <h3>3.6.5 例题：3×3 邻域平均手算</h3>
            <p class="src-ai">取一个 3×3 窗口（灰度 0…255），中心像素混入一个 200 的高灰度脉冲，其余为：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <tbody>
                <tr><td>10</td><td>12</td><td>11</td></tr>
                <tr><td>14</td><td>200</td><td>13</td></tr>
                <tr><td>12</td><td>11</td><td>10</td></tr>
              </tbody>
            </table>
            </div>
            <p>邻域平均输出 <code>z = (10+12+11+14+200+13+12+11+10)/9 = 293/9 ≈ 32.6</code>。脉冲把整个窗口均值抬高到 32.6（其余像素本约 10.3），说明均值滤波对极端值（脉冲噪声）很敏感——这也是下一节中值滤波要解决的问题。若换成另一组含单个高极值的窗口，灰度为 120,130,110,200,140,125,115,135,118，均值约为 132.6，而中值为 125，两者差异在 3.7 节对照。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-nonlinear',
      heading: '3.7 非线性滤波与锐化',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.7.1 非线性滤波的定位</h3>
            <p>课件第 66 页把非线性滤波的发展方向概括为逻辑的、几何的、代数的非线性滤波器；方法上包括基于集合的、基于形状的、基于排序的；最实用的是<strong>排序统计法</strong>。按目标仍分为非线性平滑滤波器与非线性锐化滤波器两类。与线性加权和不同，非线性滤波的输出不能写成邻域灰度的线性组合，因此对极值、阶跃等结构有不同的响应特性。</p>

            <h3>3.7.2 中值滤波：原理与步骤</h3>
            <p>中值（median）滤波器的作用是既消除噪声又尽量保持细节（不模糊）。课件第 67 页给出五步方法：</p>
            <ol>
              <li>将模板中心与像素位置重合；</li>
              <li>读取模板下各对应像素的灰度值；</li>
              <li>将这些灰度值从小到大排成一列；</li>
              <li>找出这些值里排在中间的一个；</li>
              <li>将这个中值赋给模板中心位置像素。</li>
            </ol>
            <p>中值滤波的消噪效果与模板尺寸、参与运算的像素数有关；图像中尺寸小于模板尺寸一半的过亮或过暗区域，滤波后会被消除掉。课件第 68 页给出一维窗口长度为 3 的中值滤波折线对照：窗口内三数取中间值，孤立尖峰在窗内不足半数时被压平。第 69 页还给出线状、十字状等多种中值模板形状。</p>

            <h3>3.7.3 例题：3×3 窗口中值手算</h3>
            <p class="src-ai">仍取 7.6.5 的脉冲窗口 <code>10,12,11,14,200,13,12,11,10</code>。排序得 <code>10,10,11,11,12,12,13,14,200</code>，共 9 个数，第 5 个即中值 <code>12</code>。脉冲 200 被直接剔除，中心输出 12，而均值结果是 32.6——中值不受极端值支配，这正是它处理脉冲（椒盐）噪声的优势。</p>
            <p>再取另一组含单个高极值的窗口 <code>120,130,110,200,140,125,115,135,118</code>，排序 <code>110,115,118,120,125,130,135,140,200</code>，中值 <code>125</code>，均值约 <code>132.6</code>；可见在含一个高极值时，均值被拉向极值，中值仍代表窗口的中间水平。</p>
            <div class="callout warn"><p class="callout-h">易错点 / 辨误</p>
            <p>中值滤波只有在窗口内脉冲像素少于半数时才不受极端值支配；噪声密度升高后固定中值也会失效（这是自适应中值的动机，见第 9 讲）。中值会把小于模板一半尺寸的细线、尖角抹平，处理细线丰富的图像时要控制窗口大小。</p></div>

            <h3>3.7.4 极值滤波与中点滤波</h3>
            <p>课件第 71 页列出百分比（percentile）滤波器族。设 <code>N(x,y)</code> 为以 <code>(x,y)</code> 为中心的邻域：</p>
            <div class="formula"><code>g<sub>max</sub>(x,y) = max<sub>(s,t)∈N(x,y)</sub> f(s,t)；　g<sub>min</sub>(x,y) = min<sub>(s,t)∈N(x,y)</sub> f(s,t)</code></div>
            <div class="formula"><code>g<sub>mid</sub>(x,y) = (1/2){g<sub>max</sub>(x,y) + g<sub>min</sub>(x,y)} = (1/2){最大值 + 最小值}</code></div>
            <p>最大值滤波把邻域变亮、扩张亮区，常用于去除暗斑；最小值滤波把邻域变暗、扩张暗区；中点滤波取两者平均。<span class="src-tag src-ai">AI 辅助理解</span>需要辨正：中点滤波只压缩极值，不宜当作脉冲噪声的去噪方案——若干净邻域均为 100、混入一个 255 的盐点，中点输出 (255+100)/2=177.5，干净像素反被拉向灰色。处理脉冲噪声应优先选中值类方法。</p>

            <h3>3.7.5 邻域平均与中值滤波的比较</h3>
            <p>课件第 70 页例 3.5.2 对比了原始图、噪声图、3×3 邻域平均、3×3 中值、5×5 邻域平均、5×5 中值六组结果：邻域平均使画面整体变糊，中值滤波后的图像轮廓比较清晰。同尺寸下，中值在去除脉冲噪声时更好地保留边缘；均值对高斯型随机噪声更合适。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/mean-median-compare.png" alt="邻域平均与中值滤波在 3×3、5×5 尺寸下的结果对照" loading="lazy">
              <p class="fig-cap">图 3-10 例 3.5.2：邻域平均与中值滤波比较，中值滤波后轮廓更清晰（原课件《第二章 图像的基础知识》第 70 页）。</p>
            </figure>

            <h3>3.7.6 梯度与差分模板：锐化的基础</h3>
            <p>课件第 72 页指出：利用微分可以锐化图像（积分对应平滑）；梯度对应一阶导数，是最常用的微分矢量。离散空间中微分用差分实现，需要用两个模板分别沿 X、Y 方向计算。课件第 73 页给出两个常用差分模板：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>方向</th><th>模板</th><th>检测的灰度变化</th></tr></thead>
              <tbody>
                <tr><td>X 方向（竖直边缘）</td><td>[[-1,0,1],[-1,0,1],[-1,0,1]]</td><td>左右相邻列的灰度差，响应垂直走向的边缘</td></tr>
                <tr><td>Y 方向（水平边缘）</td><td>[[1,1,1],[0,0,0],[-1,-1,-1]]</td><td>上下相邻行的灰度差，响应水平走向的边缘</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="两个差分模板与对应边缘方向示意">
                <g font-size="13" fill="var(--ink)">
                  <text x="170" y="30" text-anchor="middle">X 方向模板（竖直边缘）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="110" y="50" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="50" width="40" height="40" fill="var(--panel-2)"/><rect x="190" y="50" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="110" y="90" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="90" width="40" height="40" fill="var(--panel-2)"/><rect x="190" y="90" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="110" y="130" width="40" height="40" fill="var(--panel-2)"/><rect x="150" y="130" width="40" height="40" fill="var(--panel-2)"/><rect x="190" y="130" width="40" height="40" fill="var(--panel-2)"/>
                  </g>
                  <text x="130" y="75" text-anchor="middle">−1</text><text x="170" y="75" text-anchor="middle">0</text><text x="210" y="75" text-anchor="middle">1</text>
                  <text x="130" y="115" text-anchor="middle">−1</text><text x="170" y="115" text-anchor="middle">0</text><text x="210" y="115" text-anchor="middle">1</text>
                  <text x="130" y="155" text-anchor="middle">−1</text><text x="170" y="155" text-anchor="middle">0</text><text x="210" y="155" text-anchor="middle">1</text>
                  <text x="170" y="200" text-anchor="middle" fill="var(--ink-2)">左右列差分 → 竖边</text>
                  <text x="520" y="30" text-anchor="middle">Y 方向模板（水平边缘）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="460" y="50" width="40" height="40" fill="var(--panel-2)"/><rect x="500" y="50" width="40" height="40" fill="var(--panel-2)"/><rect x="540" y="50" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="460" y="90" width="40" height="40" fill="var(--panel-2)"/><rect x="500" y="90" width="40" height="40" fill="var(--panel-2)"/><rect x="540" y="90" width="40" height="40" fill="var(--panel-2)"/>
                    <rect x="460" y="130" width="40" height="40" fill="var(--panel-2)"/><rect x="500" y="130" width="40" height="40" fill="var(--panel-2)"/><rect x="540" y="130" width="40" height="40" fill="var(--panel-2)"/>
                  </g>
                  <text x="480" y="75" text-anchor="middle">1</text><text x="520" y="75" text-anchor="middle">1</text><text x="560" y="75" text-anchor="middle">1</text>
                  <text x="480" y="115" text-anchor="middle">0</text><text x="520" y="115" text-anchor="middle">0</text><text x="560" y="115" text-anchor="middle">0</text>
                  <text x="480" y="155" text-anchor="middle">−1</text><text x="520" y="155" text-anchor="middle">−1</text><text x="560" y="155" text-anchor="middle">−1</text>
                  <text x="520" y="200" text-anchor="middle" fill="var(--ink-2)">上下行差分 → 横边</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-11 两个差分模板及其响应方向：X 模板检测竖直边缘，Y 模板检测水平边缘（依课件第 73 页模板重绘）。</p>
            </figure>

            <h3>3.7.7 梯度幅值的三种范数</h3>
            <p>两个方向的差分值 <code>∂f/∂x</code>、<code>∂f/∂y</code> 合成梯度幅值时，课件第 74 页给出三种范数：</p>
            <div class="formula"><code>模 2（欧氏距离）：|∇f<sub>(2)</sub>| = [(∂f/∂x)² + (∂f/∂y)²]<sup>1/2</sup></code></div>
            <div class="formula"><code>模 1（城区距离）：|∇f<sub>(1)</sub>| = |∂f/∂x| + |∂f/∂y|</code></div>
            <div class="formula"><code>模 ∞（棋盘距离）：|∇f<sub>(∞)</sub>| = max{|∂f/∂x|, |∂f/∂y|}</code></div>
            <p class="src-ai">手算例：取水平方向灰度斜坡窗口 <code>[[5,10,15],[5,10,15],[5,10,15]]</code>，X 模板算得 <code>Gx = 30</code>，Y 模板 <code>Gy = 0</code>，三种范数幅值均为 30；平坦窗口各差分为 0，幅值为 0；竖直斜坡 <code>[[5,5,5],[10,10,10],[15,15,15]]</code> 得 <code>Gx = 0</code>、<code>Gy = −30</code>。可见梯度只响应灰度变化区域，平坦区输出接近 0。</p>

            <h3>3.7.8 最大-最小锐化变换</h3>
            <p>课件第 75 页给出一种结合极值滤波器的锐化变换：把最大值、最小值滤波器结合使用，锐化模糊的边缘并让模糊目标清晰起来。判据为：若 <code>g<sub>max</sub> − f(x,y) ≤ f(x,y) − g<sub>min</sub></code>，取 <code>g<sub>max</sub></code>；其他情况取 <code>g<sub>min</sub></code>：</p>
            <div class="formula"><code>S[f(x,y)] = g<sub>max</sub>(x,y)，若 g<sub>max</sub>−f ≤ f−g<sub>min</sub>；否则 g<sub>min</sub>(x,y)</code></div>
            <p>可迭代实现：<code>S<sup>n+1</sup>[f(x,y)] = S{S<sup>n</sup>[f(x,y)]}</code>。手算例：<code>f=80，g<sub>max</sub>=100，g<sub>min</sub>=60</code>，两侧差值 20=20，按 ≤ 判据取 <code>g<sub>max</sub>=100</code>。</p>

            <h3>3.7.9 补充：拉普拉斯二阶微分锐化（AI 补充）</h3>
            <p class="src-ai">课件本讲只展开一阶梯度；作为对照补充，<strong>拉普拉斯（Laplace）</strong>是最常用的二阶微分锐化算子，各向同性地响应边缘，典型 3×3 模板为 <code>[[0,1,0],[1,−4,1],[0,1,0]]</code>（负中心）或其反号形式。锐化叠加的符号约定必须与模板一致：采用负中心模板时，锐化输出为 <code>g = f − ∇²f</code>；采用正中心模板时为 <code>g = f + ℒf</code>。二阶微分对噪声也更敏感，锐化前常先轻度平滑。该算子在第 8 讲频域拉普拉斯高通滤波中还有对应形式，两处口径需保持一致。</p>
            <p>延伸阅读：<a href="https://en.wikipedia.org/wiki/Median_filter">Median filter（维基百科）</a>与<a href="https://en.wikipedia.org/wiki/Laplace_operator">Laplace operator（维基百科）</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-local',
      heading: '3.8 局部增强',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.8.1 全局增强与局部增强</h3>
            <p>前面的均衡化、规定化和滤波大多是<strong>全局增强</strong>：整幅图用同一条映射或同一个模板。局部增强则针对图像局部细节做处理；与全局增强相比，它多了一个选择局部区域的步骤，直接利用局部信息达到局部增强的目的。全局方法无法只加强某一区域：暗区被拉开的同时，亮区可能被过度增强；局部方法按每个像素邻域的统计量分别决定增强程度。</p>

            <p class="src-ai">为什么全局增强不够用：一张图像可能同时包含大面积平缓背景和局部小目标，全局均衡化用同一条 CDF 处理整幅图，背景被拉开反差时，小目标的细节也可能被过度增强甚至产生噪声。局部增强把决策窗口缩小到邻域尺度，只对统计量符合条件的区域放大，因此在医学影像、遥感图像等需要兼顾暗部细节与平坦区的场景中使用较多。</p>

            <h3>3.8.2 基于邻域均值与方差的增益</h3>
            <p>课件第 76 页给出第一种局部增强思路：利用每个像素邻域内像素的均值和方差，输出为：</p>
            <div class="formula"><code>g(x,y) = A(x,y)·[f(x,y) − m(x,y)] + m(x,y)</code></div>
            <p>其中局部增益函数 <code>A(x,y) = k·M / σ(x,y)</code>，<code>0 &lt; k &lt; 1</code>；<code>M</code> 是 <code>f(x,y)</code> 的全局均值，<code>σ(x,y)</code>、<code>m(x,y)</code> 是以 <code>(x,y)</code> 为中心邻域内的灰度均方差（标准差）和均值。</p>
            <p class="src-ai">理解这条式子：<code>f − m</code> 是该像素相对局部均值的偏离；乘以增益 <code>A</code> 后再加回局部均值 <code>m</code>。局部标准差 <code>σ</code> 越小（邻域越平坦），增益越大，把小起伏拉开；<code>σ</code> 越大（邻域本身已有强反差），增益适当收敛，避免把已有边缘进一步放大成噪声。<code>k</code> 控制整体增益强度，<code>M</code> 把增益归一到全局亮度水平。</p>

            <h3>3.8.3 局部统计量：均值与方差</h3>
            <p>课件第 78–79 页列出计算所需的统计量。对灰度 <code>r</code>，<code>n</code> 阶矩、灰度均值与二阶矩（方差）分别为：</p>
            <div class="formula"><code>μ<sub>n</sub>(r) = Σ (rᵢ − m)ⁿ p(rᵢ)；　m = Σ rᵢ p(rᵢ)；　μ<sub>2</sub>(r) = Σ (rᵢ − m)² p(rᵢ)</code></div>
            <p>设 <code>(x,y)</code> 为像素坐标，<code>S<sub>xy</sub></code> 表示一确定大小的邻域（子图像），则邻域均值与方差为：</p>
            <div class="formula"><code>m<sub>Sxy</sub> = Σ<sub>(s,t)∈S<sub>xy</sub></sub> r<sub>s,t</sub> p(r<sub>s,t</sub>)；　σ²<sub>Sxy</sub> = Σ<sub>(s,t)∈S<sub>xy</sub></sub> (r<sub>s,t</sub> − m<sub>Sxy</sub>)² p(r<sub>s,t</sub>)</code></div>
            <p>局部增强就是逐窗滚动计算这些统计量，再按规则决定是否增强当前像素。</p>

            <h3>3.8.4 按局部统计量条件增强</h3>
            <p>课件第 80 页给出阈值规则：当局部均值与局部标准差同时落在给定区间时，该像素按倍数 <code>E</code> 放大，否则保持原值：</p>
            <div class="formula"><code>g(x,y) = E·f(x,y)，若 m<sub>Sxy</sub> ≤ k₀·M<sub>G</sub> 且 k₁·D<sub>G</sub> ≤ σ<sub>Sxy</sub> ≤ k₂·D<sub>G</sub>；否则 g(x,y) = f(x,y)</code></div>
            <p>其中 <code>E、k₀、k₁、k₂</code> 是特定参数；<code>M<sub>G</sub></code> 是输入图像的全局平均值，<code>D<sub>G</sub></code> 是输入图像的标准差。这条规则只把「局部偏暗、且局部反差落在设定范围」的像素挑出来增强，平坦区和已强反差区保持不变。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="局部增强流程图：邻域统计量与全局统计量比较后决定是否放大">
                <g font-size="13" fill="var(--ink)">
                  <rect x="60" y="40" width="150" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="135" y="70" text-anchor="middle">取 Sxy 邻域窗口</text>
                  <line x1="210" y1="65" x2="270" y2="65" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr78)"/>
                  <rect x="275" y="40" width="170" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="360" y="62" text-anchor="middle">计算 m_Sxy、σ_Sxy</text>
                  <text x="360" y="80" text-anchor="middle" fill="var(--ink-2)">局部均值 / 标准差</text>
                  <line x1="445" y1="65" x2="505" y2="65" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr78)"/>
                  <rect x="510" y="30" width="190" height="70" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="605" y="52" text-anchor="middle">与 M_G、D_G 比较</text>
                  <text x="605" y="72" text-anchor="middle" fill="var(--ink-2)">m≤k₀M_G 且</text>
                  <text x="605" y="90" text-anchor="middle" fill="var(--ink-2)">k₁D_G≤σ≤k₂D_G</text>
                  <line x1="605" y1="100" x2="605" y2="140" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr78)"/>
                  <rect x="330" y="150" width="150" height="46" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="405" y="178" text-anchor="middle">满足：g = E·f</text>
                  <rect x="520" y="150" width="150" height="46" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="595" y="178" text-anchor="middle">不满足：g = f</text>
                  <text x="380" y="240" text-anchor="middle" fill="var(--ink-2)">逐窗滚动，每个像素按其邻域统计量分别决定增强程度</text>
                </g>
                <defs><marker id="arr78" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--deck-accent)"/></marker></defs>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-12 局部增强流程：邻域统计量与全局均值、标准差比较，满足条件则按倍数 E 放大，否则保持（依课件第 76、79、80 页原理重绘）。</p>
            </figure>

            <h3>3.8.5 数值例</h3>
            <p class="src-ai">设全局均值 <code>M = 100</code>，某邻域均值 <code>m = 60</code>、标准差 <code>σ = 20</code>，参数 <code>k = 0.5</code>，当前像素 <code>f = 70</code>。局部增益 <code>A = k·M/σ = 0.5×100/20 = 2.5</code>，输出 <code>g = 2.5×(70−60) + 60 = 85</code>。该邻域整体偏暗（m=60），增益把相对偏离放大 2.5 倍后再回到局部均值；若邻域 σ 很大，A 会相应减小，避免过度增强已有反差。</p>

            <h3>3.8.6 局部增强实例</h3>
            <p>课件第 77 页对比三幅图：(a) 灰度偏暗的图像；(b) 直方图均衡化结果；(c) 将原图像分成 7×7 子图像后做局部增强。说明中指出：(b) 中灰度仅有小起伏的区域变得黑白分明、比较生硬；(c) 则比较柔和。局部增强在拉开暗部细节的同时，避免了全局均衡化在平坦区造成的过度反差。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch3/local-enhance-lion.png" alt="全局均衡化与 7×7 子图局部增强的效果对照" loading="lazy">
              <p class="fig-cap">图 3-13 局部增强效果示例：(a) 偏暗原图；(b) 直方图均衡化（小起伏区偏生硬）；(c) 7×7 子图局部增强（较柔和）（原课件《第二章 图像的基础知识》第 77 页）。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-dip3-summary',
      heading: '3.9 小结与自测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>3.9.1 本讲要点</h3>
            <div class="callout key"><p class="callout-h">知识脉络</p>
            <ul>
              <li><strong>空域增强</strong>直接在像素阵列上操作，分点运算与邻域运算；按目标分为平滑（低通、去噪）与锐化（高通、提边缘）。增强不考虑降质原因，也不要求逼近原图。</li>
              <li><strong>直接灰度映射</strong>是逐点改写灰度：线性、负片、对数、幂次（γ）、分段线性各有适用场景；映射前要先确定灰度归一化量程。</li>
              <li><strong>直方图均衡化</strong>用 CDF 作映射把偏斜分布摊平为近似均匀分布；离散实现按 <code>s′ₖ = int[(L−1)sₖ+0.5]</code> 取整，合并同级别概率。</li>
              <li><strong>直方图规定化</strong>把分布映射到指定形状，分 SML 单映射与 GML 组映射；GML 成组对应通常映射误差更小。</li>
              <li><strong>线性平滑</strong>用邻域平均或加权（高斯）模板去噪，代价是边缘模糊；<strong>非线性滤波</strong>以中值为代表，擅长处理脉冲噪声并保留轮廓；梯度差分模板与范数合成实现一阶锐化。</li>
              <li><strong>局部增强</strong>按邻域均值、方差与全局统计量比较，逐窗决定是否放大，避免全局均衡化在平坦区的生硬反差。</li>
            </ul></div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="第 3 讲知识地图：空域增强四大分支及其方法">
                <g font-size="13" fill="var(--ink)">
                  <rect x="300" y="20" width="160" height="46" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="48" text-anchor="middle">空域增强</text>
                  <line x1="380" y1="66" x2="120" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="380" y1="66" x2="300" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="380" y1="66" x2="470" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="380" y1="66" x2="630" y2="104" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="50" y="104" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="125" y="129" text-anchor="middle">点映射</text>
                  <rect x="230" y="104" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="305" y="129" text-anchor="middle">直方图变换</text>
                  <rect x="400" y="104" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="475" y="129" text-anchor="middle">滤波</text>
                  <rect x="560" y="104" width="150" height="40" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="635" y="129" text-anchor="middle">局部增强</text>
                  <text x="125" y="180" text-anchor="middle" fill="var(--ink-2)">线性 / 负片 / 对数 / γ</text>
                  <text x="305" y="180" text-anchor="middle" fill="var(--ink-2)">均衡化 · 规定化</text>
                  <text x="475" y="180" text-anchor="middle" fill="var(--ink-2)">平均 · 中值 · 梯度锐化</text>
                  <text x="635" y="180" text-anchor="middle" fill="var(--ink-2)">均值方差 · 阈值规则</text>
                  <text x="380" y="245" text-anchor="middle" fill="var(--ink-2)">平滑对应低通，锐化对应高通；全局方法统一处理，局部方法逐窗决策</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-14 第 3 讲知识地图：点映射、直方图变换、滤波、局部增强四大分支及其代表方法。</p>
            </figure>

            <h3>3.9.2 自测与思考题（附参考答案）</h3>
            <div class="src-block src-ai">
              <p><strong>1.</strong> 图像增强与图像恢复的主要区别是什么？均衡化属于哪一类？</p>
              <p>参考答案：增强不考虑降质原因，按主观目标突出所需特征，输出不要求逼近原图；恢复针对降质建模，逆推原始图像。直方图均衡化属于增强。</p>
              <p><strong>2.</strong> 8 级图像某级概率为 0.20，其 CDF 为 0.55，按课件取整口径映射到第几级？若输出改为 10 级，又映射到第几级？</p>
              <p>参考答案：8 级乘 7：int(7×0.55+0.5)=int(4.35)=4；10 级乘 9：int(9×0.55+0.5)=int(5.45)=5。量程不同，映射级不同。</p>
              <p><strong>3.</strong> 邻域平均和中值滤波各自最适合哪种噪声？为什么含一个 200 脉冲的 3×3 窗口，均值被拉偏而中值基本不变？</p>
              <p>参考答案：均值适合高斯型随机噪声（起伏互相抵消）；中值适合脉冲（椒盐）噪声。均值是加权和，极端值直接进入平均；中值只取排序后的中间位置，不足半数的极值不参与中间值，因此 200 被剔除。</p>
              <p><strong>4.</strong> SML 与 GML 规则有何差别？为什么通常 GML 的映射误差更小？</p>
              <p>参考答案：SML 把每个原灰度级分别匹配到最近的规定灰度级；GML 把连续原灰度级成组、连续规定灰度级成组后对应。成组对应减少了逐点取整带来的离散误差，因此 p52 例中 GML 误差 0.04 小于 SML 的 0.48。</p>
              <p><strong>5.</strong> 局部增强为什么要同时比较局部均值、局部标准差与全局均值、标准差？只放大局部偏暗区域会有什么风险？</p>
              <p>参考答案：局部均值判断区域整体明暗，局部标准差判断已有反差，全局量提供参照基准；只挑偏暗区域放大，可能把平坦区的小起伏或噪声一起拉开，所以还要用标准差区间限制，避免过度增强。</p>
            </div>

            <h3>3.9.3 延伸阅读与动手练习</h3>
            <ul>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Noise_reduction">Noise reduction（维基百科）</a>，对照平滑去噪与锐化在信噪比、边缘保持上的取舍。</li>
              <li>阅读 <a href="https://scikit-image.org/docs/stable/api/skimage.exposure.html">scikit-image exposure 模块文档</a>，找到直方图均衡化与规定化对应的函数，与本讲 CDF 映射步骤对照。</li>
              <li>动手练习：取一张灰度照片，分别做 3×3、5×5 邻域平均与中值滤波，对比边缘模糊程度与脉冲残留；再做一次直方图均衡化，观察直方图由集中到摊平的变化。</li>
              <li>选做：用 3.4.3 的 16→10 数据自行复算 Qⱼ，并核对与第 8 讲 8.4 节交叉引用处的答案一致；再把 3.5.7 作业的 SML 等距情形分别归向两侧，比较两种结果。</li>
            </ul>
            <p>本讲与前后讲的联系：第 2 讲的像素邻域与灰度表示是本讲邻域运算的基础；下一讲第 4 讲转向图像分割，把像素按区域与边界分开；第 8 讲频域低通/高通与本讲平滑/锐化一一对应，直方图均衡化也常作为频域增强之后的组合步骤；第 9 讲复原会在噪声模型上进一步展开均值族与顺序统计滤波器。</p>`,
        },
      ],
    },
  ],
};

export default ch3;
