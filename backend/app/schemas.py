from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal

# ----- Plan -----
class PlanItemBase(BaseModel):
    day: int = Field(ge=1)
    item_type: Literal["meal", "workout", "habit"]
    title: str
    details: Optional[str] = None
    calories: Optional[float] = None
    duration_min: Optional[int] = Field(default=None, ge=0)

class PlanItemRead(PlanItemBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class PlanBase(BaseModel):
    user_id: str
    title: str
    goal: Optional[str] = None
    days: int = Field(default=7, ge=1, le=60)

class PlanRead(PlanBase):
    id: int
    items: List[PlanItemRead] = []
    model_config = ConfigDict(from_attributes=True)

class GeneratePlanRequest(BaseModel):
    user_id: str
    goal: str
    days: int = Field(default=7, ge=1, le=60)
    age: Optional[int] = Field(default=None, ge=1, le=120)
    weight_kg: Optional[float] = Field(default=None, ge=1)
    height_cm: Optional[float] = Field(default=None, ge=1)
    activity_level: Optional[Literal["low", "moderate", "high"]] = None
    dietary_preferences: Optional[List[str]] = None
    restrictions: Optional[List[str]] = None

class GeneratePlanResponse(PlanRead):
    pass

# ----- Progress -----
class ProgressLogCreate(BaseModel):
    user_id: str
    date: str
    metric: str
    value: float
    note: Optional[str] = None

class ProgressLogRead(ProgressLogCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)
