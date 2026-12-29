/* 第 2 讲 图像与视觉基础 —— 依据「第02讲 第2章 图象和视觉基础」44 页与《第二章 图像的基础知识》p1–21 整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch2: GenChapter = {
  id: 'deck2',
  no: '第2讲',
  title: '图像与视觉基础',
  subtitle: '人眼视觉与视错觉 · 传感器与数字化 · 采样与量化 · 像素关系与算术 · RGB / CMY / HSI / YUV',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第02讲 第2章 图象和视觉基础》（44 页）第 1–44 页，以及《第二章 图像的基础知识》（158 页）第 1–21 页（该文件的第 2 章基础部分）。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>本讲解决三个基础问题：<strong>图像如何被人眼看见、连续光场如何变成数字矩阵、颜色又如何被数值表示</strong>。人眼不是一台线性测量仪器，亮度适应、同时对比、马赫带和视错觉都会改变我们对图像的判断；数字图像则通过采样与量化把二维连续光场变成有限的像素阵列；RGB、CMY、HSI、YUV 等颜色模型分别服务于显示、打印、分析与传输。理解这些限制，才能解释为什么放大图像会出现马赛克、为什么量化不足会产生伪轮廓，以及为什么彩色处理常在亮度与色度分离的空间中进行。</p>',
  toc: [
    { id: 'sec-dip2-vision', text: '2.1 人眼视觉与视觉现象', level: 2 },
    { id: 'sec-dip2-acquire', text: '2.2 图像获取与数字化', level: 2 },
    { id: 'sec-dip2-sample', text: '2.3 采样、量化与图像质量', level: 2 },
    { id: 'sec-dip2-color', text: '2.4 颜色基础与颜色模型', level: 2 },
    { id: 'sec-dip2-choose', text: '2.5 颜色模型的选择与转换', level: 2 },
    { id: 'sec-dip2-summary', text: '2.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip2-vision',
      heading: '2.1 人眼视觉与视觉现象',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>

            <h3>人眼的成像结构与两类感光细胞</h3>
            <p>外界景物发出或反射的光，经角膜、前房、晶状体和玻璃体聚焦，最终投射在<strong>视网膜</strong>上；视网膜上分立的光感受器完成光电转换，视觉信号再经视神经、外侧膝状体传到大脑视皮层，形成我们感知到的图像。课件把人眼描述为一个带非线性与自适应特性的信息处理系统，而不是一台忠实记录亮度的线性相机，这一点是理解后续所有视觉规律的前提。</p>
            <p>视网膜上的光感受器分为两类，数量、分布和功能都不同：</p>
            <ul>
              <li><strong>锥状细胞</strong>：每只眼约 600～700 万个，集中在视网膜中央凹附近，负责<strong>明视觉与颜色感知</strong>，对中等以上亮度的细节和色调分辨力强；按吸收峰值可分为对长波（红）、中波（绿）、短波（蓝）敏感的三个类别，课件给出的比例约为红 65%、绿 33%、蓝 2%，蓝敏锥状细胞数量虽少但灵敏度较高。</li>
              <li><strong>杆状细胞</strong>：每只眼约 7500 万～1.5 亿个，分布在视网膜周边，负责<strong>暗视觉</strong>，对弱光非常敏感，但<strong>不分辨颜色</strong>；夜间看景物只有明暗、没有色彩，正是杆状细胞工作的结果。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/eye-anatomy.jpg" alt="人眼剖面结构示意图，标注角膜、虹膜、晶状体、视网膜、中央凹、盲点等部位" loading="lazy">
              <p class="fig-cap">图 2-1 人眼剖面结构：光线经晶状体聚焦到视网膜，感光细胞在此完成光电转换（原课件《第02讲 第2章 图象和视觉基础》第 5 页，局部）。</p>
            </figure>
            <p class="quiz-note src-ai">原课件个别版本把杆状细胞的功能写成「暗视觉与运动感知」。按通行教材与生理学结论，杆状细胞只负责暗视觉与亮度感知，不参与颜色分辨；运动信息的加工属于视神经通路与大脑皮层的后续处理，不记在杆状细胞的功能上，本讲按此口径表述。</p>

            <h3>可见光与电磁波谱</h3>
            <p>肉眼可见的光只是电磁波谱中很窄的一段，波长大约在 380～780 nm 之间：长波端偏红，短波端偏紫，不同波长的电磁波在视觉上表现为不同的色调。波长更长的红外线、微波、无线电波和更短的紫外线、X 射线都不能被肉眼直接感知，需要靠专用传感器转换成人眼可解释的信号。颜色并不是光的物理属性本身，而是<strong>眼、脑和生活经验共同产生的一种视觉效应</strong>，这也是后面颜色模型必须围绕人眼特性设计的原因。</p>

            <h3>四种必须掌握的视觉规律</h3>
            <p>课件重点讨论了四种对图像处理有直接启发的视觉规律，它们的共同特点是：人眼的判断依赖邻域背景、依赖自适应调节，而不是对绝对亮度做客观测量。</p>
            <table class="tbl">
              <thead><tr><th>现象</th><th>表现</th><th>成因</th><th>对图像处理的启示</th></tr></thead>
              <tbody>
                <tr><td>同时对比</td><td>同一灰度的色块放在深色背景上显得更亮，放在浅色背景上显得更暗</td><td>视觉系统做相对性判断，亮度感受参照邻域背景</td><td>增强算法必须考虑邻域背景，不能只看像素自身灰度</td></tr>
                <tr><td>马赫带</td><td>灰度阶跃边界处，亮侧看到一条更亮的带，暗侧看到一条更暗的带</td><td>视网膜感光细胞之间的侧向抑制（侧抑制）</td><td>人眼本身在做边缘增强，锐化类算法有生理学依据</td></tr>
                <tr><td>视觉错觉</td><td>等长线段因箭头方向不同显得不等长，静态图案在眼球微动下产生流动感</td><td>大脑基于几何先验对输入做解释</td><td>客观指标与主观感受可能不一致，质量评价需主客观结合</td></tr>
                <tr><td>亮度适应</td><td>从亮环境进入暗环境需要适应时间，同一时刻可分辨的亮度范围有限</td><td>感光细胞的动态范围调节</td><td>图像显示与增强需要做灰度映射，匹配人眼的非线性响应</td></tr>
              </tbody>
            </table>

            <h3>重点讲透：马赫带与侧抑制</h3>
            <p>马赫带是本讲最需要讲透的视觉现象。观察一条由黑到白的阶梯灰度条，在每一级台阶的边界处，人眼会「看到」并不存在的过冲：亮侧靠边界处显得更亮，暗侧靠边界处显得更暗。其生理学解释是视网膜感光细胞之间存在<strong>侧向抑制</strong>连接：一个细胞的响应会被其邻域细胞的平均亮度削弱，感受野响应近似「中心兴奋 − 周边抑制」的差分结构。这种中心-周边差分在数学上正好对应差分、梯度和拉普拉斯一类运算——它们提取的都是局部相对变化，而不是绝对亮度。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="马赫带示意：上方为两级灰度台阶的真实亮度，下方为人眼感知到的带过冲的响应曲线">
                <defs><marker id="arr21" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <text x="30" y="40" fill="var(--ink-2)">真实台阶亮度</text>
                  <rect x="180" y="24" width="220" height="40" fill="#8a8a8a" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="400" y="24" width="220" height="40" fill="#d9d9d9" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="180" y1="84" x2="620" y2="84" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="30" y="150" fill="var(--ink-2)">感知响应（含过冲）</text>
                  <line x1="180" y1="200" x2="620" y2="200" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr21)"/>
                  <path d="M180,190 L260,190 L300,176 L340,190 L400,190 L420,172 L460,190 L620,190" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <circle cx="300" cy="176" r="3" fill="var(--deck-accent)"/>
                  <circle cx="420" cy="172" r="3" fill="var(--deck-accent)"/>
                  <text x="270" y="168" font-size="12" fill="var(--ink-2)">亮侧过冲</text>
                  <text x="390" y="164" font-size="12" fill="var(--ink-2)">暗侧下陷</text>
                  <text x="180" y="232" font-size="12" fill="var(--ink-2)">边界</text>
                  <line x1="400" y1="96" x2="400" y2="210" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 4"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-2 马赫带效应：真实亮度是两级台阶，感知响应在边界两侧出现亮带与暗带（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">工程上有两点直接推论：其一，人眼对边缘和局部对比敏感、对绝对亮度不敏感，因此增强算法优先强化边缘与细节，这正是后续锐化、高通滤波有效的生理学依据；其二，对人眼不敏感的成分（如平滑区域的微小亮度波动、色度细节）在编码时可以粗量化，这一思想在第 6 讲 JPEG 的量化与色度抽样中还会用到。</p>

            <h3>亮度适应、视觉非线性与工程含义</h3>
            <p>人眼可感知的亮度跨度约在 10<sup>10</sup> 量级，但同一时刻只能分辨约 10<sup>2</sup> 量级的亮度差；恰好能分辨的亮度变化量与背景亮度近似成正比，即韦伯比近似为常数。感知亮度与输入光强之间也不是线性关系，而近似幂函数关系，这正是显示设备需要做 gamma 校正的依据：设备的光电转换特性必须与人眼非线性匹配，否则图像会显得过暗或过亮。</p>

            <h3>课件思考题：同一幅图为何在不同显示器上「亮度感觉」不同</h3>
            <p>课件第 15 页留下思考题：为什么同一幅图像在不同显示器上「亮度感觉」不同？结合本节的视觉非线性与设备 γ 特性，可以从三个层面回答。</p>
            <ul>
              <li><strong>设备电光转换特性不同</strong>：同一组 RGB 编码值送到显示器后，亮度要经过显示设备的电光转换（含 γ 曲线）还原为实际光强；不同面板的 γ 值、最大亮度与对比度出厂设定不一致，同样的灰度码映射到的实际光强并不相同。</li>
              <li><strong>环境与主观相对性</strong>：人眼做的是相对性判断（同时对比、亮度适应），观看时的背景亮度、环境光强弱不同，同一画面在不同衬托下显得明暗不同。</li>
              <li><strong>色域与校准差异</strong>：不同显示器可显示的色域、白点不一致；未做校准时，相同 RGB 值呈现的色调与明暗也会有偏差。</li>
            </ul>
            <p class="src-ai">工程推论：显示与处理环节需要 γ 校正，把图像编码值线性化到人眼感知近似均匀的空间；跨设备复现颜色还要做色域管理与白点匹配。这也解释了为什么客观指标相同的两幅图，在不同屏幕上主观观感可能不一致。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="两台显示器的电光响应曲线对比：横轴为编码灰度码，纵轴为显示亮度，两条幂函数曲线 γ 值不同">
                <defs><marker id="arr27" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <line x1="90" y1="210" x2="700" y2="210" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr27)"/>
                  <line x1="90" y1="210" x2="90" y2="40" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr27)"/>
                  <text x="600" y="232" font-size="12" fill="var(--ink-2)">编码灰度码（0～255）</text>
                  <text x="40" y="50" font-size="12" fill="var(--ink-2)">显示亮度</text>
                  <path d="M90,210 L191,201.2 L292,172.9 L393,114.8 L494,74.6 L595,52.5 L700,40" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <path d="M90,210 L191,195.9 L292,161.2 L393,104.3 L494,67.6 L595,48.9 L700,40" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="6 4"/>
                  <text x="470" y="92" font-size="12" fill="var(--deck-accent)">显示器 A：γ≈2.2，中灰码偏暗</text>
                  <text x="430" y="140" font-size="12" fill="var(--ink-2)">显示器 B：γ≈1.8，同码更亮</text>
                  <text x="120" y="200" font-size="12" fill="var(--ink-2)">0</text>
                  <text x="680" y="200" font-size="12" fill="var(--ink-2)">255</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-15 同一灰度码在不同 γ 响应曲线上映射出的亮度不同：曲线越陡（γ 越小），相同编码值显示得越亮（依课件 γ 校正原理重绘）。</p>
            </figure>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>锥状细胞负责明视觉与颜色，杆状细胞负责暗视觉、对弱光敏感但不辨色；</li>
              <li>同时对比、马赫带、视错觉、亮度适应是四种核心视觉规律，马赫带源于侧抑制；</li>
              <li>人眼是带非线性与自适应的信息处理系统，图像质量评价必须主观与客观结合；</li>
              <li>视觉系统偏爱边缘与局部对比，这是锐化、增强类算法的生理学基础。</li>
            </ul></div>
            <p class="src-ai">延伸阅读：可参考 <a href="https://en.wikipedia.org/wiki/Gamma_correction">Gamma correction（维基百科）</a> 了解显示设备与人眼非线性之间的校正关系。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip2-acquire',
      heading: '2.2 图像获取与数字化',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>从场景到数字矩阵：成像链概览</h3>
            <p>现如今获取数字图像的途径很多：数码相机、手机、扫描仪、工业相机、红外与遥感设备等。无论哪种途径，数字化的核心环节都是<strong>图像传感器</strong>。一个典型成像链可以概括为：场景发出或反射的光 → 光学镜头汇聚 → 传感器阵列把光转换成电信号 → 模拟放大 → 模数转换（ADC）完成采样与量化 → 得到按像素存储的数字图像。传感器输出的原始信号是连续的模拟量，必须经过离散化才能成为计算机可处理的数字矩阵。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 210" role="img" aria-label="典型成像链：场景、镜头、传感器阵列、模拟放大、ADC 采样量化、数字矩阵六个环节">
                <defs><marker id="arr22" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <rect x="20" y="70" width="104" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="72" y="96" text-anchor="middle">场景</text>
                  <text x="72" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">连续光场</text>
                  <line x1="124" y1="100" x2="150" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr22)"/>
                  <rect x="154" y="70" width="104" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="206" y="96" text-anchor="middle">镜头</text>
                  <text x="206" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">光学成像</text>
                  <line x1="258" y1="100" x2="284" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr22)"/>
                  <rect x="288" y="70" width="104" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="340" y="96" text-anchor="middle">传感器</text>
                  <text x="340" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">光电转换</text>
                  <line x1="392" y1="100" x2="418" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr22)"/>
                  <rect x="422" y="70" width="104" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="474" y="96" text-anchor="middle">模拟放大</text>
                  <text x="474" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">弱信号调理</text>
                  <line x1="526" y1="100" x2="552" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr22)"/>
                  <rect x="556" y="70" width="104" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="608" y="96" text-anchor="middle">ADC</text>
                  <text x="608" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">采样 + 量化</text>
                  <line x1="660" y1="100" x2="686" y2="100" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr22)"/>
                  <rect x="690" y="70" width="56" height="60" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="718" y="96" text-anchor="middle" font-size="12">数字</text>
                  <text x="718" y="114" text-anchor="middle" font-size="12" fill="var(--ink-2)">矩阵</text>
                  <text x="380" y="176" text-anchor="middle" font-size="13" fill="var(--ink-2)">连续电信号 → 离散像素阵列：采样决定空间位置，量化决定灰度取值</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-3 从场景到数字图像的典型成像链（依课件原理重绘）。</p>
            </figure>

            <h3>两类传感器：CCD 与 CMOS</h3>
            <p>数字化的核心器件是图像传感器，课件介绍了两类主流器件：</p>
            <ul>
              <li><strong>CMOS</strong>（Complementary Metal Oxide Semiconductor，互补金属氧化物半导体）：受光照产生光生电流，信号通常较弱，先经过片上放大，再交由 ADC 完成模数转换；CMOS 功耗低、集成度高、读出速度快，广泛用于手机、消费级相机和工业相机。</li>
              <li><strong>CCD</strong>（Charge-coupled Device，电荷耦合器件）：感光单元把光生电荷按时序转移到公共读出端，经电荷放大器输出<strong>模拟电压</strong>，再经过放大与 ADC 的采样、量化才成为数字图像；CCD 噪声低、动态范围较好，但功耗和成本相对较高。</li>
            </ul>
            <p class="quiz-note src-ai">原课件在 CCD 一处写「能够把光学影像转化为数字信号」，这一口径不准确：CCD 输出的是经电荷转移与放大后的模拟电压，必须再经 ADC 采样、量化才成为数字信号。CMOS 常把放大器与 ADC 集成在片上，同样要经过数字化过程，只是模拟与数字电路的边界做在了传感器芯片内部。本讲按「光 → 模拟电荷/电压 → 放大 → ADC 数字化」的链条表述。</p>
            <table class="tbl">
              <thead><tr><th>对比项</th><th>CCD</th><th>CMOS</th></tr></thead>
              <tbody>
                <tr><td>信号读出</td><td>电荷逐转移到公共读出端，经放大器输出模拟电压</td><td>每个感光单元就近放大，读出路径短</td></tr>
                <tr><td>噪声与动态范围</td><td>噪声较低、动态范围较好</td><td>集成度高，现代工艺下噪声控制已接近 CCD</td></tr>
                <tr><td>功耗与成本</td><td>功耗、成本相对较高</td><td>功耗低、集成度高、价格亲民</td></tr>
                <tr><td>典型应用</td><td>科研、专业影像等对画质要求高的场景</td><td>手机、消费相机、工业相机、车载视觉</td></tr>
              </tbody>
            </table>
            <p class="src-ai">按器件排列方式，课件还区分了单个传感器、条带传感器和面阵传感器：单个传感器配合机械扫描逐点获取亮度，条带传感器用于扫描式成像（如滚筒扫描仪、遥感 push-broom 相机），面阵传感器一次曝光得到整幅二维图像，是当前数码相机和手机的主流形式。扫描仪则是把原稿反射光通过镜头汇聚到条带或面阵传感器上，逐行扫描后拼成整幅数字图像；红外、遥感等设备换成对特定波段敏感的传感器，成像链的结构仍然相同。</p>

            <h3>彩色成像的补充：滤色阵列与插值</h3>
            <p class="src-ai">硅基传感器本身只记录光强，不分辨颜色。彩色相机通常在传感器前加一层<strong>拜耳滤色阵列</strong>：每个像素只采样红、绿、蓝中的一种，绿色像素数量约占一半（人眼对绿光细节更敏感），再通过去马赛克（demosaicing）插值恢复出每个位置的三个分量。这一过程说明：采集得到的 RGB 分量本身已经经过插值与重建，数字图像从一开始就带有采样与估计的痕迹。</p>

            <h3>数字化的两个步骤：采样与量化</h3>
            <p>连续图像在空间坐标和亮度幅值上都是连续的，数字化要做两件事：<strong>采样</strong>把连续的空间位置离散成规则网格上的像素点，每个位置的采样点称为像素（pixel，又称像元）；<strong>量化</strong>把每个位置连续的亮度信号强度转换成离散的整数值。采样决定图像有多少行、多少列，量化决定每个像素用多少个灰度级表示；两者共同决定图像的数据量与视觉质量。下一节将分别讨论采样密度、量化位数对图像质量的影响，并补足像素邻接、距离度量与图像算术等基础关系。</p>
            <div class="callout tip"><p class="callout-h">直观理解</p>
            <p>可以把数字化想成抄录一条连续曲线：采样是决定每隔多远抄一个点（位置离散），量化是把抄到的高度四舍五入到有限的几档（幅值离散）。两步缺一不可，只采样不量化得到的还是模拟信号，只量化不采样则空间位置仍然连续。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-dip2-sample',
      heading: '2.3 采样、量化与图像质量',
      blocks: [
        {
          type: 'html',
          html: `
            <p class="src-ai">本节依据两份课件整理：pdf3《第02讲 第2章 图象和视觉基础》第 16～29 页，以及《第二章 图像的基础知识》附件第 1～21 页。需要说明：该 158 页附件实际包含第 2～5 章（p1–21 第二章图像基础、p22–81 第三章空域增强、p82–140 第四章图像分割、p141–158 第五章特征提取），本站精讲选用其中第 2 章的基础部分编入本讲，后续三章分别编为第 3、4、5 讲，不在本讲范围内。</p>

            <h3>采样：空间分辨率的来源</h3>
            <p>若横向采样点数（列数）为 M，纵向采样点数（行数）为 N，则一幅图像共有 <strong>M×N 个像素</strong>。采样间隔越大，网格越稀，像素数越少，空间分辨率越低；采样间隔越小，网格越密，像素数越多，空间分辨率越高，图像细节越丰富，但存储与传输代价也随之上升。采样不足时，细密的纹理和边缘会被错误地表示成大块像素，严重时出现马赛克效应与锯齿。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/sampling-road.jpg" alt="同一道路图像在 128×128、64×64、32×32、16×16、8×8 不同采样密度下的结果对比" loading="lazy">
              <p class="fig-cap">图 2-4 采样密度对比：从原始图像到 128×128、64×64、32×32、16×16、8×8，网格变稀后细节逐步丢失、出现块状马赛克（原课件《第02讲 第2章 图象和视觉基础》第 21 页，局部）。</p>
            </figure>
            <p class="src-ai">当图像含有超过采样率所能表达的高频细节时，会发生<strong>混叠</strong>：高频信息被错误折叠成低频条纹，如拍摄细密栅栏、织物时出现的摩尔纹；标准做法是采样前先低通滤波，或直接提高采样率。</p>

            <h3>量化：灰度级与灰度分辨率</h3>
            <p><strong>量化</strong>是把像素位置的信号强度转换成离散整数值的过程。一幅数字图像中出现的不同灰度值个数称为灰度级数，通常记为 G；若每个像素用 k 位表示，则灰度级数 <strong>G = 2<sup>k</sup></strong>：1 位有 2 级，8 位有 256 级，24 位真彩色按三个 8 位分量记录。量化位数越多，灰度过渡越平滑；量化位数过少时，平滑渐变的背景会被切成一层层色带，称为<strong>伪轮廓</strong>（假边界）。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/quantization-road.jpg" alt="同一道路图像在 256、64、32、16、4、2 级灰度下的量化结果对比" loading="lazy">
              <p class="fig-cap">图 2-5 量化等级对比：G=256、64、32、16、4、2 级，灰度级数减少后平滑区域出现色带，两级量化时细节几乎全部丢失（原课件《第02讲 第2章 图象和视觉基础》第 26 页，局部）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/bit-depth-table.jpg" alt="位深 k 与灰度（颜色）级数对照表：1-bit 2、2-bit 4、…、8-bit 256、24-bit 16,777,216" loading="lazy">
              <p class="fig-cap">图 2-16 位深与灰度（颜色）级数对照：级数 L=2<sup>k</sup>，24 位真彩色共 2<sup>24</sup>=16,777,216 种颜色（原课件《第二章 图像的基础知识》第 7 页，局部）。</p>
            </figure>
            <p class="src-ai">手算对照：k=8 时 L=2<sup>8</sup>=256 级灰度；24 位真彩色不是 24 个灰度级，而是 R、G、B 各 8 位，总颜色数 2<sup>8</sup>×2<sup>8</sup>×2<sup>8</sup>=2<sup>24</sup>=16,777,216 种。位深每增加 1 位，可表示的级数翻倍。</p>
            <table class="tbl">
              <thead><tr><th>因素</th><th>取值增大时</th><th>取值过小的后果</th></tr></thead>
              <tbody>
                <tr><td>采样间隔 Δx、Δy（或 M×N）</td><td>空间分辨率提高，细节更清晰</td><td>出现马赛克、锯齿，空间细节丢失</td></tr>
                <tr><td>灰度级数 2<sup>k</sup>（k 为比特数）</td><td>灰度过渡平滑，伪轮廓消失</td><td>出现伪轮廓（假边界）</td></tr>
                <tr><td>两者共同决定存储量</td><td>质量提高，存储更真实</td><td>存储与传输代价上升</td></tr>
              </tbody>
            </table>
            <p class="src-ai">关键结论：采样不足造成的是<strong>空间细节丢失</strong>，量化不足造成的是<strong>灰度层次丢失</strong>，两者机理不同，补救方式也不同——前者要靠提高采样率或抗混叠滤波，后者要靠增加量化位数或抖动（dithering）打散色带。实验还表明，细节丰富的图像对增加灰度级并不敏感，这类图像只需要较少的灰度级就能获得较好的显示效果。</p>

            <h3>图像数据量计算</h3>
            <p>一幅灰度图像的数据量为：</p>
            <div class="formula"><code>b = M × N × k（bit）　　B = M × N × k / 8（Byte）</code></div>
            <p>其中 M、N 为行、列像素数，k 为每像素比特数（灰度级数 2<sup>k</sup>）。彩色图像按三个分量计算，数据量约为灰度图的 3 倍。课件第 28 页给出三个算例，逐个代入公式计算如下。</p>
            <div class="src-block src-ai">
              <p><strong>例①（8 位灰度图）</strong>：512×512、256 级灰度。256 级对应 k=8 bit。先算像素数 M×N=512×512=262,144；再算比特数 b=262,144×8=2,097,152 bit；折合成字节 B=2,097,152/8=262,144 B=256 KiB（课件写作 256 KB）。</p>
              <p><strong>例②（24 位真彩色）</strong>：1024×1024、24 位。像素数=1024×1024=1,048,576；每像素 24 bit（R、G、B 各 8 bit），B=1,048,576×24/8=3,145,728 B=3 MiB（课件写作 3 MB）。同尺寸下，24 位彩色图的数据量是 8 位灰度图的 3 倍。</p>
              <p><strong>课堂练习</strong>：2048×1536、24 位彩色。像素数=2048×1536=3,145,728；B=3,145,728×24/8=9,437,184 B=9 MiB（课件答案 9 MB）。自检：24/8=3，即每像素 3 字节，3,145,728×3=9,437,184 B，结果一致。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="数据量计算流程：像素数 M×N 乘每像素比特数 k 得比特数，再除以 8 得字节数，下方列出三个课件算例">
                <defs><marker id="arr28" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <rect x="60" y="30" width="170" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="145" y="54" text-anchor="middle">像素数 M×N</text>
                  <text x="145" y="74" text-anchor="middle" font-size="12" fill="var(--ink-2)">行列采样点数相乘</text>
                  <line x1="230" y1="58" x2="286" y2="58" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr28)"/>
                  <rect x="290" y="30" width="180" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="54" text-anchor="middle">× k（bit/像素）</text>
                  <text x="380" y="74" text-anchor="middle" font-size="12" fill="var(--ink-2)">得比特数 b</text>
                  <line x1="470" y1="58" x2="526" y2="58" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr28)"/>
                  <rect x="530" y="30" width="170" height="56" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="615" y="54" text-anchor="middle">÷ 8 得字节 B</text>
                  <text x="615" y="74" text-anchor="middle" font-size="12" fill="var(--ink-2)">彩色按 3 分量计</text>
                  <text x="60" y="130" font-size="12" fill="var(--ink-2)">例① 512×512，8 bit：262,144 × 8 = 2,097,152 bit = 262,144 B = 256 KiB</text>
                  <text x="60" y="170" font-size="12" fill="var(--ink-2)">例② 1024×1024，24 bit：1,048,576 × 24 / 8 = 3,145,728 B = 3 MiB</text>
                  <text x="60" y="210" font-size="12" fill="var(--ink-2)">练习 2048×1536，24 bit：3,145,728 × 24 / 8 = 9,437,184 B = 9 MiB</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-17 数据量计算流程与课件三例：先求像素数，再乘位深得比特数，最后折合成字节（依课件第 28 页算例重绘）。</p>
            </figure>
            <p class="src-ai">单位提醒：课件中的 KB、MB 按 1024 进位书写，对应规范单位 KiB、MiB；1 MiB = 1024 KiB = 1,048,576 Byte。数据量与质量之间的矛盾，正是第 6 讲图像编码与压缩要解决的核心问题。</p>

            <h3>插值放大：像素数增加，但不增加真实细节</h3>
            <p>把小尺寸图像放大时，新位置的灰度并不是真实采样点，而是由已知像素<strong>插值估计</strong>出来的。例如 1024×768 放大到 2048×1536，像素数由 786,432 变为 3,145,728，恰为原来的 4 倍；像素数确实增加，但增加的只是插值结果，<strong>真实场景细节和信息量并未增加</strong>。最近邻插值最快但边缘块状，双线性较平滑但略模糊，双三次质量更高但计算量更大。「分辨率在采集时决定，插值不能创造真实细节」，是后续复原与超分辨率讨论的前提。</p>

            <h3>图像质量的评价方式</h3>
            <p class="src-ai">质量评价分两类：<strong>主观评价</strong>由观察者按规定标准打分（如 5 级质量制、MOS 平均意见分），符合真实感受但难以重复；<strong>客观评价</strong>用数学模型度量失真，常用均方误差 MSE、峰值信噪比 PSNR 和结构相似度 SSIM，其中 SSIM 考虑结构信息、更接近人眼感受。两者常常不一致，因此实验报告既要给客观指标，也要给主观对比图；一般认为 PSNR 大于 30 dB 时质量可接受，具体视内容而定。</p>

            <h3>像素间的基本关系：邻域与邻接</h3>
            <p>以下内容补自《第二章 图像的基础知识》附件第 9～12 页，是后续分割、形态学和模板运算的基础。对像素 p(m, n)，其邻域分三类：</p>
            <ul>
              <li><strong>4 邻域</strong> N<sub>4</sub>(p)：(m+1, n)、(m−1, n)、(m, n+1)、(m, n−1) 四个上下左右像素；</li>
              <li><strong>对角邻域</strong> N<sub>D</sub>(p)：(m+1, n+1)、(m+1, n−1)、(m−1, n+1)、(m−1, n−1) 四个对角像素；</li>
              <li><strong>8 邻域</strong> N<sub>8</sub>(p)：N<sub>4</sub>(p) 与 N<sub>D</sub>(p) 的并集，共八个相邻位置。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/pixel-neighbors.jpg" alt="4 邻域、对角邻域与 8 邻域的位置关系方格图" loading="lazy">
              <p class="fig-cap">图 2-6 相邻像素：4 邻域、对角邻域与 8 邻域的相对位置（原课件《第二章 图像的基础知识》第 10 页，局部）。</p>
            </figure>
            <p><strong>邻接性</strong>同时要求位置相邻与取值相近：若 p、q 在位置上属于 4 邻域或 8 邻域，且灰度值都落在指定的相似准则集合 V 中（如二值图 V={1}），则称 p、q 按该准则邻接。4 邻接一定也是 8 邻接，反之不一定成立：对角线上两个同值像素只满足 8 邻接，不满足 4 邻接。</p>
            <p class="src-ai">课件第 12 页给了一个 3×3 判别示例，相似准则 V={1}（只把灰度 1 当作目标值）。网格取值按行排列为 <code>[0, 1, 0; 0, 1, 0; 1, 0, 0]</code>，记 p=(0,1)、q=(1,1)、r=(2,0)。</p>
            <ul class="src-block src-ai">
              <li>p 与 q：上下相邻，q 在 p 的 4 邻域内，且 p、q 都取值 1∈V，因此是 <strong>4 邻接</strong>；4 邻接必然也是 8 邻接。</li>
              <li>q 与 r：r 位于 q 的左下对角位置，只属于对角邻域（8 邻域），不属于 4 邻域；两者取值同为 1，因此是 <strong>8 邻接但非 4 邻接</strong>。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/adjacency-example.jpg" alt="3×3 邻接判别四格：像素标记、像素取值、4 邻接连线、8 邻接连线，p 与 q 上下相邻，q 与 r 对角相邻" loading="lazy">
              <p class="fig-cap">图 2-18 4 邻接与 8 邻接判别示例（V={1}）：p 与 q 既 4 邻接也 8 邻接，q 与 r 只 8 邻接（原课件《第二章 图像的基础知识》第 12 页，局部）。</p>
            </figure>

            <h3>距离度量：欧氏、城区与棋盘距离</h3>
            <p>对像素 p(x, y)、q(s, t)、z(u, w)，一个合格的距离度量 D 必须满足三条公理：正定性（p=q 时 D=0，否则 D&gt;0）、对称性（D(p, q)=D(q, p)）、三角不等式（D(p, z) ≤ D(p, q)+D(q, z)）。常用的三种距离为：</p>
            <ul>
              <li><strong>欧氏距离</strong> D<sub>e</sub>(p, q) = √[(x−s)² + (y−t)²]；</li>
              <li><strong>城区距离</strong>（D<sub>4</sub>）D<sub>4</sub>(p, q) = |x−s| + |y−t|；</li>
              <li><strong>棋盘距离</strong>（D<sub>8</sub>）D<sub>8</sub>(p, q) = max(|x−s|, |y−t|)。</li>
            </ul>
            <p>三者大小关系为 <strong>D<sub>8</sub>(p, q) ≤ D<sub>e</sub>(p, q) ≤ D<sub>4</sub>(p, q)</strong>。D<sub>4</sub> 和 D<sub>8</sub> 只用到加减法与比较，运算量远小于开方，适合数据量很大的数字图像。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/distance-grids.jpg" alt="以中心像素为原点的欧氏、城区、棋盘三种距离等值网格对比" loading="lazy">
              <p class="fig-cap">图 2-7 三种距离的等值网格：欧氏距离为圆，城区距离为菱形，棋盘距离为方形（原课件《第二章 图像的基础知识》第 14 页，局部）。</p>
            </figure>
            <p class="src-ai"><strong>课件例题（第 21 页）</strong>：在 4×4 网格中取两个点 p=(1,1)、q=(3,3)，分别计算三种距离。横向差 |3−1|=2，纵向差 |3−1|=2。</p>
            <ul class="src-block src-ai">
              <li>城区距离 D<sub>4</sub>=|3−1|+|3−1|=2+2=4；</li>
              <li>棋盘距离 D<sub>8</sub>=max(2, 2)=2；</li>
              <li>欧氏距离 D<sub>e</sub>=√(2²+2²)=√8=2√2≈2.83。</li>
            </ul>
            <p class="src-ai">校验：2 ≤ 2.83 ≤ 4，满足 D<sub>8</sub> ≤ D<sub>e</sub> ≤ D<sub>4</sub>。两点对角相距 2 格时，城区距离要绕 Manhattan 路径走 4 步，棋盘距离斜向走 2 步即达，欧氏距离介于两者之间。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="4×4 网格距离算例：p(1,1) 与 q(3,3)，标注城区距离 4、棋盘距离 2、欧氏距离 2 根号 2">
                <g font-size="13" fill="var(--ink)">
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <line x1="110" y1="30" x2="110" y2="250"/><line x1="165" y1="30" x2="165" y2="250"/>
                    <line x1="220" y1="30" x2="220" y2="250"/><line x1="275" y1="30" x2="275" y2="250"/>
                    <line x1="330" y1="30" x2="330" y2="250"/>
                    <line x1="110" y1="30" x2="330" y2="30"/><line x1="110" y1="85" x2="330" y2="85"/>
                    <line x1="110" y1="140" x2="330" y2="140"/><line x1="110" y1="195" x2="330" y2="195"/>
                    <line x1="110" y1="250" x2="330" y2="250"/>
                  </g>
                  <g font-size="11" fill="var(--ink-2)" text-anchor="middle">
                    <text x="137" y="24">0</text><text x="192" y="24">1</text><text x="247" y="24">2</text><text x="302" y="24">3</text>
                  </g>
                  <g font-size="11" fill="var(--ink-2)" text-anchor="middle">
                    <text x="98" y="61">0</text><text x="98" y="116">1</text><text x="98" y="171">2</text><text x="98" y="226">3</text>
                  </g>
                  <circle cx="192" cy="112" r="9" fill="var(--deck-accent)"/>
                  <text x="192" y="116" text-anchor="middle" font-size="11" fill="#fff">p</text>
                  <circle cx="302" cy="222" r="9" fill="var(--deck-accent)"/>
                  <text x="302" y="226" text-anchor="middle" font-size="11" fill="#fff">q</text>
                  <text x="160" y="100" font-size="11" fill="var(--ink-2)">p(1,1)</text>
                  <text x="262" y="210" font-size="11" fill="var(--ink-2)">q(3,3)</text>
                  <text x="420" y="80" font-size="13">D<tspan baseline-shift="sub" font-size="11">4</tspan> = |3−1| + |3−1| = 4</text>
                  <text x="420" y="125" font-size="13">D<tspan baseline-shift="sub" font-size="11">8</tspan> = max(2, 2) = 2</text>
                  <text x="420" y="170" font-size="13">D<tspan baseline-shift="sub" font-size="11">e</tspan> = √(2² + 2²) = 2√2 ≈ 2.83</text>
                  <text x="420" y="215" font-size="12" fill="var(--ink-2)">校验：D8 ≤ De ≤ D4</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-19 课件第 21 页绿点距离算例：p(1,1) 到 q(3,3) 的三种距离（依课件网格重绘）。</p>
            </figure>

            <h3>图像的算术操作</h3>
            <p>图像算术是在两幅相同尺寸图像之间、逐空间位置进行的运算，课件给出四种基本形式：</p>
            <div class="formula"><code>加 S(x,y)=f(x,y)+g(x,y)　减 d(x,y)=f(x,y)−g(x,y)　乘 P(x,y)=f(x,y)×h(x,y)　除 V(x,y)=f(x,y)/g(x,y)</code></div>
            <ul>
              <li><strong>减法</strong>用于检测两幅图像之间的差别、增强细节：差值图像可能出现负灰度，需要重新标定到显示范围。课件例中把原图每个像素的最低有效位置零，再与原图相减，差值图显出低位比特携带的微小细节；</li>
              <li><strong>减法</strong>也用于在单幅图像内近似计算梯度：取 x 方向、y 方向的前向差分，梯度幅度反映局部变化的陡峭程度；</li>
              <li><strong>乘法</strong>常用于局部显示（感兴趣区域掩膜）：模板图像 h 在 ROI 内置 1、其余置 0，与原图逐像素相乘即可保留目标区域、压掉背景。</li>
            </ul>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/subtraction-diff.jpg" alt="红外原图、最低位置零后的图像与二者差值图像三幅对比" loading="lazy">
              <p class="fig-cap">图 2-8 图像减法应用：(a) 红外原图，(b) 每个像素最低有效位置零后的图像，(c) 标定后的差值图像（原课件《第二章 图像的基础知识》第 16 页，局部）。</p>
            </figure>
            <p class="src-ai"><strong>减法位运算拆解（课件第 16 页）</strong>：把 8 位灰度图 f 的每个像素最低有效位置零，等价于 h(x,y)=2·⌊f(x,y)/2⌋：f 为偶数时低位本就是 0，h=f；f 为奇数时低位由 1 清 0，h=f−1。于是差值 d=f−h 只可能取 0 或 1，正好反映最低比特携带的微小细节；两图互换相减时差值可能为负，显示前必须重新标定到 [0,255]。</p>
            <p class="src-ai"><strong>梯度前向差分小例（课件第 17 页）</strong>：单幅图像内求边缘时，梯度幅度近似为 ∇f(x,y)=max{ f(x,y)−f(x+1,y), f(x,y)−f(x,y+1) }，前者是 x 方向前向差分，后者是 y 方向前向差分。设一个 2×2 灰度块为 f(0,0)=200、f(1,0)=200、f(0,1)=120、f(1,1)=120（上下两半两种灰度）：在边界点 (0,0)，x 方向差分=200−200=0，y 方向差分=200−120=80，取较大者 80，边界位置被检出；平坦块内两个差分都接近 0。课件公式按带符号差值取 max，工程实现中常取差分绝对值再比较；梯度与边缘检测的完整算法在后续空域增强章节展开。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/gradient-edge.jpg" alt="两块不同灰度色块上下拼接与左右拼接的边界示意，拼接处即差分峰值位置" loading="lazy">
              <p class="fig-cap">图 2-20 边界差分示意：两种灰度上下或左右拼接，拼接方向上前向差分出现峰值（原课件《第二章 图像的基础知识》第 17 页，局部）。</p>
            </figure>
            <p class="src-ai"><strong>乘法掩膜示例（课件第 18–19 页）</strong>：g(x,y)=f(x,y)×h(x,y)，h 是二值模板：感兴趣区域（蝴蝶轮廓）内置 1，其余置 0。逐位置看：h=1 的位置 g=f，目标区域原样保留；h=0 的位置 g=0，背景被压黑。这一操作就是图像分割中常用的掩膜（mask）提取；在 MATLAB 等矩阵环境中必须用点乘（逐元素相乘），不能写成矩阵乘法。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/multiplication-mask.jpg" alt="二值蝴蝶模板 h 乘以原图 f 得到保留蝴蝶、压黑背景的结果 g" loading="lazy">
              <p class="fig-cap">图 2-21 乘法局部显示：模板 h 的 ROI 为 1、其余为 0，与原图逐像素相乘后只保留蝴蝶区域（原课件《第二章 图像的基础知识》第 19 页，局部）。</p>
            </figure>
            <p class="src-ai">课件第 20 页把灰度值看成随机变量：z<sub>k</sub>（k=0…L−1）为图像中可能出现的灰度，n<sub>k</sub> 为取 z<sub>k</sub> 的像素数，则概率 p(z<sub>k</sub>)=n<sub>k</sub>/(MN)，且 Σp(z<sub>k</sub>)=1；平均灰度 m=Σ z<sub>k</sub> p(z<sub>k</sub>)，方差 σ²=Σ(z<sub>k</sub>−m)²p(z<sub>k</sub>)。</p>
            <p class="src-ai">手算一个 3×3 小例：九个像素灰度依次为 [0,1,1,1,2,2,2,3,3]，MN=9。n<sub>0</sub>=1、n<sub>1</sub>=3、n<sub>2</sub>=3、n<sub>3</sub>=2，对应概率 1/9、3/9、3/9、2/9；均值 m=(0×1+1×3+2×3+3×2)/9=15/9≈1.67，方差 σ²≈0.89。这组概率与均值就是后续直方图统计与直方图均衡化的输入。</p>
            <p class="src-ai">附件《第二章 图像的基础知识》第 44 页还有一道「16 级灰度均衡化到 10 级求 Q<sub>i</sub>」的完整计算题（该页页脚属第 3 章 空域增强技术）。这道题现编入第 3 讲 3.4.3 节，连同逐级 CDF、映射表与合并概率的详细演算都在那里给出；第 8 讲 8.4 节组合增强处只作交叉引用，可对照学习。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 230" role="img" aria-label="3×3 灰度小例的直方图：灰度 0、1、2、3 的像素数分别为 1、3、3、2，共 9 像素">
                <g font-size="13" fill="var(--ink)">
                  <line x1="90" y1="180" x2="680" y2="180" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="90" y1="180" x2="90" y2="30" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <g fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5">
                    <rect x="150" y="135" width="90" height="45"/>
                    <rect x="290" y="45" width="90" height="135"/>
                    <rect x="430" y="45" width="90" height="135"/>
                    <rect x="570" y="90" width="90" height="90"/>
                  </g>
                  <g font-size="12" fill="var(--ink-2)" text-anchor="middle">
                    <text x="195" y="128">n=1</text><text x="335" y="38">n=3</text>
                    <text x="475" y="38">n=3</text><text x="615" y="83">n=2</text>
                  </g>
                  <g font-size="12" fill="var(--ink-2)" text-anchor="middle">
                    <text x="195" y="200">z=0</text><text x="335" y="200">z=1</text>
                    <text x="475" y="200">z=2</text><text x="615" y="200">z=3</text>
                  </g>
                  <text x="60" y="40" font-size="12" fill="var(--ink-2)">像素数</text>
                  <text x="560" y="40" font-size="12" fill="var(--ink-2)">MN=9，m≈1.67，σ²≈0.89</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-22 3×3 灰度小例的直方图：各灰度像素数除以 MN 即出现概率，由此计算均值与方差。</p>
            </figure>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="一维采样与量化示意：连续亮度曲线在规则位置采样，再取整到有限灰度电平">
                <defs><marker id="arr23" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <line x1="80" y1="200" x2="700" y2="200" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr23)"/>
                  <line x1="80" y1="200" x2="80" y2="30" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr23)"/>
                  <text x="60" y="40" font-size="12" fill="var(--ink-2)">亮度</text>
                  <text x="660" y="222" font-size="12" fill="var(--ink-2)">位置</text>
                  <path d="M80,160 C160,60 240,180 320,120 S480,50 560,140 S660,100 700,130" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <g stroke="var(--deck-accent)" stroke-width="1.4">
                    <line x1="140" y1="200" x2="140" y2="128"/>
                    <line x1="220" y1="200" x2="220" y2="150"/>
                    <line x1="300" y1="200" x2="300" y2="108"/>
                    <line x1="380" y1="200" x2="380" y2="92"/>
                    <line x1="460" y1="200" x2="460" y2="70"/>
                    <line x1="540" y1="200" x2="540" y2="118"/>
                    <line x1="620" y1="200" x2="620" y2="128"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <circle cx="140" cy="128" r="4"/><circle cx="220" cy="150" r="4"/><circle cx="300" cy="108" r="4"/>
                    <circle cx="380" cy="92" r="4"/><circle cx="460" cy="70" r="4"/><circle cx="540" cy="118" r="4"/><circle cx="620" cy="128" r="4"/>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="5 4">
                    <line x1="80" y1="120" x2="700" y2="120"/><line x1="80" y1="80" x2="700" y2="80"/><line x1="80" y1="160" x2="700" y2="160"/>
                  </g>
                  <text x="500" y="56" font-size="12" fill="var(--ink-2)">量化电平（有限灰度档）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-9 一维视角下的采样与量化：竖线为采样位置，圆点为采样值，虚线为量化电平。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-dip2-color',
      heading: '2.4 颜色基础与颜色模型',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>颜色的感知基础</h3>
            <p>颜色是通过眼、脑和生活经验产生的对光的视觉效应。肉眼所见的光是波长很窄的电磁波，不同波长表现为不同色调；视网膜上三类锥状细胞对长、中、短波分别响应，三种响应的组合被大脑解释为某一种颜色。因此大多数颜色都可以用三种原色的不同组合匹配出来，这是各类颜色模型的生理学基础。需要注意：三原色并不是三个固定波长的单色光，而是一组相互独立的基色。</p>
            <p>光的混合与颜料的混合规律相反：红、绿、蓝三种<strong>色光</strong>相加，三者全满时得到白色，是加色法；青、品红、黄三种<strong>颜料</strong>分别吸收红、绿、蓝光，三者全满时趋近黑色，是减色法。理解加色与减色的区别，是区分 RGB 与 CMY 两类模型的关键。</p>

            <h3>RGB 加色模型</h3>
            <p>RGB 模型用红（R）、绿（G）、蓝（B）三个基色分量的叠加表示颜色，三个分量各一幅分量图像，每个像素记录三个分量。三通道全为 0 是黑色，全为最大值是白色；两两叠加分别得到黄、青、品红。RGB 是面向发光设备的模型，<strong>适用于显示器、投影仪等自发光设备</strong>；同时，相机采集到的彩色图像在内部表示与存储时也普遍采用 RGB 分量形式。需要区分：相机是采集设备而不是发光设备，它记录的是被摄景物反射光的三通道响应，RGB 在这里只是采集后的颜色表示与存储格式。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/rgb-color-cube.jpg" alt="RGB 颜色立方体与 R/G/B 坐标系，标注黑、白、红、绿、蓝、黄、青、品红顶点" loading="lazy">
              <p class="fig-cap">图 2-10 RGB 颜色立方体：R、G、B 三轴张成立方体，顶点对应黑、白与三基色、三补色（原课件《第02讲 第2章 图象和视觉基础》第 35 页，局部）。</p>
            </figure>

            <h3>CMY / CMYK 减色模型</h3>
            <p>CMY 模型面向彩色打印，三基色为青（C）、品红（M，课件称深红色）、黄（Y），理论上与 RGB 互为补色：C = 1 − R，M = 1 − G，Y = 1 − B。实际油墨无法做到百分百纯正，三者混合得不到足够深的黑色，因此印刷中单独加入黑色分量 K，构成 <strong>CMYK</strong> 模型；黑色油墨成本低、密度高，也减少了彩色油墨的消耗。打印机、印刷机等反射介质使用减色模型，与屏幕的加色模型恰好互补。</p>

            <h3>HSI 模型：把颜色与亮度分开</h3>
            <p>HSI 模型按人描述颜色的方式组织三个分量：<strong>色调 H（Hue）</strong>表示颜色种类，如红、绿、蓝；<strong>饱和度 S（Saturation）</strong>表示颜色的纯度，越接近灰色饱和度越低；<strong>亮度 I（Intensity）</strong>表示明暗程度。它的重要优点是把颜色信息与灰度信息解耦：改变 I 不会改变色调和饱和度，因此彩色增强、颜色分割常把 RGB 转到 HSI 后单独处理亮度分量。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch2/hsi-color-solid.jpg" alt="HSI 颜色双棱锥立体：纵向为亮度 I，截面圆上角度为 H、半径为 S，标注 White、Black 与六种基色" loading="lazy">
              <p class="fig-cap">图 2-11 HSI 颜色立体：竖轴为亮度 I，水平截面圆周方向为色调 H，到中心轴的距离为饱和度 S（原课件《第02讲 第2章 图象和视觉基础》第 37 页，局部）。</p>
            </figure>
            <p>由归一化的 R、G、B 分量（取值 0～1）到 HSI 的转换公式为：</p>
            <div class="formula"><code>S = 1 − 3·min(R, G, B) / (R + G + B)　　I = (R + G + B) / 3</code></div>
            <div class="formula"><code>H = arccos{ [(R−G)+(R−B)] / [2√((R−G)²+(R−B)(G−B))] }，B ≤ G；否则 H = 2π − arccos{ 同上 }，B &gt; G</code></div>
            <p class="src-ai">注意自变量归属：HSI 的 S 只依赖最小值 min(R,G,B) 与总和，I 只依赖总和；最大值进入的是 HSV 模型的饱和度 S<sub>HSV</sub> = (max−min)/max，两者不要混淆。H 的计算带分支，当三通道相等时颜色为灰色，色调没有定义。</p>

            <h3>YUV / YCbCr 模型：亮度与色度分离</h3>
            <p>YUV 模型为数字化传输而设计，目的是在不影响视觉效果的前提下降低数据量：<strong>Y 表示明亮度</strong>（Luminance，Luma），<strong>U、V 表示色度</strong>（Chrominance，Chroma）。由于人眼对亮度细节敏感、对色度细节相对不敏感，色度分量可以降低采样率。常见采样格式有 YUV 4:4:4（三分量等采样）、YUV 4:2:2（色度横向减半）、YUV 4:2:0（色度横纵都减半）。改进与变种格式记为 <strong>YCbCr</strong>，其由 RGB 到亮度、色差的线性变换形式如课件矩阵所示，Y 一行的系数 0.299、0.587、0.114 对应人眼对绿、红、蓝的灵敏度权重。</p>

            <h3>颜色的三个基本属性</h3>
            <table class="tbl">
              <thead><tr><th>属性</th><th>定义</th><th>物理/生理对应</th><th>改变后的视觉效果</th></tr></thead>
              <tbody>
                <tr><td>亮度（明度）</td><td>颜色的明暗程度</td><td>进入眼睛的光强大小</td><td>整体变亮或变暗</td></tr>
                <tr><td>色调（色相）</td><td>颜色的种类，如红、绿、蓝</td><td>光的主波长</td><td>颜色种类改变</td></tr>
                <tr><td>饱和度</td><td>颜色的纯杂程度、鲜艳程度</td><td>彩色成分相对灰度成分的比例</td><td>颜色变浓或变淡、趋近灰色</td></tr>
              </tbody>
            </table>
            <p>亮度、色调与饱和度在人眼中是相互独立的感知量，这正是 HSI 模型存在的生理学基础。</p>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="RGB 加色混合示意：红、绿、蓝三个半透明圆两两交叠得到黄、青、品红，三圆交叠处为白色">
                <g font-size="13" fill="var(--ink)">
                  <circle cx="290" cy="130" r="85" fill="rgba(220,60,60,0.55)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <circle cx="380" cy="130" r="85" fill="rgba(60,180,90,0.55)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <circle cx="335" cy="195" r="85" fill="rgba(70,110,220,0.55)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="200" y="80" font-size="13">红</text>
                  <text x="450" y="80" font-size="13">绿</text>
                  <text x="335" y="240" text-anchor="middle" font-size="13">蓝</text>
                  <text x="380" y="150" text-anchor="middle" font-size="12" fill="var(--ink-2)">白</text>
                  <text x="300" y="170" font-size="12" fill="var(--ink-2)">黄</text>
                  <text x="370" y="170" font-size="12" fill="var(--ink-2)">青</text>
                  <text x="335" y="108" text-anchor="middle" font-size="12" fill="var(--ink-2)">品红</text>
                  <text x="600" y="120" font-size="13" fill="var(--ink-2)">加色法：</text>
                  <text x="600" y="146" font-size="12" fill="var(--ink-2)">R+G = 黄</text>
                  <text x="600" y="170" font-size="12" fill="var(--ink-2)">G+B = 青</text>
                  <text x="600" y="194" font-size="12" fill="var(--ink-2)">R+B = 品红</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-12 RGB 色光加色混合：三基色两两叠加得到补色，三者等量叠加得到白色。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-dip2-choose',
      heading: '2.5 颜色模型的选择与转换',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>四类常用颜色模型对比</h3>
            <p>颜色模型没有绝对优劣，关键看任务与设备。课件给出的对应关系如下：</p>
            <table class="tbl">
              <thead><tr><th>模型</th><th>构成</th><th>适用场合</th><th>特点与选择理由</th></tr></thead>
              <tbody>
                <tr><td>RGB</td><td>红、绿、蓝三基色相加</td><td>显示器、摄像头采集、图像存储</td><td>面向设备，三分量高度相关</td></tr>
                <tr><td>HSI</td><td>色调、饱和度、亮度</td><td>彩色图像分析、颜色分割类任务</td><td>亮度与色度分离，便于独立处理</td></tr>
                <tr><td>CMY / CMYK</td><td>青、品红、黄（+黑）减色</td><td>彩色打印、印刷</td><td>与 RGB 互为补色，匹配油墨混合规律</td></tr>
                <tr><td>YUV / YCbCr</td><td>亮度 + 两个色差</td><td>电视传输、视频压缩</td><td>亮度色度分离，便于色度降采样</td></tr>
              </tbody>
            </table>

            <h3>模型选择的三条原则</h3>
            <ul>
              <li><strong>按设备选</strong>：显示用 RGB，打印用 CMY/CMYK，传输与压缩用 YUV/YCbCr；</li>
              <li><strong>按算法选</strong>：需要单独处理亮度或颜色时，选用能把亮度与色度分开的 HSI 或 YUV；</li>
              <li><strong>按数据量选</strong>：利用人眼对色度不敏感的特性，对色度分量降采样（如 4:2:0），节省存储与带宽。</li>
            </ul>
            <div class="callout warn"><p class="callout-h">易错点 / 辨误</p>
            <p>在 RGB 三个通道上分别做直方图均衡或灰度增强，会改变各分量的相对比例，引起整体色彩偏移。正确做法是先转到 HSI/HSV 一类亮度-色度分离空间，只对 I（或 V）分量做增强，再转回 RGB；只改明暗、不改颜色的任务尤其应走这条路线。彩色图像增强的专门内容不在本站九讲范围内，这里只建立模型选择的判断依据。</p></div>
            <p>从数据组织上看，一幅 RGB 彩色图像可以理解为三幅同尺寸的灰度分量图像叠合而成：R 分量图记录每个位置的红光响应，G、B 分量图同理。在 RGB 空间里，三个分量彼此高度相关，提亮红色分量往往同时改变画面的亮度倾向；而在 HSI 或 YCbCr 空间里，亮度分量单独成幅，调节它不会牵动色调与饱和度，这就是分析类任务偏好分离模型的根本原因。反过来，若任务目标是改变颜色本身（如调色相、换色系），则应在 HSI 的 H、S 分量上操作，而不是去拉亮度通道。</p>

            <h3>模型之间的转换与代价</h3>
            <p>RGB 与 HSI 之间的转换是非线性的：色调 H 由三通道相对大小与分支判断决定，饱和度、亮度由最小值、总和等统计量决定，计算中包含反余弦函数与开方。工程上不必手写全部公式，但要知道转换的代价：逐像素计算三角函数和分支会带来额外开销，实时系统常用查找表或 GPU 并行实现。YUV/YCbCr 与 RGB 之间是线性矩阵变换，运算量小，因此视频与压缩领域普遍先转 YCbCr 再分别处理亮度和色度。</p>
            <p class="src-ai">手算一个简单例子帮助理解分量含义：取归一化 RGB = (1, 0, 0)，即纯红。总和 R+G+B = 1，min = 0，于是 I = 1/3 ≈ 0.33，S = 1 − 3×0/1 = 1（满饱和），H 落在红色方向。若把它调成灰色：RGB = (0.5, 0.5, 0.5)，min = 0.5，总和 1.5，I = 0.5，S = 1 − 3×0.5/1.5 = 0，饱和度为 0，色调没有定义。可见沿 RGB 灰度线移动时，改变的只是 I，S 始终为 0，这正是 HSI 把亮度与颜色解耦的直观体现。</p>
            <p>YCbCr 的采样格式可以用色度保留比例理解：</p>
            <table class="tbl">
              <thead><tr><th>格式</th><th>亮度 Y</th><th>色度 Cb、Cr</th><th>相对数据量</th><th>典型用途</th></tr></thead>
              <tbody>
                <tr><td>4:4:4</td><td>全采样</td><td>全采样</td><td>100%</td><td>专业影像、后期制作</td></tr>
                <tr><td>4:2:2</td><td>全采样</td><td>横向减半</td><td>约 2/3</td><td>数字视频演播室</td></tr>
                <tr><td>4:2:0</td><td>全采样</td><td>横纵都减半</td><td>约 1/2</td><td>网络视频、JPEG、流媒体</td></tr>
              </tbody>
            </table>
            <p class="src-ai">降采样之所以可行，依据就是第 2.1 节讲过的视觉特性：人眼对亮度变化分辨力强，对色调和饱和度的细小变化不敏感。丢掉部分色度细节，主观画质下降有限，数据量却明显下降。需要提醒：RGB 是设备相关的表示，不同显示器的色域和 gamma 不一致，同一组 RGB 值在不同设备上观感可能不同；跨设备复现颜色时还要涉及色域管理，本讲只做概念定位。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 270" role="img" aria-label="颜色处理路线选择：按设备与任务在 RGB、HSI、YUV/YCbCr、CMYK 之间选择模型">
                <defs><marker id="arr25" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <rect x="300" y="20" width="160" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="52" text-anchor="middle">输入图像（RGB）</text>
                  <line x1="380" y1="74" x2="380" y2="104" stroke="var(--ink-2)" stroke-width="1.5" marker-end="url(#arr25)"/>
                  <rect x="60" y="116" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="150" y="138" text-anchor="middle">显示 / 采集</text>
                  <text x="150" y="158" text-anchor="middle" font-size="12" fill="var(--ink-2)">保留 RGB</text>
                  <rect x="290" y="116" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="138" text-anchor="middle">只调明暗 / 分色</text>
                  <text x="380" y="158" text-anchor="middle" font-size="12" fill="var(--ink-2)">转 HSI，处理 I 分量</text>
                  <rect x="520" y="116" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="610" y="138" text-anchor="middle">传输 / 压缩</text>
                  <text x="610" y="158" text-anchor="middle" font-size="12" fill="var(--ink-2)">转 YCbCr，色度降采样</text>
                  <line x1="200" y1="170" x2="150" y2="200" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr25)"/>
                  <line x1="380" y1="170" x2="380" y2="200" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr25)"/>
                  <line x1="560" y1="170" x2="610" y2="200" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr25)"/>
                  <text x="150" y="224" text-anchor="middle" font-size="12" fill="var(--ink-2)">面向发光设备</text>
                  <text x="380" y="224" text-anchor="middle" font-size="12" fill="var(--ink-2)">亮度与色度解耦</text>
                  <text x="610" y="224" text-anchor="middle" font-size="12" fill="var(--ink-2)">面向带宽与存储</text>
                  <text x="380" y="256" text-anchor="middle" font-size="12" fill="var(--ink-2)">打印输出走 CMY/CMYK 减色模型，与屏幕 RGB 互补</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-13 颜色模型选择流程：按设备、算法与数据量三条路线判断。</p>
            </figure>

            <h3>与后续讲次的联系</h3>
            <p>「把亮度与色度分开」的思想在压缩编码中还会出现：后续第 6 讲 JPEG 会先做 RGB 到 YCbCr 的变换，再对色度分量做抽样与量化。需要说明的是，本站第 8 讲为频域增强，本讲不再标注「彩色增强依赖某一讲亮度/色度分离」之类的交叉引用；彩色图像增强的专门实例不在本站九讲之内。</p>
            <p class="src-ai">延伸阅读：<a href="https://en.wikipedia.org/wiki/Color_space">Color space（维基百科）</a>、<a href="https://en.wikipedia.org/wiki/YCbCr">YCbCr（维基百科）</a>、<a href="https://en.wikipedia.org/wiki/Chroma_subsampling">Chroma subsampling（维基百科）</a>，可对照本讲四类模型与采样格式进一步阅读。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip2-summary',
      heading: '2.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲小结</h3>
            <p>本讲把「看见一幅图像」拆成三个层次：人眼的非线性感知、传感器的光电转换与数字化、颜色的数值表示。采样决定空间分辨率，量化决定灰度级数，两者共同决定数据量与视觉质量；RGB、CMY、HSI、YUV 各有适用场景，选择依据是设备、算法与数据量，而不是习惯。学习本章时建议把概念与生活现象对照记忆：夜晚视物只有黑白对应杆状细胞，屏幕调色对应 RGB，打印稿件对应 CMYK，视频压缩对应 YCbCr；数据量公式要能脱离课件手算，邻域、邻接与三种距离要能在小方格图上直接数出来。</p>
            <ul>
              <li>锥状细胞负责明视觉与颜色，杆状细胞负责暗视觉、对弱光敏感但不辨色；马赫带源于侧抑制，人眼本身就是一台边缘增强器；</li>
              <li>CCD 输出模拟电压，经放大与 ADC 采样量化才成为数字图像；CMOS 片上集成放大与 ADC，同样要数字化；</li>
              <li>采样不足丢失空间细节（马赛克、混叠），量化不足丢失灰度层次（伪轮廓）；插值放大只增加估计像素，不增加真实细节；</li>
              <li>数据量 b = M×N×k（bit），彩色图像按三个分量计算；距离度量有欧氏、城区、棋盘三种；图像算术逐像素进行；</li>
              <li>RGB 面向发光设备与采集存储，HSI 解耦颜色与亮度，CMY/CMYK 面向印刷，YUV/YCbCr 面向传输与压缩。</li>
            </ul>

            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="本讲概念地图：视觉感知、数字化与像素关系、颜色模型三大分支及其要点">
                <defs><marker id="arr26" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-2)"/></marker></defs>
                <g font-size="13" fill="var(--ink)">
                  <rect x="300" y="16" width="160" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="46" text-anchor="middle">第 2 讲 图像与视觉基础</text>
                  <line x1="200" y1="66" x2="150" y2="100" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr26)"/>
                  <line x1="380" y1="66" x2="380" y2="100" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr26)"/>
                  <line x1="560" y1="66" x2="610" y2="100" stroke="var(--ink-2)" stroke-width="1.2" marker-end="url(#arr26)"/>
                  <rect x="60" y="104" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="150" y="126" text-anchor="middle">视觉感知</text>
                  <text x="150" y="146" text-anchor="middle" font-size="12" fill="var(--ink-2)">细胞 · 四种规律 · 非线性</text>
                  <rect x="290" y="104" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="126" text-anchor="middle">数字化与像素关系</text>
                  <text x="380" y="146" text-anchor="middle" font-size="12" fill="var(--ink-2)">采样 · 量化 · 邻域 · 距离 · 算术</text>
                  <rect x="520" y="104" width="180" height="54" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="610" y="126" text-anchor="middle">颜色模型</text>
                  <text x="610" y="146" text-anchor="middle" font-size="12" fill="var(--ink-2)">RGB · HSI · CMYK · YCbCr</text>
                  <text x="380" y="206" text-anchor="middle" font-size="12" fill="var(--ink-2)">为后续变换、增强、复原与压缩讲次建立表示基础</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-14 本讲概念地图。</p>
            </figure>

            <h3>自测与思考题（附参考答案）</h3>
            <ol>
              <li><strong>数据量（灰度图）</strong>：一幅 512×512、256 级灰度图像，每个像素占多少比特？总数据量是多少字节？<br>
              <span class="src-ai">参考答案：256 级对应 k=8 bit；b = 512×512×8 = 2,097,152 bit，B = 2,097,152/8 = 262,144 B = 256 KiB。</span></li>
              <li><strong>数据量（彩色图与减半情形）</strong>：一幅 1024×768、24 位真彩色图像需要多少字节？若横向、纵向采样点数都减半（像素数为原来的 1/4），且每通道位深由 8 位降到 4 位（三通道总位深 12 位），数据量是多少字节（多少 KiB）？<br>
              <span class="src-ai">参考答案：原图 B = 1024×768×24/8 = 2,359,296 B = 2.25 MiB。减半后尺寸 512×384，每像素 12 bit：B = 512×384×12/8 = 294,912 B = 288 KiB。</span></li>
              <li><strong>视觉现象辨析</strong>：同一灰度方块放在深背景和浅背景上观感不同，属于同时对比还是马赫带？马赫带的生理学成因是什么？<br>
              <span class="src-ai">参考答案：前者是同时对比（相对性判断依赖邻域背景）；马赫带发生在灰度阶跃边界，成因是视网膜感光细胞的侧抑制，感受野呈中心-周边差分结构。</span></li>
              <li><strong>邻接与距离</strong>：二值图 V={1}，对角线上两个同值像素是 4 邻接还是 8 邻接？p(0,0) 到 q(3,2) 的城区距离与棋盘距离各是多少？<br>
              <span class="src-ai">参考答案：对角同值像素只满足 8 邻接，不满足 4 邻接。城区距离 D<sub>4</sub> = |3−0|+|2−0| = 5；棋盘距离 D<sub>8</sub> = max(3, 2) = 3。</span></li>
              <li><strong>模型选择</strong>：为什么彩色照片在屏幕上用 RGB、送印刷厂用 CMYK、视频压缩用 YCbCr？对只改明暗的增强任务，为什么建议转到 HSI 只处理 I 分量？<br>
              <span class="src-ai">参考答案：RGB 匹配发光设备的加色混合，CMYK 匹配油墨的减色混合，YCbCr 分离亮度与色度便于对色度降采样；HSI 把颜色与亮度解耦，单独调整 I 不会引起色调和饱和度偏移，避免 RGB 分通道增强造成的色彩偏移。</span></li>
              <li><strong>采样与量化辨析</strong>：放大一张低分辨率照片后出现大块像素方块，属于采样问题还是量化问题？天空渐变区域出现一层层色带，又属于哪一类？各自的补救思路是什么？<br>
              <span class="src-ai">参考答案：块状马赛克是采样不足导致的空间细节丢失，补救靠提高采样率、抗混叠滤波或合理插值；平滑区域的色带是量化不足导致的灰度层次丢失，补救靠增加量化位数或抖动处理。插值只能估计新位置灰度，不能补回原始场景细节。</span></li>
            </ol>

            <h3>延伸阅读与动手练习</h3>
            <ul>
              <li>用 Python（Pillow 或 scikit-image）打开一张灰度图，分别把采样降到 128×128、64×64、32×32，再把量化位数降到 4 位、2 位，对照观察马赛克与伪轮廓：<a href="https://scikit-image.org/docs/stable/api/skimage.exposure.html">scikit-image exposure 接口文档</a>。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Color_space">Color space</a> 与 <a href="https://en.wikipedia.org/wiki/YCbCr">YCbCr</a>，整理 RGB、HSV/HSI、CMYK、YCbCr 各自的分量定义与典型设备。</li>
              <li>查阅 <a href="https://en.wikipedia.org/wiki/Chroma_subsampling">Chroma subsampling</a>，说明 4:4:4、4:2:2、4:2:0 三种格式中色度像素的保留比例，以及它们与第 6 讲 JPEG 压缩的联系。</li>
              <li>动手算一遍：把自己手机拍的一张照片按分辨率与位深估算未压缩数据量，再查看文件实际大小，思考压缩率来自哪些环节。</li>
            </ul>
            <p>下一讲进入空间域增强：不经过频率变换，直接在像素阵列上做灰度映射、直方图均衡与邻域滤波，也就是第 3 讲空域增强；此后第 4、5 讲转入图像分割与特征提取，第 6 讲先讨论编码与压缩，第 7 讲起用傅里叶变换把图像拆成不同频率的分量，为第 8 讲频域增强和第 9 讲复原中的频域滤波打下基础。</p>`,
        },
      ],
    },
  ],
};

export default ch2;
