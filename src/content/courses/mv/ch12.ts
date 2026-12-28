/* 第 12 讲 AIGC 与多模态大模型 —— 依据「lecture 12 AIGC(1)」整理 */
import type { GenChapter } from '../types';

const ch12: GenChapter = {
  id: 'deck12',
  no: '第12讲',
  title: 'AIGC 与多模态大模型',
  subtitle: 'Transformer 与自注意力 · 从符号智能到通用智能 · 多模态预训练 · 下游适配与具身智能',
  lede:
    '<p>本讲把课程从「识别」推向「生成」。前半部分讲 Transformer：用自注意力高效建立序列中的长距离依赖，并说明它如何从 NLP 迁移到视觉（ViT、DETR、TransT）；后半部分讲 AIGC 与多模态大模型：从符号智能、专门智能到通用智能的三阶段演进，「大数据 + 大模型 + 自监督」的新范式，多模态预训练的数据、架构与自监督任务，以及指令微调、零样本适配与具身智能。</p>',
  toc: [
    { id: 'sec-mv12-transformer', text: '12.1 Transformer 与自注意力', level: 2 },
    { id: 'sec-mv12-paradigm', text: '12.2 从符号智能到通用智能', level: 2 },
    { id: 'sec-mv12-multimodal', text: '12.3 多模态预训练', level: 2 },
    { id: 'sec-mv12-adapt', text: '12.4 下游适配与前沿', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv12-transformer',
      heading: '12.1 Transformer 与自注意力',
      blocks: [
        {
          type: 'html',
          html: `
            <p>为什么需要 Transformer？单层卷积的感受野有限，堆叠虽能扩大覆盖，但缺少内容自适应的全局 token 混合；循环神经网络为序列而设计，却受限于沿时间步串行计算、长程依赖的路径长度随序列增长（普通 RNN 还易梯度消失）。Transformer（《Attention is all you need》，NIPS 2017）用自注意力让任意两个位置直接交互（路径长度 O(1)）并可并行计算，目标是高效建立序列（句子、视频）中的长距离依赖，最初为机器翻译设计。</p>
            <p>Transformer 由编码器与解码器组成，每个编码器的结构相同但参数不共享。核心是<strong>自注意力</strong>：每个元素关注序列中的其他每个元素。计算过程可以分成四步：把每个词映射为向量；为每个向量生成查询 Q、键 K、值 V；用 Q 与所有 K 的点积计算相关性，除以 sqrt(d) 缩放后做 softmax 得到注意力权重；用权重对 V 加权求和，得到该位置的输出。矩阵形式下，整个序列可以并行计算：Attention(Q,K,V) = softmax(QK<sup>T</sup>/sqrt(d<sub>k</sub>)) V。</p>
            <p><strong>多头注意力</strong>为 Q、K、V 分别堆叠多组线性层（无偏置），把各头的输出拼接后再过一层线性层。这样模型可以同时关注不同位置、在不同「表示子空间」中建模，避免单一注意力机制过饱和。</p>
            <p>编码器还需要<strong>位置编码</strong>，因为自注意力本身不包含顺序信息；位置编码表示一个词在句子中的位置，加到输入嵌入上。解码器在自注意力中使用掩码，防止看到未来的词；并通过交叉注意力关注编码器的输出。</p>
            <p>Transformer 在视觉中的三个代表：<strong>ViT</strong>（An image is worth 16x16 words，2020）把图像切成 16×16 的块，当作「词」送入编码器做识别；<strong>DETR</strong>（ECCV 2020）用单流网络，编码器提取图像特征、解码器预测物体位置，实现端到端目标检测；<strong>TransT</strong>（Transformer Tracking，CVPR 2021）用类孪生的共享骨干分别提取模板与搜索区域特征，再用基于注意力的融合模块（ECA/CFA）交互，做视觉跟踪。</p>
            <p class="quiz-note"><strong>勘误与资料（原课件 L12 第 21 页）：</strong>原课件把 TransT 的会议标为 CVPR 2020，旧稿照录并称其为“双流网络”。原论文 arXiv:2103.15436 注明 Accepted by CVPR 2021；TransT 以共享骨干提取模板与搜索区域特征，再经基于注意力的融合（ECA/CFA）交互，并非 ViLBERT 式的双流跨模态网络。参见 <a href="https://arxiv.org/abs/2103.15436">Transformer Tracking (CVPR 2021)</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-paradigm',
      heading: '12.2 从符号智能到通用智能',
      blocks: [
        {
          type: 'html',
          html: `
            <p>人工智能的核心是让机器掌握知识以完成复杂任务，并具备类人智能。自 1956 年达特茅斯会议以来，可以分成三个阶段：</p>
            <table>
              <thead><tr><th>阶段</th><th>知识来源</th><th>获取方式</th><th>知识形式</th></tr></thead>
              <tbody>
                <tr><td>符号智能</td><td>领域专家</td><td>手动总结</td><td>符号系统（知识库）</td></tr>
                <tr><td>专门智能</td><td>特定任务的注释数据</td><td>机器学习（自动）</td><td>任务特定的小模型</td></tr>
                <tr><td>通用智能</td><td>通用领域的未标注数据</td><td>预训练学习（自动）</td><td>通用的大型模型</td></tr>
              </tbody>
            </table>
            <p>这条演进线展示了从手动总结到自动学习、从离散符号到连续参数、从专门智能到通用智能的趋势。新的范式是「<strong>大数据 + 大模型</strong>」：基于自监督学习，从大规模未标注数据中挖掘隐含的监督信息，进行通用知识学习。ChatGPT 进一步结合强化学习与人类反馈，使基础模型与人类意图对齐。</p>
            <p>这一转变包含三个「从…到…」：从监督学习到自监督学习（有限人工标注 → 大规模未标注数据）；从专门的小模型到通用的大模型（高度定制 → 更专门也更通用）；从数据驱动到人机交互学习（自监督 + 强化学习）。</p>
            <p>OpenAI 的里程碑包括：2022-11-30 发布文本对话模型 ChatGPT；2023-03-14 发布 GPT-4（首发为文本输入，图像输入当时属于限量研究预览）；2023-09-25 发布 GPT-4V（GPT-4 的视觉能力，系统卡日期）；2023-11-06 在 DevDay 发布 GPT-4 Turbo。大模型从单一模态转向多模态是不可避免的：互联网中超过 90% 的数据是图像和音频/视频，文本不到 10%；多模态协作也更符合人类「理解、听、说、读」的感知方式。多模态大模型可赋能自动驾驶（图像、声音、雷达融合）、智能家居（视觉与音频融合）、数字人（实时互动）、具身智能（理解、推理并与物理世界互动）。</p>
            <p class="quiz-note"><strong>勘误与资料（OpenAI 里程碑日期）：</strong>原课件 L12 第 28 页与旧稿写成 2023-03-15（GPT-4）、2023-10-05（GPT-4V）、2023-11-08（GPT-4 Turbo），并把 GPT-4 首发称为“图像对话模型”。按 OpenAI 官方页面：GPT-4 发布于 2023-03-14，发布时公开的是文本输入，图像输入为限量研究预览；GPT-4V 系统卡日期为 2023-09-25；GPT-4 Turbo 于 2023-11-06 DevDay 发布。参见 <a href="https://openai.com/index/gpt-4-research/">GPT-4</a>、<a href="https://openai.com/index/gpt-4v-system-card/">GPT-4V System Card</a>、<a href="https://openai.com/index/new-models-and-developer-products-announced-at-devday/">OpenAI DevDay 2023</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-multimodal',
      heading: '12.3 多模态预训练',
      blocks: [
        {
          type: 'html',
          html: `
            <p>多模态预训练要解决两个问题：强自监督学习与通用知识迁移（让不同领域任务在统一框架内以低标注成本提升性能）；多模态融合表示与跨模态语义关联（促进跨模态理解与生成）。核心思想是：用 Transformer 作为基础模型，基于自监督学习设计预训练任务，从大量未标注数据中学习与特定任务无关的一般知识；再通过微调支持各种下游任务（跨模态检索、视觉问答、视觉常识推理、动作识别、视觉文本关联等）。</p>
            <p><strong>训练数据</strong>来自互联网：图像-文本、视频-文本、音频-文本、视频-音频；文本来源包括标题、描述、主题标签、字幕、语音、评论、搜索查询。既有百万级人工标注的强相关数据，也有百万/亿级无标注的弱相关数据；代表数据集是 LAION-5B（NIPS 2022）。</p>
            <p><strong>模型架构</strong>分三类：</p>
            <ul>
              <li><strong>编码器</strong>：单流（视觉与文本嵌入拼接后送入同一个 Transformer，如 VL-BERT、ViLT）、双流（先独立编码再跨模态交互，如 ViLBERT、LXMERT）、双塔（图像与文本分别独立编码，仅在末端做对比对齐，如 CLIP）；BERT 类编码器关注理解任务；</li>
              <li><strong>解码器</strong>：如 DALL·E（dVAE + 自回归 Transformer，以文生图）、CM3Leon（接受图文多模态输入，自回归生成文本/图片）；GPT 类解码器关注生成任务；</li>
              <li><strong>编码器-解码器</strong>：如 M6（共享 Transformer 编码与解码，用不同 attention mask 切换模式）、SimVLM、VL-T5、CoCa；适合条件文本生成，为不同任务提供统一接口。</li>
            </ul>
            <p class="quiz-note"><strong>勘误与辨析（多模态架构归类与名称）：</strong>原课件 L12 第 41 页把 ViLT、CLIP 与 ViLBERT 同列在“双流：先分别独立编码，再跨模态交互”下，旧稿沿用。ViLT（ICML 2021）是单流模型：图像 patch 与文本嵌入拼接后送入同一个 Transformer；CLIP 是双塔双编码器，图像与文本独立编码后只在末端做余弦相似度对比对齐，没有跨模态交互编码器。原课件第 42 页的“DALL·E（VQ-VAE + GPT）”也不准确：DALL·E 用 dVAE（离散 VAE，Gumbel-Softmax 离散化）压缩图像 token，再由自回归 Transformer 生成；第 43 页的“VI-T5”是笔误，应为 VL-T5。参见 <a href="https://arxiv.org/abs/2102.03334">ViLT</a>、<a href="https://arxiv.org/abs/2103.00020">CLIP</a>、<a href="https://arxiv.org/abs/1908.02265">ViLBERT</a>、<a href="https://arxiv.org/abs/2102.12092">DALL·E</a>、<a href="https://arxiv.org/abs/2102.02779">VL-T5</a>。</p>
            <p><strong>自监督任务</strong>包括：跨模态掩码（MLM 掩语言、MVM 掩图像，利用另一模态重建被掩部分）、图文对比学习（image-text contrastive，ITC：拉近匹配图文对、推远不匹配对，属于模态间对比）、跨模态匹配（ITM：判断图文对是否匹配的二分类任务）、条件文本生成（给定图像和文本前缀，自回归预测后续文本）。其中 ITC 是浅交互、计算效率高（如 CLIP 对同一批 N 个正对与 N²−N 个负对做对称 InfoNCE，不训练 ITM）；ITM 通常在融合编码器上做深交互，效果更好。模态内对比（图像-图像或文本-文本）是另外的预训练目标，不与 ITC 等同。</p>
            <p class="quiz-note"><strong>勘误与辨析（ITC 与 ITM）：</strong>原课件与旧稿把 ITC 写成“模态内/模态间对比学习”，并把它与 ITM 并列为同一套流程中的两个任务。ITC 即 image-text contrastive learning，属于模态间图文对比；CLIP 只使用对称 InfoNCE（同一批 N 个正对与 N²−N 个负对，对相似度矩阵的行、列各算一次交叉熵再平均），不训练 ITM；ITM 是 ALBEF、BLIP 等融合编码器常用的图文匹配二分类任务。参见 <a href="https://arxiv.org/abs/2103.00020">CLIP</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-adapt',
      heading: '12.4 下游适配与前沿',
      blocks: [
        {
          type: 'html',
          html: `
            <p>预训练的最终目标是提高下游任务性能，因此如何把强大的表示迁移到特定数据、特定任务上很关键。常见方式有：面向任务做模型结构与输出的适配；<strong>高效参数微调</strong>（只调关键参数，降低开销）；<strong>In-context Learning</strong>（不更新参数，在输入中给示例，让模型「学会」任务——GPT-3 的范式，Flamingo 在 16 个任务中有 6 个仅用 32 个样例就超过微调 SOTA）；<strong>指令微调</strong>（用明确的指令文本训练模型遵循指令，提升零样本泛化，ChatGPT 即在此之上）；<strong>多模态指令微调</strong>（InstructBLIP：冻结图像编码器与 LLM，微调 Q-Former；用 K 个可学习 query 同时与图像特征和指令文本交互，输出 K 个查询特征，经线性投影作为 LLM 的 soft prompt）。</p>
            <p>前沿方向可以概括为四点：<strong>更大更强</strong>——更大的语言模型（尽量冻结、保留原知识）、更大的视觉模型（大规模图文弱关联数据）、更大规模预训练数据、更多模态（图像、视频、音频、文本、红外、雷达）、更多任务统一建模；代表工作有 Flamingo（80B 参数）、PaLI（10B 图文数据、17B 参数）、BEiT-3（1.9B 参数、统一掩码任务）。<strong>模态更丰富</strong>——VAST（视觉、音频、字幕与文本的全模态视频模型）、ImageBind（以视觉为中心连接六模态）、Meta Transformer（同一套 backbone 处理 12 种模态）。<strong>多任务统一建模</strong>——OFA 把各种任务统一到 Seq2Seq 生成框架，Unified-IO 在 90 多个数据集上联合训练，ChatBridge 以语言为中心桥接多模态，VisionLLM 在 LLM 中支持检测与分割。<strong>具身智能</strong>——大模型类比人脑、机器人类比躯体，自主感知物理世界并做出人类期待的行为；谷歌的 Robotics Transformer 系列是代表。</p>
            <p class="quiz-note"><strong>勘误与资料（前沿模型数字与 InstructBLIP）：</strong>原课件第 59 页把 BEiT-3 写成 10B 参数，旧稿照录；原论文合计 1.9B 参数（约 692M 视觉专家 + 692M 语言专家 + 52M 视觉-语言专家 + 317M 共享注意力）。Unified-IO 原论文为 90 多个（over 90）数据集联合训练，不是 80 多个；VAST 是 Vision–Audio–Subtitle–Text 全模态视频模型，不只是视觉-文本-音频三模态。InstructBLIP 的 Q-Former 接收 K 个可学习 query，与冻结图像编码器输出和指令文本交互后输出 K 个查询特征，再线性投影为 LLM 的 soft prompt；训练时微调 Q-Former，图像编码器与 LLM 冻结。参见 <a href="https://arxiv.org/abs/2208.10442">BEiT-3</a>、<a href="https://arxiv.org/abs/2206.08916">Unified-IO</a>、<a href="https://arxiv.org/abs/2305.18500">VAST</a>、<a href="https://arxiv.org/abs/2305.06500">InstructBLIP</a>。</p>
            <p>课程最后给出几点思考： 「大数据 + 大模型」简洁粗暴但有效，终将走到尽头；需要大规模、多模态、高质量的预训练数据，以及挖掘更多模态间的大规模对齐数据；需要通用统一、易扩展的大模型网络结构，兼容多种模态、不同任务、理解与生成一体；需要高效的自监督学习机制，实现更细粒度的跨模态对齐，并结合强化学习做感知决策一体化；需要丰富、自适应的下游应用与迁移能力，以及自动、全面、客观的多模态模型评测。</p>`,
        },
      ],
    },
  ],
};

export default ch12;
