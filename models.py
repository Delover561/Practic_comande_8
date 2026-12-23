from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Index, text
from sqlalchemy.orm import relationship
from backend.database import Base

class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    inventory_number = Column(String(100), nullable=False, unique=True, index=True)
    category = Column(String(120), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    loans = relationship("Loan", back_populates="equipment")

class Recipient(Base):
    __tablename__ = "recipients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    group_name = Column(String(150), nullable=True)
    phone = Column(String(50), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    loans = relationship("Loan", back_populates="recipient")

class Loan(Base):
    __tablename__ = "loans"

    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id", ondelete="RESTRICT"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("recipients.id", ondelete="RESTRICT"), nullable=False)
    issued_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    returned_at = Column(DateTime, nullable=True)
    due_date = Column(DateTime, nullable=True)
    comment = Column(Text, nullable=True)

    equipment = relationship("Equipment", back_populates="loans")
    recipient = relationship("Recipient", back_populates="loans")

    __table_args__ = (
        Index(
            "uq_active_equipment",
            "equipment_id",
            unique=True,
            sqlite_where=text("returned_at IS NULL"),
        ),
    )
