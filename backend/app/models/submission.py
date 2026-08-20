from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
)
from sqlalchemy.sql import func

from app.database.database import Base


class Submission(Base):

    __tablename__ = "submissions"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        String(255),
        nullable=True,
        index=True,
    )

    problem_id = Column(
        String(255),
        nullable=False,
        index=True,
    )

    language = Column(
        String(50),
        nullable=False,
    )

    code = Column(
        Text,
        nullable=False,
    )

    status = Column(
        String(50),
        nullable=False,
    )

    passed = Column(
        Boolean,
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )