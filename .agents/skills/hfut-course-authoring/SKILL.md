---
name: hfut-course-authoring
description: "为 HFUT-CS-Online 全站所有课程及新课程编写、补充、重构讲义、章节作业、在线试题、动画、搜索、导航或页面时使用。覆盖所有已注册课程、课程外壳和共享课程基础设施；先识别具体课程架构与内容流水线，再复用现有数据契约和 UI，不重复造轮子。"
---

# HFUT-CS-Online 全站课程开发 Skill

本 Skill 是 HFUT-CS-Online **所有课程的统一开发规范**，不是某两门课程的局部约定。凡是修改任何课程的讲义、章节、作业、试卷、在线练习、动画、搜索、导航、路由、阅读进度、题卡、附件页或样式，以及新增课程、调整课程公共组件或课程基础设施，都必须先遵循本文件。

适用范围包括：

- src/courses/registry.ts 中注册的全部课程及其所有子路由。
- src/App.tsx 中课程路由分发器、动态课程外壳和课程根组件。
- /quiz/:slug 等以课程形式呈现的题库页面。
- 未来新增、尚未登记的课程：从设计与接入阶段起即受本规范约束。
- 被多门课程共用的导航、目录、题卡、搜索、附件、阅读恢复、进度、动画和样式基础设施。

本文件中的 /algo、/net、/os 等路径及其数据结构仅作为当前仓库的具体实现示例。**任何课程特有的路径、组件、题目 ID、主题色、视图模式或内容流水线，不得未经核对直接套用到其他课程。**

## 1. 不可妥协的原则：先找组件，再写代码

新增 React 组件、CSS 交互或状态管理前，必须依次完成：

1. 搜索仓库中是否已有同类组件、hook、数据类型或 CSS 类。
2. 阅读组件的 Props、内部状态、调用方和测试，不能只看组件名称。
3. 确认现有组件是否已有扩展接口，例如 tagNav、essayOptions、transformHtml、renderAfterSection。
4. 能通过组合现有组件、传入配置或扩展数据模型实现的，不得另造组件。
5. 只有现有接口确实无法表达需求，且新组件有独立职责时，才允许新建；新建前说明检查过哪些现有组件以及为什么不能复用。

“样式略有不同”“当前页面没有直接使用”“只需要少量交互”都不是复制题卡、弹窗、导航、播放器或进度管理的理由。

不要为了一个课程页面重新实现全局能力。课程特有部分只负责数据、路由和业务编排；公共组件负责通用 UI 与交互。

## 2. 全站课程架构与边界：先识别课程，再决定怎么改

仓库不是所有课程都使用同一套页面实现。开发前必须先从注册表和路由入口追踪目标课程，不能凭某门课的实现推断全站。

### 2.1 课程身份与路由事实源

- src/courses/registry.ts：课程 id、name、semester、base、ready、redirectsTo 的注册事实源。课程路由前缀必须以 CourseEntry.base 为准。
- src/App.tsx：决定某个课程 base 交给哪个根组件、动态课程分发器或题库页面。
- 对应课程根组件：其内部 Routes、tabs、nav、搜索索引和页面编排才是该课程实际路由契约。
- 对应课程内容入口：确定章节、作业、试卷、附件、动画和题目数据真正来自哪里。
- src/lib/routeHierarchy.ts：全站“返回上一级”的逻辑层级规则；新增特殊路由时必须检查并更新。

不要只看首页卡片、registry 条目或文件名就开始修改。至少确认 registry → App 路由 → 课程根组件 → 子路由 → 页面组件 → 内容数据的完整链路。

### 2.2 当前存在的课程架构类型

| 架构类型 | 当前实现示例 | 开发时的判断 |
|---|---|---|
| 独立课程根组件 | AlgorithmCourse、OsCourse、NetworkCourse、PatCourse 等 | 每门课有自己的路由、tabs/nav、搜索索引和页面编排；先读目标根组件 |
| 数据驱动的通用课程外壳 | D2XCourse → CourseShell | 课程主要提供 CourseSpec 数据；优先复用通用章节、练习、试卷、附件页面，不要为单门课复制外壳 |
| 附件为主或纯附件课程 | NcdCourse 等 | 课程根可能直接重定向到附件页；导航、搜索和父级返回不能假定存在总目录或章节页 |
| 课程根重定向到子页面 | registry 中配置 redirectsTo 的课程 | 返回上一级不能再回到会被 replace 走的课程根，必须遵循 routeHierarchy |
| 单讲、专题、实验或工具型课程 | 由具体课程根组件定义 | 路由可能是 deck、chapter、visual、simulator 或其他专用结构，不强行改造成统一章节编号 |
| 题库型课程页面 | /quiz/:slug | 使用题库自己的课程路由与数据结构；不要把普通课程的章节/试卷路由假设套用过来 |

上表是架构类型示例，不是穷尽列表。新课程可以采用现有架构，也可以在确有必要时设计新架构，但必须先评估共享组件和数据契约，避免无理由地产生第 N 套导航、题卡、搜索或阅读恢复系统。

### 2.3 公共能力与课程特有职责

- 公共组件负责可复用 UI 和交互，例如 TopBar、Sidebar、MobileDrawer、SearchBox、HtmlContent、PracticeCard、QuizCard、DemoPlayer、CourseAttachmentsPage。
- 课程根组件负责课程身份、路由编排、tabs/nav、搜索索引、主题标识、课程级进度命名空间和业务数据注入。
- 课程页面负责本页数据展示、锚点、题目定位和本页状态；不要绕开公共组件另造全局能力。
- 课程内容模块负责内容事实源和加工流程；不要在页面组件里复制或临时拼装另一份内容。
- 通用 CourseShell 只适用于其 CourseSpec 契约覆盖的课程；独立课程根组件不应为了表面统一而被擅自迁移。
- 同样，不要把独立课程的路径、专用页面或内容类型强行改造成 CourseShell 的结构。

### 2.4 开发前必须完成的课程识别

开始任何课程任务前，先回答并核对：

1. 目标课程的 registry 条目和 base 是什么？是否配置 redirectsTo？
2. App.tsx 将该 base 路由到哪个根组件或动态分发器？
3. 实际页面路径、query 参数、hash 和重定向分别在哪里定义？
4. 章节、题目、试卷、作业、附件和动画分别由哪些文件提供？
5. 是否使用通用 CourseShell、独立根组件或纯附件/专题型页面？
6. 搜索、TOC、阅读恢复、返回层级和进度存储是否已接入？
7. 哪些组件与数据类型可以复用，哪些是该课程真正独有的？

没有核对这些事实前，不要新增平行组件或自行猜测 URL。

## 3. 公共组件目录：开发前先查这里

### 3.1 课程外壳、顶部导航与目录

| 组件 / 文件 | 职责 | 复用规则 |
|---|---|---|
| src/components/TopBar.tsx | 课程顶栏、返回、课程页签、搜索入口、全屏、主题、账号入口 | 传入 CourseTab[]、searchIndex、searchLinkTo、onOpenSidebar；不要另写课程顶栏 |
| src/components/Sidebar.tsx | 当前页面目录、目录分组、高亮与滚动定位 | 通过 useToc 提供目录，不要另写目录树 |
| SidebarContent（Sidebar.tsx 导出） | 移动端抽屉中的全站导航和当前目录 | 传入 NavEntry[] |
| src/components/MobileDrawer.tsx | 移动端抽屉、遮罩、拖拽关闭、Esc 配合 | 通过 open、onClose、children 使用 |
| src/components/SearchBox.tsx | 搜索输入、匹配结果、键盘操作、搜索来源恢复 | 只负责搜索交互；索引与跳转由课程提供 |
| src/components/BackNav.tsx | 顶栏返回导航 | 已由 TopBar 使用，不要在页面中另造返回按钮体系 |
| src/components/GlobalFullscreenToggle.tsx | 全局全屏切换 | 已由 TopBar 使用 |
| src/components/ThemeToggle.tsx | 明暗主题切换 | 已由 TopBar 使用 |
| src/components/AccountButton.tsx | 账号入口 | 已由 TopBar 使用 |

TopBar 的 CourseTab、CourseTabMenuItem 类型和 Sidebar 的 NavEntry 类型是导航数据契约。新增页签时扩展 tabs/nav 数据，不要复制按钮 DOM。

TopBar 内部已经组合 BackNav、SearchBox、GlobalFullscreenToggle、ThemeToggle、AccountButton。页面不得再次单独挂载这些控件。

### 3.2 章节正文、首页与阅读体验

| 组件 / 文件 | 职责 | 复用规则 |
|---|---|---|
| src/components/Sections.tsx | 根据 Section.blocks 渲染章节标题、HTML、自测题、动画 | 章节正文首选它；支持 scores、onQuizResult、keepNumberDot、transformHtml、renderAfterSection |
| src/components/HtmlContent.tsx | 可信 HTML 内容渲染与增强 | 用于讲义 HTML；不要再造代码块、表格和插图增强器 |
| src/components/ContinueReading.tsx | 首页继续阅读卡片 | 首页传入课程 base 和章节列表 |
| src/components/SectionCapsule.tsx | 右下角回到本页顶部 | 页面需要返回顶部入口时复用 |
| src/pages/CourseAttachmentsPage.tsx | 全站课程共用的附件目录、预览和下载页 | 目标课程提供附件路由时优先复用；不要另做课程附件浏览器 |
| src/components/ReadingMark.tsx | 全站阅读位置记录 | 已在 main.tsx 全局挂载，不要在课程中重复记录一套阅读标记 |

Sections 的职责边界：

- html block：交给 HtmlContent。
- demo block：交给 DemoPlayer。
- quiz block：交给 QuizCard。
- 需要在章节正文前后插入课程特有内容时，优先使用 transformHtml 或 renderAfterSection。
- 不要复制 Sections 内部的 section.map / block.map 逻辑来制作第二套章节渲染器。

HtmlContent 已提供的增强能力：

- pre.code：语法着色、复制、长代码折叠与全屏查看。
- table.tbl：横向滚动、列对齐优化。
- svg.fig：插图图版与放大查看。
- figure.net-review-diagram：计网复习图的横向滚动和放大。
- 章节内锚点、HashRouter 路由、计网路由与历史算法链接的兼容跳转。
- 公式与表格的横向溢出提示。

HTML 内容是可信内容接口：HtmlContent 使用 dangerouslySetInnerHTML，不会替调用者完成通用 HTML 消毒。外部文本、教师纯文本或用户输入必须先正确转义；不要把未验证的原始字符串直接拼入 HTML。

### 3.3 两种题卡：不要混用，也不要重写

| 场景 | 数据类型 | 组件 | 用途 |
|---|---|---|---|
| 章节正文中的短自测 | src/content/types.ts 的 QuizData | QuizCard | 章节中嵌入的单选、多选、判断、填空自测 |
| 在线练习、试卷、简答题、课程作业 | src/content/practice/types.ts 的 PracticeQuestion | PracticeCard | 完整题卡、答案展开、判分、自评、收藏、知识点跳转、问问 AI |

**QuizCard 与 PracticeCard 不是同一个使用场景。** 章节 block 中的 quiz 由 Sections 自动渲染成 QuizCard；在线练习题、教师作业和主观题必须优先使用 PracticeCard。

PracticeCard 的重要 Props：

- quiz：PracticeQuestion。
- label：题型和题号，例如“简答 5”。
- result：right / wrong / revealed；由外层状态传入。
- onResult：必传，外层保存作答结果。
- tagNav：知识点标签跳转函数。
- tagDeckKey：知识点标签主题标识。
- essayOptions：主观题扩展，包括 anchorId、revealLabel、answerLabel、explanationLabel、sourceNote、attention、diagram、statusLabels、review、onReset。
- favorite：传入后显示收藏按钮。
- cornerAction：书页等场景的角标动作。
- math：需要 KaTeX 时开启。
- revealOnly：只揭晓答案、不进行字符串判分。

PracticeCard 已经负责：

- 题型标签与题号。
- 单选、多选、判断、填空的选择和判分。
- 答案、解析的展开与重做。
- 主观题参考答案和解析的分区。
- 主观题“已掌握 / 需复习”自评。
- 收藏与角标动作。
- 知识点标签及跳转箭头。
- 为 AskAiLayer 提供题目上下文。

不要在题卡外重复绘制题型标签、知识点标签、答案展开按钮、收藏星标、自评按钮或 AI 按钮；不要复制 .quiz、.practice-q、.pq-tags、.ptag、.pq-ask-ai 等结构和样式。

PracticeQuestion / PracticeTag 契约：

- PracticeQuestion.kind：single、multi、judge、fill、essay。
- question、options、answer、explanation 是可信 HTML 片段；纯文本来源应先转义。
- tags 必须是数组，每项至少有 deck、sec、text。
- sec 必须指向实际存在的章节锚点；标签跳转必须在当前课程视图中可解析。
- q.id 必须稳定且唯一。改 ID 会影响历史进度、错题本和收藏本。

**特别注意：PracticeCard 的知识点标签跳转必须与当前课程的路由和主题标识一致。** 不要默认认为组件内的默认跳转适用于所有课程；每门课程都要检查并按需注入 tagNav、tagDeckKey 或等效适配器。当前 /algo 与 /net 的路径差异只是具体示例，新增或迁移课程时必须按该课程真实路由生成目标 URL。

### 3.4 练习报告、错题本、收藏本与进度

| 组件 / 文件 | 职责 | 使用方式 |
|---|---|---|
| src/components/practice/books.tsx 的 BookCards | 错题本、收藏本入口卡 | 传入 base 和 course |
| QuestionBookPage（books.tsx 默认导出） | 错题本 / 收藏本页面 | 传入 kind、course、storeKey、entries；必要时传 tagNav/tagDeckKey |
| buildBookEntries（books.tsx 导出） | 从试卷题目构造书页条目 | 复用 qid 与 label 的既有规则 |
| src/components/practice/ClearProgress.tsx | 清空进度确认按钮与弹层 | 传入 done、onClear、tip；清理范围由调用方决定 |
| src/components/practice/report/PracticeReport.tsx | 作答概览、分章掌握、知识点掌握、覆盖率散点 | 传入 questions、results；跨课程时传 deckMeta 和 tagNav |
| src/components/practice/ExamInsights.tsx | 试卷列表页考点分布、高频考点、历年矩阵、个人易错点 | 传入 papers、kindLabel、tagHref；跨卷进度键可传 resultKey |
| src/lib/questionBooks.ts | 错题、收藏的课程级数据边界 | 使用 useQuestionBooks(course)，不要自己维护第二份收藏数据 |
| src/lib/sync | 练习进度读写与同步 | 使用 useProgressStore、useStoredRecord、clearProgress 等现有接口 |

进度原则：

- 题卡只消费 result 并通过 onResult 上报，不应自己另存一份进度。
- 优先使用 useProgressStore / useStoredRecord 等现有持久化接口。
- 清空操作使用 ClearProgress；onClear 中按本卷、本章或全课程范围调用现有清理函数。
- 错题本与收藏本通过 useQuestionBooks 管理，题目 ID 必须和作答进度键一致。
- PracticeReport 的 questions[].id 必须与 results 的 key 一致，否则统计会错位。

不同课程的题目 ID 和进度键可能采用题目 ID、试卷 ID + 题目 ID 等不同命名空间。以目标课程的进度存储实现为准，保证作答页、报告、错题本、收藏本和同步层使用同一稳定键；不要把 /algo 与 /net 的示例规则直接套用到其他课程。

课程可能拥有独立于普通试卷的作业自评状态。新增或修改这类作业时，先查目标课程是否已有专门页面与状态模块；已有实现应直接复用，不要另造作业进度存储。计网 NetHomework / netHomeworkState.ts 是其中一个具体示例。

### 3.5 动画与交互演示

| 组件 / 文件 | 职责 |
|---|---|
| src/components/DemoPlayer.tsx | 算法动画和计网协议动画的统一播放器 |
| src/components/demos/types.ts | DemoDef / DemoFrame 数据契约 |
| src/components/demos/registry.ts | 算法动画注册表 |
| src/components/demos/registry-parts/ | 按讲次拆分的算法动画注册片段 |
| src/components/demos/network-registry.ts | 计网动画注册表 |
| src/components/demos/net-base.tsx | 计网协议场景的公共时序泳道和 makeNetDemo |
| src/components/demos/net-detail.tsx | 计网协议专用状态面板 |
| src/components/demos/net-scenarios-*.ts | 计网分步协议场景数据 |

DemoPlayer 统一提供播放、暂停、上一步、下一步、重置、进度拖动、键盘控制、全屏和减少动态效果适配。不要另写动画播放器。

算法动画使用 DemoDef：build() 产生帧，View 渲染当前 frame，并提供 w/h。动画名称必须同时存在于内容 block 的 name 和算法 registry 中。

计网分步动画使用 NetScenario / NetStep：

- NetScenario：name、actors、steps。
- NetStep：tag、cap、from、to、event，可选 values、bits。
- 通过 makeNetDemo(scenario) 生成 DemoDef，再注册到 networkRegistry。
- 计网动画使用 net- 前缀名称，以启用播放器的计网速度控制。
- 若确实需要协议专用状态面板，先检查 net-detail.tsx 是否已有相应面板，再扩展其分发逻辑；不要复制整个 NetDetail 或播放器。

当前注册表注释记录算法课 24 个动画、计网 35 个分步场景。新增动画时同步更新注册表与相关测试；不要只在 HTML 或章节数据中写入一个未注册的 name。

### 3.6 搜索与 AI 入口

SearchBox 是公共搜索 UI，不是自动索引所有内容的搜索服务。课程必须构建自己的 SearchIndexItem[] 和 searchLinkTo：

- 算法课：src/components/SearchBox.tsx 中的 buildAlgoIndex，索引讲次目录、正文、动画、章节自测和在线练习题库。
- 计网：src/courses/NetworkCourse.tsx 中的 buildNetIndex，索引课件主线、补充讲义、章节目录、试卷和总目录。
- 新增内容如果没有被现有索引构建逻辑覆盖，需要更新对应课程索引构建器，并测试搜索命中后的目标路由。
- 题目深链通过 questionId 和对应课程的 searchLinkTo 实现；不能把题目 ID 错当成章节 sectionId。

AskAiLayer 在 src/main.tsx 全局挂载，并在路由或内容变化时扫描章节标题与题卡。PracticeCard 会自动提供 data-ask-ai-practice 上下文。不要手工创建第二个“问问 AI”按钮、菜单或模型选择器，也不要把答案和解析自行塞入题卡 AI 上下文。

### 3.7 样式、主题与图标

- 全站设计令牌：src/styles/tokens.css。
- 通用组件和内容样式：src/styles/base.css。
- 首页与课程入口样式：src/styles/hub.css。
- 图标统一从 src/components/icons.tsx 导入。

算法课根组件将 html[data-deck] 设置为 algo；计网设置为 net。课程主题通过 --deck-accent 等 CSS 变量传递。新增课程样式优先使用现有变量、.material、.page、.card、.ext-card、.topic-map、.topic-chip、.quiz、.practice-q、.demo 等已有基类。

不要硬编码算法绿、计网绿或亮暗主题色；不要复制 .ptag、.pq-*、.demo 等已有 CSS。net-paper-*、net-hw-* 属于计网专用布局，不能不加判断地复制到算法课。

## 4. 全站导航、路由与跳转契约（必须遵循）

这里约束的不只是“链接怎么写”，而是**目标 URL、定位参数、页面模式、浏览器历史、滚动恢复和状态保留**。新增任何跳转入口前，先确定它属于下面哪一种；优先调用现有导航组件、路由 helper 和页面跳转函数，不得自行拼一套返回/定位机制。

### 4.1 导航入口与职责边界

| 入口 / 文件 | 负责什么 | 开发约束 |
|---|---|---|
| **TopBar** + CourseTab[] | 桌面课程总目录、章节、在线练习、附件等一级导航 | 每门课程由根组件生成 tabs；新增入口同步更新 active 判定、窄屏文案与 tip |
| **SidebarContent** + NavEntry[] | 移动端抽屉中的全站首页、课程入口和课程内导航 | 使用 to 作为真实路由；不要手写另一套移动导航 |
| **Sidebar** + useToc | 桌面当前页目录及高亮 | 目录来自页面 toc.report()；不要在侧栏内另维护目录数据 |
| **BackNav** | 返回上一级、浏览器后退、最近历史记录 | 复用现有层级与历史判断；禁止所有返回按钮都简单写成 navigate(-1) |
| **SearchBox** | 课程搜索 UI、键盘选择、搜索来源记录 | 索引和 linkTo 由课程根组件提供；跳转时保留搜索来源 |
| **ContinueReading** | 从课程首页恢复最近阅读章节与位置 | 使用已有阅读记录与 resumeReading state；不要只跳到章节顶部 |
| **SectionCapsule** | 当前长页面回到顶部 | 页面内回顶复用它，不要复制浮动回顶按钮 |
| **HtmlContent** | 讲义 HTML 内部锚点、站内路由链接和旧静态页链接兼容 | 遵循现有委托点击处理；新增链接类型时扩展现有拦截逻辑与测试 |
| **QuestionBookPage / PracticeReport / ExamInsights** | 从错题收藏、报告和考点统计跳回知识点 | 由课程注入 tagNav / tagHref，不可硬编码另一门课的路径 |

TopBar 与 SidebarContent 是同一组一级路由的桌面和移动入口：新增课程内页面时，两边都要检查；不要只加顶栏忘记抽屉，或只加抽屉忘记顶栏。Sidebar 桌面侧栏只负责当前页目录，不负责复制全站导航。

### 4.2 路由清单与 URL 契约：全课程通用规则

课程路由没有一套适用于所有课程的固定子路径。**唯一可靠的判断方式是同时检查 registry、App 路由分发和目标课程根组件中的 Routes。**

#### 路由事实源

1. src/courses/registry.ts 的 CourseEntry.base 是课程根路径的事实源；不要在新代码中重复硬编码课程前缀。
2. src/App.tsx 决定 base 对应的根组件、动态课程分发器或重定向。
3. 课程根组件内部的 Routes 才决定本课程实际支持哪些页面和参数。
4. registry.redirectsTo 表示课程根没有可停留页面、进入后会跳到某个子页面；此时首页、返回和面包屑都不能假定课程根可作为稳定父页面。
5. 课程自定义路径（如 chapter、deck、visual、simulator、attachments、practice）必须按目标课程现有实现处理，不要为了统一而随意改 URL。

#### 常见页面形态（按课程实际支持情况选用）

| 页面语义 | 常见形式 | 约束 |
|---|---|---|
| 课程首页 | ${base} | 只有课程根确实有可停留首页时才使用；纯附件/单讲课程可能重定向到子页 |
| 章节 / 单元 | ${base}/deck/:id、${base}/chapter/:id | 以目标课程 Routes 为准；不要假设 deck 与 chapter 可以互换 |
| 章节知识点深链 | 章节路由 + ?s=sectionId 或课程既有锚点格式 | 只有页面真实解析该参数、且锚点存在时才可生成 |
| 在线练习列表 | ${base}/practice | 仅对提供在线练习的课程开放 |
| 指定试卷 | ${base}/practice/:paperId 或课程自定义路径 | 由目标课程试卷路由决定 |
| 题目深链 | 试卷/练习路由 + 题目定位参数 | 使用真实 questionId；不得拿显示题号、数组下标代替 |
| 错题本 / 收藏本 | 常见为 ${base}/practice/wrongbook、${base}/practice/favorites | 只有课程确实接入题库与进度功能时才添加 |
| 附件 | ${base}/attachments | 只有课程提供附件页时才添加；优先复用 CourseAttachmentsPage |
| 专题 / 可视化 / 模拟器 | ${base}/visual/...、${base}/simulator/... 或专属路由 | 使用课程已定义的 URL 和层级规则，不强行塞入 deck/practice |

以上是路径形态示意，不代表每门课都必须拥有所有页面，也不代表所有课程的具体路径都相同。

#### URL 与定位参数

- 路径参数用于识别课程页面、章节、试卷或专题实体；query 参数用于表达页面筛选、视图模式或深链定位；hash 仅在目标页面或兼容逻辑明确支持时使用。
- ?s= 不是全站万能参数。使用前必须确认目标页面将它解释为 sectionId、questionId 还是其他业务标识，并确保同一条路由上的语义唯一。
- 章节 ID、知识点锚点 ID、题目 ID、试卷 ID、附件 ID 和显示序号是不同实体，不得混用。
- query 参数更新时保留仍然有效的其他参数（例如 view、筛选条件）；清除失效参数，避免旧视图的锚点误定位到新视图。
- 可复制、刷新、站外打开的深链必须有稳定 URL 表达；不能只依赖 React state、DOM 当前滚动位置或临时变量。
- 内部跳转优先使用 React Router Link / navigate，避免整页刷新；外部链接保持外链语义。
- 新增或改变路由时，必须同步检查实际 Routes、TopBar tabs、移动抽屉 nav、active 状态、routeHierarchy、搜索索引和其他入口；只新增一个 Link 不代表路由接入完整。

### 4.3 章节目录与正文锚点跳转

对拥有章节目录或长文目录的课程页面，目录与正文定位必须使用同一组稳定锚点；没有 TOC 的附件页、纯题库页或工具页不必为了形式统一而强行添加章节目录。

1. 先确认目标页面是否使用 TocProvider / useToc。若已使用，页面通过 toc.report(tocEntries, jumpFn) 上报目录和跳转函数，并在卸载或换目录时清理。
2. Sidebar 的目录与正文中的知识点导航使用同一组稳定 ID；不要在侧栏再维护一份独立目录数据。
3. 每个可跳转目录项都必须对应真实 DOM 锚点，且页面内 ID 唯一；不能出现“目录有条目、正文没有目标”的孤儿链接。
4. 已接入统一滚动 helper 的页面使用 scrollToId(id) 处理顶部偏移、平滑滚动和 prefers-reduced-motion；点击时及时更新目录 active 状态。
5. 已接入 useScrollSpy 的页面由真实标题位置驱动 TOC 高亮；不要再增加第二套 scroll listener 和 active section state。
6. 深链参数按目标页面实际约定生成。当前多门课程使用 ?s=<sectionId>，但必须检查页面是否读取该参数；不要把 window.location.hash、普通页内 hash 与 query 深链混为一谈。
7. 首次挂载、刷新、复制链接新开页面和站内点击都应定位到同一目标；首次定位是否即时、后续交互是否平滑，遵循目标页面现有实现。

新增、重命名或移动锚点时，必须同步检查该课程的 TOC、实际 heading/section ID、题目知识点标签、作业关联、搜索索引、历史链接别名及其他站内引用。优先保留旧 ID；无法保留时提供明确的旧 ID → 新 ID 兼容映射。

### 4.4 多视图课程内容与跨视图锚点

有些课程的同一章节可能存在课件主线、补充内容、历史原稿、实验视图或不同学习模式。只要页面提供多视图，就必须让 URL 能明确表达当前视图，并确保从搜索、题目标签、作业关联和历史链接进入时落到语义正确的视图。

通用规则：

- 视图模式应由稳定的路由段或 query 参数表达；刷新、复制链接和浏览器前进后退后应恢复相同视图。
- 视图切换时清理不属于新视图的旧锚点/筛选参数；保留仍然有效的参数。
- 当前视图的目录、正文锚点和搜索索引必须成套匹配；不能使用另一视图中同名但含义不同的 ID。
- 旧链接需要明确映射到新视图和新锚点；映射应集中维护，不要散落在多个页面组件里。
- 从试卷标签、作业关联、搜索结果或外部链接进入时，必须验证目标锚点在目标视图中真实存在。
- 修改内容重组、视图映射或锚点别名时，要验证所有受影响视图的 URL、目录高亮、刷新定位和返回行为。

**计网是当前实现中的一个特例，不是全站固定模式：**

- /net/deck/chN：课件主线 main。
- /net/deck/chN?view=supplement：历年考点与拓展。
- /net/deck/chN?view=extra：历史原讲义。
- 模式切换使用 NetUnitPage 的现有逻辑；更新目录链接时保留 view，main 默认省略。
- 主线旧锚点通过 buildSlideReview().resolve() 映射；supplement 与 extra 使用各自的目录和锚点。
- 修改 slide-review.ts、supplement.ts、ppt-order.ts 或计网锚点映射时，必须验证三个视图。

其他课程如无多视图机制，不需要新增 view 参数；如有自己的模式切换，按以上通用规则建立该课程自己的 URL 和锚点契约。

### 4.5 练习题、题目热力图与报告定位

练习中的“跳到题目”和章节中的“跳到知识点”是两套定位。只有提供在线练习的课程才需要实现题目深链；不要假定所有课程都使用相同题卡、试卷结构或进度键。

- 搜索题目命中后，应先进入正确的课程、练习模式或试卷，再定位到真实题目卡片。
- 若题目列表会按题型、章节、难度或筛选条件动态变化，必须先切换筛选并等待目标题目渲染，再执行滚动定位。
- 热力图、题号导航、报告统计点击应复用页面已有 jumpToQuestion 或等效定位函数；不要另写一套坐标计算。
- 试卷分组、题目列表、sections[].questionIds、题目 ID 和显示题号必须相互一致；稳定定位使用真实 questionId，不使用数组下标或显示题号。
- PracticeReport、ExamInsights、错题本、收藏本和作业题跳回知识点时，统一使用课程注入的 tagNav / tagHref 或该课程已有适配器。
- 知识点标签必须根据目标课程生成正确 base、章节路径和锚点；不要依赖 PracticeTag 的默认课程路径。
- 题目进度键、错题/收藏键、试卷复合键与 URL 定位 ID 可能不同。以目标课程的数据契约为准，不要把内部进度键直接当作 DOM ID 或 URL questionId。
- 作业题锚点应使用稳定 ID，并在该课程目录或关联索引中可发现；不要只靠题目序号定位。

当前仓库的具体示例：

- 算法课搜索题目使用 /algo/practice?s=<questionId>；PracticePage 跨题型时先切换 kind，再滚动到 .practice-q[data-qid]。
- 计网搜索试卷题使用 /net/practice/<paperId>?s=<questionId>；先进入对应试卷，再定位到题卡。
- 计网进度键使用 paperId:questionId 复合键，但 URL 仍使用原始 questionId。
- CourseShell 课程的章节、试卷和附件搜索目标由 CourseShell.searchLinkTo 根据 CourseSpec 生成；不要绕过它另写硬编码路径。

这些示例不能替代对其他课程根组件、题目模型和进度存储的实际检查。

### 4.6 返回上一级、浏览器后退与历史菜单

全站有两种不同的返回语义，必须保留；所有课程的自定义层级都必须与这套语义兼容：

- **返回上一级**：routeHierarchy.ts 的 getHierarchicalParentPath() / getHierarchicalParentLabel() 计算逻辑父页面。例如章节/附件返回课程根，试卷返回练习列表，错题本/收藏本返回练习页；具体父级必须符合目标课程真实 Routes。
- **后退到上一步**：navigationHistory.ts 按真实浏览历史回退 navigate(-1)，不是计算父路径。若上一条历史刚好就是父页面，返回上一级会复用历史回退，避免把同一个父页面再压入历史。
- **最近记录菜单**：复用 recentHistoryEntries()；选择某一条按历史序号回退多步。保留长按/右键/键盘展开、Esc 关闭和触屏手势语义，不要另写一份最近浏览列表。

开发约束：

1. 新增任何课程路由层级时检查 routeHierarchy.ts 和 registry.redirectsTo，不能让父级计算指向当前页面、重定向循环或不存在的页面。
2. 不要用 navigate(-1) 代替逻辑父级；用户从外部直接打开深链时可能没有站内上一条记录。
3. 不要用 navigate(parent) 代替浏览器后退；两者的历史栈语义不同。
4. 不要把页面内目录定位、模式切换、题目滚动当成“返回”操作。
5. 只有真实新增页面访问时才按普通导航创建历史条目；同页目录高亮与模式/锚点修正按现有实现使用 replace。

### 4.7 搜索跳转与返回原位置

全站 SearchBox 不只是 navigate(linkTo(item))。当前实现通过 makeSearchOrigin() / rememberSearchOrigin() 保存来源页的 location.key、pathname、search、hash 和 scrollY，并通过路由 state.searchOrigin 交给目标页。每门课程负责提供自己的索引和 searchLinkTo，但必须遵循相同的来源恢复契约。

- 选择搜索结果时，按现有实现使用正常导航（push），不要 replace，这样后退能回到搜索前的页面。
- 搜索来源必须完整保存 pathname、search、hash 和滚动位置；不能只存 pathname。
- scrollMemory.ts 在搜索返回时读取来源快照，恢复原滚动位置；不能被目标页的滚动事件覆盖。
- 新增搜索目标类型时，更新 SearchIndexItem、课程 build*Index、searchLinkTo，并验证目标页面能正确消费 s 参数。
- 搜索索引的 sectionId 必须是目标章节锚点；questionId 必须是目标题目 ID；试卷 sectionId 是 paperId。三者语义不能混用。
- 搜索输入框内部上下键/Enter/Esc 只控制结果列表，不要覆盖全局返回键盘行为。
- 搜索临时查阅不应改写“继续阅读”的最近正文位置。

### 4.8 继续阅读、滚动记忆与刷新恢复

课程首页或正文页需要“继续阅读”与滚动恢复时，统一复用 ContinueReading、continueReading.ts 和 scrollMemory.ts；先检查该课程根组件是否已接入，不要在页面里重复实现。

- 已接入继续阅读的课程首页从本课程最近的正文页读取记录，链接携带 state.resumeReading；纯附件课或无正文页课程不必伪造阅读入口。
- 精确滚动位置优先使用像素 y；页面高度或设备变化时按进度比例 p 计算。
- 普通 PUSH 导航按现有策略回顶部；带章节 ?s= 的深链交给章节页定位。
- 浏览器 POP（前进/后退）按 location.key 恢复对应历史条目的滚动位置；刷新后按 pathname + search 从 sessionStorage 恢复。
- 搜索返回优先恢复搜索前的滚动快照；继续阅读优先恢复阅读记录；两者不要互相覆盖。
- 用户主动滚动后停止自动校正，不能在用户阅读时反复把页面拉回旧位置。
- 新页面若也需要滚动恢复，先确认课程根组件已经使用 useScrollMemory(location, navType)，不要在页面内再挂一套全局 scroll listener。

### 4.9 讲义 HTML 内部链接与历史链接兼容

使用 HtmlContent 的课程页面应复用其委托点击处理和统一链接增强；非 HTML 内容页则使用对应的 React Router 组件与 helper。

当前 HtmlContent 已处理的链接类型包括：

- href="#section-id"：通过 scrollToId() 定位当前页内锚点。
- href="#/some-route"：剥离 # 后交给 React Router，避免误判成不存在的页内锚点。
- /net/deck/...：计网历史实现中的客户端路由兼容示例。
- deckN.html#sec-... / index.html#sec-...：通过 parseLegacyHref() 兼容旧算法课静态链接，转换为 /algo/deck/deckN?s=... 或 /algo/?s=...。

**不要认为当前 parser 已经覆盖所有课程的旧链接。** 新课程迁移旧静态页面、旧目录或外部资料时，先盘点历史 href 格式，再扩展 HtmlContent、parseLegacyHref 或课程专属映射，并补充测试。不要在单个章节里给链接绑独立事件监听。外链则保留正常外链语义，不要误拦截成站内路由。

### 4.10 跳转完成后的验证清单

每次修改任意课程的导航、路由、锚点、搜索或阅读恢复，至少验证：

- 课程 registry、App 路由分发和目标根组件的路由定义一致；课程根重定向不会形成循环。
- 桌面 TopBar 与移动 SidebarContent 的入口一致、active 状态正确；若该课程没有某类页面，不添加无效入口。
- 逻辑父级返回在深链直达、站内逐层进入、课程根重定向等情况下都正确。
- 浏览器后退/前进、返回上一级、最近历史菜单三者语义正确。
- 章节目录点击、正文知识点按钮、URL 深链、复制链接新开页面均定位到同一目标（仅对具有这些功能的页面）。
- 滚动时 TOC 高亮跟随；程序化平滑滚动时不发生中间态跳动（仅对使用 TOC 的页面）。
- 搜索命中章节/正文/动画/题目/试卷/附件后落到正确页面和目标；后退后恢复搜索来源原位置。
- 动态筛选题目先完成筛选再定位；题目热力图、报告、错题本、收藏本和作业关联跳转目标正确。
- 多视图课程切换模式后 URL、目录、锚点和刷新恢复一致；无多视图的课程不必实现该项。
- 继续阅读恢复正确位置；刷新和 POP 恢复正常；搜索临时查阅不污染最近阅读位置（仅对已接入阅读记录的课程）。
- 旧 HTML 链接、hash 路由链接、站内链接和外链不会互相误判。
- 目标不存在或路由无效时按课程既有 Navigate replace 规则回退，不留下错误历史条目。
- 至少在目标课程的桌面与移动布局中各验证一次；若修改共享导航基础设施，还要覆盖不同课程架构类型（独立根组件、CourseShell、纯附件/重定向课程和题库型课程）的代表性页面。

## 5. 课程内容事实源与专属流水线：先查目标课程

本节只记录当前仓库中具有较复杂、容易误改的具体课程流水线，作为案例说明；**不是全站仅有的课程，也不是其他课程必须照搬的内容架构**。

任何其他课程的内容任务，都必须按第 2.4 节完成课程识别，再检查该课程自己的内容入口、类型定义、转换逻辑、页面和测试。不能因为下方详细列出了算法课与计网，就跳过对 OS、PAT、CourseShell、附件型课程或其他课程的源码检查。

### 5.1 全课程通用内容工作流

1. 从 registry.ts 找到课程条目，确认 base、redirectsTo 和课程名称。
2. 从 App.tsx 找到实际课程根组件或动态分发器。
3. 沿根组件路由找到页面组件，确定本次要修改的页面和用户入口。
4. 沿页面数据引用找到内容事实源、类型定义、生成/转换流程；先判断该课程使用 DeckData、CourseSpec、专用 JSON/TS 模块还是其他结构。
5. 检查公共渲染器和交互组件，优先复用，不把课程数据和 UI 逻辑重复写在页面里。
6. 检查该课程的锚点、题目 ID、试卷 ID、附件 ID、进度键、搜索索引和跨页面链接是否需要同步更新。
7. 查找该课程现有测试；若修改公共组件或全局导航，还要覆盖其他课程架构类型。
8. 修改后运行类型检查、相关测试和构建，并按第 8 节完成页面验收。

### 5.2 算法设计与分析（/algo）

核心结构：

- src/content/types.ts：DeckData、Section、Block、QuizData 等章节内容类型。
- src/content/index.ts：导出 homeData 和 decks。
- src/content/home.ts：算法课总目录数据。
- src/content/deck1.ts 至 deck8.ts：八讲章节数据。
- src/content/practice/types.ts：PracticeQuestion、PracticeTag、PracticeKind。
- src/content/practice/index.ts：导出 practiceQuestions。
- src/content/practice/*.ts：按题型拆分的在线题库。
- src/components/demos/registry.ts 与 registry-parts：动画名称注册。

**不要直接运行 npm run migrate。** scripts/migrate.mjs 是历史迁移脚本，当前 main 分支中它所读取的旧根目录 deck1.html 至 deck8.html 和 scripts/legacy-index.html 已不在仓库树中。当前 src/content/deckN.ts 已经是持续维护的内容模块，文件头也明确要求手工维护后不要重跑迁移覆盖。除非先恢复并核实迁移输入文件，否则不得运行旧迁移脚本。

算法课新增或修改正文时：

1. 找到目标 deckN.ts 中对应的 Section。
2. 保留稳定的 section.id 和 toc 中的 id。
3. 普通图文、表格、代码、公式放在 html block。
4. 章节自测使用 quiz block，由 Sections 自动交给 QuizCard。
5. 动画使用 demo block，并保证 name 在 registry 中存在。
6. 新增或修改在线练习题时，更新 src/content/practice 对应题型模块和 index.ts 导出；保持题目 ID 与知识点锚点稳定。
7. 需要新增搜索结果时，检查 buildAlgoIndex 是否已覆盖。

如果调整迁移脚本、历史 HTML 或算法内容生成逻辑，必须先确认旧输入文件当前是否存在；不能凭旧注释假定生成流程仍然可运行。

### 5.3 计算机网络（/net）

核心数据与加工路径：

- src/content/net/ch1.ts、ch2.ts、ch3.ts、ch4.ts、ch5-lan.ts、ch5.ts、ch6.ts、ch7.ts：原始章节材料。
- src/content/net/index.ts：拼装八章，移动旧章节内容，调整章号，调用 PPT 顺序整理与章节增强，并附加作业目录锚点。
- src/content/net/ppt-order.ts：按 2025 版课件顺序调整知识单元；保留稳定锚点。
- src/content/net/enhance.ts：按锚点注入静态图和 DemoPlayer 动画。
- src/content/net/net-figures.ts、ppp-figures.ts：计网静态图示资源。
- src/content/net/slide-review.ts：默认“课件主线”视图的重组内容、知识点锚点、旧锚点别名和动画归位。
- src/content/net/supplement.ts：历年考点与课外拓展视图。
- src/content/net/homework.ts：章节作业题数据。
- src/content/net/paper-*.ts：试卷数据。
- src/pages/NetUnitPage.tsx：章节页三种复习模式的实际选择与渲染。

计网章节页不是直接把 netChapters 原样显示出来。NetUnitPage 的视图规则：

- 默认 main：buildSlideReview(original).chapter，即 2025 课件主线。
- supplement：buildNetSupplement(original)，即历年考点与拓展。
- extra：original，即历史原讲义，仅供对照。
- 旧锚点在 main 模式下通过 review.resolve 映射；supplement 与 extra 使用各自的目录和锚点。

因此修改前必须先确定内容应该出现在哪一种视图：

- 要修改当前默认课件主线：检查 slide-review.ts 的 topics、章节映射、锚点别名和动画归位逻辑；不能只修改 chN.ts 后就认定主线一定会显示。
- 要修改历史原讲义：修改对应 chN.ts 等原始材料，并确认 index.ts 的章节拼装、移动和锚点平移。
- 要添加历年考点或课外补充：修改 supplement.ts 中对应章节的数据。
- 要改变知识单元顺序：修改 ppt-order.ts，并保持 TOC 与正文锚点一致。
- 要插入计网动画或静态图：修改 enhance.ts 中的 placement，确认 name 已注册；静态图资源放在现有 figures 模块。
- 要添加章节作业：修改 homework.ts 的 netHomework 数据，并确认 related 指向当前 main 视图可解析的章节锚点。

计网章节作业数据 NetHomeworkQuestion 字段：

- no：原题号。
- title：题干。
- teacher：教师原答案的纯文本转录；没有原答案时为 null。
- teacherHtml：可选，教师答案中的表格等可信 HTML。
- diagram：可选，题干配图的可信 HTML。
- reference：补充参考解答。
- related：已经核验的知识点锚点。
- attention：原件条件缺失或答案与现代技术冲突时的提醒。

NetHomework 页面已经将上述数据转换为 PracticeQuestion，并使用 PracticeCard、ClearProgress、netHomeworkState。添加题目应沿用该路径，不要另写简答题卡或答案弹窗。教师纯文本转成 HTML 时必须转义；教师表格优先放 teacherHtml；题目图放 diagram；不要把教师答案和独立补充解析混成一段。

计网试卷使用 NetPaper / NetPaperSection 和 PracticeQuestion。题目、sections[].questionIds、题目 ID、知识点 tags、进度复合键必须相互一致。修改试卷前检查 net/index.ts 中的 remapQuestion、practiceTagOverrides 等映射，避免旧题知识点跳错章节。

计网默认主线和补充视图都可能由试卷标签、作业标签和历史 URL 跳转进入。新增或更改锚点时必须检查 review.resolve 与题目 tags；不要只验证历史原讲义能定位。

## 6. 课程实现示例：按目标课程的数据契约选用

以下小节给出当前仓库中已使用的数据结构与实现路径。它们是可复用示例，不代表每门课程都必须使用 DeckData、PracticeQuestion、Sections 或 DemoPlayer。开始前先核对目标课程实际类型与页面调用链；若课程使用其他 schema，应遵循该课程 schema，同时保持本 Skill 的全局导航和组件复用要求。

### 6.1 给章节增加普通讲义内容

- 若目标课程使用 DeckData / Section / Block 结构，沿用该结构；否则使用该课程已有章节/单元 schema。
- 保留现有 section id 和 TOC id。
- 使用 html block + HtmlContent 支持的 HTML/CSS 类。
- 需要自测时增加 quiz block；不要自己写 QuizCard DOM。
- 需要动画时增加 demo block；不要把播放器 HTML 直接写进讲义。

### 6.2 给章节增加课程作业或简答题

- 若目标课程在线题库使用 PracticeQuestion，主观题 kind 设为 essay；其他课程沿用自己的题目类型定义。
- 题干放 question，参考答案放 answer，独立解析放 explanation。
- tags 指向真实的章节锚点。
- 使用 PracticeCard，提供 result 和 onResult。
- 每门课程都必须为知识点标签提供正确的课程路由适配；计网的 tagNav / tagDeckKey 只是一个具体示例。
- 有自评时使用 essayOptions.review；需要题号锚点时使用 essayOptions.anchorId。
- 题目附图使用 essayOptions.diagram；原题条件有问题时使用 attention。
- 不要自行实现“查看答案”、自评、AI、知识点标签和收藏按钮。

### 6.3 给动画增加新步骤

- 先检查目标课程使用的动画注册表，以及 DemoPlayer 是否已有可复用动画。
- 算法动画按 DemoDef 契约注册；计网协议动画使用 NetScenario / NetStep / makeNetDemo。其他课程按各自注册表与动画数据契约实现。
- 内容 block 的 name、注册表 key、测试中的名称必须完全一致。
- 只有状态板内容确实无法通过现有通用面板表达时才扩展 net-detail.tsx。

### 6.4 在章节中追加业务内容

- 若目标页面由 Sections 渲染，优先使用其 transformHtml 或 renderAfterSection；其他页面优先扩展该课程已有渲染入口。
- 如要新增章节目录项，更新对应 toc，确保页面中存在同 ID 的实际锚点。
- 不要在新页面中重新实现 h2 编号、TOC 高亮、滚动定位和 section block 渲染。

### 6.5 增加题目搜索

- 更新课程自己的搜索索引构建器。
- 确保 SearchIndexItem 的 unit、sectionId、questionId 语义正确。
- 确保 searchLinkTo 将命中结果映射到正确课程路由。
- 搜索题目应能深链到具体题目；章节命中应定位到真实 section。

## 7. 必须避免的反模式

- 不要复制 PracticeCard 或 QuizCard 的 DOM/CSS。
- 不要自己写 .pq-tags / .ptag 或题卡底部 AI 按钮。
- 不要为同一个功能创建第二个答案展开、收藏、自评、错题本或进度存储系统。
- 不要另写 DemoPlayer 的播放控制、键盘控制、全屏或进度条。
- 不要在课程页面重复挂载 AskAiLayer 或 ReadingMark。
- 不要另写 TopBar、Sidebar、MobileDrawer、SearchBox 的平行实现。
- 修改有内容加工/多视图流程的课程时，不要把原始数据源修改误当作默认页面内容修改；计网 main / supplement / extra 是一个具体例子。
- 不要破坏旧锚点、题目 ID、试卷 ID、questionIds 与进度复合键。
- 不要在 HTML 内容中直接拼接未经转义的外部纯文本。
- 不要硬编码课程主题色、暗色主题色或组件尺寸来仿造已有样式。
- 不要为一次性页面复制 CourseShell 或 CoursePaperView 的大段实现。
- 不要为了“看起来统一”而把课程特有数据结构强行改成另一门课的结构。

## 8. 开发完成前的验证清单

代码修改完成后，至少执行：

1. npm run typecheck
2. npm test
3. npm run build（该命令会先执行课程目录生成检查）

涉及计网时，重点关注（其他课程也必须查找并运行各自相关测试）：

- src/__tests__/net-content.test.ts
- src/__tests__/net-slide-order.test.ts
- src/__tests__/net-slide-review.test.ts
- src/__tests__/net-homework-ui.test.tsx
- src/__tests__/net-protocol-semantics.test.tsx
- src/__tests__/net-visuals.test.tsx
- src/__tests__/demos.test.tsx

涉及算法练习或报告时，重点关注（其他课程也必须查找并运行各自相关测试）：

- src/__tests__/practice.test.ts
- src/__tests__/practice-report.test.tsx
- src/__tests__/demos.test.tsx

人工检查：

- 本次修改涉及课程的桌面与移动布局；若改动共享组件，覆盖独立根组件、CourseShell、纯附件/重定向课程和题库型课程的代表页面。
- 浅色、深色主题及课程主题色。
- 章节目录高亮、锚点深链、返回和继续阅读。
- 题卡答案展开、重做、自评、收藏、错题本。
- 知识点标签是否跳转到正确课程和正确复习模式。
- 搜索命中后是否定位到正确章节或题目。
- 动画播放、暂停、步进、拖动、键盘控制、全屏。
- reduced-motion 偏好下的交互表现。
- 多视图课程各模式中的内容和锚点；计网 main / supplement / extra 是当前具体示例。

如果测试失败，先读取失败断言和日志，修正真正的问题；不得删除测试或弱化断言来制造 CI 通过。

## 9. 新建公共组件的准入条件

只有同时满足以下条件，才新建公共组件：

- 现有公共组件及其 Props 无法表达该功能。
- 该功能至少有两个明确的使用场景，或本身是可独立复用的基础能力。
- 不只是把现有组件换个名字、换个颜色或复制一份 CSS。
- 已定义清楚数据契约、状态所有权、导航行为和无障碍要求。
- 有组件测试或使用场景测试。
- Skill 与组件目录同步更新，说明新组件适用范围、不可替代的现有组件和正确使用方式。

完成后应在交付说明中列出复用的组件与新增的组件，并明确说明为什么新增部分无法由现有接口表达。
