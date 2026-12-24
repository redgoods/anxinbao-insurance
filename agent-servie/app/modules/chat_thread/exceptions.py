from app.core.exceptions import ApplicationError


class ChatThreadNotFoundError(ApplicationError):
    """当前会话不存在 或者 不属于当前用户"""

    status_code: int = 400                 # 默认http状态码
    code: str = "APPLICATION_ERROR"         # 默认错误码
    message: str = "服务当前会话不存在 或者 不属于当前用户错误 "           # 默认错误信息