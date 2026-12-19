# 论文阅读助手使用指南

[返回项目首页](../README.md) · [架构说明](design.md) · [迭代记录](iteration.md)

## 首次启动

在仓库根目录复制 `.env.example` 为 `.env`，运行 `docker compose up --build`。打开 [工作台入口](http://localhost:3000) 和 [后端状态](http://localhost:8000/api/health)。首次启动需要下载向量模型，Compose 使用名为 `huggingface-cache` 的卷保存缓存。

| 配置项 | 作用 |
|---|---|
| `LLM_API_KEY` | 总结、Reviewer、问答、趋势解读和综述需要有效密钥 |
| `LLM_BASE_URL`、`LLM_MODEL` | 同一服务商提供的 OpenAI 兼容接口地址和文本模型名 |
| `SEMANTIC_SCHOLAR_API_KEY` | 可选。配置后默认选择会议论文，未配置时默认选择 arXiv 预印本 |
| `EMBEDDING_MODEL` | 本地检索与相似度计算使用的向量模型 |
| `MAX_PDF_CHARS` | PDF 解析的字符上限 |

修改根目录的环境变量后，运行 `docker compose up -d --force-recreate backend` 并刷新页面。密钥只保存在本地，服务状态仅展示是否配置。第三方接口可能收到文本和图表，使用未公开的论文前请确认有权发送这些内容。

## 从收件箱开始

1. 在「追踪收件箱」选择预设方向，或选「自定义领域」。关键词可用逗号或换行分隔。
2. 选择来源、时间范围、返回数量和排序方式。会议模式还可按 ML、NLP、AI、CV、IR/DM 或全部会议筛选。
3. 点击「获取并更新该领域」。首次获取建立已见论文列表，后续更新才会标出新增论文。同一方向的多次获取会合并去重。
4. 在收件箱单独刷新某个方向，或点击「全部更新」。打开页面时，预印本和混合模式会自动刷新。纯会议模式需手动刷新。
5. 点击「用于分析」加入整个方向的论文，或从论文行选择「加入工作台」。在工作台点击「计算排序」后，展开「查看评分说明」了解各项依据。

| 论文来源 | 适用场景 | 结果说明 |
|---|---|---|
| arXiv 预印本 | 追踪近期研究 | 不提供引用量，按引用量排序时会提示并回退 |
| 顶会论文 | 限定会议范围 | 仅请求 Semantic Scholar，限流或超时时直接显示错误 |
| 顶会 + arXiv | 扩大候选范围 | 允许补充预印本，并标记来源 |

## 精读与问答

点击论文行的「解析 PDF」下载开放 PDF，或在「单篇精读」中上传本地文件。下载、解析、切分和建索引的进度会显示在页面上。扫描件需要先做 OCR。

- **总结和 Reviewer** 以流式 Markdown 呈现。两者读取的上下文长度不同，分别取前 12、14 个文本块。阅读长论文时，请独立核对实验结论。
- **图表辅助** 使用本地候选裁剪图，再尝试调用 `kimi-k2.6` 判断技术路线图和主结果表。该调用复用配置的服务地址和密钥，可能产生额外费用。模型不可用或没有选中时，系统会尝试展示本地候选。
- **论文问答** 在已解析的 PDF 内检索。展开「核对原文」查看片段所在页与相关度。相关度描述问题与片段的相似性，不代表答案正确的概率。

## 多论文分析

工作台勾选可限定分析范围。未勾选时使用当前范围内的所有论文，可继续按来源领域筛选。

- 「趋势分析」先按语义聚类，再让模型归纳研究方向。
- 「关系分析」连接标题和摘要相似的论文，不表示引用关系。
- 「生成综述」基于摘要节选及可用的关系信息起草文本。论文标题、方法和引用均需回查。

## 常见问题

| 现象 | 排查方式 |
|---|---|
| 启动后暂时无法打开前端 | 用 `docker compose logs backend` 检查模型加载和网络连接。前端会等待后端健康检查通过。 |
| 后端状态显示 `llm_configured=false` | 检查是否仍在使用密钥占位符。确认配置后重新创建后端容器。 |
| 论文源限流或超时 | 稍后重试。暂时不限定会议时，可改选 arXiv。 |
| 本地开发时请求返回 HTML | 在 Vite 启动前设置 `VITE_API_BASE=http://localhost:8000`，参见[开发命令](#本地开发)。 |
| 历史记录可见但无法继续提问 | 浏览器存储关注领域、工作台和历史记录，后端内存保存 PDF 索引。服务重启后请重新解析原文。 |

## 本地开发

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

PowerShell 用户可以在 `frontend` 目录中执行以下命令。

~~~powershell
npm ci
$env:VITE_API_BASE = "http://localhost:8000"
npm run dev
~~~

打开 [Vite 开发页面](http://localhost:5173)。构建前端使用 `npm run build`。
