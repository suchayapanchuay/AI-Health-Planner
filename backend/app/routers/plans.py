from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db import get_db
from app import models, schemas
from app.services.ai import generate_plan_json
from app.services.plan import save_plan_from_ai_json

router = APIRouter()

@router.post("/generate", response_model=schemas.GeneratePlanResponse)
def generate_plan(payload: schemas.GeneratePlanRequest, db: Session = Depends(get_db)):
    ai_json = generate_plan_json(
        goal=payload.goal,
        days=payload.days,
        age=payload.age,
        weight_kg=payload.weight_kg,
        height_cm=payload.height_cm,
        activity_level=payload.activity_level,
        dietary_preferences=payload.dietary_preferences or [],
        restrictions=payload.restrictions or [],
    )
    plan = save_plan_from_ai_json(
        db=db,
        user_id=payload.user_id,
        goal=payload.goal,
        days=payload.days,
        ai_json=ai_json,
    )
    return plan

@router.get("/user/{user_id}", response_model=List[schemas.PlanRead])
def list_user_plans(user_id: str, db: Session = Depends(get_db)):
    plans = (
        db.query(models.Plan)
        .filter(models.Plan.user_id == user_id)
        .order_by(models.Plan.id.desc())
        .all()
    )
    return plans

@router.get("/{plan_id}", response_model=schemas.PlanRead)
def get_plan(plan_id: int, db: Session = Depends(get_db)):
    plan = db.get(models.Plan, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan
