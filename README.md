# ![论文阅读助手 · Paper Reading Assistant](assets/cover.svg)

<p align="center">
  <a href="#界面预览">界面预览</a>　·　
  <a href="#快速启动">快速启动</a>　·　
  <a href="#技术实现">技术实现</a>　·　
  <a href="docs/usage.md">使用指南</a>　·　
  <a href="docs/design.md">架构说明</a>
</p>

**同一方向有几十篇新论文，先读哪篇？读完之后，怎样核对模型的回答？**

论文阅读助手把论文追踪、筛选、PDF 精读和多篇对比放进同一个工作台。你可以查看每篇论文的推荐分为什么高，也可以从一次问答展开原文片段，核对页码和上下文。

## 界面预览

| 01　追踪收件箱 | 02　论文工作台 |
|:---|:---|
| [![追踪领域、关键词、论文来源与时间范围](assets/screenshots/inbox.png)](assets/screenshots/inbox.png) | [![查看每篇论文的五项排序分数](assets/screenshots/ranking.png)](assets/screenshots/ranking.png) |
| 首次获取建立论文列表，后续刷新标出新增论文。 | 查看推荐分和五项分数，勾选值得精读的论文。 |
| **03　单篇精读** | **04　多论文分析** |
| [![展开问答依据，核对原文与页码](assets/screenshots/answer.png)](assets/screenshots/answer.png) | [![从相似度连线定位相关论文对](assets/screenshots/analysis.png)](assets/screenshots/analysis.png) |
| 上传 PDF，生成阅读笔记，展开回答所依据的原文。 | 比较研究主题、相似论文对和方法差异，起草综述。 |

点击图片可查看原图。上图为新版前端在模拟接口下的截图，论文、分数和回答仅作演示。另见[手机布局](assets/screenshots/mobile.png)与[早期版本的 PDF 图表总结](assets/screenshots/pdf-reading-summary.png)。

## 快速启动

需要 Git 和 Docker Compose。在终端中运行以下命令。

~~~bash
git clone https://github.com/damaojuan/PaperReadingAssistant.git
cd PaperReadingAssistant
cp .env.example .env
docker compose up --build
~~~

打开 [论文阅读助手](http://localhost:3000)，在 [服务状态](http://localhost:8000/api/health) 查看模型是否已加载。首次启动会下载向量模型，完成后前端才会启动。

**先试试无需 LLM 密钥的流程。** 选择「自然语言处理」，把关键词改为 `retrieval augmented generation`，选择「arXiv 预印本」，点击「获取并更新该领域」。选择「用于分析」后，进入工作台计算排序，再去「多论文分析」查看关系图。获取论文需要联网。

| 想做什么 | 如何配置 |
|---|---|
| 获取预印本、计算推荐分、解析文字版 PDF、比较论文相似度 | 直接使用默认配置，向量模型在本地运行 |
| 追踪会议论文 | 建议配置 `SEMANTIC_SCHOLAR_API_KEY`。只有混合模式会用 arXiv 补充会议检索 |
| 生成总结、审稿意见、问答、趋势分析和综述 | 在本地 `.env` 中配置 `LLM_API_KEY`、`LLM_BASE_URL` 和 `LLM_MODEL`，修改后运行 `docker compose up -d --force-recreate backend` |
| 辅助识别架构图和结果表 | 图像筛选单独请求 `kimi-k2.6`，需要服务端支持该模型。筛选不可用时尝试本地候选 |

> **数据与费用**　使用生成式功能时，所选服务商可能收到论文内容、问题和候选图表，并可能计费。请先确认论文允许外发。密钥只填在本地环境文件中，不要写入前端或提交到 Git。

## 技术实现

**React + Vite** 负责交互和本地阅读历史，**FastAPI** 负责检索、文档处理与模型调用。Docker Compose 启动前后端，Nginx 将 `/api/` 请求转发给后端。

### 为什么这篇论文排在前面

[排序器](backend/app/ranker.py) 用标题和摘要计算五个维度的加权分。界面分别展示各维度，便于判断一篇论文是更贴合主题，还是因为较新而排在前面。

| 语义相关性 | 新近性 | 关键词覆盖 | 引用量 | 代码线索 |
|---:|---:|---:|---:|---:|
| 42% | 22% | 14% | 12% | 10% |

语义相关性和引用量在当前候选集内做最小值与最大值归一化，因此不同批次的总分不宜直接比较。代码线索来自标题或摘要中的关键词，不能证明代码已经开源。

### 一次 PDF 问答如何找到依据

1. [解析与切分](backend/app/pdf_parser.py) 按页提取文字，每块最多 1,200 个字符，相邻块重叠 180 个字符，保留页码。
2. [语义检索](backend/app/embeddings.py) 用 `all-MiniLM-L6-v2` 编码问题和文本块。前端默认请求 4 个片段，后端先检索最多 12 个候选。
3. [证据筛选](backend/app/analysis.py) 尝试排除短片段、目录和参考文献等噪声。如果全部被滤掉，会回退到原候选。
4. [问答接口](backend/app/main.py) 将最多 4 个片段交给模型，返回回答和检索依据。点击「核对原文」可查看页码、相关度和片段内容。

**阅读时要注意**，问答从已索引的文本中检索。结构化总结和 Reviewer 分析分别读取前 12 和前 14 个文本块，长论文后半部分的实验可能被遗漏。扫描件需先做 OCR。

### 怎样比较多篇论文

[分析模块](backend/app/analysis.py) 按标题与摘要的向量相似度建立连线。前端使用 0.38 的阈值。连线表示内容相似，不能据此判断论文之间的引用关系。综述最多使用前 15 篇论文的摘要节选和 20 条关系，适合作为查阅原文前的草稿。

## 本地开发

<details>
<summary>展开查看前后端分别启动的命令</summary>

从项目根目录打开两个终端。后端推荐 Python 3.11。以下为 Bash 示例，确保已在项目根目录准备好 `.env`。

~~~bash
python3.11 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
~~~

前端使用 Node.js 和 npm。开发模式需要明确指定 API 地址。

~~~bash
cd frontend
npm ci
VITE_API_BASE=http://localhost:8000 npm run dev
~~~

PowerShell 可在 `frontend` 目录中运行以下命令。

~~~powershell
$env:VITE_API_BASE = "http://localhost:8000"
npm run dev
~~~

打开 [Vite 开发页面](http://localhost:5173)。构建前端使用 `npm run build`。

</details>

关注领域、已见论文、工作台和阅读历史保存在浏览器中。PDF 文本及索引保存在后端内存中，服务重启后可能需要重新解析。详见[使用与排错](docs/usage.md)、[项目设计](docs/design.md)和[迭代记录](docs/iteration.md)。
