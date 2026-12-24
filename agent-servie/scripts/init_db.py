"""按 ORM 模型在目标库中建表（幂等，可重复执行）。

项目里没有 alembic 迁移，业务表需要显式创建。首次部署或换库时执行：

    docker compose exec backend python -m scripts.init_db

注意：LangGraph 的 checkpointer 表由应用启动时 AsyncPostgresSaver.setup()
自动创建，不需要在这里处理。
"""

import asyncio

from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config import settings

# 导入所有模型，确保它们注册到 Base.metadata
from app.common.models import Base
from app.modules.chat_thread.models import ChatThread  # noqa: F401
from app.modules.insurance_plan.models import InsurancePlan  # noqa: F401
from app.modules.product.models import Product  # noqa: F401
from app.rag.models import ParentChunk  # noqa: F401

# 建表顺序受外键约束影响时，用 metadata.sorted_tables；当前模型无跨表外键
TARGET_TABLES = (
    Product.__table__,
    ChatThread.__table__,
    InsurancePlan.__table__,
    ParentChunk.__table__,
)


async def main() -> None:
    engine = create_async_engine(settings.db.url, echo=False)
    try:
        async with engine.begin() as conn:
            await conn.run_sync(lambda sync_conn: Base.metadata.create_all(sync_conn, tables=TARGET_TABLES))
        print("建表完成：")
        for name in sorted(t.name for t in TARGET_TABLES):
            print(f"  - {name}")
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())