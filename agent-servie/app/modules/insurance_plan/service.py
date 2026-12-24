from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.insurance_plan.models import InsurancePlan
from app.modules.insurance_plan.schemas import InsurancePlanCreate


class InsurancePlanService:
    """保险推荐方案服务"""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_plan(
        self,
        user_id: int,
        data: InsurancePlanCreate,
    ) -> int:
        plan = InsurancePlan(
            user_id=user_id,
            name=data.name,
            products=data.products,
            total_premium=data.total_premium,
            description=data.description,
        )
        self.session.add(plan)
        await self.session.commit()
        await self.session.refresh(plan)
        return plan.id