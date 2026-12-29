/* 第 6 讲 图像压缩 —— 依据「第6章 图像压缩」整理 */
import { DIP_FIG } from './figures';
import type { GenChapter } from '../types';

const ch6: GenChapter = {
  id: 'deck6',
  no: '第6讲',
  title: '图像压缩',
  subtitle: '冗余与压缩原理 · 无损编码 · DPCM · DCT · JPEG 混合编码',
  lede:
    '<div class="callout tip"><p class="callout-h">本讲依据的课件</p><p>本讲内容依据《第6章 图像压缩》（105 页）第 1–105 页（原件封面与目录编号为第 7 章、内页小节写 7.1–7.5，编号不统一；本站按附件名《第6章 图像压缩》与第 6 讲对齐）。带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块和插图是本站补充，不来自课件；课件原位图均在图注标出原页码。</p></div><p>图像压缩的目标是用更少的数据表示同样的视觉信息。它的依据有两条：图像内部存在大量相关性（像素间冗余），人眼对某些细节并不敏感（心理视觉冗余）。本讲先算清数据量，再区分无损与有损、编码冗余与像素间冗余，依次讲解 RLE、Huffman、算术编码、LZW、预测编码、变换编码，最后把 JPEG 混合流水线与常见图像/视频标准串成一条完整线索。理解「压缩比、保真度、复杂度」三者的取舍，比记住某个算法更重要。</p>',
  toc: [
    { id: 'sec-dip6-need', text: '6.1 压缩的必要性', level: 2 },
    { id: 'sec-dip6-redundancy', text: '6.2 冗余与压缩原理', level: 2 },
    { id: 'sec-dip6-lossless', text: '6.3 无损编码', level: 2 },
    { id: 'sec-dip6-predict', text: '6.4 预测编码', level: 2 },
    { id: 'sec-dip6-transform', text: '6.5 变换编码', level: 2 },
    { id: 'sec-dip6-jpeg', text: '6.6 混合编码与 JPEG', level: 2 },
    { id: 'sec-dip6-summary', text: '6.7 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip6-need',
      heading: '6.1 压缩的必要性',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原课件；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件……第 N 页」出处。</p></div>
            <p>数字图像的特点是<strong>数据量大、信息量大</strong>。随着采集设备分辨率不断提高，照片、遥感影像、医学切片、监控视频的数量急速增长，这给存储介质、传输带宽和处理速度都带来了压力。如果不采取措施，原始数据量可能超出计算机的存储与处理能力，在现有信道上也难以满足实时或准实时传输的需求。所谓<strong>图像压缩</strong>，就是在保留必要视觉信息的前提下，减少表示图像所需的数据量，便于存储、处理和传输。</p>
            <p>一个完整的压缩系统由两部分组成：<strong>编码器</strong>在存储、处理或传输之前对图像信息进行压缩和编码；<strong>解码器</strong>在接收端对压缩数据进行解压缩和解码，还原原图像或其近似图像。压缩编码与解压解码也常分别称为图像编码与图像解码。针对不同应用目的，会选用不同的压缩方法：医学影像往往要求完全还原，社交平台照片可以接受较高压缩比，视频会议则更看重编码延迟。</p>
            <h3>6.1.1 一个数据量算例：1080i/50Hz 视频</h3>
            <p>先把「不压缩到底有多大」算清楚。以数字高清视频 <strong>1080i/50Hz</strong> 为例：空间分辨率为 1920×1080，每个像素含 3 个分量（常见为 Y、Cb、Cr）。需要注意，<strong>1080i 是隔行扫描</strong>：50Hz 表示每秒传送 50 场（field），每两场构成一个完整帧，因此每秒只有 <strong>25 个完整帧</strong>，而不是 50 个完整帧。</p>
            <div class="src-block src-ai">
              <p>按正确口径逐步计算（每分量 8 bit）：</p>
              <ul>
                <li>每秒采样数：1920 × 1080 × 25 帧/s × 3 分量 = <strong>155,520,000</strong> 个采样/s；</li>
                <li>每秒比特数：155,520,000 × 8 = 1,244,160,000 bit/s，即 <strong>1244.16 Mb/s</strong>；换算成字节为 <strong>155.52 MB/s</strong>（按 SI 十进制：1 MB = 10<sup>6</sup> 字节）；</li>
                <li>一小时数据量：155.52 MB/s × 3600 s = <strong>559.872 GB</strong>；换算成二进制 GiB 约为 <strong>521.42 GiB</strong>。</li>
              </ul>
              <p>如果题目明确假设「每秒 50 个完整帧」（相当于 1080p50 逐行扫描），则每秒采样为 311,040,000 个，码率为 2488.32 Mb/s、311.04 MB/s，一小时约 1.119744 TB（SI）。两种口径不要混用，本讲全文统一使用 SI 十进制 GB/MB，需要二进制单位时单独标注 GiB/MiB。</p>
            </div>
            <p class="quiz-note src-ai">原课件第 2 页按「每秒 50 个完整帧」计算，得到 311,040,000 像素/秒、约 1043 GB/小时、297 MB/s = 2376 Mb/s 的结果。按 1080i/50Hz 的标准含义，隔行扫描下每秒为 25 个完整帧，正确结果如上；原课件的数字对应的是 1080p50 逐行扫描这一另设假设。</p>
            <p>这个量级说明：未压缩的数字视频无论存盘还是上网都过于昂贵。压缩带来的直接收益是降低存储成本、缩短传输时间、支持实时通信、让移动设备容纳更多图像与视频；代价则是计算复杂度、编码延迟，以及有损压缩带来的质量损失。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="一小时未压缩视频与常见压缩后数据量对比示意">
                <rect x="60" y="30" width="640" height="230" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="80" y="62" font-size="15" fill="var(--ink)">一小时 1080i/50 未压缩原始数据量（约 559.9 GB）</text>
                <rect x="80" y="78" width="560" height="34" fill="var(--deck-accent)" opacity="0.85"/>
                <text x="80" y="132" font-size="13" fill="var(--ink-2)">常见有损压缩（中等质量 JPEG 类，约 10～50 倍）后文件大幅缩小</text>
                <rect x="80" y="146" width="120" height="30" fill="var(--deck-accent)" opacity="0.55"/>
                <text x="220" y="166" font-size="13" fill="var(--ink-2)">无损压缩（PNG/LZW 类，约 2～3 倍）只能有限缩小</text>
                <rect x="80" y="186" width="40" height="22" fill="var(--deck-accent)" opacity="0.35"/>
                <line x1="80" y1="220" x2="640" y2="220" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="80" y="246" font-size="12" fill="var(--ink-2)">横向长度代表数据量；压缩比越高，剩余数据越少，但可接受的失真也越大</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-1 未压缩原始数据与常见压缩方式后的数据量量级对比（依课件原理重绘）。</p>
            </figure>
            <h3>6.1.2 评价压缩算法的四个角度</h3>
            <p>课件从四个方面评价压缩算法的好坏，工程上也常按这几项做取舍：</p>
            <ul>
              <li><strong>压缩比</strong>：原始数据量与压缩后数据量之比，越大越好；但无损压缩的压缩比受信息熵限制，不能无限增大；</li>
              <li><strong>失真程度</strong>：解压恢复时与原图的差别越小，压缩质量越好；有损压缩要在压缩比和失真之间折中；</li>
              <li><strong>算法复杂度与速度</strong>：算法越简单、编解码速度越快越好；</li>
              <li><strong>硬件可实现性</strong>：能采用专用硬件实现时，可以大大加快压缩速度，这在视频编码等实时场景中很关键。</li>
            </ul>
            <p>从应用场景看，遥感与医学影像存储关注长期归档的体积，网络传输关注单位时间码率，实时视频会议与监控还要关注编解码延迟。同一张照片在不同场景下的取舍并不相同：归档原图倾向无损或低失真，网页缩略图可以接受较高压缩比，视频流则需要在帧率、分辨率和质量之间动态分配比特。本讲后面的算法，本质上都是在这几个约束之间寻找折中。</p>
            <p>本讲与课程前后环节的联系是：第 2 讲解决了图像如何采样、量化与表示，第 3～5 讲完成了空间域增强、图像分割与特征提取；本讲在空间域处理与中层分析之后，讨论如何把已经表示好的图像数据量降下来，对应技术链「获取与表示 → 变换 → 增强 → 复原 → 编码/压缩」中的编码环节。第 7～9 讲再回到变换域主线：第 7 讲二维傅里叶变换、第 8 讲频域图像增强、第 9 讲图像复原。本讲的 DCT 变换编码与第 7 讲的 DFT 同属正交变换族，可对照学习。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip6-redundancy',
      heading: '6.2 冗余与压缩原理',
      blocks: [
        {
          type: 'html',
          html: `
            <p>数据是用来表示信息的载体，信息是数据中真正「有意义、事先未知」的部分。在表示同样信息时，如果使用了偏多的数据量，就存在<strong>数据冗余</strong>；压缩的本质，就是减少或消除这些冗余。从数学角度看，图像压缩是把原始图像转化为从统计角度看尽可能不相关的数据集。</p>
            <p>对数字图像进行压缩通常利用两个基本原理：一是<strong>数字图像的相关性</strong>——静态图像局部邻域内、视频相邻帧对应像素之间往往强相关，去掉这些相关就去掉了冗余度；二是<strong>人的视觉心理特征</strong>——人眼分辨率有限，对灰度和色彩的细微变化不敏感，有些信息相对于其他信息并不那么重要。</p>
            <h3>6.2.1 三种主要冗余</h3>
            <p>数字图像中的数据冗余主要有三类，消除其中一种或多种即可实现压缩：</p>
            <table class="tbl">
              <thead><tr><th>冗余类型</th><th>来源与直观含义</th><th>典型消除方法</th></tr></thead>
              <tbody>
                <tr><td>编码冗余</td><td>灰度级（符号）出现概率不同，却用了等长或偏长的码表示，符号中夹带了多余比特</td><td>Huffman 编码、算术编码等变长统计编码</td></tr>
                <tr><td>像素间冗余（空间/时间冗余）</td><td>相邻像素、相邻帧之间结构与几何关系强相关，单个像素携带的新信息较少，其值可由邻居预测</td><td>预测编码、变换编码、行程编码、帧间预测</td></tr>
                <tr><td>心理视觉冗余</td><td>人眼对亮度/色度细节、高频纹理、某些颜色变化不敏感，去掉后视觉质量无明显下降</td><td>量化、色度抽样、有损压缩</td></tr>
              </tbody>
            </table>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="三类冗余及其消除方法示意">
                <line x1="120" y1="50" x2="120" y2="250" stroke="var(--ink-2)" stroke-width="1.4"/>
                <text x="40" y="56" font-size="14" fill="var(--ink)">编码冗余</text>
                <text x="40" y="86" font-size="12" fill="var(--ink-2)">概率不等的符号</text>
                <text x="200" y="56" font-size="13" fill="var(--deck-accent)">变长码：高频短码、低频长码</text>
                <text x="40" y="146" font-size="14" fill="var(--ink)">像素间冗余</text>
                <text x="40" y="176" font-size="12" fill="var(--ink-2)">邻居强相关</text>
                <text x="200" y="146" font-size="13" fill="var(--deck-accent)">预测 / 变换 / 行程编码</text>
                <text x="40" y="236" font-size="14" fill="var(--ink)">心理视觉冗余</text>
                <text x="40" y="266" font-size="12" fill="var(--ink-2)">人眼不敏感</text>
                <text x="200" y="236" font-size="13" fill="var(--deck-accent)">量化 / 色度抽样（有损）</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-2 三类冗余的来源与对应消除方法（依课件原理重绘）。</p>
            </figure>
            <h3>6.2.2 无损压缩与有损压缩</h3>
            <p>压缩一般分为两类：<strong>无损压缩</strong>在压缩和解压缩过程中没有信息损失，解码后可完全恢复原图；<strong>有损压缩</strong>能取得较高压缩率，但解压后不能完全恢复原图，得到的是近似值。也有技术可按需要选择做无损或有损。课件给出的压缩编码分类如下：无损侧包括 Huffman、算术编码、LZW、行程编码和无损预测编码；有损侧包括变换编码（K-L、Walsh-Hadamard、DCT、DFT、小波等）和有损预测编码。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/compression-methods-classification.png" alt="图像压缩编码按无损与有损的分类树" loading="lazy">
              <p class="fig-cap">图 6-3 图像压缩编码的分类：无损压缩消除编码冗余与像素间冗余，有损压缩在此基础上再利用心理视觉冗余（原课件《第6章 图像压缩》第 16 页）。</p>
            </figure>
            <p>需要强调：<strong>心理视觉冗余的消除是不可逆的</strong>。它是从一个较宽的输入集合到有限个输出值集合的映射，去掉这部分信息会造成一定量信息丢失，属于有损压缩；而编码冗余、像素间冗余在不量化的前提下可以无损去除。无损压缩的理论极限由信源信息熵决定，有损压缩的极限则由率失真关系决定。</p>
            <h3>6.2.3 保真度准则</h3>
            <p>为衡量压缩过程中的信息损失程度，需要用评价准则把失真限制在允许范围内。保真度准则分为客观与主观两类。<strong>客观保真度准则</strong>把损失信息量表示为原始图像与还原图像之间某个确定函数，不受观察者主观影响；以两幅图像的差值为基础，最常用的有均方根误差、均方根信噪比和峰值信噪比。</p>
            <div class="src-block src-ai">
              <p>设原始图像为 f(x,y)，还原图像为 g(x,y)，大小均为 M×N，误差 e(x,y)=g(x,y)−f(x,y)。常用指标：</p>
              <ul>
                <li>均方根误差 RMSE：MSE = (1/MN) ΣΣ e²(x,y)，RMSE = √MSE；</li>
                <li>均方根信噪比：SNR = √[ΣΣ g²(x,y) / ΣΣ e²(x,y)]；归一化后常用分贝表示 SNR = 10·lg[ΣΣ(g−f̄)² / ΣΣ e²]；</li>
                <li>峰值信噪比：PSNR = 10·lg[ L² / MSE ]，对 256 级灰度图峰值 L=255。MSE 越小，PSNR 越大，失真越小。</li>
              </ul>
              <p>手算小例：若某 8×8 块共 64 个像素，误差平方和为 256，则 MSE=256/64=4，RMSE=2；对 L=255，PSNR=10·lg(255²/4) ≈ 42.1 dB。</p>
            </div>
            <p>客观准则只是统计平均意义下的度量，对细节变化反映有限：客观指标相同的图像，人眼看起来可能差别很大。因此当还原图像主要供人观看时，还要用<strong>主观保真度准则</strong>：让一组观察者（通常不少于 20 人）对照原图与还原图打分，再把评价统计平均。课件表 7-1 给出一种六级绝对评价尺度：</p>
            <table class="tbl">
              <thead><tr><th>评分</th><th>评价等级</th><th>说明</th></tr></thead>
              <tbody>
                <tr><td>1</td><td>极好</td><td>具有极高品质的图像，和希望的一样好</td></tr>
                <tr><td>2</td><td>好</td><td>高品质图像，感觉良好、观看舒服，有干扰但不影响观看</td></tr>
                <tr><td>3</td><td>过得去</td><td>具有可接受的品质，有干扰但不太影响观看</td></tr>
                <tr><td>4</td><td>勉强可以</td><td>品质不良，希望得到改进，干扰有些妨碍观看</td></tr>
                <tr><td>5</td><td>差</td><td>非常不好的图像，几乎无法观看，有明显妨碍观看的干扰</td></tr>
                <tr><td>6</td><td>不可用</td><td>差到无法观看，不能使用</td></tr>
              </tbody>
            </table>
            <p>也可以把原图与还原图逐个对照打分，用 {−3,−2,−1,0,1,2,3} 对应主观评价「很差、较差、稍差、相同、稍好、较好、很好」。</p>
            <h3>6.2.4 信息熵、平均码长、编码效率与压缩比</h3>
            <p>信息量描述事件包含的未知程度：随机事件 x 出现概率为 p(x) 时，自信息量 I(x)=−log₂ p(x)，单位为比特（bit，对数底为 2）。概率为 1 的事件不提供信息，信息量为 0。</p>
            <div class="src-block src-ai">
              <p>离散信源 X={x₁,…,xₙ}，对应概率 {p(x₁),…,p(xₙ)}，信源<strong>信息熵</strong>为各符号信息量按概率加权：</p>
              <div class="formula">H = − Σ<sub>i=1</sub><sup>n</sup> p(xᵢ) · log₂ p(xᵢ) （bit/符号）</div>
              <p>在数字图像中，x 对应灰度级，p(x) 对应该灰度级出现概率；熵表示图像各灰度级的平均比特数。若第 i 个码字长度为 lᵢ，<strong>平均编码长度</strong> R = Σ p(xᵢ) lᵢ；<strong>编码效率</strong> η = H/R；效率不足 100% 时，冗余度 ε=(1−η)×100%。<strong>压缩比</strong> C = b₁/b₂，其中 b₁、b₂ 分别为编码前后每个元素的平均码长；压缩比越大，算法性能越高。</p>
            </div>
            <p>常见误区是把「压缩比越高越好」绝对化：压缩比超过一定范围后失真会迅速增大；医学、遥感、证据类图像的失真可能改变判读结论。选择压缩方法前，应先明确图像用途和可接受的失真范围。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip6-lossless',
      heading: '6.3 无损编码',
      blocks: [
        {
          type: 'html',
          html: `
            <p>基本的无损编码属于<strong>统计编码</strong>：在信源符号与码字之间建立明确的一一对应关系，保证解码时能准确再现原信号，同时让平均码长（码率）尽量小。目前图像编码国际标准中常用的统计编码有 Huffman 编码、算术编码、行程编码和 LZW 编码。它们都不引入新的像素值，适合文本、图标、医学原始数据和法律证据；自然图像上的无损压缩比通常有限（约 2～3 倍），要获得更高压缩比必须进入有损领域。</p>
            <h3>6.3.1 行程编码（RLE）</h3>
            <p>行程编码又称游程编码，只存储一个像素值以及具有相同值的像素数目，即「值 + 重复次数」。它利用同一行上像素的相关性，对灰度等级不多、成片连续同色的图像（图标、线条图、扫描文档）效率很高。行程编码分定长与变长两种：定长编码表示行程长度的二进制位数固定；变长编码对不同范围的长度使用不同位数，还需标志位说明所用位数。码流结构一般由<strong>行程标志、行程长度、重复字符</strong>三部分组成；最基本的是逐行扫描的一维行程编码，二维行程编码还能消除不同行之间的相关性。</p>
            <div class="src-block src-ai">
              <p><strong>课件例题（原课件第 56–57 页）：</strong>图像中某一行像素的灰度值为 (50,50,50,50,50, 250,250,250,250, 0,0,0,0,0,0,0,0, 87,87,87,87,87, 96,96, 87,87,87,87)，共 28 个像素。请对该行做一维行程编码，并计算压缩比。</p>
              <p>第一步逐段扫描，把同值连续像素归并为「灰度值—行程长度」偶对，如表 7-3：</p>
              <table class="tbl">
                <thead><tr><th>序号</th><th>灰度值</th><th>行程长度</th><th>灰度偶对</th></tr></thead>
                <tbody>
                  <tr><td>1</td><td>50</td><td>5</td><td>(50, 5)</td></tr>
                  <tr><td>2</td><td>250</td><td>4</td><td>(250, 4)</td></tr>
                  <tr><td>3</td><td>0</td><td>8</td><td>(0, 8)</td></tr>
                  <tr><td>4</td><td>87</td><td>5</td><td>(87, 5)</td></tr>
                  <tr><td>5</td><td>96</td><td>2</td><td>(96, 2)</td></tr>
                  <tr><td>6</td><td>87</td><td>4</td><td>(87, 4)</td></tr>
                </tbody>
              </table>
              <p>第二步确定编码位数：行程长度最大值为 8，若长度用 3 位二进制表示，只能表示 0～7，因此长度 8 必须拆成 7+1 两段；灰度值仍用 8 位二进制表示。拆分后码流为：</p>
              <div class="formula">50, 5, 250, 4, 0, 7, 0, 1, 87, 5, 96, 2, 87, 4</div>
              <p>第三步计算数据量与压缩比：拆分后共 7 个「长度 + 灰度」偶对，编码数据量 = 7×3 + 7×8 = 21 + 56 = <strong>77 bit</strong>；原始数据 = 28×8 = <strong>224 bit</strong>。课件把压缩比记为 C = 77/224 = <strong>34.375%</strong>（即压到原来的约 0.344 倍；若按 6.2.4 节 C = b₁/b₂「原始码长 / 压缩后码长」的定义，则为 224/77 ≈ 2.91，两者互为倒数，做题时以题目采用的定义为准）。</p>
            </div>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/rle-example-table.png" alt="课件表 7-3 一维行程编码过程与码流、比特数" loading="lazy">
              <p class="fig-cap">图 6-3a 课件例题的一维行程编码过程：分段偶对、3 位行程长度拆分与码流数据量（原课件《第6章 图像压缩》第 57 页，局部）。</p>
            </figure>
            <p>自然照片相邻像素很少完全相同，RLE 单独使用效果有限，通常作为熵编码前的一道整理步骤（如 JPEG 中对量化后的交流系数做零行程统计）；一维 RLE 只消除同行相关性，二维行程编码还能消除行间相关性。</p>
            <h3>6.3.2 Huffman 编码</h3>
            <p>Huffman 编码是一种最优变长编码，构造步骤为：先统计灰度直方图得到各符号概率；按概率从小到大排列节点；每次选出概率最小的两个节点合并为一个新节点（概率为二者之和），反复直到只剩一个根节点，形成二叉树（Huffman 树）；再从根到叶遍历，左支标 0、右支标 1，串起路径上的 0/1 即得码字。</p>
            <div class="src-block src-ai">
              <p><strong>课件例题（原课件第 35–38 页，【例7-1】）：</strong>信源 x={x₁,x₂,x₃,x₄,x₅,x₆,x₇,x₈}，对应概率依次为 0.07、0.40、0.03、0.06、0.19、0.11、0.05、0.09，按概率大的赋「0」、概率小的赋「1」的方式编码，求各符号码字、平均编码长度与编码效率。</p>
              <p><strong>第一步：逐级合并（每次取概率最小的两个节点）。</strong>初始概率排序后依次合并：</p>
              <ol>
                <li>x₃(0.03) + x₇(0.05) = 0.08；</li>
                <li>x₄(0.06) + x₁(0.07) = 0.13；</li>
                <li>0.08 + x₈(0.09) = 0.17；</li>
                <li>x₆(0.11) + 0.13 = 0.24；</li>
                <li>0.17 + x₅(0.19) = 0.36；</li>
                <li>0.24 + 0.36 = 0.60；</li>
                <li>x₂(0.40) + 0.60 = 1.00，得到根节点。</li>
              </ol>
              <p><strong>第二步：从根到叶分配 0/1，得到码字与码长：</strong></p>
              <table class="tbl">
                <thead><tr><th>符号</th><th>概率</th><th>码字</th><th>码长 βᵢ</th></tr></thead>
                <tbody>
                  <tr><td>x₁</td><td>0.07</td><td>0100</td><td>4</td></tr>
                  <tr><td>x₂</td><td>0.40</td><td>1</td><td>1</td></tr>
                  <tr><td>x₃</td><td>0.03</td><td>00011</td><td>5</td></tr>
                  <tr><td>x₄</td><td>0.06</td><td>0101</td><td>4</td></tr>
                  <tr><td>x₅</td><td>0.19</td><td>001</td><td>3</td></tr>
                  <tr><td>x₆</td><td>0.11</td><td>011</td><td>3</td></tr>
                  <tr><td>x₇</td><td>0.05</td><td>00010</td><td>5</td></tr>
                  <tr><td>x₈</td><td>0.09</td><td>0000</td><td>4</td></tr>
                </tbody>
              </table>
              <figure class="fig">
                <img src="${DIP_FIG}ch6/huffman-coding-tree.png" alt="Huffman 编码合并过程与码字码长表" loading="lazy">
                <p class="fig-cap">图 6-4 课件例题的 Huffman 合并过程：概率最小的节点逐级合并，右侧列出各符号码字与码长（原课件《第6章 图像压缩》第 36 页）。</p>
              </figure>
              <figure class="fig">
                <img src="${DIP_FIG}ch6/huffman-binary-tree-example.png" alt="例7-1 Huffman 二叉树，圆圈内为新节点产生顺序" loading="lazy">
                <p class="fig-cap">图 6-4a 【例7-1】Huffman 二叉树：圆圈内数字是新节点产生的顺序，左支 0、右支 1，根到叶的 0/1 串即码字（原课件《第6章 图像压缩》第 40 页，局部）。</p>
              </figure>
              <p><strong>第三步：计算平均码长、信息熵与编码效率。</strong>平均编码长度：</p>
              <div class="formula">R = Σ βᵢ p(xᵢ) = 0.07×4 + 0.40×1 + 0.03×5 + 0.06×4 + 0.19×3 + 0.11×3 + 0.05×5 + 0.09×4 = 2.58 bit/符号</div>
              <p>信息熵：</p>
              <div class="formula">H = −Σ p(xᵢ) log₂ p(xᵢ) = −(0.07 log₂0.07 + 0.40 log₂0.40 + 0.03 log₂0.03 + 0.06 log₂0.06 + 0.19 log₂0.19 + 0.11 log₂0.11 + 0.05 log₂0.05 + 0.09 log₂0.09) ≈ 2.53 bit/符号</div>
              <p>编码效率 η = H/R = 2.53/2.58 ≈ <strong>98.1%</strong>。Huffman 码满足前缀条件：任何码字都不是另一个码字的前缀，因此是即时码，可唯一解码。理论上其平均码长满足 H ≤ R &lt; H+1，当符号概率接近 2 的负整数次幂时效率最高；概率很偏时，整数位长的限制会带来额外开销。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="Huffman 树逐级合并示意">
                <circle cx="380" cy="40" r="18" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                <text x="372" y="45" font-size="13" fill="var(--ink)">根</text>
                <line x1="380" y1="58" x2="240" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                <line x1="380" y1="58" x2="520" y2="120" stroke="var(--ink-2)" stroke-width="1.4"/>
                <circle cx="240" cy="130" r="16" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <circle cx="520" cy="130" r="16" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                <text x="150" y="180" font-size="12" fill="var(--ink-2)">低频符号 → 长码</text>
                <text x="470" y="180" font-size="12" fill="var(--ink-2)">高频符号 → 短码</text>
                <text x="150" y="220" font-size="12" fill="var(--ink-2)">反复合并最小概率节点，直到概率和为 1</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-5 Huffman 二叉树的合并与分配方向（依课件原理重绘）。</p>
            </figure>
            <p>Huffman 编码的优点：最优变长码、码长短、是即时码且可唯一解码；缺点是对大量符号编码时合并与分配次数多，构造计算量大，且需要把码表随码流一起传输；实际中常考虑分组 Huffman 等折中方案，以减少构造复杂度。</p>
            <h3>6.3.3 算术编码</h3>
            <p>算术编码也是无损压缩，但它生成的是非块码：信源符号与码字之间不存在一一对应，而是给<strong>整个符号序列</strong>分配一个码字，这个码字定义了一个介于 0 和 1 之间的实数区间。基本原理是：把整个符号序列表示成 [0,1) 内一个长度等于该序列概率的实数区间，再在区间内选一个代表性小数，转成二进制作为输出；每输入一个符号，就按其概率把当前区间缩短一次。符号越多，区间越小，所需二进制位数越多。</p>
            <div class="src-block src-ai">
              <p>编码步骤：初始当前区间为 [0,1)；对每个符号，先把当前区间按符号概率分成若干子区间，选中下一符号对应的子区间作为新的当前区间；序列处理完后，在最终区间内任取一个数作为算术编码输出。设区间上下界为 low、high，区间长度 range，符号概率下界 rangelow、上界 rangehigh，则：</p>
              <div class="formula">low(i+1) = low(i) + range(i)·rangelow；high(i+1) = low(i) + range(i)·rangehigh；range(i+1) = high(i+1) − low(i+1)</div>
              <p><strong>课件例题（原课件第 47–49 页）：</strong>信源符号 a、e、i、o、u 的概率依次为 0.2、0.3、0.1、0.2、0.2，固定区间分配如表 7-2；对字符串 <strong>eoiu</strong> 做算术编码。</p>
              <table class="tbl">
                <thead><tr><th>字符</th><th>a</th><th>e</th><th>i</th><th>o</th><th>u</th></tr></thead>
                <tbody>
                  <tr><td>概率</td><td>0.2</td><td>0.3</td><td>0.1</td><td>0.2</td><td>0.2</td></tr>
                  <tr><td>分配区间</td><td>[0, 0.2)</td><td>[0.2, 0.5)</td><td>[0.5, 0.6)</td><td>[0.6, 0.8)</td><td>[0.8, 1.0)</td></tr>
                </tbody>
              </table>
              <p>初始化 high(0)=1、low(0)=0、range(0)=1.0，逐符号更新区间：</p>
              <table class="tbl">
                <thead><tr><th>步骤</th><th>符号</th><th>rangelow / rangehigh</th><th>low(i)</th><th>high(i)</th><th>range(i)</th></tr></thead>
                <tbody>
                  <tr><td>初始</td><td>—</td><td>—</td><td>0</td><td>1</td><td>1.0</td></tr>
                  <tr><td>1</td><td>e</td><td>0.2 / 0.5</td><td>0.2</td><td>0.5</td><td>0.30</td></tr>
                  <tr><td>2</td><td>o</td><td>0.6 / 0.8</td><td>0.38</td><td>0.44</td><td>0.06</td></tr>
                  <tr><td>3</td><td>i</td><td>0.5 / 0.6</td><td>0.41</td><td>0.416</td><td>0.006</td></tr>
                  <tr><td>4</td><td>u</td><td>0.8 / 1.0</td><td>0.4148</td><td>0.416</td><td>0.0012</td></tr>
                </tbody>
              </table>
              <p>以第二步为例：low(2)=0.2+0.3×0.6=0.38，high(2)=0.2+0.3×0.8=0.44，range(2)=0.44−0.38=0.06；其余各步同理。最终区间 [0.4148, 0.416)，区间长度 0.0012。通常取区间下界作为代表小数：0.4148 转二进制为 0.0110101000110000，去掉「0.」后输出 <strong>0110101000110000</strong>。</p>
              <p><strong>解码（原课件第 50–51 页）：</strong>解码器按相反过程，用收到的编码值落在哪个子区间判断符号，再做区间逆变换，依次唯一还原。为便于理解用十进制推算：</p>
              <ol>
                <li>0.4148 ∈ [0.2, 0.5)，第一个字符为 e；</li>
                <li>(0.4148−0.2)/0.3 = 0.716 ∈ [0.6, 0.8)，第二个字符为 o；</li>
                <li>(0.716−0.6)/0.2 = 0.58 ∈ [0.5, 0.6)，第三个字符为 i；</li>
                <li>(0.58−0.5)/0.1 = 0.8 ∈ [0.8, 1.0)，第四个字符为 u；再 (0.8−0.8)/0.2=0，解码结束，得到 eoiu。</li>
              </ol>
            </div>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/arithmetic-coding-intervals.png" alt="算术编码逐符号收窄实数区间的过程" loading="lazy">
              <p class="fig-cap">图 6-6 算术编码过程：每输入一个符号，当前区间按概率收窄，最终区间内的一个小数即可代表整串符号（原课件《第6章 图像压缩》第 49 页）。</p>
            </figure>
            <p>算术编码不像 Huffman 那样要求每个符号至少占 1 位，概率分布很偏时更接近熵；缺点是对错误敏感，一位出错就可能导致整段解码错误；受精度限制可能溢出；且整个消息只产生一个码字，解码器要收齐所有位才能开始解码。</p>
            <h3>6.3.4 LZW 编码</h3>
            <p>LZW 是基于字典原理的无损编码，对信源符号的可变长度序列分配固定长度码字，不需要事先掌握符号概率。它先提取待编码数据中的不同字符，建立带索引的编码表（字典）；编码时若下一个元素或组合已在字典中，就沿用已有编码，否则给出新编码并把新条目补进字典。组合越多、出现频率越高，压缩效果越好。其分析过程称为前缀分析：维护当前前缀 P，加上下一字符 C 形成缀-符串 P+C，命中字典则继续延长，未命中则输出前缀编码并把 P+C 收入字典。</p>
            <div class="src-block src-ai">
              <p><strong>课件例题（原课件第 62–63 页）：</strong>编码字符串由 A、B、C 三个字符组成，为 <strong>ABBABABAC</strong>。初始字典如表 7-4：索引 0=A、1=B、2=C，索引 2 以下的条目留空，在编码过程中逐步添加。</p>
              <p>按前缀分析逐字符扫描：维护当前前缀 P，加上下一字符 C 形成缀-符串 P+C；命中字典就继续延长，未命中则输出 P 的编码，并把 P+C 收入字典。逐步过程如表 7-5：</p>
              <table class="tbl">
                <thead><tr><th>当前字符 P</th><th>下个字符 C</th><th>输出编码</th><th>扩展字典索引</th><th>扩展字典条目</th></tr></thead>
                <tbody>
                  <tr><td>NULL</td><td>A</td><td>0</td><td>3</td><td>AB</td></tr>
                  <tr><td>A</td><td>B</td><td>1</td><td>4</td><td>BB</td></tr>
                  <tr><td>B</td><td>B</td><td>1</td><td>5</td><td>BA</td></tr>
                  <tr><td>B</td><td>A</td><td>1</td><td>6</td><td>ABA</td></tr>
                  <tr><td>AB</td><td>A</td><td>3</td><td>6</td><td>ABA</td></tr>
                  <tr><td>ABA</td><td>C</td><td>6</td><td>7</td><td>ABAC</td></tr>
                  <tr><td>C</td><td>#（结束）</td><td>2</td><td>—</td><td>—</td></tr>
                </tbody>
              </table>
              <p>编码中动态生成的字典如表 7-6：3=AB、4=BB、5=BA、6=ABA、7=ABAC。</p>
              <table class="tbl">
                <thead><tr><th>字典条目</th><th>索引</th><th>字典条目</th><th>索引</th></tr></thead>
                <tbody>
                  <tr><td>A</td><td>0</td><td>BB</td><td>4</td></tr>
                  <tr><td>B</td><td>1</td><td>BA</td><td>5</td></tr>
                  <tr><td>C</td><td>2</td><td>ABA</td><td>6</td></tr>
                  <tr><td>AB</td><td>3</td><td>ABAC</td><td>7</td></tr>
                </tbody>
              </table>
              <p>因此对 ABBABABAC 的 LZW 编码结果为 <strong>011362</strong>（即 0、1、1、3、6、2）。解码端按同样规则同步建表，无需额外传输整份字典。</p>
            </div>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/lzw-example-tables.png" alt="课件表 7-5 LZW 编码过程与表 7-6 动态生成字典" loading="lazy">
              <p class="fig-cap">图 6-6a 课件 LZW 例题的编码过程表与动态字典：缀-符串未命中时输出前缀编码并把新串收入字典（原课件《第6章 图像压缩》第 63 页，局部）。</p>
            </figure>
            <p>LZW 字典自适应生成，能有效利用字符组合的出现频率冗余；常用于 GIF、TIFF、PDF 等格式，平均压缩比常在 2:1 以上，编解码速度较快。</p>
            <table class="tbl">
              <thead><tr><th>方法</th><th>核心思想</th><th>长处</th><th>局限</th></tr></thead>
              <tbody>
                <tr><td>行程编码 RLE</td><td>同值连续段记为值+长度</td><td>简单快速，适合大片同色</td><td>对复杂自然图像效果差</td></tr>
                <tr><td>Huffman</td><td>按频率构造二叉树，高频短码</td><td>接近熵极限，前缀可即时解码</td><td>需传码表，构造量大，概率偏时有余量</td></tr>
                <tr><td>算术编码</td><td>整串映射到 [0,1) 子区间</td><td>更接近熵，适合很偏的分布</td><td>错误敏感、精度受限、需收齐码流再解码</td></tr>
                <tr><td>LZW</td><td>自适应字典，字符串映射短码</td><td>不需概率信息，解码同步建表</td><td>字典随序列增长，适用范围有限</td></tr>
              </tbody>
            </table>`,
        },
      ],
    },
    {
      id: 'sec-dip6-predict',
      heading: '6.4 预测编码',
      blocks: [
        {
          type: 'html',
          html: `
            <p>预测编码是一种被广泛采用的实用压缩方法，主要减少数据在时间和空间上的相关性，在语音、运动图像、视频编码等时间序列数据上应用很广。它利用相邻像素之间的关联性：用前面已经出现的一个或多个像素预测当前像素的值，再只对<strong>实际值与预测值之差（预测误差）</strong>编码。预测越准确，误差越小，编码误差所需比特就越少，从而达到压缩目的。</p>
            <p>预测编码可分为线性预测与非线性预测：线性预测用已知前几个像素的线性组合预测当前像素；按编码对象又分帧内预测与帧间预测；按是否含量化器，分为无损预测编码与有损预测编码。</p>
            <h3>6.4.1 无损预测编码</h3>
            <p>在无损预测编码中，一个像素的「新信息」定义为实际值与预测值之差；不对这个误差量化，直接编码，即可无损还原。编码器和解码器拥有相同预测器：像素序列依次进入编码器，预测器根据之前若干个输入产生当前预测值，四舍五入到最接近整数后计算预测误差，误差经符号编码器变长编码后送入码流；接收端解码后无误差地恢复当前像素。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/lossless-dpcm-model.png" alt="无损预测编码器与解码器模型框图" loading="lazy">
              <p class="fig-cap">图 6-7 无损预测编解码模型：预测器依据过去像素生成预测值，误差经符号编码传输，解码端用同一预测器重建（原课件《第6章 图像压缩》第 68 页）。</p>
            </figure>
            <div class="src-block src-ai">
              <p>多数预测是 m 个过去像素的线性组合：f̂ₙ = round( Σ aᵢ fₙ₋ᵢ )，其中 m 为预测器阶数，round 为四舍五入取整，aᵢ 为预测系数。一维线性预测可写成 f̂(x,y) = round( Σ aᵢ f(x−i,y) )。</p>
              <p><strong>课件例题（原课件第 71–72 页）：</strong>像素序列 f={154,159,151,149,139,121,112,109,129}，m=2，系数 a=1/2，即 f̂ₙ=round((fₙ₋₁+fₙ₋₂)/2)。前两个像素作为初始值，从第三个像素开始预测，逐步结果如下：</p>
              <table class="tbl">
                <thead><tr><th>n</th><th>原值 fₙ</th><th>预测值 f̂ₙ=round((fₙ₋₁+fₙ₋₂)/2)</th><th>误差 eₙ=fₙ−f̂ₙ</th></tr></thead>
                <tbody>
                  <tr><td>1</td><td>154</td><td>初始值</td><td>—</td></tr>
                  <tr><td>2</td><td>159</td><td>初始值</td><td>—</td></tr>
                  <tr><td>3</td><td>151</td><td>round((154+159)/2)=156</td><td>−5</td></tr>
                  <tr><td>4</td><td>149</td><td>round((159+151)/2)=155</td><td>−6</td></tr>
                  <tr><td>5</td><td>139</td><td>round((151+149)/2)=150</td><td>−11</td></tr>
                  <tr><td>6</td><td>121</td><td>round((149+139)/2)=144</td><td>−23</td></tr>
                  <tr><td>7</td><td>112</td><td>round((139+121)/2)=130</td><td>−18</td></tr>
                  <tr><td>8</td><td>109</td><td>round((121+112)/2)=116</td><td>−7</td></tr>
                  <tr><td>9</td><td>129</td><td>round((112+109)/2)=110</td><td>19</td></tr>
                </tbody>
              </table>
              <p>解码端由误差无误差还原：fₙ=f̂ₙ+eₙ（如 f₃=156+(−5)=151），预测历史与编码器一致。误差多为小幅值、正负集中在零附近，分布比原始灰度集中，更适合变长编码；二维预测还可利用左、上、左上等邻居，例如 f̂(x,y)=(f(x−1,y)+f(x,y−1))/2。</p>
            </div>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="DPCM 例题：原值与预测值折线及预测误差条形">
                <line x1="70" y1="250" x2="720" y2="250" stroke="var(--ink-2)" stroke-width="1.2"/>
                <line x1="70" y1="150" x2="720" y2="150" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4,4"/>
                <text x="20" y="154" font-size="12" fill="var(--ink-2)">0 误差线</text>
                <polyline points="110,96 180,91 250,98 320,100 390,107 460,122 530,129 600,131 670,115" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                <text x="676" y="118" font-size="12" fill="var(--ink)">原值 f</text>
                <polyline points="180,94 250,97 320,100 390,106 460,117 530,125 600,128 670,130" fill="none" stroke="var(--deck-accent)" stroke-width="1.6" stroke-dasharray="6,4"/>
                <text x="676" y="134" font-size="12" fill="var(--deck-accent)">预测值 f̂</text>
                <g font-size="11" fill="var(--ink-2)" text-anchor="middle">
                  <rect x="244" y="150" width="12" height="18" fill="var(--deck-accent)" opacity="0.7"/><text x="250" y="184">−5</text>
                  <rect x="314" y="150" width="12" height="22" fill="var(--deck-accent)" opacity="0.7"/><text x="320" y="188">−6</text>
                  <rect x="384" y="150" width="12" height="36" fill="var(--deck-accent)" opacity="0.7"/><text x="390" y="202">−11</text>
                  <rect x="454" y="150" width="12" height="60" fill="var(--deck-accent)" opacity="0.7"/><text x="460" y="226">−23</text>
                  <rect x="524" y="150" width="12" height="48" fill="var(--deck-accent)" opacity="0.7"/><text x="530" y="214">−18</text>
                  <rect x="594" y="150" width="12" height="20" fill="var(--deck-accent)" opacity="0.7"/><text x="600" y="186">−7</text>
                  <rect x="664" y="132" width="12" height="18" fill="var(--deck-accent)" opacity="0.45"/><text x="670" y="126">19</text>
                </g>
                <text x="70" y="280" font-size="12" fill="var(--ink-2)">前两点为初始值；预测误差（条形）幅值远小于原始灰度，且正负集中在零附近</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-7a DPCM 例题的原值、预测值与预测误差序列（依课件数据重绘）。</p>
            </figure>
            <p>预测器的选择直接决定误差分布：一维预测只用同行左侧邻居，实现最简单；二维预测再结合上方与左上方邻居，能更好地跟上边缘和纹理。自然图像相邻灰度通常接近，因此预测误差的幅值普遍小于原始灰度，且正负双向集中在零附近；对这种误差分布再配合变长编码或量化，就能显著压缩比特数。按预测对象划分，帧内预测利用同一帧内的空间邻居，帧间预测利用相邻帧之间的对应像素，后者在视频编码中还要配合运动估计与运动补偿，消除的是时间冗余。</p>
            <h3>6.4.2 有损预测编码与闭环结构</h3>
            <p>有损预测编码在无损预测的误差通路中增加一个<strong>量化器</strong>，对预测误差量化，通过消除心理视觉冗余进一步压缩。关键在于：加入量化器后，编码器和解码器必须使用<strong>完全相同的预测历史</strong>，否则两侧预测值会逐步偏离。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/lossy-dpcm-model.png" alt="有损预测编码闭环模型框图" loading="lazy">
              <p class="fig-cap">图 6-8 有损预测编解码模型：预测器置于反馈环中，编码器本地重建值更新预测历史，保证解码端预测一致（原课件《第6章 图像压缩》第 73 页）。</p>
            </figure>
            <div class="callout warn"><p class="callout-h">易错点：有损 DPCM 必须闭环</p>
            <p>设当前像素为 f，预测值 f̂=P(过去<strong>重建值</strong>)；预测误差 d=f−f̂，量化后 ẽ=Q(d)；编码端本地重建 f̃=f̂+ẽ，并把<strong>重建历史更新为 f̃</strong>，二维预测的邻居同样取重建值。解码器用同样的预测器和重建值，由 ẽ 重建 f̃。也就是说，预测器的输入不能取原始邻居，而必须取本地重建值；量化造成的不可逆损失就累积在重建历史里。解压得到的是原像素或其近似值，视有无量化而定：无量化时重建原像素，有量化时得到近似值。</p></div>
            <p>量化越粗，压缩比越高，失真也越大。量化器设定后，有损预测编码的关键问题是设计预测器：预测越接近原值，误差越小，压缩比越高。预测器与量化器通常独立设计——设计预测器时一般认为量化器无误差，设计量化器时则以最小化量化误差为目标。失真程度最终由量化器和预测器共同决定。</p>
            <p>预测编码的典型局限是<strong>误差传播</strong>：某个误差一旦在码流中丢失或出错，后续预测会连锁受影响；实际系统常配合分组、重同步标志和错误隐藏。JPEG 无损模式、视频编码的帧内/帧间预测都属于这一思想：帧内预测利用空间邻居，帧间预测利用相邻帧的运动补偿。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip6-transform',
      heading: '6.5 变换编码',
      blocks: [
        {
          type: 'html',
          html: `
            <p>预测编码直接在图像空间对像素操作，属于空域方法；变换编码则是变换域方法：先用某种正交变换把图像数据从空间域转换到变换域，得到一批变换系数，再对系数做编码处理。正交变换具有去相关和能量集中作用，能把强相关的像素灰度信息转换成能量保持、但集中在少数弱相关或不相关系数上的表示；对大多数自然图像，变换系数中大部分量级很小，对这些系数可以粗量化甚至丢弃，而不会产生太大失真。</p>
            <h3>6.5.1 变换编解码的基本构成</h3>
            <p>正交变换编码部分由四个基本模块构成：<strong>子图像划分、正交变换、量化、符号编码</strong>。先把输入图像分解为 d×d 子图像，对每个子图像分别做正交变换；变换本身并不直接压缩数据，它的目的是降低子图像内部像素相关性，把尽可能多的信息集中到少数系数上。随后量化步骤保留幅度大的系数，对数量众多的小幅值系数选择性消除或粗量化；最后用变长符号编码对量化后系数编码。解码部分按相反顺序排列逆操作，由于量化不可逆，解码端没有对应的量化逆模块之外的还原步骤。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/transform-coding-model.png" alt="正交变换编解码系统模型框图" loading="lazy">
              <p class="fig-cap">图 6-9 正交变换编解码模型：分块、正交变换、量化、符号编码，解码端反变换并合并子图像（原课件《第6章 图像压缩》第 78 页）。</p>
            </figure>
            <h3>6.5.2 分块与数学表示</h3>
            <p>通常先把 N×N 原始图像 f(x,y) 划分成一系列 d×d 子图像，再逐块变换。分块的好处是：能量分布更集中，并显著减少运算量；块取得小则处理快、实现简单，但块边界效应较重；块取得大，去相关效果更好，但运算复杂度大增。块长和宽一般取 2 的幂，常用 8×8 或 16×16。</p>
            <div class="src-block src-ai">
              <p><strong>课件算例（原课件第 81 页）：</strong>一幅 256×256 的图像按 8×8 分块，子图像块数 n 与每块向量维数 m 为：</p>
              <div class="formula">n = N²/d² = 256²/8² = 65536/64 = 1024（块）；m = d×d = 8×8 = 64（维/块）</div>
              <p>即整幅图排成 n=1024 个 64 维向量 X₀,X₁,…,X₁₀₂₃，每个向量是一个子图像的灰度堆叠；n 维向量 X 经正交变换后输出 n 维系数向量 Y。</p>
            </div>
            <div class="src-block src-ai">
              <p>把分块后向量排成 n 维向量 X，经正交变换 U 得到系数向量 Y：Y = UX。由于 U 是正交阵，U Uᵀ = Uᵀ U = I，反变换 X = UᵀY。若允许失真，只保留 Y 的前 M 个分量（M &lt; n），用截尾后的 Ȳ 恢复 X̂ = UᵀȲ；只要 U 选取合适，解压图像失真可控制在允许范围内。因此变换编码的关键问题是选择合适的正交变换，使压缩率最大而失真不严重。</p>
            </div>
            <h3>6.5.3 从 K-L 到 DCT</h3>
            <p>最佳变换满足两个条件：一是变换系数之间相关性全部解除（协方差矩阵为对角阵），二是系数方差高度集中在少数分量上，舍去尾部系数造成的截尾误差尽可能小。均方误差准则下的最佳统计变换是 <strong>K-L 变换</strong>（Karhunen-Loève，又称 Hotelling 变换、特征矢量变换或主成分变换）：先统计图像协方差矩阵，求其特征值与特征向量，构造正交变换使系数协方差矩阵对角化。K-L 变换理论最优，但变换阵随图像统计特性变化、无固定快速算法，工程上常用准最佳变换：DFT、DCT、离散 Walsh-Hadamard 变换（DWHT）、哈尔变换（HT）、小波变换（ST）等。这些变换性能略逊于 K-L，但有快速算法、变换阵固定，应用更广。</p>
            <table class="tbl">
              <thead><tr><th>变换</th><th>特点</th><th>工程定位</th></tr></thead>
              <tbody>
                <tr><td>K-L 变换</td><td>理论上去相关与能量集中最优</td><td>随图像统计特性变化，运算量大，少直接用于实时编码</td></tr>
                <tr><td>DCT 离散余弦变换</td><td>实变换、可分离、有快速算法，对自然图像接近 K-L 性能</td><td>JPEG 等连续色调图像压缩的核心变换</td></tr>
                <tr><td>DFT 离散傅里叶变换</td><td>有快速算法、便于硬件实现，但是复数变换、运算量较大</td><td>早期变换编码使用，实时性受限</td></tr>
                <tr><td>DWHT / HT / 小波</td><td>运算量较小；小波具多分辨率特性</td><td>DWHT 能量集中略逊于 DFT；小波用于 JPEG 2000 等新标准</td></tr>
              </tbody>
            </table>
            <p>课件给出的定性比较：运算量从小到大约为 HT → DWHT → ST → DCT → DFT → K-L；变换域能量集中性能从弱到强约为 HT → DWHT → ST → DCT → DFT → K-L。DCT 在两者之间取得了很好的折中。</p>
            <h3>6.5.4 DCT、量化与 ZigZag 扫描</h3>
            <p>二维 8×8 DCT 可写成：</p>
            <div class="formula">F(u,v) = (1/4) C(u)C(v) Σ<sub>x=0</sub><sup>7</sup> Σ<sub>y=0</sub><sup>7</sup> f(x,y)·cos[(2x+1)uπ/16]·cos[(2y+1)vπ/16]</div>
            <p>其中 C(0)=1/√2，C(u)=1（u&gt;0）。DCT 是实变换、变换核可分离，直流分量 F(0,0) 与块内灰度总和成正比：按上述归一化约定，F(0,0)=(1/8)ΣΣ f(x,y)=8×块平均灰度。例如一个 8×8 块内所有像素均为 120，则 F(0,0)=8×120=960，其余频率分量为 0。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 320" role="img" aria-label="8×8 分块与 ZigZag 扫描顺序示意">
                <g font-size="11" fill="var(--ink-2)">
                  <rect x="60" y="40" width="240" height="240" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="360" y="70" font-size="13" fill="var(--ink)">每个 8×8 块独立做 DCT</text>
                  <text x="360" y="100" font-size="12" fill="var(--ink-2)">量化后右下角高频系数大量为 0</text>
                  <text x="360" y="130" font-size="12" fill="var(--ink-2)">按锯齿形（ZigZag）从低频到高频排列</text>
                  <text x="360" y="160" font-size="12" fill="var(--deck-accent)">使连续的零行程集中出现，便于 RLE + 熵编码</text>
                </g>
                <polyline points="80,60 110,60 110,90 80,90 80,120 110,120 140,120 140,90 140,60" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-10 8×8 分块与 ZigZag 扫描方向：先低频后高频，把零系数连成连续行程（依课件原理重绘）。</p>
            </figure>
            <p>变换后通常接三步：<strong>量化</strong> Q(u,v)=round(F(u,v)/q(u,v))，q 为量化步长矩阵，高频用大步长、低频用小步长，利用人眼对高频不敏感的特性；<strong>ZigZag 扫描</strong>按从低频到高频的锯齿顺序把二维系数排成一维序列，使长串 0 连续出现；<strong>熵编码</strong>对量化后系数做行程统计加 Huffman（或算术）编码。量化是有损的关键：步长越大压缩比越高，但块效应、振铃和细节丢失越明显。DCT 本身可逆，失真主要来自量化；8×8 分块在低比特率下会出现块边界，JPEG 2000 改用小波变换以缓解这一问题。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip6-jpeg',
      heading: '6.6 混合编码与 JPEG',
      blocks: [
        {
          type: 'html',
          html: `
            <p>与图像相关的国际标准已覆盖二值到灰度（彩色）的静止与运动图像。按处理对象可分为二值图像压缩标准、静止灰度（彩色）图像压缩标准、运动图像压缩标准和多媒体压缩标准，常见编码标准有 JPEG、MPEG、JBIG、H.26X 等。</p>
            <h3>6.6.1 二值与静止图像标准</h3>
            <p>二值图像像素只有两种取值，可以是灰度图分解出的位平面，也可以是传真等直接采集的图像。<strong>G3/G4</strong> 由 CCITT 相应小组制定，最初为传真设计：G3 采用非自适应一维行程编码，每组 N 行（N=2 或 4）中的后 N−1 行也可二维编码，对八幅代表性试验图的压缩率约 15:1；G4 是 G3 的简化版本，只使用二维编码，压缩率一般比 G3 高约一倍。<strong>JBIG</strong> 由 ISO 与 ITU 二值联合组于 1991 年制定，采用自适应模板和自适应算术编码，并通过金字塔式分层编码实现渐进传输，对打印字符扫描图像的压缩比比 G3/G4 提高约 1.1～1.5 倍。</p>
            <p>静止图像标准中最常用的是 <strong>JPEG</strong>：由 ISO 和 CCITT 于 1986 年成立的联合图像专家组制定，编号 ISO/IEC 10918，全称「多灰度连续色调静态图像压缩编码」。其设计目标是：压缩率与保真度大范围可调、编码器参数可调；适用于任何连续色调数字源图像，不限制尺寸、色彩空间和内容；计算复杂度可控，软件与硬件均可实现。JPEG 定义了三种编码系统：基于 DCT 的有损基本系统（顺序模式，必须保证的兼容功能）、基于分层递增的扩展系统（渐进模式）、基于 DPCM 的独立无损系统；对应顺序、渐进、无失真、分层四种工作模式。</p>
            <figure class="fig">
              <img src="${DIP_FIG}ch6/jpeg-baseline-block-diagrams.png" alt="JPEG 基线编码器与解码器基本系统框图" loading="lazy">
              <p class="fig-cap">图 6-11 JPEG 基本系统编码器与解码器框图：FDCT、量化、变长编码；解码端变长解码、逆量化、IDCT（原课件《第6章 图像压缩》第 95 页）。</p>
            </figure>
            <h3>6.6.2 基线 JPEG 编码流水线</h3>
            <p>基线（基本系统）JPEG 的编码流水线为：输入图像分 8×8 子块 → FDCT → 量化表量化 → ZigZag 扫描 → 直流系数差分预测、交流系数行程统计 → Huffman（或算术）熵编码；解码是逆过程：熵解码 → 逆量化 → IDCT → 合并 8×8 子块。编解码两侧使用的量化表和码表必须一致，才能保证解码准确；彩色图像可把各分量分别输入、分别压缩后输出。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="基线 JPEG 编码与解码流水线示意">
                <g font-size="12" fill="var(--ink)">
                  <rect x="40" y="60" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="55" y="84">RGB 分量</text>
                  <rect x="170" y="60" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="180" y="84">YCbCr 变换</text>
                  <rect x="300" y="60" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="310" y="84">色度抽样</text>
                  <rect x="430" y="60" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="445" y="84">8×8 FDCT</text>
                  <rect x="560" y="60" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="575" y="84">量化+熵编码</text>
                  <line x1="140" y1="80" x2="170" y2="80" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="270" y1="80" x2="300" y2="80" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="400" y1="80" x2="430" y2="80" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="530" y1="80" x2="560" y2="80" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="40" y="180" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="55" y="204">码流</text>
                  <rect x="170" y="180" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="185" y="204">熵解码</text>
                  <rect x="300" y="180" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="315" y="204">逆量化 IDCT</text>
                  <rect x="430" y="180" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="440" y="204">上采样</text>
                  <rect x="560" y="180" width="100" height="40" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="204">转回 RGB</text>
                </g>
                <text x="40" y="260" font-size="12" fill="var(--ink-2)">解码端若做过颜色变换与抽样，则上采样并转回 RGB；量化是不可逆环节</text>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-12 基线 JPEG 编码与解码流水线（依课件原理重绘）。</p>
            </figure>
            <div class="callout warn"><p class="callout-h">辨误：JPEG 的色彩空间与色度抽样</p>
            <p>JPEG 标准编码一个或多个分量，<strong>并不规定色彩空间</strong>。以常见彩色 JFIF 文件为例，通常先把 RGB 转到 YCbCr（分离亮度 Y 与色度 Cb、Cr），4:2:0 只是常见的色度抽样选项，并非标准强制要求。颜色变换的作用是去相关、分离亮度与色度；真正利用人眼特性并丢失信息的，是后续的色度抽样与量化。解码端相应写为：若做过颜色变换与抽样，则先上采样再转回 RGB。</p></div>
            <h3>6.6.3 实现细节与质量参数</h3>
            <div class="src-block src-ai">
              <p>基线 JPEG 的若干实现细节（供理解码流，非标准正文强制）：8 bit 电平偏移——编码前把像素电平减去 128，把 0～255 移到 −128～127 再做 FDCT；IDCT 后再加回 128 并裁剪到合法范围。码流中以标记段组织：DQT 定义量化表、DHT 定义 Huffman 表、SOF0 为帧开始（图像尺寸与精度）、SOS 为扫描开始，其后接熵编码后的扫描数据。</p>
              <p>常见编码器提供的 0～100 质量参数及其对量化表的缩放，来自 IJG/libjpeg 等编码器的实现惯例，<strong>并不是 T.81 标准本身定义</strong>的；质量越高，量化步长越小，文件越大，块效应与颜色失真越轻。在不明显降低视觉质量的前提下，JPEG 常可把图像压缩 10～50 倍。</p>
            </div>
            <p><strong>JPEG 2000</strong>（ISO 15444）于 2000 年 12 月公布，采用以小波变换为主的多分辨率编码，统一了静态与二值图像编码方式，在高压缩比下优势明显：与 JPEG 相比压缩性能通常提高 20% 以上，压缩比达到约 100:1 时 JPEG 图像一般已严重失真难以识别，JPEG 2000 仍可辨认。</p>
            <h3>6.6.4 运动图像标准：MPEG 与 I/P/B 帧</h3>
            <p>MPEG 是面向运动图像压缩的系列标准总称，由 ISO 和 CCITT 于 1988 年成立的活动图像专家组制定，编解码不对称，解码比编码简单。最初工作项目为 1.5 Mbps、10 Mbps、40 Mbps 三档（MPEG-1/2/3，MPEG-3 后取消），后续又增加 MPEG-4、MPEG-7、MPEG-21。视频编码为兼顾精度与压缩比，把图像分为三类：</p>
            <ul>
              <li><strong>I 帧（帧内编码帧）</strong>：利用图像自身相关性压缩，视频初始帧及每隔若干帧必须是 I 帧，起定位和减小累计误差的作用，编码精度高、压缩比相对较小；</li>
              <li><strong>P 帧（预测编码帧）</strong>：用前面最近的 I 帧或 P 帧作参考做运动估计与补偿，只编码运动位置和运动量，压缩比较大；</li>
              <li><strong>B 帧（双向预测帧）</strong>：可同时用前后两帧作参考，做双向运动估计并取平均补偿，运动补偿更准确，压缩比最大。</li>
            </ul>
            <p><strong>MPEG-1</strong>（ISO/IEC 11172，1992）面向 1.5 Mbps 数字存储媒体，用于 VCD、视频点播等，一部 120 分钟电影约压到 1.2 GB；采用块运动补偿消除时间冗余、DCT 消除空间冗余。<strong>MPEG-2</strong>（ISO/IEC 13818，1994）支持 3～100 Mbps 更高分辨率与质量，用于 DVD、数字电视，120 分钟电影约 4～8 GB，并支持多声道扩展。<strong>MPEG-4</strong>（1998）面向甚低速率视听编码，引入视听对象（AVO）支持交互操作，传输速率可在 4.8～64 kbps、分辨率 176×144 等范围，适于互联网流媒体、移动多媒体与远程监控。</p>
            <p>混合编码把多种冗余分别处理：颜色变换与色度抽样消除心理视觉冗余，DCT 消除像素间冗余，量化进一步压缩高频，Huffman/算术编码消除编码冗余；视频编码在此基础上再增加帧间预测与运动补偿。需要完全还原时用无损格式（PNG、无损 JPEG、LZW）；允许有损时按用途选择 JPEG/WebP/AVIF 类格式并调整质量，最好用目标场景的实际判读任务来评估。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip6-summary',
      heading: '6.7 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <p>图像压缩的本质是消除冗余：编码冗余用变长统计编码解决，像素间冗余用预测或变换解决，心理视觉冗余用量化和色度抽样解决。无损编码可完全还原，但压缩比受熵的限制；有损编码压缩比高，但会引入量化误差。JPEG 把颜色变换、色度抽样、DCT、量化、ZigZag 和熵编码组合成混合编码，是理解现代图像与视频编码的入口。</p>
            <figure class="fig">
              <svg class="fig" viewBox="0 0 760 280" role="img" aria-label="本讲知识地图：冗余、方法与标准三条线索">
                <g font-size="13" fill="var(--ink)">
                  <rect x="60" y="40" width="180" height="50" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="95" y="70">三类冗余</text>
                  <rect x="290" y="40" width="180" height="50" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="315" y="70">压缩方法</text>
                  <rect x="520" y="40" width="180" height="50" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="545" y="70">标准与格式</text>
                  <line x1="240" y1="65" x2="290" y2="65" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="470" y1="65" x2="520" y2="65" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="60" y="140" font-size="12" fill="var(--ink-2)">编码冗余 → RLE / Huffman / 算术 / LZW</text>
                  <text x="60" y="180" font-size="12" fill="var(--ink-2)">像素间冗余 → DPCM 预测 / DCT 变换编码</text>
                  <text x="60" y="220" font-size="12" fill="var(--ink-2)">心理视觉冗余 → 量化 / 色度抽样（有损）</text>
                  <text x="290" y="140" font-size="12" fill="var(--ink-2)">无损：可完全还原</text>
                  <text x="290" y="180" font-size="12" fill="var(--ink-2)">有损：压缩比高、有失真</text>
                  <text x="520" y="140" font-size="12" fill="var(--ink-2)">JPEG / JPEG 2000</text>
                  <text x="520" y="180" font-size="12" fill="var(--ink-2)">G3/G4 / JBIG</text>
                  <text x="520" y="220" font-size="12" fill="var(--ink-2)">MPEG-1/2/4 视频系列</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-13 本讲知识地图：冗余类型、压缩方法与标准格式三条线索（依课件原理重绘）。</p>
            </figure>
            <div class="callout key"><p class="callout-h">本节要点</p>
            <ul>
              <li>压缩利用相关性与视觉心理特征；评价看压缩比、失真、复杂度、硬件可实现性。</li>
              <li>信息熵 H=−Σpᵢlog₂pᵢ，平均码长 R=Σpᵢlᵢ，效率 η=H/R，压缩比 C=b₁/b₂。</li>
              <li>无损统计编码：RLE、Huffman、算术编码、LZW；预测编码对误差编码，有损侧必须闭环。</li>
              <li>变换编码分块做正交变换，DCT 能量集中；量化不可逆，ZigZag 集中零系数。</li>
              <li>JPEG 是混合编码；标准不规定色彩空间，4:2:0 是常见抽样选项；质量参数是编码器惯例。</li>
            </ul></div>
            <div class="callout warn"><p class="callout-h">常见误区辨析</p>
            <ul>
              <li>「变换本身压缩数据」：正交变换只做去相关和能量集中，真正压缩来自后续量化与熵编码。</li>
              <li>「无损压缩也能压到很小」：无损比受信息熵限制，自然图像通常只有 2～3 倍，高压缩比必然伴随失真。</li>
              <li>「JPEG 必须用 YCbCr 和 4:2:0」：标准只编码分量、不规定色彩空间，4:2:0 只是常见抽样选项。</li>
              <li>「PSNR 高就一定好看」：客观指标是统计平均度量，细节与主观观感仍需主观评价补充。</li>
            </ul></div>
            <h3>6.7.1 自测与思考题（附参考答案）</h3>
            <div class="src-block src-ai">
              <p><strong>1.</strong> 1080i/50Hz 为什么每秒按 25 个完整帧计算？8 bit/分量时一小时未压缩约多少 GB？</p>
              <p>参考答案：1080i 是隔行扫描，50Hz 对应每秒 50 场、两场合成一帧，故 25 帧/s；每秒采样 1920×1080×25×3=155,520,000，码率 1244.16 Mb/s、155.52 MB/s，一小时 559.872 GB（约 521.42 GiB）。</p>
              <p><strong>2.</strong> 编码冗余、像素间冗余、心理视觉冗余各举一个消除方法；哪一类消除后不可逆？</p>
              <p>参考答案：编码冗余用 Huffman/算术编码；像素间冗余用预测或变换编码；心理视觉冗余用量化、色度抽样。心理视觉冗余的消除不可逆，属于有损压缩。</p>
              <p><strong>3.</strong> 有损 DPCM 为什么要把预测器放在反馈环里？解码端如何重建？</p>
              <p>参考答案：量化后编码器本地重建 f̃=f̂+ẽ，并用重建值更新预测历史，保证解码端用同一预测器和同样重建值得到一致预测；若编码器用原始邻居、解码器用重建邻居，两侧预测会逐步偏离。解码端由 ẽ 与本地重建历史重建 f̃；无量化时还原原像素，有量化时得到近似值。</p>
              <p><strong>4.</strong> DCT 量化为什么是有损的？ZigZag 扫描起什么作用？</p>
              <p>参考答案：量化把系数除以步长后取整，小幅值系数被削成 0，信息不可恢复；ZigZag 按低频到高频锯齿排列，让连续零行程集中出现，便于行程统计与熵编码。</p>
              <p><strong>5.</strong> Huffman 编码和算术编码都属于统计编码，二者在码字与符号的对应关系上有何不同？</p>
              <p>参考答案：Huffman 为每个符号分配一个前缀码字，符号与码字一一对应；算术编码把整个符号序列映射为 [0,1) 内一个子区间、用一个实数代表整串，符号与码字不一一对应，因而在概率分布很偏时更接近熵。</p>
            </div>
            <h3>6.7.2 延伸阅读与动手练习</h3>
            <ul>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Huffman_coding">Huffman coding（维基百科）</a>与 <a href="https://en.wikipedia.org/wiki/Run-length_encoding">Run-length encoding（维基百科）</a>，对照本讲例题手算一遍码字与平均码长。</li>
              <li>阅读 <a href="https://en.wikipedia.org/wiki/Discrete_cosine_transform">Discrete cosine transform（维基百科）</a>与 <a href="https://en.wikipedia.org/wiki/Chroma_subsampling">Chroma subsampling（维基百科）</a>，理解 DCT 基函数与 4:2:0 抽样的含义。</li>
              <li>动手练习：取一张灰度照片，分别存为 PNG（无损）和不同质量 JPEG，对比文件大小与 PSNR/主观质量，观察低质量下的块效应；再阅读 <a href="https://en.wikipedia.org/wiki/JPEG">JPEG（维基百科）</a>与 <a href="https://en.wikipedia.org/wiki/JPEG_2000">JPEG 2000（维基百科）</a>，比较两代标准的变换选择。</li>
              <li>选做：查阅 <a href="https://en.wikipedia.org/wiki/YCbCr">YCbCr（维基百科）</a>，写出 RGB→YCbCr 的分量关系，并说明亮度与色度分离对压缩的意义。</li>
            </ul>
            <p>复习本讲时建议抓住两条主线：一条是冗余从哪里来——编码冗余、像素间冗余、心理视觉冗余；另一条是每种冗余由什么方法消除——变长码、预测/变换、量化与抽样。把这两条主线对应到具体算法和标准，就能在面对新格式或新标准时快速判断它属于哪一类、取舍在哪里。</p>
            <p>把全课串起来看：第 1～2 讲奠定表示基础，第 3～5 讲完成空间域增强、图像分割与特征提取，本讲（第 6 讲）用压缩把数据量降下来，第 7～9 讲继续在变换域、频域增强与复原方向展开。增强与复原解决「看得清」，分割与特征提取解决「分得开、描述得准」，压缩解决「存得下、传得快」；数学形态学、彩色图像处理与模式识别等专题尚未设讲。</p>`,
        },
      ],
    },
  ],
};

export default ch6;
