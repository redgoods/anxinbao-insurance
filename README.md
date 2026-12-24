# 安心保 · 保险优选平台

面向个人投保场景的保险商城与 AI 顾问系统：一边把多家保险公司的产品摊开比较，一边用带条款引用的智能顾问把保障责任讲清楚。

- 前端：React 18 + TypeScript + Vite 6 + Ant Design 5
- 后端：FastAPI + LangGraph + PostgreSQL + Milvus 2.6 + Ollama
- 知识库：条款 PDF → MinerU 解析 → 大模型整理 → 父子块 → Milvus 混合检索 + rerank
- 部署：Docker Compose 单机编排七个服务，一台 4C8G Linux 主机即可跑通

## 功能

**保险商城**

- 按医疗险 / 重疾险 / 寿险 / 意外险分类浏览，卡片展示承保公司、适合人群、保障亮点与保费参考
- 产品详情弹窗，集中呈现关键责任与价格口径
- 登录后进入顾问工作台，会话与方案状态跟随用户保留

**智能顾问**

- SSE 流式对话，逐字返回，长连接由 Nginx 反代保持 1 小时不截断
- 多会话管理：新建、重命名、删除、历史消息回放
- 条款引用：回答中的 `[1]` 角标可点开抽屉，查看原文、注册号与章节路径，并高亮对应段落
- 方案确认采用人工介入（interrupt）：顾问给出组合建议后，由用户确认保存或填写原因继续调整
- 推荐产品与保单以卡片形式附在回答下方，可直接进入投保流程

**投保演示**

- 保费试算 → 客户告知 → 健康告知 → 保单信息 → 确认支付五步流程
- 支付动作回写方案项状态，保单信息回流到顾问会话

## 架构

```
浏览器
  └─ frontend（Nginx，唯一对外端口）
        ├─ /            静态资源（React 构建产物）
        ├─ /api/        反向代理 → backend:8001
        └─ /health      健康检查
backend（FastAPI）
  ├─ agents/      意图路由 → 保险顾问 / 闲聊，LangGraph 编排
  ├─ modules/     chat、chat_thread、product、insurance_plan
  ├─ rag/         父块入库、子块向量化、混合检索 + rerank
  └─ infra/       异步 SQLAlchemy、LangGraph checkpointer
postgres:5432   业务表 + checkpoint + 父知识块
milvus:19530    子块稠密/稀疏向量（依赖 etcd + MinIO）
ollama:11434    qwen3-embedding:0.6b 嵌入，qwen3.5:4b 仅入库使用
外部服务         DeepSeek（对话）、MinerU（PDF 解析）、DashScope（rerank）
```

## 快速开始

### 方式一：Docker Compose（推荐）

```bash
cp .env.example .env      # 填写 DB_PASSWORD、DEEPSEEK_API_KEY、MINERU_TOKEN、DASHSCOPE_API_KEY
docker compose up -d --build
docker compose exec ollama ollama pull qwen3-embedding:0.6b
docker compose exec backend python -m scripts.init_db
curl http://127.0.0.1/health          # {"status":"ok"}
```

浏览器访问 `http://<服务器IP>`。首次建库后执行 `docker compose exec backend python -m scripts.ingest_kb` 灌入条款知识库。

### 方式二：本地开发

后端要求 Python ≥ 3.14，使用 uv 管理依赖；前端使用 npm。

```bash
# 后端
cd agent-servie
uv sync
cp ../.env.example .env        # 本地可把 DB_HOST / MILVUS_HOST 指向已有实例
uv run uvicorn app.main:app --reload --port 8001

# 前端（另开一个终端）
cd frontend
npm install
npm run dev                    # http://localhost:5173，/api 代理到 127.0.0.1:8001
```

首次部署或换库时建表：`uv run python -m scripts.init_db`。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | PostgreSQL 连接信息，compose 中由服务名覆盖 |
| `MILVUS_HOST` / `MILVUS_PORT` | Milvus 地址，需要 2.6+ 才支持内置 rerank |
| `OLLAMA_HOST` | 嵌入服务地址，容器内为 `http://ollama:11434` |
| `DEEPSEEK_API_KEY` / `CHAT_MODEL` | 对话模型凭证与模型名 |
| `MINERU_TOKEN` | PDF 解析，仅重建知识库时需要 |
| `DASHSCOPE_API_KEY` | Milvus rerank 凭证 |
| `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` | Milvus 对象存储凭证，上线前请改成随机串 |
| `HTTP_PORT` | 前端对外端口，默认 80 |

完整说明与生产模板见 [.env.example](./.env.example)。

## 部署要点

- 规格建议 4 核 8G、系统盘 ≥ 60G（Milvus 镜像与 Ollama 模型占 10~15G），安全组只放行 22 / 80 / 443
- 对外只暴露 frontend 的 80/443，PostgreSQL、Milvus、backend 均保持内网访问
- 建表用 `scripts.init_db`，条款知识库用 `scripts.ingest_kb`，入库是离线动作，可只跑一次
- 域名与 HTTPS 可用 Caddy 或 certbot；境内服务器绑定域名需完成 ICP 备案
- 迁移既有数据时用 `pg_dump -Fc` 导出后 `pg_restore --no-owner --clean --if-exists` 导入；向量库需重新入库

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/v1/products?category=medical` | 产品列表，`category` 可省略 |
| POST | `/api/v1/chat` | SSE 流式对话，支持 `message` 或人工确认 `decision` |
| GET | `/api/v1/chat-threads` | 会话列表 |
| POST | `/api/v1/chat-threads` | 新建会话 |
| GET | `/api/v1/chat-threads/{id}/messages` | 历史消息与待确认方案 |
| PATCH | `/api/v1/chat-threads/{id}` | 重命名会话 |
| DELETE | `/api/v1/chat-threads/{id}` | 删除会话 |
| GET | `/health` | 健康检查，经 Nginx 透出 |

## 目录结构

```
.
├── agent-servie/            # FastAPI 后端与 Agent
│   ├── app/
│   │   ├── agents/          # 意图路由、保险顾问、闲聊、编排与工具
│   │   ├── modules/         # chat / chat_thread / product / insurance_plan
│   │   ├── rag/             # 入库流水线、检索器、父块模型
│   │   ├── infra/           # 数据库、checkpointer
│   │   └── core/            # 配置、日志、异常
│   ├── data/raw/            # 条款与费率 PDF
│   ├── scripts/             # init_db、ingest_kb
│   └── notebooks/           # 学习与验证笔记
├── frontend/                # React 前端
│   └── src/                 # 页面、组件、接口封装、样式系统
├── docker-compose.yml       # postgres / etcd / minio / milvus / ollama / backend / frontend
└── .env.example             # 生产配置模板
```

## 安全说明

当前版本是演示实现，公网部署前必须处理：

- 接口仅凭请求头 `x-user-id` 识别用户，可被伪造，建议接入 JWT 登录
- `.env` 中的第三方密钥需要轮换，且不要提交到仓库
- 数据库与向量库不应对宿主机暴露端口，仅保留 80/443 对外
- 对话接口没有限流，公网环境建议在网关层限制频率

## 说明

项目仅用于学习与演示，未附带开源许可；保险产品信息以保险合同与实际投保页面为准。
