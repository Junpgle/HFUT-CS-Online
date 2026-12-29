/* 第 1 讲 绪论 —— 依据「第01讲 第1章 绪论」整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch1: GenChapter = {
  id: 'deck1',
  no: '第1讲',
  title: '绪论：图像与数字图像处理',
  subtitle: '图像与数字图像 · 图像工程的三个层次 · 系统组成 · 研究内容与应用',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第01讲 第1章 绪论》（34 页）第 1–34 页（全讲，PDF 第 1–34 页）。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>本讲回答三个问题：<strong>图像是什么、数字图像处理在做什么、为什么要处理图像</strong>。先把连续的光学影像变成离散的像素阵列，再区分低层处理、中层分析与高层理解，最后用系统组成、研究内容和应用场景建立整门课的地图。后续各讲都在这张地图上展开：第 2 讲解决「如何获取与表示」，第 3 讲进入空间域增强，第 4 讲讨论图像分割，第 5 讲讨论 LBP、HOG、Haar 等特征提取方法，第 6 讲讨论编码与压缩，第 7 讲进入图像变换，第 8 讲讨论频域增强，第 9 讲讨论复原。</p>',
  toc: [
    { id: 'sec-dip1-what', text: '1.1 图像与数字图像', level: 2 },
    { id: 'sec-dip1-levels', text: '1.2 图像处理、分析与理解', level: 2 },
    { id: 'sec-dip1-system', text: '1.3 数字图像处理系统', level: 2 },
    { id: 'sec-dip1-content', text: '1.4 研究内容与典型应用', level: 2 },
    { id: 'sec-dip1-roadmap', text: '1.5 课程路线与资料说明', level: 2 },
    { id: 'sec-dip1-summary', text: '1.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip1-what',
      heading: '1.1 图像与数字图像',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>

            <h3>1.1.1 图像与数字图像：先把概念说清楚</h3>
            <p>课件把<strong>图像（Image）</strong>定义为：客观世界能量或状态以可视化形式在二维平面上的投影，是其所表示物体信息的浓缩与高度概括，也是对客观存在物体的一种相似性的生动模仿或描述。小到一张照片、一幅扫描件、一张 X 光片，大到卫星遥感影像、显微镜下的细胞图、红外与雷达成像，都属于图像这一范畴。人从外界获取的信息中，视觉信息占比很高，图像正是视觉信息最主要的载体之一。</p>
            <p><strong>数字图像（Digital Image）</strong>则是以数字格式存放、用有限位数的数字阵列表示的图像。它是当前社会生活中最常见的信息媒体之一，手机照片、监控画面、视频帧、医学影像都是数字图像。计算机之所以能够「处理图像」，前提就是图像已经变成可以在内存与磁盘上按数字存取的阵列。</p>

            <h3>1.1.2 位图与矢量图：数字图像的两种表示方式</h3>
            <p>同样是数字图像，按表示方式可以分成两大类：</p>
            <ul>
              <li><strong>位图（点阵图 / 光栅图）</strong>：用数字阵列逐点记录每个位置的颜色或灰度，常见格式有 BMP、PNG、JPG、GIF。画面被放大到一定程度后，会看到一个个独立的像素方块；它擅长记录照片、绘画这类复杂纹理。</li>
              <li><strong>矢量图（Graphics）</strong>：由点、线、面等几何要素及其属性（颜色、粗细、填充）描述对象，存放在矢量数据库中。机械设计与制造领域常用的 CAD、CAM 软件所输出的图形，以及 SVG 格式，都属于矢量图。矢量图可以无损缩放，但难以直接表现照片式的细腻纹理。</li>
            </ul>
            <p>两者的本质区别在于：<strong>是否由像素阵列描述</strong>。判断一张图属于哪一类，不要只看文件扩展名，而要看它内部记录的是像素灰度，还是几何要素与参数。</p>
            <p class="src-ai">课件 p8 把同一素材的 PNG 图与 SVG 图左右并列对照；其中 SVG 一侧在课件文件内未能正常显示（占位框提示无法显示该图片），阅读时以文字描述为准：矢量图由几何参数重新绘制，缩放不失真。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/raster-koi.jpg" alt="课件中用作位图示例的锦鲤插画" loading="lazy">
              <p class="fig-cap">图 1-1 课件给出的位图示例：整幅画由规则网格上的像素颜色拼成（原课件《第01讲 第1章 绪论》第 7 页）。</p>
            </figure>

            <h3>1.1.3 模拟图像与数字图像：差别在「离散化」</h3>
            <p>在计算机出现之前，影像主要以模拟形式记录：胶片上的银盐颗粒、相纸上的化学反应、录像带上的磁信号。与模拟图像相比，数字图像最关键的变化是<strong>离散化</strong>：空间坐标被采样成规则网格上的像素，亮度被量化为有限个灰度级。由此带来的好处是图像可以在磁盘与网络上无损复制、反复传输，并交给软件或硬件算法处理；代价是图像质量受采样分辨率与灰度级位数限制，数字化不可能保留原始连续场的全部细节。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>比较项</th><th>模拟图像</th><th>数字图像</th></tr></thead>
              <tbody>
                <tr><td>物理形态</td><td>连续记录的影像（照片、底片、录像带）</td><td>离散的像素阵列，以数字矩阵存储</td></tr>
                <tr><td>坐标与幅值</td><td>坐标、灰度均为连续量</td><td>坐标与灰度均离散化</td></tr>
                <tr><td>存储与传输</td><td>依赖物理介质，易损、难以无损复制</td><td>可用磁盘、网络无损复制与传输</td></tr>
                <tr><td>处理方式</td><td>光学、化学、模拟电路</td><td>计算机算法（软件或硬件）</td></tr>
                <tr><td>处理能力</td><td>手段有限、精度受限</td><td>运算灵活、精度高、可重复</td></tr>
                <tr><td>典型缺陷</td><td>多次复制后质量衰减</td><td>受采样与量化限制（分辨率、灰度级位数）</td></tr>
              </tbody>
            </table>
            </div>
            <p class="src-ai">可以把数字化过程拆成两步来理解：先在连续亮度场上按规则网格<strong>采样</strong>，决定每个像素落在哪；再把采样到的连续亮度<strong>量化</strong>，取整到有限个灰度级。采样决定「画面够不够密」，量化决定「层次够不够细」，两步共同决定数字图像的质量上限。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="采样与量化两步离散化示意：连续亮度场经网格采样再量化为有限灰度级">
                <rect x="40" y="70" width="180" height="120" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <rect x="290" y="70" width="180" height="120" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <rect x="540" y="70" width="180" height="120" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <g stroke="var(--ink-2)" stroke-width="1">
                  <line x1="70" y1="70" x2="70" y2="190"/><line x1="100" y1="70" x2="100" y2="190"/>
                  <line x1="130" y1="70" x2="130" y2="190"/><line x1="160" y1="70" x2="160" y2="190"/>
                  <line x1="190" y1="70" x2="190" y2="190"/>
                  <line x1="290" y1="100" x2="470" y2="100"/><line x1="290" y1="130" x2="470" y2="130"/>
                  <line x1="290" y1="160" x2="470" y2="160"/>
                </g>
                <g fill="var(--deck-accent)">
                  <circle cx="70" cy="100" r="4"/><circle cx="100" cy="120" r="4"/><circle cx="130" cy="90" r="4"/>
                  <circle cx="160" cy="140" r="4"/><circle cx="190" cy="110" r="4"/>
                </g>
                <g fill="var(--ink-2)">
                  <rect x="560" y="150" width="16" height="16"/><rect x="584" y="150" width="16" height="16"/>
                  <rect x="608" y="120" width="16" height="16"/><rect x="632" y="150" width="16" height="16"/>
                  <rect x="656" y="90" width="16" height="16"/><rect x="680" y="120" width="16" height="16"/>
                </g>
                <line x1="230" y1="130" x2="280" y2="130" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a1)"/>
                <line x1="480" y1="130" x2="530" y2="130" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a1)"/>
                <defs><marker id="a1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
                <text x="130" y="220" text-anchor="middle" font-size="13" fill="var(--ink)">连续亮度场</text>
                <text x="380" y="220" text-anchor="middle" font-size="13" fill="var(--ink)">空间采样（规则网格）</text>
                <text x="630" y="220" text-anchor="middle" font-size="13" fill="var(--ink)">灰度量化（有限灰度级）</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-2 采样与量化：先在规则网格上取样，再把连续亮度取整到有限灰度级（依课件原理重绘）。</p>
            </figure>

            <h3>1.1.4 几个容易混淆的术语</h3>
            <p>课件专门列出了一组容易混在一起的术语，这里按课件口径逐一整理：</p>
            <ul>
              <li><strong>图像（Image）</strong>：客观景物在二维平面上的可视再现。</li>
              <li><strong>数字图像（Digital Image）</strong>：以有限位数的数字阵列表示的图像。</li>
              <li><strong>图形（Graphics）</strong>：由点、线、面等几何要素描述的对象，可无损缩放。</li>
              <li><strong>图像处理（Image Processing）</strong>：以图像为输入、以图像为输出的处理。</li>
              <li><strong>图像分析（Image Analysis）</strong>：以图像为输入、以数据或符号为输出的处理。</li>
              <li><strong>计算机视觉（Computer Vision）</strong>：让计算机「理解」场景的高层任务群。</li>
            </ul>
            <p class="src-ai">补充一个容易漏掉的对照：<strong>计算机图形学</strong>走的是相反方向——从三维模型和几何描述出发生成画面，而不是从已有画面中提取信息。记住「图形由几何要素描述、图像由像素阵列描述」，两组术语就不容易混。</p>

            <h3>1.1.5 什么是数字图像处理</h3>
            <p><strong>数字图像处理</strong>又称计算机图像处理，是指利用计算机对表示成数字信号的图像进行处理的过程。课件把处理目的归纳为三类：</p>
            <ol>
              <li>提高图像的视觉质量，以达到更好的视觉效果；</li>
              <li>提取图像中所包含的某些特征或特殊信息，便于计算机分析；</li>
              <li>对图像数据进行变换、编码和压缩，便于图像的存储和传输。</li>
            </ol>
            <p>这三类目的对应后面要讲的不同研究内容：改善视觉质量对应增强与复原，提取特征对应分析与识别，便于存储传输对应编码与压缩。第 1.4 节会沿统一的技术链把它们串起来。</p>
            <div class="callout warn"><p class="callout-h">易错点 / 辨误</p>
            <p>位图放大出现像素块，是因为放大只是把已有像素格复制铺开，并没有增加真实细节；矢量图缩放不失真，是因为画面由几何参数重新计算绘制，而不是放大像素阵列。反过来，矢量图难以直接记录照片中的丰富纹理，这正是位图在日常摄影中占主流的原因。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-dip1-levels',
      heading: '1.2 图像处理、分析与理解',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>1.2.1 图像工程的三个层次</h3>
            <p>在课件的框架里，围绕图像展开的整套技术称为<strong>图像工程</strong>，通常按抽象程度从低到高划分为三个层次：</p>
            <ul>
              <li><strong>低层图像处理（狭义图像处理）</strong>：直接在像素层面操作，典型如去噪、增强、复原；</li>
              <li><strong>中层图像处理（图像分析）</strong>：从图像中提取可度量的数据、目标与符号，典型如分割、特征提取、测量；</li>
              <li><strong>高层图像处理（图像理解）</strong>：在分析结果之上解释场景、做出判断，典型如场景解释、目标跟踪、行为判断。</li>
            </ul>
            <p>划分层次时，最直接的线索是<strong>输出形态</strong>：低层处理通常仍是「图像进、图像出」；中层分析输出的是数据或符号；高层理解输出的是语义或决策。操作对象则从像素，到目标，再到符号；抽象程度越高，参与运算的数据量越小。</p>

            <h3>1.2.2 判据怎么用，边界在哪里</h3>
            <p>需要强调：「输出是不是图像」只是一条初步线索，<strong>不能把它当成绝对判据到处套用</strong>。</p>
            <div class="callout warn"><p class="callout-h">辨误（按审计结论更正）</p>
            <p>去噪、增强、复原这类低层任务通常是「图像进、图像出」；但<strong>压缩编码</strong>属于编码与传输技术，它的输出是码流而不是图像，不能拿「输出仍是图像」来反推它属于哪一层。把压缩编码放在低层与编码部分讨论是可以的，但不要把它当作「图像入、图像出」的例子。</p>
            <p>再看识别任务：判断某个单独对象属于哪一类别，通常属于中层的分类与匹配；而完整的<strong>车牌识别</strong>系统横跨检测、分割、字符识别与场景约束，是一个端到端的综合应用，归入高层综合理解更合适，不能简单贴到某一层上。</p></div>
            <p><strong>课件示例（课件 p13–16）：同一张车辆照片的三个层次递进。</strong>课件用同一辆别克车的车头照片，按低层、中层、高层依次处理，三个阶段的输入与输出形态各不相同。</p>
            <p class="src-ai"><strong>低层（p13 → p14）：图像进、图像出。</strong>处理前的 p13 是一幅模糊退化的车头照片：轮廓发软、对比度低，车牌字符无法辨认；经过复原或增强等低层处理后，得到 p14 的结果——车头轮廓、进气格栅与车牌「辽A·5VG36」重新变得可辨。这一阶段输入是像素阵列、输出仍是一幅像素图像，画面里的对象没有变成数值，也没有变成文字结论。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/low-level-car-blurred.jpg" alt="低层处理前：模糊退化、车牌不可辨的车头照片" loading="lazy">
              <p class="fig-cap">图 1-3 低层处理的输入：模糊退化的车头照片，车牌字符不可辨（原课件《第01讲 第1章 绪论》第 13 页，局部）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/low-level-car-restored.jpg" alt="低层处理后：复原清晰、车牌可辨的车头照片" loading="lazy">
              <p class="fig-cap">图 1-4 低层处理的输出：复原后的车头照片，车牌「辽A·5VG36」重新可辨；输出仍是图像，属低层图像处理（原课件《第01讲 第1章 绪论》第 14 页，局部）。</p>
            </figure>
            <p class="src-ai"><strong>中层（p15）：图像进、数据出。</strong>在清晰车图上，程序对全图灰度做统计，得到四个量：最大值 255、最小值 0、平均值 81.06、方差 3013。8 bit 灰度级的取值范围是 0–255：最大值 255、最小值 0 说明画面同时存在最亮与最暗的像素；平均值 81.06 落在量程下半段（量程中值 127.5），整幅画面偏暗；方差 3013 对应标准差约 54.9 个灰度级，反映像素灰度围绕均值的离散程度。这一阶段输出的是统计数据，而不是新的图像。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/middle-level-car-stats.jpg" alt="中层分析：对车辆照片统计最大最小平均与方差" loading="lazy">
              <p class="fig-cap">图 1-5 中层图像分析：对车辆照片提取亮度统计量（最大值 255、最小值 0、平均值 81.06、方差 3013），输出数据而不是新图像（原课件《第01讲 第1章 绪论》第 15 页）。</p>
            </figure>
            <p class="src-ai"><strong>高层（p16）：图像进、语义出。</strong>在中层统计与特征的基础上，系统进一步给出语义结论：车辆品牌为别克，车牌号为辽A5VG36。需要注意，完整的「车牌识别」系统横跨目标检测、分割、字符识别与场景约束，是一个端到端的综合应用；单说判断某个单独对象属于哪一类别，才更接近中层的分类与匹配任务。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/high-level-license-plate.jpg" alt="高层理解：从车辆照片读出品牌与车牌号码" loading="lazy">
              <p class="fig-cap">图 1-6 高层图像理解：从照片中读出车辆品牌与车牌号，输出语义结论；完整车牌识别系统属端到端综合应用（原课件《第01讲 第1章 绪论》第 16 页，局部）。</p>
            </figure>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/levels-concept-map.jpg" alt="三层次概念图：抽象程度、操作对象与数据量的对应关系" loading="lazy">
              <p class="fig-cap">图 1-7 三个层次的概念关系：抽象程度由低到高，操作对象由像素到目标再到符号，数据量由大到小（原课件《第01讲 第1章 绪论》第 17 页）。</p>
            </figure>

            <h3>1.2.3 三层次对照表</h3>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>层次</th><th>名称</th><th>输入 → 输出</th><th>典型任务</th></tr></thead>
              <tbody>
                <tr><td>低层</td><td>图像处理</td><td>图像 → 图像</td><td>去噪、增强、复原；编码压缩作为编码/传输环节单独讨论</td></tr>
                <tr><td>中层</td><td>图像分析</td><td>图像 → 数据 / 符号</td><td>分割、特征提取、测量、目标分类与匹配</td></tr>
                <tr><td>高层</td><td>图像理解</td><td>图像 → 语义 / 决策</td><td>场景解释、目标跟踪、行为判断</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="图像处理、图像分析、图像理解三层分层示意">
                <rect x="180" y="30" width="400" height="66" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <rect x="180" y="117" width="400" height="66" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <rect x="180" y="204" width="400" height="66" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <text x="380" y="58" text-anchor="middle" font-size="14" fill="var(--ink)">高层 · 图像理解：语义 / 决策</text>
                <text x="380" y="80" text-anchor="middle" font-size="12" fill="var(--ink-2)">场景解释、目标跟踪、行为判断</text>
                <text x="380" y="145" text-anchor="middle" font-size="14" fill="var(--ink)">中层 · 图像分析：数据 / 符号</text>
                <text x="380" y="167" text-anchor="middle" font-size="12" fill="var(--ink-2)">分割、特征提取、测量、分类匹配</text>
                <text x="380" y="232" text-anchor="middle" font-size="14" fill="var(--ink)">低层 · 图像处理：像素 / 图像</text>
                <text x="380" y="254" text-anchor="middle" font-size="12" fill="var(--ink-2)">去噪、增强、复原</text>
                <line x1="380" y1="204" x2="380" y2="183" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a2)"/>
                <line x1="380" y1="117" x2="380" y2="96" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a2)"/>
                <defs><marker id="a2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
                <text x="600" y="68" font-size="12" fill="var(--ink-2)">抽象程度高</text>
                <text x="600" y="242" font-size="12" fill="var(--ink-2)">抽象程度低</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-8 三层次由低层到高层的递进关系（依课件原理重绘）。</p>
            </figure>

            <h3>1.2.4 本课程在这张地图上的位置</h3>
            <p>教材中所说的「广义图像处理」对应整个图像工程；本站九讲精讲以<strong>图像表示、低层处理与图像分析基础</strong>为主线展开：第 1～2 讲建立图像表示与视觉基础，第 3～5 讲依次讲空域增强、图像分割与特征提取（如 LBP、HOG、Haar），第 6～9 讲覆盖编码与压缩、图像变换、频域增强与复原；模式分类与语义识别等高层内容只作概念上的定位，尚未单独设讲。学习本讲时，知道高层任务长什么样即可，不必在这一讲深入识别算法。</p>
            <p class="src-ai">一个常见的混淆是把「增强得好看」误当成「识别得准确」：低层处理改善的是像素层面的观感，识别准确性要靠中层特征与高层模型保证；两者评价标准不同，工程上也常常串联使用。</p>
            <p>课件中「低层图像处理」又称狭义图像处理；把低层、中层、高层合在一起的整套技术，对应教材所说的「广义图像处理」，也就是图像工程。本讲使用「图像工程」一词时，指的就是这套覆盖从像素到语义的整体框架；狭义的「图像处理」只指其中的低层部分。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-dip1-system',
      heading: '1.3 数字图像处理系统',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>1.3.1 系统的五个环节</h3>
            <p>一个完整的数字图像处理系统，从画面进入到结果输出，由五个环节组成。课件把各环节的功能与典型设备 / 技术整理如下：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>环节</th><th>功能</th><th>典型设备 / 技术</th></tr></thead>
              <tbody>
                <tr><td>图像获取</td><td>光电转换与数字化</td><td>相机、扫描仪、CMOS / CCD 传感器</td></tr>
                <tr><td>图像存储</td><td>大容量存储与快速读取</td><td>磁盘、SSD、图像数据库</td></tr>
                <tr><td>图像处理</td><td>算法运算</td><td>CPU / GPU、DSP、专用硬件</td></tr>
                <tr><td>图像显示</td><td>结果可视呈现</td><td>显示器、打印机</td></tr>
                <tr><td>图像通信</td><td>远程传输</td><td>网络、图像压缩与传输协议</td></tr>
              </tbody>
            </table>
            </div>
            <p>其中「处理」与「通信」两个环节对算法效率最敏感，也是本课程技术内容最集中的地方。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 200" role="img" aria-label="图像获取、存储、处理、显示、通信五环节流程">
                <g font-size="12" fill="var(--ink)">
                  <rect x="20" y="70" width="120" height="60" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="170" y="70" width="120" height="60" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="320" y="70" width="120" height="60" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="470" y="70" width="120" height="60" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="620" y="70" width="120" height="60" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="80" y="98" text-anchor="middle">图像获取</text>
                  <text x="80" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">光电转换数字化</text>
                  <text x="230" y="98" text-anchor="middle">图像存储</text>
                  <text x="230" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">磁盘 / 数据库</text>
                  <text x="380" y="98" text-anchor="middle">图像处理</text>
                  <text x="380" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">CPU / GPU / DSP</text>
                  <text x="530" y="98" text-anchor="middle">图像显示</text>
                  <text x="530" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">显示器 / 打印机</text>
                  <text x="680" y="98" text-anchor="middle">图像通信</text>
                  <text x="680" y="116" text-anchor="middle" font-size="12" fill="var(--ink-2)">网络 / 压缩协议</text>
                </g>
                <g stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a3)">
                  <line x1="140" y1="100" x2="168" y2="100"/>
                  <line x1="290" y1="100" x2="318" y2="100"/>
                  <line x1="440" y1="100" x2="468" y2="100"/>
                  <line x1="590" y1="100" x2="618" y2="100"/>
                </g>
                <defs><marker id="a3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-10 数字图像处理系统的五环节流程（依课件原理重绘）。</p>
            </figure>

            <h3>1.3.2 逐环节理解</h3>
            <p><strong>获取环节</strong>把光信号转换为电信号，再经放大与模数转换（ADC）变成数字矩阵；相机、扫描仪、CMOS / CCD 传感器都属于这一环节。<strong>存储环节</strong>决定能不能处理大尺寸图像和视频，磁盘、SSD 与图像数据库承担这一职责。<strong>处理环节</strong>既包括去噪、增强等预处理，也包括分割、特征提取等分析运算，算力载体可以是 CPU、GPU、DSP 或专用硬件。<strong>显示环节</strong>负责把结果正确呈现出来，还要处理灰度响应与色域问题，否则同一幅图在不同设备上看起来会不一样。<strong>通信环节</strong>依赖压缩编码与传输协议把画面送到远端。</p>
            <p class="src-ai">各环节还有一些容易被忽略的细节：获取环节中，传感器先把光生电荷变成模拟电压，再经过放大与模数转换才成为数字矩阵，采样率、位深和传感器尺寸共同决定输入质量；存储环节要在容量、读取速度和成本之间平衡，视频与医学影像对吞吐量要求更高；处理环节中，二维阵列的邻域运算可以按行、按列并行，这正是 GPU 和 DSP 适合承担图像处理的原因；显示环节需要校正灰度响应与色域，否则同一幅图在手机、显示器和打印机上呈现的层次会不同；通信环节则必须在带宽约束下选择合适的压缩码率。</p>

            <h3>1.3.3 数字图像处理的几个特点</h3>
            <p>课件总结了数字图像处理的特点，这些特点也解释了为什么后面各讲要安排那些内容：</p>
            <ul>
              <li><strong>数据量大</strong>：一幅 512×512 的 8 bit 灰度图为 256 KB，彩色图的数据量是其 3 倍；</li>
              <li><strong>占用频带宽</strong>：传输与存储代价高，因而需要压缩；</li>
              <li><strong>像素间相关性强</strong>：画面存在大量冗余，这是压缩与预测编码的依据；</li>
              <li><strong>结果评价带有主观性</strong>：视觉效果因人而异，需要配合客观指标；</li>
              <li><strong>多为二维 / 三维阵列运算</strong>：算法可以高度并行化；</li>
              <li><strong>处理精度要求高</strong>：舍入误差、边界处理都会影响最终结果。</li>
            </ul>
            <p><strong>课件算例（课件 p19）：估算一幅数字图像的未压缩数据量。</strong>课件给出的口径是：一幅 512×512 的 8 bit 灰度图为 256 KB，彩色图为其 3 倍。下面按「像素数 × 位深 ÷ 8」逐步核算。</p>
            <div class="src-block src-ai">
            <p><strong>已知</strong>：空间分辨率 512×512，每像素位深 8 bit；灰度图单通道，彩色图按 R、G、B 三通道计。<strong>求</strong>：灰度图与彩色图未压缩时的字节数。</p>
            <p>第一步，算像素数：512 × 512 = 262,144 个像素。</p>
            <p>第二步，灰度图字节数：262,144 × 8 bit ÷ 8 = 262,144 字节，折合 256 KiB，即课件所说的 256 KB。</p>
            <p>第三步，彩色图字节数：三通道计为 3 × 262,144 = 786,432 字节，折合 768 KiB，正好是灰度图的 3 倍。</p>
            </div>
            <div class="formula">未压缩数据量（字节）= 宽 × 高 × 通道数 × 位深 ÷ 8</div>
            <p class="src-ai">由此可见，数据量由分辨率（宽、高）、通道数和位深三者相乘决定：分辨率翻倍、位深翻倍或通道数增加，数据量都按乘积增长。这里的 KB 与 KiB 在课件口径中混用：262,144 字节严格等于 256 KiB（1 KiB = 1024 B），按十进制 1 KB = 1000 B 则约为 256.1 KB；本讲沿用课件的 256 KB 说法。正是因为原始数据量如此之大、传输与存储代价高，压缩编码才成为图像处理链条上独立的一环。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 230" role="img" aria-label="未压缩数据量由像素数、通道数、位深相乘决定示意">
                <g font-size="12" fill="var(--ink)">
                  <rect x="30" y="50" width="190" height="130" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="285" y="50" width="190" height="130" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="540" y="50" width="190" height="130" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                </g>
                <g stroke="var(--ink-2)" stroke-width="0.8">
                  <line x1="64" y1="70" x2="64" y2="150"/><line x1="98" y1="70" x2="98" y2="150"/>
                  <line x1="132" y1="70" x2="132" y2="150"/><line x1="166" y1="70" x2="166" y2="150"/>
                  <line x1="48" y1="86" x2="196" y2="86"/><line x1="48" y1="106" x2="196" y2="106"/>
                  <line x1="48" y1="126" x2="196" y2="126"/><line x1="48" y1="146" x2="196" y2="146"/>
                </g>
                <g fill="var(--deck-accent)" opacity="0.85">
                  <rect x="64" y="86" width="34" height="20"/><rect x="132" y="106" width="34" height="20"/>
                </g>
                <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1">
                  <rect x="305" y="70" width="150" height="28"/><rect x="305" y="102" width="150" height="28"/><rect x="305" y="134" width="150" height="28"/>
                </g>
                <g font-size="12" fill="var(--ink)">
                  <text x="380" y="89" text-anchor="middle">R 通道</text>
                  <text x="380" y="121" text-anchor="middle">G 通道</text>
                  <text x="380" y="153" text-anchor="middle">B 通道</text>
                </g>
                <g font-size="12" fill="var(--ink)">
                  <text x="635" y="84" text-anchor="middle">每像素 8 bit</text>
                  <text x="635" y="110" text-anchor="middle">÷ 8 换算成字节</text>
                  <text x="635" y="142" text-anchor="middle">三者相乘得数据量</text>
                </g>
                <g stroke="var(--ink)" stroke-width="1.5" marker-end="url(#a6)">
                  <line x1="220" y1="115" x2="283" y2="115"/><line x1="475" y1="115" x2="538" y2="115"/>
                </g>
                <defs><marker id="a6" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
                <g font-size="12" fill="var(--ink-2)">
                  <text x="125" y="200" text-anchor="middle">像素阵列（宽 × 高）</text>
                  <text x="380" y="200" text-anchor="middle">通道数（灰度 1 / 彩色 3）</text>
                  <text x="635" y="200" text-anchor="middle">位深与字节换算</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-9 未压缩数据量的构成：像素阵列 × 通道数 × 位深，三者相乘决定字节数（依课件口径重绘）。</p>
            </figure>

            <h3>1.3.4 处理目的与对应技术手段</h3>
            <p>课件还把「想达到什么目的」和「对应什么技术」做了对照，实际系统往往把多种处理串联起来：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>处理目的</th><th>要解决的问题</th><th>对应技术</th></tr></thead>
              <tbody>
                <tr><td>改善图像质量</td><td>噪声、模糊、对比度不足</td><td>图像增强、图像复原</td></tr>
                <tr><td>提取目标信息</td><td>从图像中得到目标与参数</td><td>图像分割、特征与描述</td></tr>
                <tr><td>便于存储与传输</td><td>数据量过大</td><td>图像编码与压缩</td></tr>
                <tr><td>便于分析与理解</td><td>变换到更有效的表示域</td><td>图像变换</td></tr>
                <tr><td>支持决策与识别</td><td>目标分类与判别</td><td>模式识别、深度学习</td></tr>
              </tbody>
            </table>
            </div>
            <p>同一幅图像可能同时需要多种处理，实际系统通常按「预处理 → 增强 → 分割 → 识别」的顺序串联；不同环节也可以反复迭代：预处理改善输入画面，处理结果再进入存储与通信，远端收到后还可能再次处理。从工程角度看，系统设计不是算法越复杂越好，而是要在<strong>质量、速度、存储和带宽</strong>之间取舍：实时视频必须先做快速滤波与压缩，医学影像则可以接受更慢但更精确的复原算法。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-dip1-content',
      heading: '1.4 研究内容与典型应用',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>1.4.1 研究内容：一条完整的技术链</h3>
            <p>教材把数字图像处理的内容组织成基础、运算、分析、综合案例等部分；按处理对象与抽象程度，可以把研究内容归为以下几类：</p>
            <ul>
              <li><strong>图像增强</strong>：突出感兴趣的信息、抑制噪声或改善对比度，结果偏主观，强调「看起来更好」；</li>
              <li><strong>图像复原</strong>：根据退化模型去除模糊与噪声，尽量恢复原始图像；在有参考图（仿真实验或标准测试图）时可用误差、信噪比等客观指标评价，实际场景常需结合模型假设与主观判断；</li>
              <li><strong>图像编码与压缩</strong>：减少表示图像所需的数据量，便于存储和传输；</li>
              <li><strong>图像分割</strong>：把图像划分为若干有意义的区域，是分析的前提；</li>
              <li><strong>图像描述与识别</strong>：提取形状、纹理、特征并进行分类或匹配；</li>
              <li><strong>图像变换</strong>：傅里叶变换、DCT 等，把图像换到更利于处理的表示域。</li>
            </ul>
            <p>这些环节不是零散罗列，而是构成一条前后衔接的技术链。本站统一采用下面这条链条，后续各讲都按它定位：</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 180" role="img" aria-label="获取与表示、变换、增强、复原、编码压缩、分割、描述与识别技术链">
                <g font-size="12" fill="var(--ink)">
                  <rect x="16" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="122" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="228" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="334" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="440" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="546" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="652" y="50" width="92" height="56" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="62" y="74" text-anchor="middle">获取与</text><text x="62" y="92" text-anchor="middle">表示</text>
                  <text x="168" y="82" text-anchor="middle">变换</text>
                  <text x="274" y="82" text-anchor="middle">增强</text>
                  <text x="380" y="82" text-anchor="middle">复原</text>
                  <text x="486" y="74" text-anchor="middle">编码 /</text><text x="486" y="92" text-anchor="middle">压缩</text>
                  <text x="592" y="82" text-anchor="middle">分割</text>
                  <text x="698" y="74" text-anchor="middle">描述与</text><text x="698" y="92" text-anchor="middle">识别</text>
                </g>
                <g stroke="var(--ink)" stroke-width="1.3" marker-end="url(#a4)">
                  <line x1="108" y1="78" x2="120" y2="78"/><line x1="214" y1="78" x2="226" y2="78"/>
                  <line x1="320" y1="78" x2="332" y2="78"/><line x1="426" y1="78" x2="438" y2="78"/>
                  <line x1="532" y1="78" x2="544" y2="78"/><line x1="638" y1="78" x2="650" y2="78"/>
                </g>
                <defs><marker id="a4" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
                <text x="274" y="140" text-anchor="middle" font-size="12" fill="var(--ink-2)">第 2、3、6～9 讲覆盖前五环</text>
                <text x="645" y="140" text-anchor="middle" font-size="12" fill="var(--ink-2)">第 4 讲分割 · 第 5 讲特征提取</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-11 全站统一技术链：获取与表示 → 变换 → 增强 → 复原 → 编码 / 压缩 → 分割 → 描述与识别。</p>
            </figure>
            <p>技术链七环由本站这样覆盖：第 2 讲获取与表示，第 7 讲变换，第 3 讲空域增强与第 8 讲频域增强同属「增强」环，第 9 讲复原，第 6 讲编码 / 压缩；第 4 讲覆盖「分割」环，第 5 讲的 LBP、HOG、Haar 等特征提取对应「描述」环；最后的「识别」（模式分类）仍留待后续课程。</p>
            <p class="src-ai">对照教材原课件 p32 的四部分结构：第一部分「数字图像处理基础」包括概述、数字图像基础、彩色图像；第二部分「数字图像运算」包括图像基本运算、滤波运算、图像复原、数学形态学处理；第三部分「数字图像分析」包括图像分割、图像表示、图像模式分类；第四部分「综合案例」包括答题卡识别、基于图像分割的车牌识别、基于深度学习的车牌识别。其中综合案例章是跨多个环节的端到端应用，归入高层与综合理解；本站第 4 讲已覆盖图像分割、第 5 讲覆盖特征提取（描述），数学形态学、彩色图像处理、模式分类与综合案例尚未单独设讲，这部分章节只作定位参考。</p>

            <h3>1.4.2 典型应用领域</h3>
            <p>数字图像处理几乎覆盖所有需要「看」的行业。课件按场景列举了下面这些方向，读的时候可以留意它们分别用到了链条上的哪几环。</p>
            <p><strong>工业与制造</strong>：工业机器人代替人进行作业，印刷电路板的零件与焊点检测，需要图像采集、缺陷增强与目标识别配合。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/app-industrial-inspection.jpg" alt="工业机器人与印刷电路板焊点检测应用" loading="lazy">
              <p class="fig-cap">图 1-12 工业应用：机器人作业与印刷电路板零件、焊点检测（原课件《第01讲 第1章 绪论》第 23 页）。</p>
            </figure>
            <p><strong>日常消费</strong>：手机拍摄、视频通话、电子游戏背后都有图像采集、压缩与显示环节；课件这一页只列场景名称，未配示例图。</p>
            <p><strong>安防、军事与生物特征识别</strong>：交通监控对画面做实时采集与目标跟踪；军事方向用于目标跟踪与定位；生物特征识别包括指纹、人脸、虹膜、掌纹等。这一组大多由中层分析（分割、特征提取）与高层理解（识别判断）配合完成。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/app-security-biometric.jpg" alt="交通监控、军事目标跟踪定位与指纹人脸虹膜等生物特征识别示例" loading="lazy">
              <p class="fig-cap">图 1-13 安防与生物特征应用：交通监控、军事目标跟踪定位、指纹 / 人脸 / 虹膜 / 掌纹等生物特征识别（原课件《第01讲 第1章 绪论》第 25 页，局部）。</p>
            </figure>
            <p><strong>医学影像与热红外</strong>：超声图像、CT 图像用于观察肉眼不易分辨的内部结构；热红外图像按温度分布成像，用于测温与人员筛查。这类画面的成像机制各有不同，但都要经过采集、增强与判读。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/app-medical-thermal.jpg" alt="超声图像、CT 图像与热红外图像示例" loading="lazy">
              <p class="fig-cap">图 1-14 医学与红外应用：超声图像、CT 断层切片与热红外测温成像（原课件《第01讲 第1章 绪论》第 26 页，局部）。</p>
            </figure>
            <p><strong>天文与遥感</strong>：星云图像、遥感影像中的土楼检测，结合无人机倾斜摄影进一步完成三维建模。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/app-remote-sensing-tulou.jpg" alt="遥感影像土楼检测、无人机倾斜摄影与三维建模" loading="lazy">
              <p class="fig-cap">图 1-15 遥感与建模应用：遥感影像土楼检测、无人机倾斜摄影到土楼三维建模（原课件《第01讲 第1章 绪论》第 27 页）。</p>
            </figure>
            <p><strong>课件示例（课件 p28–30）：仙女座星系照片的处理流水线。</strong>课件用一组天文摄影照片，演示一幅暗弱场景从原始数据到成品图像经过的三个步骤，正好对应获取、叠加与增强表示环节。</p>
            <p class="src-ai"><strong>步骤 1（p28）：单张曝光的 RAW 原始数据。</strong>单张曝光 5 分钟，得到未处理过的 RAW 格式照片；画面整体偏暗，星系结构与周围恒星的细节都不易分辨。RAW 数据保留了传感器记录的线性亮度，没有经过相机内部的后期渲染。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/galaxy-raw.jpg" alt="单张曝光五分钟的仙女座原始 RAW 数据" loading="lazy">
              <p class="fig-cap">图 1-16 未处理的原始数据：单张曝光 5 分钟的 RAW 照片，画面整体偏暗、细节不易分辨（原课件《第01讲 第1章 绪论》第 28 页）。</p>
            </figure>
            <p class="src-ai"><strong>步骤 2（p29）：12 张叠加的 16 位线性照片。</strong>把 12 张同机位照片叠加到一起，叠加结果是 16 位的线性照片；多帧叠加可以平均掉随机噪声、提高信噪比，但受显示原理所限，这种线性图片直接在普通显示器上看几乎是黑色的，细节并没有自动展开。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/galaxy-stacked-linear.jpg" alt="12 张叠加后的 16 位线性照片，直接显示接近黑色" loading="lazy">
              <p class="fig-cap">图 1-17 叠加后的 16 位线性照片：12 张叠加抑制了随机噪声，但线性亮度直接显示接近黑色，细节尚未展开（原课件《第01讲 第1章 绪论》第 29 页，局部）。</p>
            </figure>
            <p class="src-ai"><strong>步骤 3（p30）：灰度拉伸后的成品。</strong>用软件对这张线性图片做灰度拉伸，把暗部亮度范围展开到显示器可显示的层次上，星系悬臂、恒星与伴星系才显现出来，得到最终色彩丰富的仙女座星系图像。整个流水线串联了多帧叠加、灰度拉伸与显示校正，是增强与表示环节在真实场景中的综合体现。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch1/galaxy-processed.jpg" alt="叠加拉伸处理后的仙女座星系彩色图像" loading="lazy">
              <p class="fig-cap">图 1-18 叠加与拉伸处理后的最终图像：星系结构、恒星与伴星系显现出来（原课件《第01讲 第1章 绪论》第 30 页）。</p>
            </figure>
            <p>此外，广告创意、影视特效与画面修复也是图像处理的常见出口。这些应用的共同点是：先解决成像质量与表示问题，再谈分析和理解。</p>
            <p class="src-ai">这里先区分两类改善质量的任务：<strong>增强</strong>以主观观感为目标，例如拉开对比度、突出边缘，不同人评价可能不同；<strong>复原</strong>以退化模型为依据，尽量找回被模糊或噪声破坏的原始信号；在能获得参考图（仿真实验或标准测试图）时可以用误差等客观指标衡量，实际观测场景往往没有真值，只能结合模型与主观判断。这一区别在第 4、5 讲会反复出现，绪论阶段先建立印象即可。</p>

            <h3>1.4.3 常用处理平台</h3>
            <p>课件介绍了三类常见的图像处理平台，后续动手练习可以据此选择：</p>
            <ul>
              <li><strong>MATLAB</strong>：MathWorks 公司开发的工程教学计算软件，用于算法开发、数据可视化、数据分析与数值计算，适合课堂上快速验证算法；</li>
              <li><strong>OpenCV</strong>：基于 Apache 2.0 许可开源发行的跨平台计算机视觉和机器学习软件库，可运行在 Linux、Windows、Android 和 Mac OS 等操作系统上；</li>
              <li><strong>HALCON</strong>：德国 MVTec 公司开发的一套完善、标准的机器视觉算法包，拥有应用广泛的机器视觉集成开发环境，偏工业视觉方向。</li>
            </ul>
          `,
        },
      ],
    },
    {
      id: 'sec-dip1-roadmap',
      heading: '1.5 课程路线与资料说明',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>1.5.1 九讲路线</h3>
            <p>本站把现有资料按严格顺序重排为九讲：第 1 讲是绪论，回答「图像是什么、处理指什么、为什么处理」；第 2 讲图像与视觉基础解决「如何获取与表示」；第 3～5 讲按 158 页附件《第二章 图像的基础知识.pdf》的原章次，依次讲第 3 章空域增强技术、第 4 章图像分割、第 5 章图像特征提取；第 6 讲对应《第6章 图像压缩》，讲编码与压缩；第 7～9 讲依次讲《数字图像处理及应用》第七章二维傅里叶变换、第八章频域图像增强、第九章图像复原，讲号与原章号 1→9 完全对齐。学习时建议先抓住整体框架，再回到每一讲的公式与例子。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 320" role="img" aria-label="九讲课程路线：绪论、获取与表示、空域增强、图像分割、特征提取、编码压缩、变换、频域增强、复原">
                <g font-size="12" fill="var(--ink)">
                  <rect x="115" y="30" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="305" y="30" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="495" y="30" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="495" y="128" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="305" y="128" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="115" y="128" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="115" y="226" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="305" y="226" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <rect x="495" y="226" width="150" height="56" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="190" y="53" text-anchor="middle">第 1 讲 · 绪论</text>
                  <text x="190" y="71" text-anchor="middle" font-size="11" fill="var(--ink-2)">概念与地图</text>
                  <text x="380" y="53" text-anchor="middle">第 2 讲 · 获取与表示</text>
                  <text x="380" y="71" text-anchor="middle" font-size="11" fill="var(--ink-2)">采样量化、颜色基础</text>
                  <text x="570" y="53" text-anchor="middle">第 3 讲 · 空域增强</text>
                  <text x="570" y="71" text-anchor="middle" font-size="11" fill="var(--ink-2)">直方图与空间滤波</text>
                  <text x="570" y="151" text-anchor="middle">第 4 讲 · 图像分割</text>
                  <text x="570" y="169" text-anchor="middle" font-size="11" fill="var(--ink-2)">阈值、边缘、区域</text>
                  <text x="380" y="151" text-anchor="middle">第 5 讲 · 特征提取</text>
                  <text x="380" y="169" text-anchor="middle" font-size="11" fill="var(--ink-2)">LBP、HOG、Haar</text>
                  <text x="190" y="151" text-anchor="middle">第 6 讲 · 编码 / 压缩</text>
                  <text x="190" y="169" text-anchor="middle" font-size="11" fill="var(--ink-2)">存储与传输</text>
                  <text x="190" y="249" text-anchor="middle">第 7 讲 · 变换</text>
                  <text x="190" y="267" text-anchor="middle" font-size="11" fill="var(--ink-2)">傅里叶变换与 DCT</text>
                  <text x="380" y="249" text-anchor="middle">第 8 讲 · 频域增强</text>
                  <text x="380" y="267" text-anchor="middle" font-size="11" fill="var(--ink-2)">频谱域滤波</text>
                  <text x="570" y="249" text-anchor="middle">第 9 讲 · 复原</text>
                  <text x="570" y="267" text-anchor="middle" font-size="11" fill="var(--ink-2)">退化模型去模糊去噪</text>
                </g>
                <g stroke="var(--ink)" stroke-width="1.3" marker-end="url(#a5)">
                  <line x1="265" y1="58" x2="303" y2="58"/><line x1="455" y1="58" x2="493" y2="58"/>
                  <line x1="570" y1="86" x2="570" y2="126"/>
                  <line x1="495" y1="156" x2="457" y2="156"/><line x1="305" y1="156" x2="267" y2="156"/>
                  <line x1="190" y1="184" x2="190" y2="224"/>
                  <line x1="265" y1="254" x2="303" y2="254"/><line x1="455" y1="254" x2="493" y2="254"/>
                </g>
                <defs><marker id="a5" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
                <text x="380" y="304" text-anchor="middle" font-size="11" fill="var(--ink-2)">第 3～5 讲对应 158 页附件第 3～5 章（p22–158）；「识别」一环留待后续课程</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-19 本站九讲与技术链各环节的对应关系（依课件原理重绘）。</p>
            </figure>

            <p class="src-ai">各讲的内容可以先做如下预习定位：</p>
            <div class="src-block src-ai">
            <ul>
              <li><strong>第 2 讲 图像与视觉基础</strong>：人眼视觉特性、采样与量化、像素与邻域、颜色表示；</li>
              <li><strong>第 3 讲 空域增强技术</strong>：直接灰度映射、直方图均衡化与规定化、空间平滑与锐化、局部增强；</li>
              <li><strong>第 4 讲 图像分割</strong>：阈值分割（含 Otsu）、边缘检测算子（梯度、LOG 等）、区域与图论方法、水平集与 CV/LCV 模型；</li>
              <li><strong>第 5 讲 图像特征提取</strong>：LBP 局部二进制模式、HOG 方向梯度直方图、Haar 类特征；</li>
              <li><strong>第 6 讲 编码 / 压缩</strong>：减少表示图像所需的数据量，便于存储与传输，含 DCT 变换编码与 JPEG；</li>
              <li><strong>第 7 讲 二维傅里叶变换</strong>：傅里叶变换、频谱与性质、FFT，为频域处理打基础；</li>
              <li><strong>第 8 讲 频域图像增强</strong>：在频域用低通、高通滤波器改善对比度、突出感兴趣信息、抑制噪声；</li>
              <li><strong>第 9 讲 图像复原</strong>：按退化模型去模糊、去噪声，尽量恢复原始画面。</li>
            </ul>
            </div>
            <p>需要提醒的是：本站讲次按原章号 1→9 对齐，但原始课件的附件名与内页编号偶有不一致（见下节），对照阅读时既要看讲次/章号，也要以技术环节（获取、变换、增强、复原、压缩、分割、特征提取等）为准。课件中原有的「第 3 章变换、第 4 章增强、第 5 章编码」之类提法，对应到本站九讲时，按上面的技术链重新定位。对照两份材料时，若章名相近但内容不同，可以先看该页讨论的是像素画面、数据符号还是语义结论，再判断它属于链条上的哪一环、层次上的哪一层。</p>

            <h3>1.5.2 资料与编号说明</h3>
            <p>本讲课件对应教材为杨帆《数字图像处理与分析》（第三版），绪论部分约 2 学时。阅读原始课件时，有几处资料编号需要如实说明，避免对照时产生困惑：</p>
            <ul>
              <li><strong>压缩附件的章号冲突</strong>：第 6 讲所用附件文件名与页脚题名为《第 6 章 图像压缩》，封面与目录却编号为第 7 章，内页小节写作 7.1～7.5。本站按附件名《第6章 图像压缩》把该专题放在第 6 讲，与文件名一致；阅读原件时以实际小节内容为准即可。</li>
              <li><strong>基础附件的章节范围</strong>：158 页附件《第二章 图像的基础知识.pdf》实际包含第 2～5 章：前 21 页（p1–21）为第 2 章基础，并入第 2 讲；p22–81 为第 3 章空域增强技术，整章编为第 3 讲；p82–140 为第 4 章图像分割，整章编为第 4 讲；p141–158 为第 5 章图像特征提取，整章编为第 5 讲。本站九讲已完整覆盖该附件的第 2～5 章。</li>
              <li><strong>附件页形式</strong>：附件页仅提供资料下载，不设置在线预览。</li>
            </ul>
            <p>本站九讲精讲覆盖 158 页附件的全部四章内容（图像基础、空域增强、图像分割、特征提取）；数学形态学、彩色图像处理、模式分类与识别等方向尚未单独设讲，在本讲只作概念定位，后续课程或自学材料中再展开。</p>

            <h3>1.5.3 学习建议</h3>
            <p class="src-ai">第 1 章回答的是「图像是什么、处理指什么、为什么处理」，本章概念是后续全部内容共同的语言基础。开始后续各讲之前，先在脑子里画出那条技术链和三个层次的框架，遇到具体算法时再把它放回链条上的对应位置；公式与算例回到课件和讲义逐步核对，比孤立记忆定义更有效。</p>
            <p>课件原始安排中，第 3～5 章（空域增强、图像分割、特征提取）、第 6 章（图像压缩）与第七、八、九章（变换、频域增强、复原）各自成章；本站严格按原章号 1→9 对齐为九讲：第 1、2 讲对应第 01、02 讲课件，第 3～5 讲对应 158 页附件的第 3～5 章，第 6 讲对应《第6章 图像压缩》，第 7～9 讲依次对应《数字图像处理及应用》第七章、第八章、第九章。阅读附件时若发现小节编号与章名对不上（例如压缩附件内页写 7.1～7.5），属于附件原件编号不统一，按本节说明对照即可，不必强行对齐内页小节号。附件页仅提供下载，不设在线预览，复习时可先在讲义中定位概念，再回到附件查阅公式与原图。</p>
            <p class="src-ai">如果希望在绪论阶段就动手，可以先做一件低成本的准备工作：打开一张手机照片，查看它的分辨率、位深与文件大小，估算未压缩时的原始数据量；再想一想，从镜头感光到屏幕显示，中间哪些环节已经由相机自动完成，哪些问题（去噪、增强、压缩等）正是后续各讲要处理的对象。带着这张实际照片进入后续课程，抽象概念会更容易落地。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-dip1-summary',
      heading: '1.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>1.6.1 本讲要点</h3>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>图像是客观景物在二维平面上的可视再现；数字图像是由有限位数的像素阵列表示的图像，分位图与矢量图两类。</li>
              <li>数字化的两步是采样与量化：采样决定网格疏密，量化决定灰度层次，二者共同决定图像质量上限。</li>
              <li>图像工程分为低层图像处理、中层图像分析、高层图像理解；输出形态是初步线索，但不能当作绝对判据。</li>
              <li>处理系统由获取、存储、处理、显示、通信五个环节组成；数据量大、相关性强、评价主观、阵列运算可并行是其主要特点。</li>
              <li>研究内容沿「获取与表示 → 变换 → 增强 → 复原 → 编码 / 压缩 → 分割 → 描述与识别」展开，本站九讲覆盖前五环、分割与描述（特征提取），识别只作概念定位。</li>
            </ul></div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 240" role="img" aria-label="本讲知识地图：概念、层次、系统、内容与路线五个分支">
                <circle cx="380" cy="120" r="46" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                <text x="380" y="116" text-anchor="middle" font-size="13" fill="var(--ink)">数字图像</text>
                <text x="380" y="134" text-anchor="middle" font-size="13" fill="var(--ink)">处理绪论</text>
                <g font-size="12" fill="var(--ink)">
                  <rect x="40" y="30" width="150" height="44" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <rect x="570" y="30" width="150" height="44" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <rect x="40" y="166" width="150" height="44" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <rect x="570" y="166" width="150" height="44" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <rect x="305" y="196" width="150" height="34" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="115" y="56" text-anchor="middle">概念：图像 / 数字图像</text>
                  <text x="645" y="56" text-anchor="middle">层次：处理 / 分析 / 理解</text>
                  <text x="115" y="192" text-anchor="middle">系统：获取到通信五环节</text>
                  <text x="645" y="192" text-anchor="middle">内容：技术链七环节</text>
                  <text x="380" y="217" text-anchor="middle">路线：九讲覆盖前六环与特征提取</text>
                </g>
                <g stroke="var(--ink-2)" stroke-width="1.2">
                  <line x1="340" y1="96" x2="190" y2="60"/><line x1="420" y1="96" x2="570" y2="60"/>
                  <line x1="340" y1="144" x2="190" y2="180"/><line x1="420" y1="144" x2="570" y2="180"/>
                  <line x1="380" y1="166" x2="380" y2="196"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-20 本讲知识地图：五个分支分别对应概念、层次、系统、研究内容与课程路线。</p>
            </figure>

            <h3>1.6.2 自测与思考题（附参考答案）</h3>
            <ol>
              <li><strong>判断与辨析</strong>：下面两组说法是否正确？位图放大一定会丢失细节；矢量图可以无损缩放，因此适合记录照片。</li>
              <li><strong>层次归属</strong>：「对一张照片做去噪平滑」「测量视野中细胞的面积」「根据监控画面判断场景中是否下雨」，分别属于图像工程的哪一个层次？</li>
              <li><strong>系统组成</strong>：写出数字图像处理系统的五个环节，并为每个环节各举一个典型设备或技术。</li>
              <li><strong>技术链对应</strong>：按顺序写出统一技术链的七个环节，并说明本站第 2～9 讲分别覆盖哪一环。</li>
            </ol>
            <div class="src-block src-ai">
            <p><strong>参考答案 1</strong>：第一句不准确。位图放大到超过原始网格时只是把像素格铺开，不会增加真实细节，但并非每次放大都丢失信息，整数倍邻近放大只是观感变粗。第二句也不正确：矢量图缩放不失真，靠几何要素重新绘制，但难以表现照片式的细腻纹理，不适合直接记录照片。</p>
            <p><strong>参考答案 2</strong>：去噪平滑属于低层图像处理（图像进、图像出）；测量细胞面积属于中层图像分析（输出长度、面积等数据）；判断场景是否下雨属于高层图像理解（输出语义判断）。</p>
            <p><strong>参考答案 3</strong>：获取（相机、扫描仪、CMOS / CCD 传感器）、存储（磁盘、SSD、图像数据库）、处理（CPU / GPU、DSP、专用硬件）、显示（显示器、打印机）、通信（网络、压缩与传输协议）。</p>
            <p><strong>参考答案 4</strong>：技术链依次为获取与表示、变换、增强、复原、编码 / 压缩、分割、描述与识别。第 2 讲获取与表示，第 7 讲变换，第 3 讲空域增强与第 8 讲频域增强同属「增强」环，第 9 讲复原，第 6 讲编码 / 压缩，第 4 讲分割，第 5 讲的 LBP、HOG、Haar 特征提取对应「描述」环；最后的「识别」（模式分类）未单独设讲。</p>
            </div>

            <h3>1.6.3 延伸阅读与动手练习</h3>
            <ul>
              <li>延伸阅读：维基百科 Digital Image Processing 词条，梳理图像处理的基本范畴与典型问题，建立整体认识：<a href="https://en.wikipedia.org/wiki/Digital_image_processing">en.wikipedia.org/wiki/Digital_image_processing</a>。</li>
              <li>动手练习：在 scikit-image 的示例库中浏览图像增强、滤波与复原类例程，对照本讲技术链给每个示例归类：<a href="https://scikit-image.org/docs/stable/auto_examples/index.html">scikit-image.org/docs/stable/auto_examples</a>。</li>
              <li>概念预习：查阅 JPEG 词条，想一想彩色照片为什么能被压到很小，为第 6 讲的编码 / 压缩环节做准备：<a href="https://en.wikipedia.org/wiki/JPEG">en.wikipedia.org/wiki/JPEG</a>。</li>
            </ul>
            <p class="src-ai">本讲不要求记忆具体算法，但要能把后面出现的每个新方法放回技术链与三层次中的对应位置：凡是输入输出都是像素画面的，先归到低层；凡是提取数值、目标或符号的，归到中层；凡是给出语义结论的，归到高层。带着这张地图进入第 2 讲，会更容易理解采样、量化与颜色表示在整条链条上的位置。</p>
            <p class="src-ai">动手练习建议：任选一张自己拍的照片，记录它的分辨率、位深和文件大小，估算未压缩时的原始数据量，再对照技术链说出哪些环节已经由相机自动完成（采集、压缩、显示），哪些环节需要后续算法进一步处理。做完后可以回到本讲对照表，检查自己对模拟与数字、位图与矢量、低层与中层高层这几组概念的理解是否一致。</p>
            <p>下一讲进入第 2 章：人眼如何观察景物，图像又如何被采样、量化并用颜色表示。如果上述自测题能够顺利回答，就可以继续学习第 2 讲。</p>
          `,
        },
      ],
    },
  ],
};

export default ch1;
