from sqlalchemy.orm import Session
from typing import Dict
from app import models

def save_plan_from_ai_json(db: Session, user_id: str, goal: str, days: int, ai_json: Dict) -> models.Plan:
    ai_days = int(ai_json.get("days", days))
    daily_items = ai_json.get("daily_items", [])
    if not isinstance(daily_items, list) or not daily_items:
        raise ValueError("AI JSON invalid: 'daily_items' missing")

    plan = models.Plan(user_id=user_id, title="Personalized Plan", goal=goal, days=ai_days)
    db.add(plan)
    db.flush()  # ให้ได้ plan.id

    for obj in daily_items:
        item = models.PlanItem(
            plan_id=plan.id,
            day=int(obj.get("day", 1)),
            item_type=str(obj.get("item_type", "habit")),
            title=str(obj.get("title", "Untitled")),
            details=obj.get("details"),
            calories=float(obj["calories"]) if obj.get("calories") is not None else None,
            duration_min=int(obj["duration_min"]) if obj.get("duration_min") is not None else None,
        )
        db.add(item)

    db.commit()
    db.refresh(plan)
    return plan
