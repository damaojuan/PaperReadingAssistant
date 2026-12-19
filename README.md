<h1 align="center">
  <img src="frontend/src/favicon.svg" width="36" height="36" alt="" />
  论文阅读助手
</h1>

<p align="center">
  <strong>Paper Reading Assistant</strong><br>
  筛选新论文，向 PDF 提问，回查原文。
</p>

<p align="center">
  <a href="#功能演示">功能演示</a> ·
  <a href="#快速启动">快速启动</a> ·
  <a href="docs/design.md">技术设计</a>
</p>

<a href="assets/screenshots/answer.png">
  <picture>
    <source media="(max-width: 620px)" srcset="assets/evidence-mobile.svg">
    <img width="100%" src="assets/evidence.svg" alt="PDF 问答示例：第 3 页把候选召回率与答案准确率分开评估。点击查看问答界面。">
  </picture>
</a>

## 功能演示

以 **RAG 论文追踪** 为例，展开查看界面与操作步骤。截图使用模拟数据。

<details>
<summary><strong>01　追踪新论文</strong>　按主题标记新增</summary>

支持 arXiv 和 Semantic Scholar。在「追踪收件箱」选择「自然语言处理」，输入 `retrieval augmented generation`，选择「arXiv 预印本」，点击「获取并更新该领域」。首次获取建立论文列表，后续刷新会合并去重。

![按关键词设置论文来源、时间范围和排序方式](assets/screenshots/inbox.png)

[查看手机布局](assets/screenshots/mobile.png) · [会议论文与混合检索](docs/usage.md#从收件箱开始)

</details>

<details>
<summary><strong>02　决定先读哪篇</strong>　查看五项评分</summary>

点击「用于分析」，在工作台选择「计算排序」。示例中第一篇论文的推荐分为 **0.671**，主要来自语义相关性和代码线索。引用量在这次评分中贡献为零。

![论文工作台中的五项评分条和展开说明](assets/screenshots/ranking.png)

[查看排序权重与计算方式](docs/design.md#为什么这篇论文排在前面)

</details>

<details>
<summary><strong>03　核对模型回答</strong>　按页码查原文</summary>

上传文字版 PDF，或从工作台点击「解析 PDF」。在「单篇精读」中提问后，展开「核对原文」，逐句检查回答能否从检索片段中得到支持。

![展开第 3 页的问答依据，查看英文原文和相关度](assets/screenshots/answer.png)

[查看检索与过滤逻辑](docs/design.md#一次-pdf-问答如何找到依据) · [早期版本的图表总结示例](assets/screenshots/pdf-reading-summary.png)

</details>

<details>
<summary><strong>04　对比多篇论文</strong>　找相似研究，写综述</summary>

勾选待比较的论文，打开「多论文分析」。先用「关系分析」定位相似论文对，再按需生成趋势解读和综述草稿。图中的连线代表标题与摘要相似，不能用来判断谁引用了谁。

![通过关系图编号对照论文标题和相似度](assets/screenshots/analysis.png)

[查看多论文分析的输入范围](docs/design.md#怎样比较多篇论文)

</details>

## 快速启动

准备好 Git 和 Docker Compose。**无需 LLM 密钥**即可追踪预印本、排序、解析 PDF 和查看论文关系。

~~~bash
git clone https://github.com/damaojuan/PaperReadingAssistant.git
cd PaperReadingAssistant
cp .env.example .env
docker compose up --build
~~~

首次启动需下载向量模型。[后端就绪](http://localhost:8000/api/health)后[打开工作台](http://localhost:3000)。

<details>
<summary><strong>如何启用 PDF 问答、总结和综述？</strong></summary>

在项目根目录的 `.env` 中填写 `LLM_API_KEY`、`LLM_BASE_URL` 和 `LLM_MODEL`，然后运行 `docker compose up -d --force-recreate backend`。

生成式功能可能将问题、论文片段和候选图表发送给服务商并产生费用。请先确认论文允许外发，密钥只保存在本地。图表筛选会另行尝试调用 `kimi-k2.6`。详见[配置与排错](docs/usage.md)。

</details>

## 实现要点

前端使用 **React + Vite**，后端使用 **FastAPI**。向量检索在本地运行，问答与总结通过 OpenAI 兼容接口生成。

- **[论文排序](backend/app/ranker.py)**　综合语义相关性、新近性、关键词覆盖、引用量和代码线索，得分适合同批比较。
- **[PDF 问答](backend/app/main.py)**　按页切分文本，从最多 12 个候选中选出至多 4 个片段，回答附原文和页码。
- **[长文阅读](backend/app/analysis.py)**　总结只读前 12 个文本块，审稿分析只读前 14 个。后文实验需另行核对。

[使用指南](docs/usage.md) · [本地开发](docs/usage.md#本地开发) · [模块说明](docs/design.md#核心模块) · [迭代记录](docs/iteration.md)
