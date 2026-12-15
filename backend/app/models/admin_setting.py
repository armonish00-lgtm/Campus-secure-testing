from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, JSON, String, Text
from app.core.database import Base


class AdminPermissionSetting(Base):
    __tablename__ = "admin_permission_settings"

    id = Column(Integer, primary_key=True, index=True)
    setting_key = Column(String(64), unique=True, nullable=False, index=True)
    config_json = Column(JSON, nullable=False)
    comments = Column(Text, nullable=True)
    updated_by = Column(String(150), nullable=True)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
