from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db import Base

class Plan(Base):
    __tablename__ = "plans"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(128), index=True, nullable=False)
    title = Column(String(255), nullable=False)
    goal = Column(String(255), nullable=True)
    days = Column(Integer, nullable=False, default=7)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    items = relationship("PlanItem", back_populates="plan", cascade="all, delete-orphan")

class PlanItem(Base):
    __tablename__ = "plan_items"
    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("plans.id", ondelete="CASCADE"), nullable=False)
    day = Column(Integer, nullable=False)  # 1..N
    item_type = Column(String(50), nullable=False)  # "meal" | "workout" | "habit"
    title = Column(String(255), nullable=False)
    details = Column(Text, nullable=True)
    calories = Column(Float, nullable=True)
    duration_min = Column(Integer, nullable=True)
    plan = relationship("Plan", back_populates="items")

class ProgressLog(Base):
    __tablename__ = "progress_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(128), index=True, nullable=False)
    date = Column(String(10), nullable=False)  # "YYYY-MM-DD"
    metric = Column(String(64), nullable=False)  # e.g. "weight", "steps", "water"
    value = Column(Float, nullable=False)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
