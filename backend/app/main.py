# app/main.py
from fastapi import FastAPI, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
import secrets
import math

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- In-memory session store (demo) ----------------
SESSION: Dict[str, Dict[str, Any]] = {}

def _get_token(auth: Optional[str]) -> Optional[str]:
    if not auth:
        return None
    # "Bearer xxxxx"
    parts = auth.split()
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None

# ---------------- Health ----------------
@app.get("/health")
def health():
    return {"status": "ok"}

# ---------------- Authless session ----------------
class SessionOut(BaseModel):
    token: str

@app.post("/session/anon", response_model=SessionOut)
def start_anon_session():
    token = secrets.token_urlsafe(32)
    SESSION[token] = {}
    return SessionOut(token=token)

# ---------------- Preview (demo) ----------------
class ProfileIn(BaseModel):
    age: int
    gender: str
    weight: float
    goal: str

@app.post("/v1/plans/preview")
def preview_plan(profile: ProfileIn):
    return {
        "summary": f"7-day plan for {profile.gender}, age {profile.age}, goal: {profile.goal}",
        "calories_per_day": 1900 if profile.goal == "maintain" else 1600,
        "workouts": ["Full body (beginner)", "Rest", "Cardio 20m", "Core + Stretch", "Lower body", "Rest", "Upper body"],
    }

# ---------------- Onboarding payloads ----------------
class GoalsIn(BaseModel):
    goal: str = Field(..., description="เช่น lose, maintain, gain (อิสระ)")
    kg_per_week: Optional[float] = Field(None, description="อัตราเปลี่ยนน้ำหนัก kg/สัปดาห์ (ค่าบวก)")
    motivation: Optional[str] = None

@app.post("/onboarding/goals")
def save_goals(item: GoalsIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["goals"] = item.model_dump()
    return {"ok": True, "stored": item}

class BodyIn(BaseModel):
    sex: str                       # "male" | "female" | "na"
    age: int
    height_cm: float
    weight_kg: float
    goal_weight_kg: float | None = None

@app.post("/onboarding/body")
def save_body(item: BodyIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["body"] = item.model_dump()
    return {"ok": True, "stored": item}

class ActivityIn(BaseModel):
    activity_level: str                         # sedentary | light | moderate | very
    resistance_days_per_week: int | None = None
    cardio_preference: str | None = None
    work_type: str | None = None
    wake_time: str | None = None
    work_days_per_week: int | None = None
    work_hours_per_day: int | None = None
    meal_times: dict | None = None              # {breakfast, lunch, dinner}
    available_time: dict | None = None          # {morning, noon, evening}
    preferred_exercise_type: str | None = None

@app.post("/onboarding/activity")
def save_activity(item: ActivityIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["activity"] = item.model_dump()
    return {"ok": True, "stored": item}

class DietIn(BaseModel):
    diet_preference: str
    allergies: str | None = None
    spice_level: str | None = None
    thai_region: str | None = None
    protein_priority: str | None = None

@app.post("/onboarding/diet")
def save_diet(item: DietIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["diet"] = item.model_dump()
    return {"ok": True, "stored": item}

class BudgetMealsIn(BaseModel):
    daily_budget_thb: float
    meals_per_day: int
    snack_policy: str | None = None
    eat_out_ratio: str | None = None

@app.post("/onboarding/budget_meals")
def save_budget_meals(item: BudgetMealsIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["budget"] = item.model_dump()
    return {"ok": True, "stored": item}

class HealthSafetyIn(BaseModel):
    condition: str                            # "none" | "diabetes" | "hypertension" | "pregnancy" | "other text"
    notifications: dict                       # {"weekly_summary": bool, "daily_reminders": bool}

@app.post("/onboarding/health_safety")
def save_health_safety(item: HealthSafetyIn, authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token:
        return {"ok": False, "detail": "missing token"}
    SESSION.setdefault(token, {})["health"] = item.model_dump()
    return {"ok": True, "stored": item}

# ---------------- Medical-grade target calculation ----------------
def mifflin_st_jeor_bmr(sex: str, weight_kg: float, height_cm: float, age: int) -> float:
    """
    Mifflin–St Jeor BMR
    """
    if sex and sex.lower().startswith("f"):
        return 10*weight_kg + 6.25*height_cm - 5*age - 161
    else:
        # default treat as male when unknown
        return 10*weight_kg + 6.25*height_cm - 5*age + 5

def activity_factor(level: Optional[str]) -> float:
    m = (level or "").lower().strip()
    if m in ("very", "very_active", "very active", "vigorous"):
        return 1.725
    if m in ("moderate", "moderately active"):
        return 1.55
    if m in ("light", "lightly active"):
        return 1.375
    # default sedentary
    return 1.2

def daily_delta_kcal_from_rate(kg_per_week: Optional[float], goal: Optional[str]) -> float:
    """
    แปลงอัตราเพิ่ม/ลดน้ำหนัก (kg/สัปดาห์) → kcal/วัน
    1 kg ≈ 7,700 kcal
    """
    if not kg_per_week or kg_per_week <= 0:
        return 0.0
    per_day = kg_per_week * 7700 / 7.0
    g = (goal or "").lower()
    if "lose" in g or "ลด" in g:
        return -per_day
    if "gain" in g or "เพิ่ม" in g:
        return +per_day
    return 0.0

def clamp_calories(tdee: float, sex: str) -> float:
    """
    กรอบความปลอดภัยแบบ conservative:
    - female: อย่างน้อย ~1200 kcal/วัน
    - male:   อย่างน้อย ~1500 kcal/วัน
    - สูงสุดโดยทั่วไปไม่เกิน ~4000 kcal/วัน (ในแอปทั่วไป)
    """
    lo = 1200 if (sex or "").lower().startswith("f") else 1500
    hi = 4000
    return float(min(max(tdee, lo), hi))

def choose_protein_g_per_kg(goal: Optional[str], resistance_days: Optional[int]) -> float:
    """
    ช่วงอ้างอิง:
    - RDA ขั้นต่ำ 0.8 g/kg
    - ลดน้ำหนัก/รักษามวลกล้ามเนื้อ 1.6–2.2 g/kg
    - เวท >=3 วัน/สัปดาห์ → ขยับไป 1.8–2.2, ใช้ 2.0
    - คงน้ำหนัก/สุขภาพทั่วไป 1.2–1.6 → ใช้ 1.4
    - เพิ่มกล้าม/น้ำหนัก 1.6–2.0 → ใช้ 1.6 (หรือ 1.8 ถ้าเวทเยอะ)
    """
    g = (goal or "").lower()
    r = resistance_days or 0

    if "lose" in g or "ลด" in g:
        return 2.0 if r >= 3 else 1.6
    if "gain" in g or "เพิ่ม" in g:
        return 1.8 if r >= 3 else 1.6
    # maintain
    return 1.6 if r >= 3 else 1.4

def compute_targets(payload: Dict[str, Any]) -> Dict[str, Any]:
    body = payload.get("body") or {}
    activity = payload.get("activity") or {}
    goals = payload.get("goals") or {}

    sex = body.get("sex") or "male"
    age = int(body.get("age") or 30)
    height_cm = float(body.get("height_cm") or 170.0)
    weight_kg = float(body.get("weight_kg") or 65.0)

    bmr = mifflin_st_jeor_bmr(sex, weight_kg, height_cm, age)
    tdee = bmr * activity_factor(activity.get("activity_level"))

    # จำกัด deficit/surplus ต่อวันให้สมเหตุผลทางคลินิก (~300–1000 kcal/วัน)
    delta = daily_delta_kcal_from_rate(goals.get("kg_per_week"), goals.get("goal"))
    if delta < 0:
        delta = max(delta, -1000.0)  # ลดเร็วสุด ~1 kg/สัปดาห์
    elif delta > 0:
        delta = min(delta, +800.0)   # เพิ่มแบบค่อยเป็นค่อยไป

    target_kcal = clamp_calories(tdee + delta, sex)

    # โปรตีนต่อกก. (เลือกจาก goal + เวท/สัปดาห์)
    r_days = activity.get("resistance_days_per_week") or 0
    perkg = choose_protein_g_per_kg(goals.get("goal"), r_days)

    protein_g = max(0.8, perkg) * weight_kg  # ไม่ต่ำกว่า RDA 0.8 g/kg
    # ปัดเพื่อการใช้งานจริง
    target_kcal = round(target_kcal / 10.0) * 10
    protein_g = int(round(protein_g / 5.0) * 5)

    txt = f"{target_kcal:.0f} kcal/day, {protein_g} g protein/day (BMR≈{bmr:.0f}, TDEE≈{tdee:.0f}, Δ≈{delta:+.0f})"
    return {
        "calories_kcal": target_kcal,
        "protein_g": protein_g,
        "targets_text": txt,
    }

# ---------------- Summary (uses computed targets) ----------------
class Targets(BaseModel):
    calories_kcal: Optional[float] = None
    protein_g: Optional[float] = None

class OnboardingSummary(BaseModel):
    goal: Optional[str] = None
    goal_rate_kg_per_week: Optional[float] = None
    motivation: Optional[str] = None
    targets_text: Optional[str] = None
    targets: Optional[Targets] = None
    meals_per_day: Optional[int] = None
    daily_budget_thb: Optional[float] = None
    diet_preference: Optional[str] = None
    spice_level: Optional[str] = None
    allergies: Optional[str] = None
    # optional: echo body/activity fields back ifอยากใช้แสดง
    sex: Optional[str] = None
    age: Optional[int] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None

@app.get("/onboarding/summary", response_model=OnboardingSummary)
def get_onboarding_summary(authorization: Optional[str] = Header(None)):
    token = _get_token(authorization)
    if not token or token not in SESSION:
        # ไม่มี token ก็ยังตอบค่า default ได้ (แต่จะไม่แม่น)
        targets = compute_targets({})
        return OnboardingSummary(
            goal="Maintain",
            goal_rate_kg_per_week=None,
            targets=Targets(**targets),
            targets_text=targets["targets_text"],
            meals_per_day=3,
            daily_budget_thb=300,
            diet_preference="Balanced",
            spice_level="Mild",
            allergies=None,
        )

    data = SESSION.get(token, {})
    targets = compute_targets(data)

    goals = data.get("goals") or {}
    diet = data.get("diet") or {}
    budget = data.get("budget") or {}
    body = data.get("body") or {}

    return OnboardingSummary(
        goal=goals.get("goal"),
        goal_rate_kg_per_week=goals.get("kg_per_week"),
        motivation=goals.get("motivation"),
        targets=Targets(calories_kcal=targets["calories_kcal"], protein_g=targets["protein_g"]),
        targets_text=targets["targets_text"],
        meals_per_day=budget.get("meals_per_day"),
        daily_budget_thb=budget.get("daily_budget_thb"),
        diet_preference=diet.get("diet_preference"),
        spice_level=diet.get("spice_level"),
        allergies=diet.get("allergies"),
        sex=body.get("sex"),
        age=body.get("age"),
        height_cm=body.get("height_cm"),
        weight_kg=body.get("weight_kg"),
    )

# ---------------- Generate plan (เดิม) ----------------
class GeneratedPlan(BaseModel):
    plan_id: str
    week: int = 1
    meals: list
    workouts: list

@app.post("/v1/plans/generate")
def generate_plan(authorization: Optional[str] = Header(None)):
    # ตัวอย่าง payload จำลอง
    return {
        "plan_id": "plan_abc123",
        "week": 1,
        "meals": [{"day": "Mon", "breakfast": "Oat + eggs", "lunch": "Chicken rice", "dinner": "Tom Yum"}],
        "workouts": [{"day": "Mon", "type": "Full-body", "duration_min": 45}],
    }
