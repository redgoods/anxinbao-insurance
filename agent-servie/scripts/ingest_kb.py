"""批量重建知识库：按 products 表逐条把条款 PDF 灌入 Milvus + PostgreSQL。

前置条件：
1. data/raw/kb 下存在与 products.clause_name 完全同名的 PDF
2. Milvus 可访问（MILVUS_HOST），且 collection 结构需要 Milvus 2.6+
3. Ollama 可访问（OLLAMA_HOST），已 pull：
   - qwen3-embedding:0.6b（嵌入，运行时必需）
   - qwen3.5:4b（Markdown 优化，仅入库时需要）
4. MINERU_TOKEN 有效（PDF 解析走 MinerU 云端接口，按量计费）

用法：
    docker compose exec backend python -m scripts.ingest_kb
    docker compose exec backend python -m scripts.ingest_kb 1 3 5   # 只重建指定 product_id
"""

import asyncio
import sys

from sqlalchemy import select

from app.infra.database import AsyncSessionFactory, close_database
from app.modules.product.models import Product


async def main(product_ids: list[int]) -> None:
    # 延迟导入：app.rag 在 import 时就会连 Milvus，避免脚本启动阶段就失败
    from app.rag import pipeline, close_rag

    async with AsyncSessionFactory() as session:
        stmt = select(Product)
        if product_ids:
            stmt = stmt.where(Product.id.in_(product_ids))
        products = list((await session.execute(stmt)).scalars().all())

    if not products:
        print("没有查到需要入库的产品，请先导入 products 数据。")
        return

    print(f"待入库产品 {len(products)} 个")
    failed: list[tuple[int, str]] = []
    for index, product in enumerate(products, start=1):
        label = f"[{index}/{len(products)}] id={product.id} {product.clause_name}"
        try:
            print(f"{label} 开始入库...")
            await pipeline.ingest(product)
            print(f"{label} 完成 ✅")
        except Exception as exc:  # 单个产品失败不阻断整批
            print(f"{label} 失败 ❌ {type(exc).__name__}: {exc}")
            failed.append((product.id, str(exc)))

    close_rag()
    await close_database()

    if failed:
        print("\n以下产品入库失败，请单独重试：")
        for pid, message in failed:
            print(f"  - id={pid}: {message}")
    else:
        print("\n全部入库完成。")


if __name__ == "__main__":
    ids = [int(arg) for arg in sys.argv[1:] if arg.isdigit()]
    asyncio.run(main(ids))