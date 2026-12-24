from decimal import Decimal
from typing import Any

from pydantic import BaseModel, Field


class InsurancePlanCreate(BaseModel):
    """保险推荐方案的创建参数"""

    name: str = Field(description="方案名称")
    products: list[dict[str, Any]] = Field(description="方案包含的产品快照信息")
    total_premium: Decimal | None = Field(default=None, description="总保费")
    description: str | None = Field(default=None, description="方案说明")