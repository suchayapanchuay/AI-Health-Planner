import os
import json
import random
from typing import Dict, List, Optional

try:
    from openai import OpenAI
except Exception:
    OpenAI = None  # ทำให้ไฟล์ import ได้แม้ยังไม่ติดตั้ง openai

AI_MODEL = os.getenv("AI_MODEL", "gpt-4o-mini")
OPENAI_KEY = os.getenv("OPENAI_API_KEY", "")

def _mock_daily_plan(day: int, goal: str) -> List[dict]:
    meals = [
        {"item_type": "meal", "title": "ข้าวกล้อง + อกไก่ย่าง", "details": "ผักลวก น้ำจิ้มแจ่ว", "calories": 520},
        {"item_type": "meal", "title": "ยำทูน่าใส่ควินัว", "details": "ไม่ใส่น้ำตาล", "calories": 380},
        {"item_type": "meal", "title": "ซุปเห็ด + ขนมปังโฮลวีต", "details": "หวานน้อย", "calories": 330},
    ]
    workouts = [
        {"item_type": "workout", "title": "เดินเร็ว", "details": "ความเร็วปานกลาง", "duration_min": 30},
        {"item_type": "workout", "title": "HIIT เบา", "details": "20s on / 40s rest x 10 รอบ", "duration_min": 20},
        {"item_type": "workout", "title": "ปั่นจักรยาน", "details": "โซน 2", "duration_min": 40},
    ]
    habits = [
        {"item_type": "habit", "title": "ดื่มน้ำ 8 แก้ว", "details": "จิบระหว่างวัน"},
        {"item_type": "habit", "title": "นอนก่อน 23:00", "details": "ปิดจอ 1 ชม.ก่อนนอน"},
    ]
    items = random.sample(meals, 3) + [random.choice(workouts)] + random.sample(habits, 2)
    for it in items:
        it["day"] = day
        it.setdefault("calories", None)
        it.setdefault("duration_min", None)
    return items

def _call_openai_to_plan(
    goal: str,
    days: int,
    age: Optional[int],
    weight_kg: Optional[float],
    height_cm: Optional[float],
    activity_level: Optional[str],
    dietary_preferences: List[str],
    restrictions: List[str],
) -> Dict:
    system = (
        "You are a health planner that outputs STRICT JSON only. "
        "Return keys: days (int), daily_items (array of objects {day:int, item_type:'meal'|'workout'|'habit', title, details?, calories?, duration_min?}). "
        "All days from 1..days must appear."
    )
    user = {
        "goal": goal,
        "days": days,
        "age": age,
        "weight_kg": weight_kg,
        "height_cm": height_cm,
        "activity_level": activity_level,
        "dietary_preferences": dietary_preferences,
        "restrictions": restrictions,
    }
    client = OpenAI(api_key=OPENAI_KEY)
    resp = client.chat.completions.create(
        model=AI_MODEL,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": json.dumps(user, ensure_ascii=False)},
        ],
        temperature=0.4,
    )
    content = resp.choices[0].message.content
    return json.loads(content)

def generate_plan_json(
    goal: str,
    days: int,
    age: Optional[int],
    weight_kg: Optional[float],
    height_cm: Optional[float],
    activity_level: Optional[str],
    dietary_preferences: List[str],
    restrictions: List[str],
) -> Dict:
    can_call_openai = OpenAI is not None and bool(OPENAI_KEY)
    if can_call_openai:
        try:
            return _call_openai_to_plan(
                goal, days, age, weight_kg, height_cm, activity_level, dietary_preferences, restrictions
            )
        except Exception:
            pass
    # Fallback mock
    daily_items = []
    for d in range(1, days + 1):
        daily_items.extend(_mock_daily_plan(d, goal))
    return {"days": days, "daily_items": daily_items}
