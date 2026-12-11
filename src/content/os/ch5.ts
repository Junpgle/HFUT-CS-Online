/* 操作系统 · 第5章 设备管理
 * 依据仓库内 2025 版《第05章 设备管理》课件，并逐页核对 2014 版合订课件。
 * 本次扩充：补齐四种 I/O 控制方式、层次/硬件结构图、缓冲流程图、SPOOLing 数据流、
 * 磁盘结构与访问时间推导、统一请求序列下的磁盘调度计算和辨析。
 */
import type { OsChapter } from './types';

const html = (...lines: string[]) => lines.join('\n');

const diskRouteRow = (label: string, values: number[], top: number) => {
  const x0 = 118;
  const xWidth = 735;
  const yBase = top + 78;
  const yHeight = 58;
  const points = values.map((value, index) => {
    const x = x0 + (xWidth * index) / (values.length - 1);
    const y = yBase - (value / 199) * yHeight;
    return String(x) + ',' + String(y);
  }).join(' ');
  const marks = values.map((value, index) => {
    const x = x0 + (xWidth * index) / (values.length - 1);
    const y = yBase - (value / 199) * yHeight;
    const labelY = y - (index % 2 === 0 ? 9 : -16);
    return '<circle cx="' + x + '" cy="' + y + '" r="4" style="fill:var(--deck-accent);stroke:var(--panel-solid);stroke-width:1.5"/><text x="' + x + '" y="' + labelY + '" text-anchor="middle" font-size="11" style="fill:var(--ink-2)">' + value + '</text>';
  }).join('');
  return '<g><text x="14" y="' + (top + 48) + '" font-size="14" font-weight="700" style="fill:var(--ink)">' + label + '</text><line x1="' + x0 + '" y1="' + yBase + '" x2="' + (x0 + xWidth) + '" y2="' + yBase + '" style="stroke:var(--hairline);stroke-width:1"/><polyline points="' + points + '" fill="none" style="stroke:var(--deck-accent);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round"/>' + marks + '</g>';
};

const diskRoutesSvg = [
  '<svg viewBox="0 0 900 410" width="100%" role="img" aria-label="FCFS、SSTF、SCAN、C-SCAN 四种磁盘调度算法的磁头移动轨迹">',
  '<text x="118" y="15" font-size="11" style="fill:var(--ink-3)">横轴：请求处理顺序　纵向位置：磁道号（0—199）</text>',
  diskRouteRow('FCFS', [100, 55, 58, 39, 18, 90, 160, 150, 38, 184], 18),
  diskRouteRow('SSTF', [100, 90, 58, 55, 39, 38, 18, 150, 160, 184], 112),
  diskRouteRow('SCAN', [100, 150, 160, 184, 199, 90, 58, 55, 39, 38, 18], 206),
  diskRouteRow('C-SCAN', [100, 150, 160, 184, 199, 0, 18, 38, 39, 55, 58, 90], 300),
  '</svg>'
].join('');

const ch: OsChapter = {
  id: 'ch5',
  no: '第5章',
  title: '设备管理',
  subtitle: '第 5 章 · 设备管理',
  lede: '<strong>I/O 系统结构与控制方式</strong>、<strong>缓冲管理</strong>、<strong>设备分配与设备独立性</strong>、<strong>SPOOLing</strong>以及<strong>磁盘存储管理</strong>。本章既考查概念辨析，也常出现缓冲处理时间、磁盘访问时间和磁盘调度算法计算。',
  toc: [
    { id: 'sec-ch5-iosys', text: '1. I/O 系统', level: 2 },
    { id: 'sec-ch5-iosys-h1', text: 'I/O 系统的层次结构与硬件结构', level: 3 },
    { id: 'sec-ch5-iosys-h2', text: 'I/O 控制方式', level: 3 },
    { id: 'sec-ch5-iosys-h3', text: '通道指令与通道程序', level: 3 },
    { id: 'sec-ch5-buffer', text: '2. 缓冲管理', level: 2 },
    { id: 'sec-ch5-buffer-h1', text: '缓冲的引入', level: 3 },
    { id: 'sec-ch5-buffer-h2', text: '单缓冲、双缓冲、循环缓冲与缓冲池', level: 3 },
    { id: 'sec-ch5-buffer-h3', text: '单缓冲与双缓冲', level: 3 },
    { id: 'sec-ch5-buffer-h4', text: '循环缓冲', level: 3 },
    { id: 'sec-ch5-buffer-h5', text: '缓冲池', level: 3 },
    { id: 'sec-ch5-alloc', text: '3. 设备分配', level: 2 },
    { id: 'sec-ch5-alloc-h1', text: '设备类型、分配算法与安全性', level: 3 },
    { id: 'sec-ch5-alloc-h2', text: '设备独立性', level: 3 },
    { id: 'sec-ch5-alloc-h3', text: 'SPOOLing 技术', level: 3 },
    { id: 'sec-ch5-disk', text: '4. 磁盘存储管理', level: 2 },
    { id: 'sec-ch5-disk-h1', text: '磁盘工作原理与访问时间', level: 3 },
    { id: 'sec-ch5-disk-h2', text: '磁盘调度算法', level: 3 },
    { id: 'sec-ch5-disk-h3', text: '磁盘高速缓存与提高磁盘 I/O 速度', level: 3 },
    { id: 'sec-ch5-exercise', text: '5. 本章复习与习题', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch5-iosys',
      heading: '1. I/O 系统',
      blocks: [{
        type: 'html',
        html: html(
          '<h3 id="sec-ch5-iosys-h1">I/O 系统的层次结构与硬件结构</h3>',
          '<h4>（1）I/O 系统的层次结构</h4>',
          '<p>I/O 系统不是由 CPU 直接面对每一种设备完成全部工作，而是把 I/O 请求分层处理。上层提出抽象请求，下层逐步把请求翻译成设备能够执行的操作；设备完成操作后，状态和结果再逐层返回。</p>',
          '<svg viewBox="0 0 900 350" width="100%" role="img" aria-label="I/O 系统五层软件与硬件结构">',
          '<defs><marker id="ch5-layer-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font)"><g style="fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2">',
          '<rect x="90" y="18" width="390" height="48" rx="8"/><rect x="90" y="82" width="390" height="48" rx="8"/><rect x="90" y="146" width="390" height="48" rx="8"/><rect x="90" y="210" width="390" height="48" rx="8"/><rect x="90" y="274" width="390" height="48" rx="8"/>',
          '</g><g text-anchor="middle" style="fill:var(--ink);font-size:15px;font-weight:700">',
          '<text x="285" y="48">用户层软件</text><text x="285" y="112">设备独立性软件</text><text x="285" y="176">设备驱动程序</text><text x="285" y="240">中断处理程序</text><text x="285" y="304">硬件</text>',
          '</g><g style="fill:var(--ink-2);font-size:12.5px">',
          '<text x="515" y="47">产生 I/O 请求、格式化 I/O、SPOOLing</text><text x="515" y="111">逻辑设备映射、保护、缓冲、分配</text><text x="515" y="175">设置设备寄存器、启动设备、检查状态</text><text x="515" y="239">处理中断、报告完成或错误、唤醒进程</text><text x="515" y="303">控制器和设备执行实际 I/O 操作</text>',
          '</g><g fill="none" style="stroke:var(--ink-3);stroke-width:1.5">',
          '<path d="M285 66 V80 M285 130 V144 M285 194 V208 M285 258 V272" marker-end="url(#ch5-layer-arrow)"/><path d="M62 25 V316" marker-end="url(#ch5-layer-arrow)"/><path d="M72 316 V25" marker-end="url(#ch5-layer-arrow)"/>',
          '</g><g style="fill:var(--ink-3);font-size:11px"><text x="18" y="170" transform="rotate(-90 18 170)">请求向下传递</text><text x="84" y="170" transform="rotate(-90 84 170)">完成状态向上返回</text></g></g></svg>',
          '<p class="fig-cap">图 5-1　I/O 系统的层次结构：请求向下分解为设备操作，完成状态沿相反方向返回。</p>',
          '<table class="tbl"><thead><tr><th>层次</th><th>主要职责</th><th>理解方式</th></tr></thead><tbody>',
          '<tr><td>用户层软件</td><td>组织读写请求、格式化输入输出、使用 SPOOLing 等服务。</td><td>告诉系统“我要读什么、写到哪里”。</td></tr>',
          '<tr><td>设备独立性软件</td><td>逻辑设备映射、设备保护、缓冲管理、设备分配。</td><td>把抽象设备请求转成可分配的具体资源。</td></tr>',
          '<tr><td>设备驱动程序</td><td>针对具体控制器设置命令、参数和状态寄存器。</td><td>把通用请求翻译成某型号控制器能理解的命令。</td></tr>',
          '<tr><td>中断处理程序</td><td>响应设备中断，处理完成状态或错误，并唤醒等待进程。</td><td>设备“做完了”后通知操作系统。</td></tr>',
          '<tr><td>硬件</td><td>控制器、通道及 I/O 设备，执行真正的数据传送。</td><td>最终执行读、写、打印等物理操作。</td></tr>',
          '</tbody></table>',
          '<p><strong>辨析：</strong>设备驱动程序负责“怎样操作这类设备”；中断处理程序负责“设备发来中断后怎样收尾”。二者都属于 I/O 软件，但触发时机和职责不同。</p>',
          '<h4>（2）I/O 系统的硬件基本结构</h4>',
          '<p>硬件结构中，CPU、主存和 I/O 接口通过系统总线连接。输入设备通过输入接口接入，输出设备通过输出接口接入；接口/控制器负责在设备侧信号与总线侧数据之间进行转换。</p>',
          '<svg viewBox="0 0 900 330" width="100%" role="img" aria-label="CPU、存储器、输入输出接口和三类总线连接图">',
          '<defs><marker id="ch5-hw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2">',
          '<rect x="28" y="22" width="150" height="48" rx="8"/><rect x="28" y="100" width="150" height="58" rx="8"/><rect x="280" y="66" width="150" height="72" rx="8"/><rect x="500" y="66" width="150" height="72" rx="8"/><rect x="720" y="100" width="150" height="58" rx="8"/><rect x="720" y="22" width="150" height="48" rx="8"/>',
          '</g><g text-anchor="middle" style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700">',
          '<text x="103" y="52">输入设备</text><text x="103" y="125">输入接口 / 控制器</text><text x="355" y="96">中央处理器 CPU</text><text x="575" y="96">存储器 RAM / ROM</text><text x="795" y="125">输出接口 / 控制器</text><text x="795" y="52">输出设备</text>',
          '</g><g fill="none" style="stroke:var(--ink-3);stroke-width:1.4"><path d="M103 70 V98" marker-end="url(#ch5-hw-arrow)"/><path d="M103 158 V202"/><path d="M795 70 V98" marker-end="url(#ch5-hw-arrow)"/><path d="M795 158 V202"/><path d="M355 138 V202"/><path d="M575 138 V202"/></g>',
          '<g style="stroke-width:2"><line x1="40" y1="210" x2="860" y2="210" style="stroke:var(--deck-accent)"/><line x1="40" y1="244" x2="860" y2="244" style="stroke:var(--ink-3)"/><line x1="40" y1="278" x2="860" y2="278" style="stroke:var(--ink-3)"/></g>',
          '<g style="font-family:var(--font);font-size:13px;font-weight:700"><text x="52" y="202" style="fill:var(--deck-accent)">DB 数据总线</text><text x="52" y="236" style="fill:var(--ink-2)">AB 地址总线</text><text x="52" y="270" style="fill:var(--ink-2)">CB 控制总线</text></g>',
          '<text x="450" y="315" text-anchor="middle" font-size="12" style="fill:var(--ink-3)">CPU、存储器和 I/O 接口通过总线交换数据、地址与控制信号</text></svg>',
          '<p class="fig-cap">图 5-2　I/O 系统的硬件基本结构。DB、AB、CB 分别承担数据、地址和控制信息的传送。</p>',
          '<ul><li><strong>数据总线 DB：</strong>传送数据，通常是双向的。</li><li><strong>地址总线 AB：</strong>指出本次访问的存储单元或 I/O 端口。</li><li><strong>控制总线 CB：</strong>传送读/写、启动、应答、中断等控制信号。</li></ul>',
          '<h4>（3）I/O 系统的组成成分</h4>',
          '<table class="tbl"><thead><tr><th>组成</th><th>定义与作用</th><th>典型内容</th></tr></thead><tbody>',
          '<tr><td>I/O 设备</td><td>具体完成数据输入或输出的设备。</td><td>键盘、打印机、磁盘、显示器等。</td></tr>',
          '<tr><td>设备控制器</td><td>连接 I/O 设备和数据总线，负责设备控制与数据格式转换。</td><td>接收并识别命令、交换数据、报告状态、地址识别、数据缓冲、差错控制。</td></tr>',
          '<tr><td>I/O 通道</td><td>一种专门负责输入/输出的特殊处理器，把原由 CPU 承担的 I/O 控制任务转交给通道。</td><td>具有较简单的指令系统，可执行数据传送指令和设备控制指令；通道程序存放在主存中，与 CPU 共享主存。</td></tr>',
          '</tbody></table>',
          '<p><strong>设备控制器不等于 I/O 通道：</strong>控制器通常面向某类具体设备，负责设备级控制；通道位于更高层，能够执行通道程序并协调多台设备。可以把控制器理解为“设备的专用接口”，把通道理解为“专门管理 I/O 的处理器”。</p>',
          '<p><strong>I/O 设备的两种分类维度：</strong></p>',
          '<table class="tbl"><thead><tr><th>分类依据</th><th>类别</th><th>例子</th><th>关注点</th></tr></thead><tbody>',
          '<tr><td>传输速率</td><td>低速 / 中速 / 高速设备</td><td>键盘 / 打印机 / 磁盘</td><td>设备传输速度快慢。</td></tr>',
          '<tr><td>信息交换单位</td><td>字符设备 / 块设备</td><td>键盘 / 磁盘</td><td>一次交换字符流还是固定大小的数据块。</td></tr>',
          '</tbody></table>',
          '<p class="callout key"><strong>易混点：</strong>“低速/高速”和“字符/块”不是同一条分类轴。前者按速度划分，后者按数据组织与访问方式划分，不能把高速设备直接等同于块设备。</p>',
          '<h4>（4）单通路 I/O 系统与多通路 I/O 系统</h4>',
          '<svg viewBox="0 0 900 240" width="100%" role="img" aria-label="单通路和多通路 I/O 系统结构对比">',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="25" y="20" width="400" height="190" rx="10"/><rect x="475" y="20" width="400" height="190" rx="10"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700"><text x="225" y="44" text-anchor="middle">单通路 I/O 系统</text><text x="675" y="44" text-anchor="middle">多通路 I/O 系统</text></g>',
          '<g style="font-family:var(--font);fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.5"><rect x="52" y="83" width="78" height="34" rx="6"/><rect x="174" y="83" width="82" height="34" rx="6"/><rect x="300" y="64" width="92" height="30" rx="6"/><rect x="300" y="105" width="92" height="30" rx="6"/><rect x="500" y="83" width="78" height="34" rx="6"/><rect x="620" y="58" width="82" height="30" rx="6"/><rect x="620" y="112" width="82" height="30" rx="6"/><rect x="755" y="58" width="92" height="30" rx="6"/><rect x="755" y="112" width="92" height="30" rx="6"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:11.5px;text-anchor:middle"><text x="91" y="105">主存</text><text x="215" y="105">通道</text><text x="346" y="83">控制器 1</text><text x="346" y="124">控制器 2</text><text x="539" y="105">主存</text><text x="661" y="78">通道 1</text><text x="661" y="132">通道 2</text><text x="801" y="77">控制器组 1</text><text x="801" y="131">控制器组 2</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.5"><path d="M130 100 H174 M256 100 H280 V79 H300 M280 100 V120 H300 M578 100 H600 V73 H620 M600 100 V127 H620 M702 73 H755 M702 127 H755"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:11px"><text x="225" y="174" text-anchor="middle">关键通路或设备故障可能影响整条路径</text><text x="675" y="174" text-anchor="middle">具有备用通路/冗余设备，故障时可切换</text></g></svg>',
          '<p class="fig-cap">图 5-3　多通路结构通过冗余通路提高可用性；单通路结构的故障影响范围更大。</p>',
          '<p>单通路结构缺少冗余，容错性较差；多通路结构具有冗余设备或连接路径，发生局部故障时仍可能通过其他路径完成 I/O，容错性较好。多通路的核心价值是<strong>可靠性与可用性</strong>，不只是增加设备数量。</p>',
          '<h3 id="sec-ch5-iosys-h2">I/O 控制方式</h3>',
          '<p>设备管理的一项主要任务，是控制设备与 CPU 或内存之间的数据传送。常见方式有四种：<strong>程序 I/O 方式、中断驱动 I/O 控制方式、直接存储器存取方式（DMA）、通道控制方式</strong>。它们的核心差别是：数据搬运由谁完成、CPU 需要介入多少、一次传送多少数据。</p>',
          '<table class="tbl"><thead><tr><th>方式</th><th>数据传送过程</th><th>CPU 的工作</th><th>主要特点</th></tr></thead><tbody>',
          '<tr><td>程序 I/O</td><td>设备 ↔ CPU 寄存器 ↔ 内存</td><td>反复查询设备状态，并亲自搬运每个字/字节。</td><td>实现简单；忙等待占用 CPU，CPU 与 I/O 并行性差。</td></tr>',
          '<tr><td>中断驱动 I/O</td><td>设备就绪后中断 CPU，由中断服务程序搬运数据。</td><td>启动 I/O 后可执行其他任务；每次设备需要服务时仍要处理中断和搬运数据。</td><td>避免持续忙等；数据量大或中断频繁时 CPU 开销仍较大。</td></tr>',
          '<tr><td>DMA</td><td>设备控制器 / DMA 控制器 ↔ 内存，数据不必逐字经过 CPU。</td><td>CPU 负责设置内存首址、传送方向和字节数，传送完成后处理中断。</td><td>适合成块数据；CPU 只在开始和结束阶段介入，传送期间可并行工作。</td></tr>',
          '<tr><td>通道控制</td><td>通道按主存中的通道程序控制设备与内存交换数据。</td><td>CPU 启动通道程序，通道负责后续多条 I/O 指令和多设备协调。</td><td>通道是专用 I/O 处理器；一个通道可控制多台设备。</td></tr>',
          '</tbody></table>',
          '<svg viewBox="0 0 900 310" width="100%" role="img" aria-label="四种 I/O 控制方式的数据传送与 CPU 介入对比"><defs><marker id="ch5-io-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);font-size:13px;fill:var(--ink)"><text x="18" y="42" font-weight="700">程序 I/O</text><text x="18" y="112" font-weight="700">中断驱动</text><text x="18" y="182" font-weight="700">DMA</text><text x="18" y="252" font-weight="700">通道控制</text></g>',
          '<g style="font-family:var(--font);font-size:12px;text-anchor:middle;fill:var(--ink)"><rect x="150" y="18" width="130" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="355" y="18" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="600" y="18" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="215" y="43">CPU 发命令</text><text x="430" y="43">CPU 轮询状态</text><text x="675" y="43">CPU 搬运数据</text>',
          '<rect x="150" y="88" width="130" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="355" y="88" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="600" y="88" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="215" y="113">CPU 启动 I/O</text><text x="430" y="113">CPU 执行其他任务</text><text x="675" y="113">中断后搬运数据</text>',
          '<rect x="150" y="158" width="130" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="355" y="158" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="600" y="158" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="215" y="183">CPU 设置 DMA</text><text x="430" y="183">DMA 控制器传送整块</text><text x="675" y="183">完成后中断 CPU</text>',
          '<rect x="150" y="228" width="130" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="355" y="228" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="600" y="228" width="150" height="40" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="215" y="253">CPU 启动通道</text><text x="430" y="253">通道执行通道程序</text><text x="675" y="253">通道完成后通知 CPU</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.4"><path d="M280 38 H355 M505 38 H600 M280 108 H355 M505 108 H600 M280 178 H355 M505 178 H600 M280 248 H355 M505 248 H600"/></g>',
          '<text x="450" y="296" text-anchor="middle" font-size="11" style="fill:var(--ink-3)">从程序 I/O 到通道控制，CPU 对每个数据单元的直接参与逐步减少</text></svg>',
          '<p class="fig-cap">图 5-4　四种 I/O 控制方式的典型工作过程。</p>',
          '<h4>① 程序 I/O 方式（轮询 / 忙等待）</h4>',
          '<ol><li>CPU 向设备控制器发出启动命令。</li><li>CPU 不断读取设备状态寄存器，判断设备是否就绪。</li><li>设备就绪后，CPU 通过数据寄存器读取或写入一个数据单位。</li><li>重复查询和搬运，直到全部数据传送完毕。</li></ol>',
          '<p>缺点在于等待期间 CPU 一直忙于查询，无法充分执行其他进程；并且每次数据传送都要 CPU 亲自参与。</p>',
          '<h4>② 中断驱动 I/O 控制方式</h4>',
          '<ol><li>CPU 向设备发出 I/O 命令，随后转去执行其他程序。</li><li>设备准备好一个数据单位或完成某阶段操作时，向 CPU 发出中断请求。</li><li>CPU 暂停当前程序，转入中断服务程序，由 CPU 完成数据寄存器与内存之间的数据搬运。</li><li>中断处理结束后，CPU 返回原程序继续执行；若还有数据，则等待下一次中断。</li></ol>',
          '<p><strong>与程序 I/O 的区别：</strong>中断方式不需要 CPU 持续轮询，CPU 可以在设备工作期间做其他事情；但如果每传送一个字节/字都要中断一次，CPU 仍需频繁介入。</p>',
          '<h4>③ 直接存储器存取方式（DMA）</h4>',
          '<p>DMA（Direct Memory Access）允许在 DMA 控制器管理下，直接在 I/O 设备与内存之间成块传送数据。CPU 不再负责逐个数据单位的搬运。</p>',
          '<ol><li>CPU 初始化 DMA：设置传送方向、内存起始地址和传送字节数等参数。</li><li>DMA 控制器取得总线控制权，设备与内存直接交换数据。</li><li>每传送一个数据单位，DMA 控制器更新地址和计数器。</li><li>计数到达终点后，DMA 控制器释放总线并向 CPU 发出完成中断。</li></ol>',
          '<p><strong>关键：</strong>DMA 的“直接”是指数据不必逐字经过 CPU 寄存器；DMA 控制器仍要占用总线，CPU 与 DMA 可能通过总线周期交替使用内存。</p>',
          '<h4>④ 通道控制方式</h4>',
          '<p>通道是一种专门负责 I/O 的处理器，具有自己的简单指令系统。CPU 只需启动通道，通道便可从主存中取出通道程序，按程序中的指令控制设备、组织多段数据传送，并在完成后通知 CPU。通道没有独立主存，通道程序存放在主存中，与 CPU 共享主存。</p>',
          '<p>与 DMA 相比，DMA 控制器主要按预先设置的地址、方向和计数完成一次数据块传送；通道能够执行一串通道指令，描述更复杂的 I/O 操作，并且一个通道可以控制多台设备。</p>',
          '<h3 id="sec-ch5-iosys-h3">通道指令与通道程序</h3>',
          '<p>通道程序是存放在主存中的一组通道指令。每条通道指令通常包含以下信息：</p>',
          '<ul><li><strong>操作码：</strong>规定具体操作，例如读、写。</li><li><strong>内存地址：</strong>数据传送时主存中的起始地址。</li><li><strong>计数：</strong>本条指令需要传送的数据字节数。</li><li><strong>通道程序结束位 R0：</strong>表示通道程序是否结束。</li><li><strong>记录结束标志 R1：</strong>表示当前记录是否结束。</li></ul>',
          '<p>R0 和 R1 不能混淆：R1 结束的是一条记录，R0 结束的是整个通道程序。一条通道程序可以写出多个记录，因此一条记录结束不代表通道程序结束。</p>',
          '<table class="tbl"><thead><tr><th>指令</th><th>操作</th><th>R0 程序结束</th><th>R1 记录结束</th><th>计数（字节）</th><th>内存地址</th></tr></thead><tbody>',
          '<tr><td>1</td><td>WRITE</td><td>0</td><td>0</td><td>80</td><td>813</td></tr><tr><td>2</td><td>WRITE</td><td>0</td><td>0</td><td>140</td><td>1034</td></tr><tr><td>3</td><td>WRITE</td><td>0</td><td>1</td><td>60</td><td>5830</td></tr><tr><td>4</td><td>WRITE</td><td>0</td><td>1</td><td>300</td><td>2000</td></tr><tr><td>5</td><td>WRITE</td><td>0</td><td>0</td><td>250</td><td>1850</td></tr><tr><td>6</td><td>WRITE</td><td>1</td><td>1</td><td>250</td><td>720</td></tr>',
          '</tbody></table>',
          '<p><strong>读表：</strong>第 1～3 条指令分别从 813、1034、5830 开始传送 80、140、60 字节，前三条合起来构成一个 280 字节记录；第 4 条单独构成一个 300 字节记录；第 5、6 条合起来构成一个 500 字节记录。只有第 6 条的 R0=1，因此通道程序在第 6 条结束。</p>',
          '<div class="callout key"><p class="callout-h">本节记忆主线</p><p>设备控制器负责设备级控制；通道是专用 I/O 处理器。程序 I/O 忙等待，中断方式由 CPU 在中断服务程序中搬运数据，DMA 直接在设备与内存间传送数据块，通道则执行主存中的通道程序。</p></div>'
        )
      }]
    },
    {
      id: 'sec-ch5-buffer',
      heading: '2. 缓冲管理',
      blocks: [{
        type: 'html',
        html: html(
          '<h3 id="sec-ch5-buffer-h1">缓冲的引入</h3>',
          '<p><strong>缓冲区（Buffer）</strong>是内存中用于暂存数据的一块区域，位于数据产生者和数据使用者之间。设备先把数据送入缓冲区，进程再从缓冲区取走；输出时则反向进行。</p>',
          '<p>引入缓冲的三个主要原因：</p>',
          '<ol><li><strong>缓和 CPU 与 I/O 设备速度不匹配的矛盾：</strong>高速 CPU 不必一直等待低速设备，设备也不必要求进程恰好在数据到达的瞬间取走数据。</li><li><strong>减少 CPU 中断频率：</strong>设备可以先积累一批数据，再按缓冲区或数据块为单位通知 CPU，而不是每个字符都引发一次处理。</li><li><strong>提高 CPU 与 I/O 设备的并行性：</strong>设备填充一个缓冲区时，进程可以处理另一个缓冲区中的数据。</li></ol>',
          '<p><strong>缓冲的核心作用：</strong>暂存、解耦和并行。缓冲区并不会让慢速设备本身变快，而是让生产数据与消费数据的两个过程不必严格同步。</p>',
          '<h3 id="sec-ch5-buffer-h2">单缓冲、双缓冲、循环缓冲与缓冲池</h3>',
          '<h4 id="sec-ch5-buffer-h3">（1）单缓冲</h4>',
          '<p>系统只设置一个缓冲区。输入时，设备先把一块数据写入缓冲区；随后数据从缓冲区传送到用户进程工作区，用户进程再进行处理。缓冲区在设备写入和进程取数之间交替使用。</p>',
          '<svg viewBox="0 0 860 220" width="100%" role="img" aria-label="单缓冲中设备输入、缓冲区和用户工作区之间的数据流">',
          '<defs><marker id="ch5-buffer-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="28" y="48" width="190" height="112" rx="10"/><rect x="338" y="75" width="180" height="62" rx="9"/><rect x="640" y="48" width="190" height="112" rx="10"/></g>',
          '<g text-anchor="middle" style="font-family:var(--font);fill:var(--ink);font-size:15px;font-weight:700"><text x="123" y="78">用户进程</text><text x="123" y="110">工作区</text><text x="428" y="111">单个缓冲区</text><text x="735" y="88">I/O 设备</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:2"><path d="M640 106 H520" marker-end="url(#ch5-buffer-arrow)"/><path d="M338 106 H220" marker-end="url(#ch5-buffer-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:12px;text-anchor:middle"><text x="580" y="91">输入 T</text><text x="280" y="91">传送 M</text><text x="123" y="139">处理 C</text></g></svg>',
          '<p class="fig-cap">图 5-5　单缓冲：设备向缓冲区输入，进程再把数据传入自己的工作区。</p>',
          '<p>设设备输入一块数据的时间为 <strong>T</strong>，缓冲区到用户工作区的传送时间为 <strong>M</strong>，用户进程处理一块数据的时间为 <strong>C</strong>。在一个缓冲区可被设备填充、进程处理交替利用的模型中，输入 T 与处理 C 可以重叠，但从缓冲区取数的传送 M 仍需单独完成。</p>',
          '<div class="formula">单缓冲每块处理周期：　<strong>MAX(T, C) + M</strong></div>',
          '<ul><li>若 T ≥ C：设备输入较慢，进程处理可在下一块输入期间完成，周期为 T+M。</li><li>若 T &lt; C：进程处理较慢，设备输入可先完成并等待，周期为 C+M。</li></ul>',
          '<h4>（2）双缓冲（缓冲对换）</h4>',
          '<p>设置缓冲区 1 和缓冲区 2。设备向其中一个缓冲区输入下一块数据时，进程可以从另一个缓冲区取数并处理；两个缓冲区交替承担输入与处理任务。</p>',
          '<svg viewBox="0 0 860 235" width="100%" role="img" aria-label="双缓冲交替输入和处理的流水工作方式"><defs><marker id="ch5-double-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="25" y="55" width="185" height="112" rx="10"/><rect x="350" y="32" width="170" height="58" rx="8"/><rect x="350" y="132" width="170" height="58" rx="8"/><rect x="650" y="55" width="185" height="112" rx="10"/></g>',
          '<g text-anchor="middle" style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700"><text x="117" y="85">用户进程</text><text x="117" y="116">工作区 / 处理 C</text><text x="435" y="67">缓冲区 1</text><text x="435" y="167">缓冲区 2</text><text x="742" y="104">I/O 设备</text></g>',
          '<g fill="none" style="stroke:var(--deck-accent);stroke-width:2"><path d="M650 83 H522" marker-end="url(#ch5-double-arrow)"/><path d="M650 142 H522" marker-end="url(#ch5-double-arrow)"/></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:2"><path d="M350 62 H215" marker-end="url(#ch5-double-arrow)"/><path d="M350 162 H215" marker-end="url(#ch5-double-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:12px;text-anchor:middle"><text x="585" y="69">输入 T</text><text x="280" y="48">传送 M</text><text x="585" y="128">输入 T</text><text x="280" y="148">传送 M</text><text x="430" y="218">阶段 1：设备填充缓冲区 1，进程处理缓冲区 2；阶段 2：两者交换角色。</text></g></svg>',
          '<p class="fig-cap">图 5-6　双缓冲通过两个缓冲区交替工作，使输入和处理能够流水重叠。</p>',
          '<div class="formula">双缓冲每块处理周期（按本章课件模型）：　<strong>MAX(T, C)</strong></div>',
          '<p>双缓冲的价值不是简单地把缓冲区容量扩大一倍，而是让设备输入和进程处理可以同时进行。若题目采用本章课件的计算模型，直接使用 MAX(T,C)；若题目额外给出不可重叠的独立传送阶段，应按题目给定的时序重新分析。</p>',
          '<h4 id="sec-ch5-buffer-h4">（3）循环缓冲</h4>',
          '<p>循环缓冲由多个缓冲区组成一个逻辑上的环。输入设备作为生产者，依次把数据写入空缓冲区；用户进程作为消费者，依次从装满数据的缓冲区取数。缓冲区被消费后重新变为空缓冲区，回到环中继续使用。</p>',
          '<svg viewBox="0 0 860 250" width="100%" role="img" aria-label="由多个缓冲区组成的循环缓冲结构">',
          '<defs><marker id="ch5-ring-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="70" y="72" width="92" height="62" rx="8"/><rect x="195" y="72" width="92" height="62" rx="8"/><rect x="320" y="72" width="92" height="62" rx="8"/><rect x="445" y="72" width="92" height="62" rx="8"/><rect x="570" y="72" width="92" height="62" rx="8"/><rect x="695" y="72" width="92" height="62" rx="8"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:13px;text-anchor:middle;font-weight:700"><text x="116" y="108">缓冲区 1</text><text x="241" y="108">缓冲区 2</text><text x="366" y="108">缓冲区 3</text><text x="491" y="108">缓冲区 4</text><text x="616" y="108">缓冲区 5</text><text x="741" y="108">缓冲区 n</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.8"><path d="M162 103 H193 M287 103 H318 M412 103 H443 M537 103 H568 M662 103 H693" marker-end="url(#ch5-ring-arrow)"/><path d="M741 136 V190 H116 V138" marker-end="url(#ch5-ring-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:12px;text-anchor:middle"><text x="116" y="42">输入端：写入空缓冲区</text><text x="741" y="42">处理端：取走满缓冲区</text><text x="430" y="218">消费完成的缓冲区重新变空，回到循环中</text></g></svg>',
          '<p class="fig-cap">图 5-7　循环缓冲：多个缓冲区按环形次序重复使用。</p>',
          '<p><strong>实现时通常维护两个位置指针：</strong>输入指针指向下一个可写入的位置，输出指针指向下一个可读取的位置。还需要用计数器、状态位或信号量区分“空”和“满”，否则输入指针追上输出指针时，无法判断缓冲区究竟是空还是已满。</p>',
          '<ul><li>缓冲区全满：生产者不能继续写入，应等待消费者取走数据。</li><li>缓冲区全空：消费者没有数据可取，应等待生产者写入数据。</li><li>生产者和消费者对同一缓冲区的状态修改必须同步，避免覆盖尚未处理的数据或重复读取。</li></ul>',
          '<h4 id="sec-ch5-buffer-h5">（4）缓冲池（公用缓冲池）</h4>',
          '<p>缓冲池不是为某一个设备固定设置一组缓冲区，而是在系统中建立一组可供多个进程、多个 I/O 操作共享的缓冲区，并用队列组织它们。</p>',
          '<svg viewBox="0 0 860 300" width="100%" role="img" aria-label="缓冲池中的空缓冲队列、输入队列和输出队列"><defs><marker id="ch5-pool-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="210" y="22" width="440" height="60" rx="8"/><rect x="210" y="118" width="440" height="60" rx="8"/><rect x="210" y="214" width="440" height="60" rx="8"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700"><text x="230" y="44">空缓冲队列</text><text x="230" y="140">输入队列</text><text x="230" y="236">输出队列</text></g>',
          '<g style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.2"><rect x="350" y="36" width="34" height="28" rx="4"/><rect x="394" y="36" width="34" height="28" rx="4"/><rect x="438" y="36" width="34" height="28" rx="4"/><rect x="482" y="36" width="34" height="28" rx="4"/><rect x="350" y="132" width="34" height="28" rx="4"/><rect x="394" y="132" width="34" height="28" rx="4"/><rect x="438" y="132" width="34" height="28" rx="4"/><rect x="482" y="132" width="34" height="28" rx="4"/><rect x="350" y="228" width="34" height="28" rx="4"/><rect x="394" y="228" width="34" height="28" rx="4"/><rect x="438" y="228" width="34" height="28" rx="4"/><rect x="482" y="228" width="34" height="28" rx="4"/></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.8"><path d="M170 150 H198" marker-end="url(#ch5-pool-arrow)"/><path d="M650 150 H690" marker-end="url(#ch5-pool-arrow)"/><path d="M690 150 V52 H652" marker-end="url(#ch5-pool-arrow)"/><path d="M170 246 H198" marker-end="url(#ch5-pool-arrow)"/><path d="M650 246 H690" marker-end="url(#ch5-pool-arrow)"/><path d="M690 246 V52 H652" marker-end="url(#ch5-pool-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:11px"><text x="18" y="154">输入设备 / 进程</text><text x="700" y="154">输入数据供进程提取</text><text x="18" y="250">用户进程</text><text x="700" y="250">输出设备提取</text><text x="430" y="292" text-anchor="middle">GetBuf：从相应队列取缓冲区；PutBuf：把缓冲区归还或送入目标队列</text></g></svg>',
          '<p class="fig-cap">图 5-8　缓冲池通过空缓冲、输入、输出三个队列管理公用缓冲区。</p>',
          '<p>缓冲池的两个基本操作是 <code>GetBuf()</code> 和 <code>PutBuf()</code>：前者从指定队列取得一个缓冲区，后者把缓冲区放回或转入指定队列。四种典型工作方式如下：</p>',
          '<table class="tbl"><thead><tr><th>工作方式</th><th>缓冲区流向</th><th>含义</th></tr></thead><tbody>',
          '<tr><td>收容输入</td><td>空缓冲队列 → 输入设备填充 → 输入队列</td><td>设备取得空缓冲区，写入数据后将其挂入输入队列。</td></tr>',
          '<tr><td>提取输入</td><td>输入队列 → 用户进程处理 → 空缓冲队列</td><td>进程取走已输入的数据，使用完后归还缓冲区。</td></tr>',
          '<tr><td>收容输出</td><td>空缓冲队列 → 用户进程填充 → 输出队列</td><td>进程申请空缓冲区，写入待输出数据后挂入输出队列。</td></tr>',
          '<tr><td>提取输出</td><td>输出队列 → 输出设备取数 → 空缓冲队列</td><td>设备取走待输出数据，完成后归还缓冲区。</td></tr>',
          '</tbody></table>',
          '<h4>（5）四种缓冲方式对比</h4>',
          '<table class="tbl"><thead><tr><th>方式</th><th>缓冲区组织</th><th>主要解决的问题</th><th>关键记忆点</th></tr></thead><tbody>',
          '<tr><td>单缓冲</td><td>一个缓冲区</td><td>在设备和进程之间暂存数据。</td><td>设备输入与进程处理可部分重叠，传送 M 另计。</td></tr>',
          '<tr><td>双缓冲</td><td>两个缓冲区交替</td><td>让输入下一块与处理上一块并行。</td><td>课件模型周期为 MAX(T,C)。</td></tr>',
          '<tr><td>循环缓冲</td><td>多个缓冲区首尾相接</td><td>连续生产、连续消费数据流。</td><td>生产者/消费者、输入输出指针、空满同步。</td></tr>',
          '<tr><td>缓冲池</td><td>多个公用缓冲区 + 三类队列</td><td>多个进程和设备共享缓冲资源。</td><td>空缓冲、输入、输出队列；GetBuf/PutBuf。</td></tr>',
          '</tbody></table>',
          '<div class="callout key"><p class="callout-h">缓冲管理易错点</p><p>双缓冲不等于缓冲池：双缓冲强调两个缓冲区交替工作；缓冲池强调公用缓冲区按队列动态分配。循环缓冲强调环形复用和生产者—消费者同步。</p></div>'
        )
      }]
    },
    {
      id: 'sec-ch5-alloc',
      heading: '3. 设备分配',
      blocks: [{
        type: 'html',
        html: html(
          '<h3 id="sec-ch5-alloc-h1">设备类型、分配算法与安全性</h3>',
          '<h4>（1）设备类型对分配方式的影响</h4>',
          '<table class="tbl"><thead><tr><th>设备类型</th><th>定义</th><th>分配方式</th><th>例子 / 说明</th></tr></thead><tbody>',
          '<tr><td>独占设备</td><td>一段时间内只允许一个进程使用。</td><td>独占分配</td><td>传统打印机等。分配后由一个进程独占，直至释放。</td></tr>',
          '<tr><td>共享设备</td><td>一段时间内允许多个进程同时访问。</td><td>共享分配</td><td>磁盘。通常要求可寻址、可随机访问，多个进程可并发请求不同数据。</td></tr>',
          '<tr><td>虚拟设备</td><td>通过技术把一台独占设备改造成逻辑上可供多个用户共享的设备。</td><td>共享分配</td><td>利用 SPOOLing 把多个打印任务排队，形成虚拟打印机。</td></tr>',
          '</tbody></table>',
          '<p><strong>独占、共享、虚拟的区别：</strong>独占与共享描述设备本身允许怎样被使用；虚拟设备描述操作系统通过技术改变用户看到的使用方式。虚拟设备背后仍可能只有一台物理独占设备。</p>',
          '<h4 id="sec-ch5-alloc-h4">（2）设备分配算法与安全性</h4>',
          '<p><strong>设备分配算法：</strong>常见有先来先服务、优先级高者优先。先来先服务较公平，优先级算法可让紧急任务先获得设备，但低优先级任务可能等待较久。</p>',
          '<p><strong>设备分配的安全性：</strong>本章把串行分配概括为较安全的方式，把并行分配概括为不安全方式：</p>',
          '<ul><li><strong>串行分配：</strong>进程一次只使用一台设备，当前设备使用完并释放后，再申请下一台设备。这样可以减少进程同时占有多种设备所形成的等待关系。</li><li><strong>并行分配：</strong>进程可以同时申请并占有多台设备，设备利用率和并行程度可能更高，但多个进程可能形成“各自占有一部分、继续等待另一部分”的局面。</li></ul>',
          '<p><strong>死锁例子：</strong>进程 P1 已占有打印机，继续等待磁带机；进程 P2 已占有磁带机，继续等待打印机。双方都不释放已有设备，形成循环等待，谁也无法继续。</p>',
          '<div class="callout key"><p class="callout-h">重要限定</p><p>“一次申请一台”只有在使用后及时释放、不长期持有旧设备的前提下，才能有效减少占有并等待。若进程逐台申请却一直保留已占有设备，仍可能发生死锁。这里的串行/并行分配是本节的设备分配安全性讨论，不等同于银行家算法对系统安全状态的完整检测。</p></div>',
          '<h3 id="sec-ch5-alloc-h2">设备独立性</h3>',
          '<h4>（1）基本概念</h4>',
          '<p><strong>设备独立性</strong>是指用户程序独立于具体使用的物理设备。程序提出的是对某类 I/O 功能的请求，而不是把程序写死为只能访问某一台具体设备。</p>',
          '<h4>（2）逻辑设备与物理设备</h4>',
          '<ul><li><strong>物理设备：</strong>程序实际执行时使用的具体设备，例如编号为 3 的某台终端或编号为 5 的某台打印机。</li><li><strong>逻辑设备：</strong>对一组具有相同功能的物理设备进行抽象后形成的名称，例如逻辑打印机。</li></ul>',
          '<p>程序编写时使用逻辑设备名；程序运行时，操作系统再选择一台可用的物理设备完成实际操作。逻辑名称和物理设备之间的映射由逻辑设备表（LUT）完成。</p>',
          '<svg viewBox="0 0 860 190" width="100%" role="img" aria-label="逻辑设备名称经逻辑设备表映射到物理设备和驱动程序"><defs><marker id="ch5-map-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="24" y="55" width="180" height="76" rx="9"/><rect x="320" y="35" width="220" height="116" rx="9"/><rect x="656" y="55" width="180" height="76" rx="9"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700;text-anchor:middle"><text x="114" y="85">用户程序</text><text x="114" y="108">逻辑设备名</text><text x="430" y="61">逻辑设备表 LUT</text><text x="430" y="90">逻辑名 → 物理设备名</text><text x="430" y="116">驱动程序入口</text><text x="746" y="85">物理设备</text><text x="746" y="108">实际执行 I/O</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.8"><path d="M204 93 H318" marker-end="url(#ch5-map-arrow)"/><path d="M540 93 H654" marker-end="url(#ch5-map-arrow)"/></g></svg>',
          '<p class="fig-cap">图 5-9　设备独立性通过 LUT 将程序使用的逻辑设备名映射到具体物理设备。</p>',
          '<table class="tbl"><thead><tr><th>逻辑设备名</th><th>物理设备名</th><th>驱动程序入口</th></tr></thead><tbody><tr><td><code>/dev/tty</code></td><td>3</td><td><code>0x00001024</code></td></tr><tr><td><code>/dev/printer</code></td><td>5</td><td><code>0x00002034</code></td></tr></tbody></table>',
          '<p>逻辑设备表通常按用户建立。不同用户可以拥有不同的逻辑设备映射，因此同一个逻辑设备名在不同用户环境下可以映射到不同物理设备。</p>',
          '<h4>（3）设备独立性的优点</h4>',
          '<ol><li><strong>设备分配更灵活：</strong>若程序直接请求某台物理设备，而该设备正被占用，即使还有同类设备空闲，程序也可能等待；若请求逻辑设备，系统可从同类设备中选择一台可用设备。</li><li><strong>容易实现 I/O 重定向：</strong>程序不变，只需改变逻辑设备表中的映射，就能把输出从屏幕改到打印机，或把输入从键盘改为文件。</li></ol>',
          '<p><strong>辨析：</strong>设备独立性解决的是“程序如何不依赖某台具体设备”；SPOOLing 解决的是“如何让多个用户逻辑上共享一台独占设备”。二者相关，但不是同一个概念。</p>',
          '<h3 id="sec-ch5-alloc-h3">SPOOLing 技术</h3>',
          '<h4>（1）SPOOLing 的由来与基本思想</h4>',
          '<p>SPOOLing（Simultaneous Peripheral Operations On-Line，假脱机技术）用于缓和 CPU 与低速 I/O 设备之间的速度矛盾。</p>',
          '<p><strong>脱机输入/输出：</strong>早期使用专门的外围控制机，把低速输入设备上的数据先传送到高速磁盘；输出时则先把数据写到磁盘，再由外围控制机送到低速输出设备。这样主机不必一直等待低速设备。</p>',
          '<p><strong>联机 SPOOLing：</strong>引入多道程序后，可以由主机中的输入进程和输出进程模拟外围控制机的工作。数据先经过内存缓冲区，再暂存在磁盘的输入井或输出井中，由后台进程异步完成后续 I/O。</p>',
          '<h4>（2）SPOOLing 的基本组成</h4>',
          '<ul><li><strong>输入井和输出井：</strong>在磁盘上开辟的存储区域，分别暂存输入数据和等待输出的数据。</li><li><strong>输入缓冲区和输出缓冲区：</strong>在内存中设置的缓冲区，用于设备与磁盘之间的数据交换。</li><li><strong>输入进程和输出进程：</strong>在后台运行，负责把数据从设备搬到磁盘，或从磁盘搬到设备。</li></ul>',
          '<svg viewBox="0 0 900 300" width="100%" role="img" aria-label="SPOOLing 假脱机打印流程图">',
          '<defs><marker id="ch5-spool-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="18" y="38" width="150" height="62" rx="8"/><rect x="220" y="38" width="160" height="62" rx="8"/><rect x="438" y="38" width="180" height="62" rx="8"/><rect x="438" y="190" width="180" height="62" rx="8"/><rect x="700" y="190" width="180" height="62" rx="8"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:13px;text-anchor:middle;font-weight:700"><text x="93" y="65">Word / Excel</text><text x="93" y="84">用户程序</text><text x="300" y="65">输出缓冲区</text><text x="300" y="84">内存</text><text x="528" y="65">输出井</text><text x="528" y="84">磁盘任务队列</text><text x="528" y="217">输出进程</text><text x="528" y="236">后台取出任务</text><text x="790" y="217">打印机</text><text x="790" y="236">物理输出</text></g>',
          '<g fill="none" style="stroke:var(--deck-accent);stroke-width:2"><path d="M168 69 H218" marker-end="url(#ch5-spool-arrow)"/><path d="M380 69 H436" marker-end="url(#ch5-spool-arrow)"/><path d="M528 100 V188" marker-end="url(#ch5-spool-arrow)"/><path d="M618 221 H698" marker-end="url(#ch5-spool-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:11px;text-anchor:middle"><text x="194" y="55">提交打印任务</text><text x="407" y="55">写入磁盘</text><text x="568" y="147">按队列取任务</text><text x="658" y="208">送往设备</text></g>',
          '<g style="font-family:var(--font);fill:var(--ink-3);font-size:11px"><text x="20" y="150">输入方向对应：输入设备 → 输入缓冲区 → 输入井 → 用户进程</text><text x="20" y="173">输入井与输出井都位于磁盘；输入/输出缓冲区位于内存。</text></g></svg>',
          '<p class="fig-cap">图 5-10　共享打印机的 SPOOLing 流程：用户提交任务后先写入磁盘输出井，后台输出进程再按队列送往打印机。</p>',
          '<h4>（3）共享打印机的工作过程</h4>',
          '<ol><li>用户程序发出打印请求，把打印数据交给系统，而不是直接独占打印机。</li><li>系统将数据写入内存输出缓冲区，再由输出进程保存到磁盘输出井。</li><li>打印任务进入输出队列，用户程序可以继续运行，不必等待纸张真正打印完成。</li><li>输出进程按队列顺序取出任务，将数据送给打印机完成物理输出。</li></ol>',
          '<p><strong>SPOOLing 的特点：</strong>提高应用程序提交 I/O 请求的速度；把独占设备改造成逻辑上可共享的虚拟设备；实现脱机输入/输出效果。</p>',
          '<div class="callout key"><p class="callout-h">不要误解“共享打印机”</p><p>多个进程可以同时提交打印任务，并由系统排队管理；但一台物理打印机在同一时刻仍然只能执行有限的实际打印操作。SPOOLing 实现的是逻辑共享和异步排队，不是让一台打印机同时打印多份任务。</p></div>'
        )
      }]
    },
    {
      id: 'sec-ch5-disk',
      heading: '4. 磁盘存储管理',
      blocks: [{
        type: 'html',
        html: html(
          '<h3 id="sec-ch5-disk-h1">磁盘工作原理与访问时间</h3>',
          '<h4>（1）磁盘的物理结构</h4>',
          '<p>传统磁盘由多个盘片（platter）构成，盘片绕主轴高速旋转；每个盘面有一个或多个磁头，磁头沿半径方向移动以定位磁道。课件列举的典型转速有 5400 RPM、7200 RPM 和 10000 RPM。</p>',
          '<svg viewBox="0 0 900 310" width="100%" role="img" aria-label="磁盘盘面磁道扇区与多盘片柱面示意图">',
          '<g style="font-family:var(--font);stroke:var(--hairline);stroke-width:1.2"><circle cx="190" cy="150" r="118" style="fill:var(--panel-2)"/><circle cx="190" cy="150" r="92" fill="none"/><circle cx="190" cy="150" r="66" fill="none"/><circle cx="190" cy="150" r="40" fill="none"/><circle cx="190" cy="150" r="14" style="fill:var(--ink-3)"/></g>',
          '<g fill="none" style="stroke:var(--hairline);stroke-width:1.1"><path d="M190 32 V268 M72 150 H308 M107 67 L273 233 M107 233 L273 67 M146 36 L234 264 M72 109 L308 191 M72 191 L308 109 M146 264 L234 36"/></g>',
          '<path d="M190 150 L273 67 A118 118 0 0 1 308 150 Z" style="fill:var(--deck-accent);opacity:.28;stroke:var(--deck-accent);stroke-width:1.5"/>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:13px"><text x="190" y="18" text-anchor="middle" font-weight="700">盘面俯视图</text><text x="310" y="75">扇区 sector</text><text x="292" y="176">磁道 track</text><text x="160" y="154" fill="var(--panel-solid)">主轴</text><path d="M306 82 L276 100" style="stroke:var(--deck-accent);stroke-width:1.5;fill:none"/><path d="M284 174 L254 160" style="stroke:var(--deck-accent);stroke-width:1.5;fill:none"/></g>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="540" y="52" width="240" height="42" rx="5"/><rect x="540" y="112" width="240" height="42" rx="5"/><rect x="540" y="172" width="240" height="42" rx="5"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:13px;text-anchor:middle"><text x="660" y="78">盘片 1：同半径磁道</text><text x="660" y="138">盘片 2：同半径磁道</text><text x="660" y="198">盘片 3：同半径磁道</text></g>',
          '<path d="M700 32 V230" style="stroke:var(--deck-accent);stroke-width:2;stroke-dasharray:5 4"/><g style="font-family:var(--font);fill:var(--ink-2);font-size:12px"><text x="705" y="252">同一半径上的磁道</text><text x="705" y="270">共同构成柱面</text><text x="540" y="18">多盘片侧视示意</text></g></svg>',
          '<p class="fig-cap">图 5-11　盘面由磁道和扇区组成；多个盘面上半径相同的磁道构成柱面。</p>',
          '<ul><li><strong>磁道（track）：</strong>盘面上以主轴为中心的一圈同心圆轨迹。</li><li><strong>扇区（sector）：</strong>磁道沿圆周方向划分出的存储区域，是磁盘物理存储的基本单位之一。</li><li><strong>磁头（head）：</strong>负责读写某个盘面。</li><li><strong>柱面（cylinder）：</strong>不同盘面上半径相同、位置对应的一组磁道。磁头切换盘面通常比磁臂跨越磁道更快。</li></ul>',
          '<p>课件中的磁盘数据定位由<strong>磁头号、磁道号、扇区号</strong>确定。可把它理解为：先选哪个盘面/磁头，再选该盘面的哪一圈磁道，最后选该磁道上的哪个扇区。</p>',
          '<h4>（2）磁盘访问时间</h4>',
          '<p>一次磁盘访问通常由寻道、旋转等待和数据传输三个阶段组成：</p>',
          '<div class="formula">T = T<sub>s</sub> + T<sub>r</sub> + T<sub>t</sub></div>',
          '<svg viewBox="0 0 860 155" width="100%" role="img" aria-label="磁盘访问时间的寻道、旋转延迟和传输三个阶段">',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="22" y="38" width="250" height="60" rx="8"/><rect x="305" y="38" width="250" height="60" rx="8"/><rect x="588" y="38" width="250" height="60" rx="8"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:14px;font-weight:700;text-anchor:middle"><text x="147" y="64">寻道时间 Ts</text><text x="147" y="84" font-size="11" font-weight="400">磁头移动到目标磁道</text><text x="430" y="64">旋转延迟 Tr</text><text x="430" y="84" font-size="11" font-weight="400">等待目标扇区转到磁头下方</text><text x="713" y="64">传输时间 Tt</text><text x="713" y="84" font-size="11" font-weight="400">读写目标数据</text></g>',
          '<g fill="none" style="stroke:var(--ink-3);stroke-width:1.8"><path d="M272 68 H303 M555 68 H586"/></g><text x="430" y="130" text-anchor="middle" font-size="12" style="fill:var(--ink-2)">访问时间 = 找到磁道 + 等待扇区旋转到位 + 真正传输数据</text></svg>',
          '<p class="fig-cap">图 5-12　一次磁盘访问的三个时间组成部分。</p>',
          '<ul><li><strong>寻道时间 Ts：</strong>磁头移动到目标磁道所需时间，课件给出的典型值为 8～10 ms。</li><li><strong>旋转延迟时间 Tr：</strong>目标扇区旋转到磁头下方所需时间。若磁盘每秒转 r 圈，平均等待半圈，故 Tr = 1/(2r)。</li><li><strong>传输时间 Tt：</strong>真正读写数据所需时间。若每磁道有 N 字节、需要传送 b 字节，则 Tt = b/(rN)。</li></ul>',
          '<p><strong>单位特别注意：</strong>公式中的 r 是“每秒转数”（转/秒），不能直接把 RPM（转/分钟）代入。先换算 r = RPM/60，再计算秒，最后按需要换成毫秒。</p>',
          '<table class="tbl"><thead><tr><th>转速</th><th>每秒转数 r</th><th>Ts（ms）</th><th>Tr（ms）</th><th>Tt（ms）</th></tr></thead><tbody><tr><td>5400 RPM</td><td>90</td><td>8～10</td><td>5.5</td><td>0.1</td></tr><tr><td>7200 RPM</td><td>120</td><td>8～10</td><td>4.3</td><td>0.07</td></tr><tr><td>10000 RPM</td><td>166.67</td><td>8～10</td><td>3</td><td>0.05</td></tr></tbody></table>',
          '<p>表中传输时间按 b/N = 1/128 估算。以 7200 RPM 为例：r=7200/60=120 转/秒；平均旋转延迟 Tr=1/(2×120) 秒≈4.17 ms；若 b/N=1/128，则 Tt=1/(120×128) 秒≈0.065 ms。与寻道时间相比，旋转延迟和传输时间都较小。</p>',
          '<div class="callout key"><p class="callout-h">结论与考试提醒</p><p>典型磁盘访问中 Ts &gt; Tr ≫ Tt，寻道时间通常是主要开销。因此磁盘调度算法主要试图减少磁头移动距离，也就是降低平均寻道时间。</p></div>',
          '<h3 id="sec-ch5-disk-h2">磁盘调度算法</h3>',
          '<p>磁盘是多个进程共享的设备。当多个进程同时请求不同磁道时，操作系统需要决定先处理哪个请求。由于寻道时间通常占访问时间的大头，磁盘调度的主要目标是<strong>减少磁头移动距离，降低平均寻道时间</strong>。</p>',
          '<h4>（1）统一计算例题</h4>',
          '<p>请求磁道序列：<strong>55、58、39、18、90、160、150、38、184</strong>；初始磁头位于<strong>100 号磁道</strong>。为了计算 SCAN 和 C-SCAN，按磁道范围 0～199，初始移动方向为磁道号增加。</p>',
          '<p class="callout key"><strong>数据核对：</strong>原课件正文给出的请求序列为 55、58、39、18、90、160、150、38、184；配套轨迹图中仍能看到另一组旧样例标注。下面统一按正文序列和起始磁头 100 计算，避免把两组数据混在一起。</p>',
          '<h4>① 先来先服务（FCFS）</h4>',
          '<p>按照请求到达的先后次序服务。算法简单、公平，每个请求都能按队列顺序得到处理，不容易发生请求长期饥饿；但磁头可能在磁盘上来回大幅移动。</p>',
          '<p><strong>服务顺序：</strong>100 → 55 → 58 → 39 → 18 → 90 → 160 → 150 → 38 → 184。</p>',
          '<p><strong>移动距离：</strong>|100−55|+|55−58|+|58−39|+|39−18|+|18−90|+|90−160|+|160−150|+|150−38|+|38−184|</p>',
          '<div class="formula">总移动距离 = 45+3+19+21+72+70+10+112+146 = <strong>498</strong><br/>平均寻道距离 = 498/9 ≈ <strong>55.3 个磁道</strong></div>',
          '<h4>② 最短寻道时间优先（SSTF）</h4>',
          '<p>每次从尚未处理的请求中，选择与当前磁头位置距离最近的磁道。它通常比 FCFS 有更短的平均寻道距离，但可能长期优先服务附近的新请求，使远处请求等待很久，出现<strong>磁臂粘着 / 饥饿</strong>现象。</p>',
          '<h5>磁臂粘着（饥饿）现象：为什么会发生？</h5>',
          '<p>“磁臂粘着”不是磁盘机械臂真的卡住，而是 SSTF 的<strong>就近优先</strong>规则造成的调度偏向：每次只比较当前磁头到各个待处理请求的距离。如果某个远处请求已经等待，而磁头附近又持续有新请求到达，SSTF 可能一再选择这些近处请求，磁头便长期在局部磁道附近活动；远处请求不断被推迟，严重时可能无限期等待，这就是<strong>饥饿（starvation）</strong>。</p>',
          '<p><strong>例子：</strong>磁头当前位于 50 号磁道，队列中有一个等待中的 0 号磁道请求。假设每次准备选择下一个请求前，磁头附近又陆续到达 51、52、53……号磁道的请求：</p>',
          '<table class="tbl"><thead><tr><th>选择轮次</th><th>当前磁头</th><th>新到达的近处请求</th><th>SSTF 选择</th><th>远处请求 0</th></tr></thead><tbody>',
          '<tr><td>第 1 轮</td><td>50</td><td>51</td><td>51（距离 1）</td><td>继续等待（距离 50）</td></tr>',
          '<tr><td>第 2 轮</td><td>51</td><td>52</td><td>52（距离 1）</td><td>继续等待（距离 51）</td></tr>',
          '<tr><td>第 3 轮</td><td>52</td><td>53</td><td>53（距离 1）</td><td>继续等待（距离 52）</td></tr>',
          '</tbody></table>',
          '<p>只要附近请求持续到达，磁头就可能跟着这些请求向前移动，而 0 号磁道请求始终不是“最近的”，因此长期得不到服务。要点是：SSTF 只考虑<strong>当前距离</strong>，不考虑请求已经等待了多久。</p>',
          '<div class="callout key"><p class="callout-h">容易忽略的条件</p><p>严格意义上的长期饥饿，通常是在请求<strong>持续动态到达</strong>的情况下讨论的。如果题目只给出一个有限且固定的请求序列，SSTF 每次处理后都会从剩余请求中再选一个，最终所有请求仍会完成；这时可能出现等待时间很长，但不代表一定会无限等待。</p></div>',
          '<p><strong>如何缓解：</strong>FCFS 按到达顺序服务，已排队的请求不会被后来请求插队；SCAN / C-SCAN 按固定方向扫描，等待中的请求会随着扫描轮次得到处理。它们不一定让每一次寻道都最短，但能改善等待公平性，避免 SSTF 这种长期偏向磁头附近请求的问题。</p>',
          '<p><strong>逐步选择：</strong>磁头在 100，最近是 90；到 90 后最近是 58；再依次选择 55、39、38、18；最后再处理 150、160、184。</p>',
          '<p><strong>服务顺序：</strong>100 → 90 → 58 → 55 → 39 → 38 → 18 → 150 → 160 → 184。</p>',
          '<div class="formula">总移动距离 = 10+32+3+16+1+20+132+10+24 = <strong>248</strong><br/>平均寻道距离 = 248/9 ≈ <strong>27.6 个磁道</strong></div>',
          '<h4>③ 扫描算法（SCAN，电梯算法）</h4>',
          '<p>磁头沿一个方向移动，遇到该方向上的请求就服务；到达磁盘边界后再反向移动，继续服务另一侧请求。它像电梯先向一个方向运行、再折返，能够避免 SSTF 长期只照顾近处请求的问题。</p>',
          '<p>本例从 100 号磁道出发，先向磁道号增加方向移动：依次服务 150、160、184，继续到边界 199，再反向服务 90、58、55、39、38、18。</p>',
          '<div class="formula">服务路径：100 → 150 → 160 → 184 → 199 → 90 → 58 → 55 → 39 → 38 → 18<br/>总移动距离 = 50+10+24+15+109+32+3+16+1+20 = <strong>280</strong><br/>平均寻道距离 = 280/9 ≈ <strong>31.1 个磁道</strong></div>',
          '<h4>④ 循环扫描算法（C-SCAN）</h4>',
          '<p>C-SCAN 只在一个方向上服务请求。例如只在磁道号增加时服务；到达最大磁道后，磁头直接返回最小磁道，再继续沿增加方向服务。返回途中不服务请求。它使请求等待时间更均匀，降低不同位置请求之间的最大等待差异。</p>',
          '<p>本例先服务 150、160、184，到达 199 后返回 0，再服务 18、38、39、55、58、90。</p>',
          '<div class="formula">服务路径：100 → 150 → 160 → 184 → 199 → 0 → 18 → 38 → 39 → 55 → 58 → 90<br/>总移动距离（计入 199 返回 0 的移动）= 50+10+24+15+199+18+20+1+16+3+32 = <strong>388</strong><br/>平均寻道距离 = 388/9 ≈ <strong>43.1 个磁道</strong></div>',
          '<p class="fig-cap">图 5-13　同一请求序列下四种磁盘调度算法的磁头移动轨迹。纵向位置表示磁道号，横向表示处理顺序。</p>',
          diskRoutesSvg,
          '<table class="tbl"><thead><tr><th>算法</th><th>服务原则</th><th>本例总移动距离</th><th>平均移动距离</th><th>主要特点</th></tr></thead><tbody>',
          '<tr><td>FCFS</td><td>按到达顺序</td><td>498</td><td>55.3</td><td>公平、简单；磁头移动可能很大。</td></tr>',
          '<tr><td>SSTF</td><td>每次选最近请求</td><td>248</td><td>27.6</td><td>平均寻道通常较短；可能饥饿。</td></tr>',
          '<tr><td>SCAN</td><td>一个方向服务到边界，再反向</td><td>280</td><td>31.1</td><td>兼顾效率与等待公平性。</td></tr>',
          '<tr><td>C-SCAN</td><td>只在一个方向服务，回到起点后再继续</td><td>388</td><td>43.1</td><td>等待时间更均匀；返回过程也有移动开销。</td></tr>',
          '</tbody></table>',
          '<h4>（2）四种算法的核心辨析</h4>',
          '<ul><li><strong>FCFS：</strong>看“谁先来”，不考虑磁头当前位置。</li><li><strong>SSTF：</strong>看“谁离我最近”，不保证远处请求及时完成。</li><li><strong>SCAN：</strong>看“当前方向上谁最近”，到边界后折返，两个方向都服务。</li><li><strong>C-SCAN：</strong>只在一个方向服务，返回另一端时不服务，等待时间更均匀。</li></ul>',
          '<p><strong>计算题检查步骤：</strong>先写初始磁头位置；再明确请求序列；SSTF 每一步重新计算距离；SCAN/C-SCAN 必须写清初始方向和磁道边界；最后把每一段绝对值距离相加。不要把“服务顺序”和“磁头移动距离”混为一谈。</p>',
          '<h3 id="sec-ch5-disk-h3">磁盘高速缓存与提高磁盘 I/O 速度</h3>',
          '<h4>（1）磁盘高速缓存（Disk Cache）</h4>',
          '<p>磁盘高速缓存是在内存中开辟的一块区域，用来保存从磁盘读出的数据或准备写入磁盘的数据。进程再次访问相同数据时，如果缓存中已有副本，就可以直接从内存取得，避免再次访问磁盘。</p>',
          '<svg viewBox="0 0 860 230" width="100%" role="img" aria-label="磁盘高速缓存位于进程和磁盘之间的结构"><defs><marker id="ch5-cache-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/></marker></defs>',
          '<g style="font-family:var(--font);fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.2"><rect x="22" y="65" width="150" height="92" rx="9"/><rect x="340" y="34" width="190" height="150" rx="9"/><rect x="690" y="65" width="150" height="92" rx="9"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink);font-size:14px;text-anchor:middle;font-weight:700"><text x="97" y="98">进程 A / B</text><text x="97" y="123">读写文件</text><text x="435" y="62">内存中的磁盘缓存</text><text x="435" y="100">缓存块 / LRU</text><text x="435" y="126">脏块 / 写回队列</text><text x="765" y="104">磁盘</text><text x="765" y="128">文件数据</text></g>',
          '<g fill="none" style="stroke:var(--deck-accent);stroke-width:2"><path d="M172 92 H338" marker-end="url(#ch5-cache-arrow)"/><path d="M530 92 H688" marker-end="url(#ch5-cache-arrow)"/></g>',
          '<g style="font-family:var(--font);fill:var(--ink-2);font-size:11px;text-anchor:middle"><text x="255" y="78">缓存命中直接返回</text><text x="610" y="78">未命中访问磁盘</text><text x="435" y="211">写入可先留在缓存中，之后按策略周期性写回磁盘</text></g></svg>',
          '<p class="fig-cap">图 5-14　磁盘高速缓存利用内存保存近期访问的数据块，减少物理磁盘 I/O。</p>',
          '<p>课件列出的实现技术包括：</p>',
          '<ol><li><strong>数据交付：</strong>访问数据时优先检查缓存；命中则直接交付给进程，未命中才访问磁盘，并把读出的数据放入缓存。</li><li><strong>置换算法 LRU：</strong>缓存空间有限，需要淘汰缓存块时，优先淘汰最近最久未使用的数据块，利用程序访问的局部性。</li><li><strong>周期性写回：</strong>进程修改的数据可以先写入缓存并标记为已修改，之后由系统按周期或合适时机写回磁盘，减少频繁的小块写操作。</li></ol>',
          '<h4>（2）提高磁盘 I/O 速度的其他方法</h4>',
          '<ul><li><strong>提前读：</strong>预测进程接下来可能访问的数据，提前读入内存，减少后续等待。例如顺序读取文件时，当前块被处理的同时预读下一块。</li><li><strong>延迟写：</strong>先把写请求暂存在内存或缓存中，合并多个小写操作后再写入磁盘，减少频繁启动磁盘 I/O 的开销。</li><li><strong>优化物理块分布：</strong>尽量让逻辑上连续访问的数据在物理位置上也相邻，减少磁头跨越磁道和等待旋转的时间。</li></ul>',
          '<p><strong>磁盘缓存与缓冲池辨析：</strong>缓冲池重点在于为 I/O 数据传送提供公用的临时缓冲区；磁盘高速缓存重点在于保存近期访问的磁盘数据副本，利用局部性减少磁盘访问。两者都使用内存，但管理目标不同。</p>'
        )
      }]
    },
    {
      id: 'sec-ch5-exercise',
      heading: '5. 本章复习与习题',
      blocks: [{
        type: 'html',
        html: html(
          '<h3>本章知识主线</h3>',
          '<ol><li><strong>I/O 系统：</strong>先理解硬件组成和软件层次，再比较程序 I/O、中断、DMA、通道四种控制方式。</li><li><strong>缓冲管理：</strong>理解为什么需要缓冲，再掌握单缓冲、双缓冲、循环缓冲、缓冲池的结构和计算模型。</li><li><strong>设备分配：</strong>区分独占、共享、虚拟设备；理解设备独立性和 LUT；掌握 SPOOLing 如何把独占设备改造成逻辑共享设备。</li><li><strong>磁盘管理：</strong>理解磁道、扇区和柱面；会计算访问时间；会按 FCFS、SSTF、SCAN、C-SCAN 逐步计算磁头移动距离。</li></ol>',
          '<h3>高频对比辨析</h3>',
          '<table class="tbl"><thead><tr><th>对比项</th><th>核心区别</th><th>记忆抓手</th></tr></thead><tbody>',
          '<tr><td>设备控制器 vs I/O 通道</td><td>控制器面向具体设备；通道是专门负责 I/O 的处理器，可执行通道程序并控制多台设备。</td><td>控制器管设备，通道管 I/O 过程。</td></tr>',
          '<tr><td>中断 I/O vs DMA</td><td>中断方式仍由 CPU 在中断服务程序中搬运数据；DMA 由 DMA 控制器直接在设备和内存间传送数据块。</td><td>中断：CPU 搬；DMA：控制器搬。</td></tr>',
          '<tr><td>DMA vs 通道</td><td>DMA 按设置好的参数完成数据块传送；通道执行主存中的通道程序，可组织更复杂的多步 I/O。</td><td>DMA 是数据块传送控制；通道能执行 I/O 指令序列。</td></tr>',
          '<tr><td>循环缓冲 vs 缓冲池</td><td>循环缓冲强调固定多个缓冲区环形复用；缓冲池强调公用缓冲区通过队列动态分配。</td><td>循环看指针，缓冲池看队列。</td></tr>',
          '<tr><td>设备独立性 vs SPOOLing</td><td>设备独立性让程序不依赖具体物理设备；SPOOLing 让多个用户逻辑上共享独占设备。</td><td>一个解决“程序依赖谁”，一个解决“设备如何共享”。</td></tr>',
          '<tr><td>SCAN vs C-SCAN</td><td>SCAN 到边界后反向服务；C-SCAN 只在一个方向服务，回到起点后继续。</td><td>SCAN 来回扫，C-SCAN 单向扫。</td></tr>',
          '<tr><td>缓冲池 vs 磁盘高速缓存</td><td>缓冲池服务于 I/O 传送过程；磁盘缓存保存近期访问的数据副本以减少磁盘访问。</td><td>缓冲池管传送，缓存管命中。</td></tr>',
          '</tbody></table>',
          '<h3>计算公式速查</h3>',
          '<div class="formula">单缓冲周期：MAX(T,C)+M<br/>双缓冲周期（本章课件模型）：MAX(T,C)<br/>磁盘访问时间：T=Ts+Tr+Tt<br/>平均旋转延迟：Tr=1/(2r)，r 的单位为转/秒<br/>数据传输时间：Tt=b/(rN)</div>',
          '<h3>自查清单</h3>',
          '<ul><li>能否画出 I/O 系统的五层结构，并说明每层职责？</li><li>能否不看表格，讲清四种 I/O 控制方式的数据路径和 CPU 参与程度？</li><li>能否解释 R0 与 R1 的区别，并读懂六条通道指令组成的通道程序？</li><li>能否根据 T、C、M 判断单缓冲和双缓冲的处理周期？</li><li>能否说明循环缓冲的输入/输出指针，以及缓冲池的四种工作方式？</li><li>能否区分独占设备、共享设备、虚拟设备，并说明 LUT 的映射过程？</li><li>能否画出 SPOOLing 打印任务从用户程序到输出井再到打印机的流程？</li><li>能否正确换算 RPM 与转/秒，并计算 Ts、Tr、Tt？</li><li>能否在给定初始磁头位置、请求序列和方向后，完整计算四种磁盘调度算法？</li></ul>',
          '<p>修订版教材 P181：习题 4、9、18、24。</p>',
          String.raw`
<h3>课程实际布置作业：P220</h3>
<p><strong>题号：</strong>4、18、23、30。来源为 Google Drive《操作系统第五六章作业1.pdf》。</p>
<h4>第 4 题：与设备无关性的基本含义是什么？为什么要设置逻辑设备名？</h4>
<p><strong>答案：</strong>设备无关性是指用户程序不依赖具体物理设备的型号、接口和控制细节，而是使用统一的逻辑设备名提出 I/O 请求，由操作系统负责把逻辑设备映射到实际物理设备。</p>
<p><strong>解析：</strong>例如程序只需要“打印机”，不必知道当前使用的是哪一台具体打印机。逻辑设备名把应用程序与物理设备隔离开来，使程序具有更好的可移植性；更换设备时，通常只需修改系统中的映射关系，而不必修改所有用户程序。逻辑设备名也是实现设备分配、共享和统一管理的基础。</p>
<h4>第 18 题：为何要引入设备的无关性？如何实现设备的独立性？</h4>
<p><strong>答案：</strong>引入设备无关性是为了提高程序的通用性、可移植性和设备分配灵活性。实现时，在设备驱动程序之上设置设备独立性软件层，用户程序使用逻辑设备名，系统通过逻辑设备表（LUT）等映射结构找到对应的物理设备及其驱动程序。</p>
<ol><li>用户程序提出逻辑设备名和 I/O 操作请求；</li><li>设备独立性软件查询逻辑设备表，获得对应的物理设备号；</li><li>系统根据设备号找到相应设备驱动程序；</li><li>驱动程序向设备控制器发出命令，完成实际 I/O。</li></ol>
<p><strong>与第 4 题的区别：</strong>第 4 题侧重“设备无关性是什么、为什么使用逻辑名”；第 18 题进一步考查“为什么需要它，以及系统通过哪一层软件和映射表实现它”。</p>
<h4>第 23 题：假脱机系统向用户提供共享打印机的基本思想是什么？</h4>
<p><strong>答案：</strong>SPOOLing 利用高速外存（通常是磁盘）作为输入井和输出井，把独占设备改造成用户可逻辑共享的虚拟设备。多个用户可以同时提交打印请求，系统先把打印数据写入磁盘输出井并登记请求，再由假脱机程序按队列顺序把数据送到真正的打印机。</p>
<ol><li>用户进程发出打印请求，操作系统不立即把物理打印机直接分配给该进程。</li><li>系统把待打印数据写入磁盘输出井，并在打印请求表中记录用户、文件位置和请求状态。</li><li>打印机空闲时，SPOOLing 输出程序从请求队列中选取一个任务，把数据送往打印机。</li><li>任务完成后更新请求状态，继续处理下一个任务。</li></ol>
<p><strong>解析：</strong>物理打印机仍然一次只能执行一个打印任务；所谓“共享”是多个进程可以并发提交任务，系统通过磁盘缓冲和排队调度实现逻辑上的共享。SPOOLing 并没有让多个进程同时控制同一台物理打印机。</p>
<h4>第 30 题：磁盘访问时间由哪几部分组成？每部分时间如何计算？</h4>
<p><strong>答案：</strong>磁盘访问时间由<strong>寻道时间、旋转延迟时间和数据传输时间</strong>组成：</p>
<div class="formula">T<sub>a</sub> = T<sub>s</sub> + T<sub>r</sub> + T<sub>t</sub></div>
<ol><li><strong>寻道时间 T<sub>s</sub>：</strong>磁头移动到目标磁道所需时间。课堂模型常写为 <code>T_s = m × n + s</code>，其中 m 为跨越一个磁道的平均移动时间，n 为跨越的磁道数，s 为启动磁臂等固定开销。</li><li><strong>旋转延迟 T<sub>r</sub>：</strong>等待目标扇区旋转到磁头下方的时间。若磁盘每秒旋转 r 圈，平均旋转延迟为 <code>T_r = 1/(2r)</code>；若给出转速 RPM，先换算 <code>r = RPM/60</code>。</li><li><strong>数据传输时间 T<sub>t</sub>：</strong>传输所需数据量的时间。若每磁道容量为 N 字节、每秒旋转 r 圈、需要传输 b 字节，则 <code>T_t = b/(rN)</code>。</li></ol>
<p><strong>解析：</strong>寻道解决“磁头到哪条磁道”，旋转延迟解决“目标扇区什么时候转到磁头下”，传输时间解决“数据真正读/写需要多久”。题目若给出转速为 r/min，不能直接把 RPM 代入公式，必须先除以 60 换算为 r/s。</p>
          `

        )
      }]
    }
  ]
};

export default ch;
