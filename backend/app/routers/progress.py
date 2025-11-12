from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db import get_db
from app import models, schemas

router = APIRouter()

@router.post("/log", response_model=schemas.ProgressLogRead)
def log_progress(payload: schemas.ProgressLogCreate, db: Session = Depends(get_db)):
    obj = models.ProgressLog(
        user_id=payload.user_id,
        date=payload.date,
        metric=payload.metric,
        value=payload.value,
        note=payload.note,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("/user/{user_id}", response_model=List[schemas.ProgressLogRead])
def list_user_progress(user_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(models.ProgressLog)
        .filter(models.ProgressLog.user_id == user_id)
        .order_by(models.ProgressLog.date.desc(), models.ProgressLog.id.desc())
        .all()
    )
    return rows
