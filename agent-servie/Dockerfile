# 后端镜像：Python 3.14 + uv（项目 requires-python >=3.14）
FROM python:3.14-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_COMPILE_BYTECODE=1

# 用官方 uv 二进制，比 pip install uv 快很多；如需可固定到具体版本号
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# 先只拷贝依赖清单，充分利用构建缓存
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-install-project --no-dev

# 再拷贝代码与知识库原始文件（data/raw 用于重建向量库）
COPY app ./app
COPY data ./data
# 运维脚本（init_db / ingest_kb）需要进镜像，否则 docker compose exec 找不到模块
COPY scripts ./scripts

ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8001

# 生产启动：不使用 --reload；交给 uvicorn 处理反向代理头
CMD ["uvicorn", "app.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8001", \
     "--proxy-headers", \
     "--forwarded-allow-ips", "*"]