// src/pages/SetupReview.jsx
import React, { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { api, loadToken, saveToken } from "../app/api"; // ⬅ ปรับพาธถ้าคุณวาง api.js ไว้ที่อื่น

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  muted: "#3A4A5E",
  accent: "#1F3A93",
  chipBg: "#EAE3DA",
  stepBody: "#243252",
  stepActivity: "#4A2E1E",
  stepDiet: "#6F5936",
  stepBudget: "#22335B",
  stepHealth: "#4A2E1E",
  stepReview: "#6F5936",
  border: "rgba(0,0,0,0.18)",
  borderSoft: "rgba(0,0,0,0.10)",
  primaryBtn: "#23408E",
  white: "#FFFFFF",
};

export default function SetupReview() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [summary, setSummary] = useState(makeEmptySummary());
  const [open, setOpen] = useState({ body: true, activity: false, diet: false, budget: false, health: false });

  function makeEmptySummary() {
    return {
      goal: "-", goal_rate_kg_per_week: "-", motivation: "-",
      targets_text: "-", calories_kcal: "-", protein_g: "-",
      sex: "-", age: "-", height_cm: "-", weight_kg: "-", goal_weight_kg: "-",
      activity_level: "-", resistance_days: "-", cardio_pref: "-", work_type: "-", wake_time: "-",
      work_days_per_week: "-", work_hours_per_day: "-",
      meal_time_breakfast: "-", meal_time_lunch: "-", meal_time_dinner: "-",
      time_morning: "-", time_noon: "-", time_evening: "-",
      preferred_exercise_type: "-",
      diet_preference: "-", allergies: "-", spice_level: "-", thai_region: "-", protein_priority: "-",
      meals_per_day: "-", daily_budget_thb: "-", snack_policy: "-", eat_out_ratio: "-",
      condition: "-", notifications_weekly: "-", notifications_daily: "-",
    };
  }

  const readLocal = (key) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
  };
  const coalesce = (...vals) => { for (const v of vals) { if (v !== undefined && v !== null && v !== "") return v; } };

  const mapFromLocalStorage = () => {
    const goals = readLocal("onboarding_goals");
    const body = readLocal("onboarding_body");
    const activity = readLocal("onboarding_activity");
    const diet = readLocal("onboarding_diet");
    const budget = readLocal("onboarding_budget_meals");
    const health = readLocal("onboarding_health_safety");
    const s = makeEmptySummary();

    s.goal = coalesce(goals?.goal, s.goal) ?? s.goal;
    s.goal_rate_kg_per_week = coalesce(goals?.kg_per_week, s.goal_rate_kg_per_week) ?? s.goal_rate_kg_per_week;
    s.motivation = coalesce(goals?.motivation, s.motivation) ?? s.motivation;

    s.sex = coalesce(body?.sex, s.sex) ?? s.sex;
    s.age = coalesce(body?.age, s.age) ?? s.age;
    s.height_cm = coalesce(body?.height_cm ?? body?.height, s.height_cm) ?? s.height_cm;
    s.weight_kg = coalesce(body?.weight_kg ?? body?.weight, s.weight_kg) ?? s.weight_kg;
    s.goal_weight_kg = coalesce(body?.goal_weight_kg ?? body?.goal_weight, s.goal_weight_kg) ?? s.goal_weight_kg;

    s.activity_level = coalesce(activity?.activity, s.activity_level) ?? s.activity_level;
    s.resistance_days = coalesce(activity?.resist_days, s.resistance_days) ?? s.resistance_days;
    s.cardio_pref = coalesce(activity?.cardio, s.cardio_pref) ?? s.cardio_pref;
    s.work_type = coalesce(activity?.work_type, s.work_type) ?? s.work_type;
    s.wake_time = coalesce(activity?.wake_time, s.wake_time) ?? s.wake_time;
    s.work_days_per_week = coalesce(activity?.work_days, s.work_days_per_week) ?? s.work_days_per_week;
    s.work_hours_per_day = coalesce(activity?.work_hours, s.work_hours_per_day) ?? s.work_hours_per_day;
    s.meal_time_breakfast = coalesce(activity?.meal_breakfast, s.meal_time_breakfast) ?? s.meal_time_breakfast;
    s.meal_time_lunch = coalesce(activity?.meal_lunch, s.meal_time_lunch) ?? s.meal_time_lunch;
    s.meal_time_dinner = coalesce(activity?.meal_dinner, s.meal_time_dinner) ?? s.meal_time_dinner;
    s.time_morning = coalesce(activity?.time_morning, s.time_morning) ?? s.time_morning;
    s.time_noon = coalesce(activity?.time_noon, s.time_noon) ?? s.time_noon;
    s.time_evening = coalesce(activity?.time_evening, s.time_evening) ?? s.time_evening;
    s.preferred_exercise_type = coalesce(activity?.preferred_type, s.preferred_exercise_type) ?? s.preferred_exercise_type;

    s.diet_preference = coalesce(diet?.diet_preference, s.diet_preference) ?? s.diet_preference;
    s.allergies = coalesce(diet?.allergies, s.allergies) ?? s.allergies;
    s.spice_level = coalesce(diet?.spice, s.spice_level) ?? s.spice_level;
    s.thai_region = coalesce(diet?.thai_region, s.thai_region) ?? s.thai_region;
    s.protein_priority = coalesce(diet?.protein_priority, s.protein_priority) ?? s.protein_priority;

    s.meals_per_day = coalesce(budget?.meals_per_day, s.meals_per_day) ?? s.meals_per_day;
    s.daily_budget_thb = coalesce(budget?.daily_budget_thb, s.daily_budget_thb) ?? s.daily_budget_thb;
    s.snack_policy = coalesce(budget?.snack_policy, s.snack_policy) ?? s.snack_policy;
    s.eat_out_ratio = coalesce(budget?.eat_out_ratio, s.eat_out_ratio) ?? s.eat_out_ratio;

    s.condition = coalesce(health?.condition, s.condition) ?? s.condition;
    s.notifications_weekly = coalesce(
      health?.notifications?.weekly_summary !== undefined
        ? (health.notifications.weekly_summary ? "Yes" : "No")
        : undefined,
      s.notifications_weekly
    ) ?? s.notifications_weekly;
    s.notifications_daily = coalesce(
      health?.notifications?.daily_reminders !== undefined
        ? (health.notifications.daily_reminders ? "Yes" : "No")
        : undefined,
      s.notifications_daily
    ) ?? s.notifications_daily;

    return s;
  };

  const mergeBackendSummary = (base, backend) => {
    const s = { ...base };
    s.goal = coalesce(backend?.goal, s.goal) ?? s.goal;
    s.goal_rate_kg_per_week = coalesce(backend?.goal_rate_kg_per_week, s.goal_rate_kg_per_week) ?? s.goal_rate_kg_per_week;
    s.motivation = coalesce(backend?.motivation, s.motivation) ?? s.motivation;

    s.targets_text = coalesce(
      backend?.targets_text,
      backend?.targets
        ? `${backend.targets.calories_kcal ?? "-"} kcal/day, ${backend.targets.protein_g ?? "-"}g protein/day`
        : undefined,
      s.targets_text
    ) ?? s.targets_text;

    s.calories_kcal = coalesce(backend?.targets?.calories_kcal, s.calories_kcal) ?? s.calories_kcal;
    s.protein_g = coalesce(backend?.targets?.protein_g, s.protein_g) ?? s.protein_g;

    s.sex = coalesce(backend?.sex, s.sex) ?? s.sex;
    s.age = coalesce(backend?.age, s.age) ?? s.age;
    s.height_cm = coalesce(backend?.height_cm, s.height_cm) ?? s.height_cm;
    s.weight_kg = coalesce(backend?.weight_kg, s.weight_kg) ?? s.weight_kg;
    s.goal_weight_kg = coalesce(backend?.goal_weight_kg, s.goal_weight_kg) ?? s.goal_weight_kg;

    s.activity_level = coalesce(backend?.activity_level, s.activity_level) ?? s.activity_level;
    s.resistance_days = coalesce(backend?.resistance_days, s.resistance_days) ?? s.resistance_days;
    s.cardio_pref = coalesce(backend?.cardio_pref, s.cardio_pref) ?? s.cardio_pref;
    s.work_type = coalesce(backend?.work_type, s.work_type) ?? s.work_type;
    s.wake_time = coalesce(backend?.wake_time, s.wake_time) ?? s.wake_time;
    s.work_days_per_week = coalesce(backend?.work_days_per_week, s.work_days_per_week) ?? s.work_days_per_week;
    s.work_hours_per_day = coalesce(backend?.work_hours_per_day, s.work_hours_per_day) ?? s.work_hours_per_day;
    s.meal_time_breakfast = coalesce(backend?.meal_time_breakfast, s.meal_time_breakfast) ?? s.meal_time_breakfast;
    s.meal_time_lunch = coalesce(backend?.meal_time_lunch, s.meal_time_lunch) ?? s.meal_time_lunch;
    s.meal_time_dinner = coalesce(backend?.meal_time_dinner, s.meal_time_dinner) ?? s.meal_time_dinner;
    s.time_morning = coalesce(backend?.time_morning, s.time_morning) ?? s.time_morning;
    s.time_noon = coalesce(backend?.time_noon, s.time_noon) ?? s.time_noon;
    s.time_evening = coalesce(backend?.time_evening, s.time_evening) ?? s.time_evening;
    s.preferred_exercise_type = coalesce(backend?.preferred_exercise_type, s.preferred_exercise_type) ?? s.preferred_exercise_type;

    s.diet_preference = coalesce(backend?.diet_preference, s.diet_preference) ?? s.diet_preference;
    s.allergies = coalesce(backend?.allergies, s.allergies) ?? s.allergies;
    s.spice_level = coalesce(backend?.spice_level, s.spice_level) ?? s.spice_level;
    s.thai_region = coalesce(backend?.thai_region, s.thai_region) ?? s.thai_region;
    s.protein_priority = coalesce(backend?.protein_priority, s.protein_priority) ?? s.protein_priority;

    s.meals_per_day = coalesce(backend?.meals_per_day, s.meals_per_day) ?? s.meals_per_day;
    s.daily_budget_thb = coalesce(backend?.daily_budget_thb, s.daily_budget_thb) ?? s.daily_budget_thb;
    s.snack_policy = coalesce(backend?.snack_policy, s.snack_policy) ?? s.snack_policy;
    s.eat_out_ratio = coalesce(backend?.eat_out_ratio, s.eat_out_ratio) ?? s.eat_out_ratio;

    s.condition = coalesce(backend?.condition, s.condition) ?? s.condition;
    s.notifications_weekly = coalesce(
      backend?.notifications_weekly,
      backend?.notifications?.weekly_summary !== undefined
        ? (backend.notifications.weekly_summary ? "Yes" : "No")
        : undefined,
      s.notifications_weekly
    ) ?? s.notifications_weekly;
    s.notifications_daily = coalesce(
      backend?.notifications_daily,
      backend?.notifications?.daily_reminders !== undefined
        ? (backend.notifications.daily_reminders ? "Yes" : "No")
        : undefined,
      s.notifications_daily
    ) ?? s.notifications_daily;

    return s;
  };

  useEffect(() => {
    (async () => {
      try {
        let token = loadToken?.();
        if (!token) {
          const { token: t } = await api.startAnonSession();
          saveToken?.(t);
          token = t;
        }
        let merged = mapFromLocalStorage();
        setStatusMsg("Loading your summary...");
        const backend = await api.getOnboardingSummary(token);
        merged = mergeBackendSummary(merged, backend);
        setSummary(merged);
        localStorage.setItem("setupData", JSON.stringify(merged));
        setStatusMsg("");
      } catch (e) {
        setStatusMsg("Load summary failed: " + (e?.message || "unknown error"));
        setSummary(mapFromLocalStorage());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ⬇⬇ เปลี่ยนให้ไปหน้า /generate (หน้า Generate ยิง API เอง)
  const generatePlan = async () => {
    setGenerating(true);
    setStatusMsg("Generating your plan...");
    navigate("/generate", { replace: true });
  };

  const goBack = () => navigate("/safety");

  const Row = ({ k, v }) => (<><div style={rowKey}>{k}</div><div style={rowVal} title={v ?? "-"}>{v ?? "-"}</div></>);

  const Section = ({ title, onEdit, children, open, onToggle }) => (
    <div style={sectionCard}>
      <div style={sectionHead} onClick={onToggle}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform .15s ease", fontWeight: 800, color: THEME.accent }}>▶</span>
          <div style={{ fontWeight: 800, color: THEME.text }}>{title}</div>
        </div>
        {onEdit && (
          <button onClick={(e) => { e.stopPropagation(); onEdit(); }} style={editBtn}>
            Edit
          </button>
        )}
      </div>
      {open && <div style={{ padding: "14px 16px 16px" }}>{children}</div>}
    </div>
  );

  return (
    <div style={{ background: THEME.bg, width: 1440, minHeight: 1024, margin: "0 auto", fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>
      <Header />
      {statusMsg && (<div style={statusBubble} title={statusMsg}>{statusMsg}</div>)}

      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>Progress Stepper</h3>
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 20 }}>
        {[
          { label: "Goals" }, { label: "Body", color: THEME.stepBody }, { label: "Activity", color: THEME.stepActivity },
          { label: "Diet", color: THEME.stepDiet }, { label: "Budget/Meals", color: THEME.stepBudget },
          { label: "Health/Safety", color: THEME.stepHealth }, { label: "Review", active: true, color: THEME.stepReview },
        ].map((s) => (
          <div key={s.label} style={{
            background: s.active ? s.color : THEME.chipBg, color: s.active ? "#fff" : THEME.text,
            padding: "10px 20px", borderRadius: 18, fontWeight: 700, boxShadow: "0 1px 2px rgba(0,0,0,0.12)", fontSize: 14,
          }}>
            {s.label}
          </div>
        ))}
      </div>

      <div style={{ width: "100%", maxWidth: 980, display: "flex", flexDirection: "column", gap: 14, marginBottom: 80 }}>
        <div style={{ ...sectionCard, borderLeft: `3px solid ${THEME.accent}` }}>
          <div style={{ ...sectionHead, cursor: "default" }}>
            <div style={{ fontWeight: 900, color: THEME.text }}>Targets (Summary)</div>
          </div>
          <div style={{ padding: "14px 16px 16px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              <TargetChip label="Goal" value={summary.goal} />
              <TargetChip label="Calories" value={`${summary.calories_kcal} kcal/day`} />
              <TargetChip label="Protein" value={`${summary.protein_g} g/day`} />
            </div>
            {summary.targets_text && summary.targets_text !== "-" && (
              <div style={{ marginTop: 10, color: THEME.muted, fontSize: 14 }} title={summary.targets_text}>
                {summary.targets_text}
              </div>
            )}
          </div>
        </div>

        <Section title="Body" open={open.body} onToggle={() => setOpen((s) => ({ ...s, body: !s.body }))} onEdit={() => navigate("/body")}>
          <Grid>
            <Row k="Sex" v={summary.sex} />
            <Row k="Age" v={summary.age} />
            <Row k="Height (cm)" v={summary.height_cm} />
            <Row k="Weight (kg)" v={summary.weight_kg} />
            <Row k="Goal weight (kg)" v={summary.goal_weight_kg} />
          </Grid>
        </Section>

        <Section title="Activity" open={open.activity} onToggle={() => setOpen((s) => ({ ...s, activity: !s.activity }))} onEdit={() => navigate("/activity")}>
          <Grid>
            <Row k="Activity level" v={summary.activity_level} />
            <Row k="Resistance days / wk" v={summary.resistance_days} />
            <Row k="Cardio preference" v={summary.cardio_pref} />
            <Row k="Preferred exercise" v={summary.preferred_exercise_type} />
            <Row k="Work type" v={summary.work_type} />
            <Row k="Wake-up time" v={summary.wake_time} />
            <Row k="Work days / wk" v={summary.work_days_per_week} />
            <Row k="Work hours / day" v={summary.work_hours_per_day} />
            <Row k="Breakfast time" v={summary.meal_time_breakfast} />
            <Row k="Lunch time" v={summary.meal_time_lunch} />
            <Row k="Dinner time" v={summary.meal_time_dinner} />
            <Row k="Time for exercise (AM)" v={summary.time_morning} />
            <Row k="Time for exercise (Noon)" v={summary.time_noon} />
            <Row k="Time for exercise (Evening)" v={summary.time_evening} />
          </Grid>
        </Section>

        <Section title="Diet" open={open.diet} onToggle={() => setOpen((s) => ({ ...s, diet: !s.diet }))} onEdit={() => navigate("/diet")}>
          <Grid>
            <Row k="Diet preference" v={summary.diet_preference} />
            <Row k="Allergies / avoid" v={summary.allergies} />
            <Row k="Spice level" v={summary.spice_level} />
            <Row k="Thai region" v={summary.thai_region} />
            <Row k="Protein priority" v={summary.protein_priority} />
          </Grid>
        </Section>

        <Section title="Budget & Meals" open={open.budget} onToggle={() => setOpen((s) => ({ ...s, budget: !s.budget }))} onEdit={() => navigate("/budget")}>
          <Grid>
            <Row k="Meals / day" v={summary.meals_per_day} />
            <Row k="Daily budget (THB)" v={summary.daily_budget_thb} />
            <Row k="Snack policy" v={summary.snack_policy} />
            <Row k="Eat out vs home" v={summary.eat_out_ratio} />
          </Grid>
        </Section>

        <Section title="Health & Safety" open={open.health} onToggle={() => setOpen((s) => ({ ...s, health: !s.health }))} onEdit={() => navigate("/safety")}>
          <Grid>
            <Row k="Condition" v={summary.condition} />
            <Row k="Weekly summary" v={summary.notifications_weekly} />
            <Row k="Daily reminders" v={summary.notifications_daily} />
          </Grid>
        </Section>

        <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
          <button
            onClick={loading || generating ? undefined : generatePlan}
            disabled={loading || generating}
            style={primaryBtn(loading || generating)}
            onMouseOver={(e) => {
              if (loading || generating) return;
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.22)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.18)";
            }}
          >
            {generating ? "Generating..." : "Generate My Plan"}
          </button>
        </div>
      </div>

      <div style={bottomNav(loading || generating)}>
        <div onClick={goBack} style={backLink}>
          <span style={{ fontSize: 20 }}>←</span> Back
        </div>
        <div style={{ visibility: "hidden" }}>spacer</div>
      </div>
    </div>
  );
}

/* ---------- tiny presentational helpers ---------- */
function TargetChip({ label, value }) {
  return (
    <div style={{
      background: "#F2EEE8", border: `1px solid ${THEME.borderSoft}`, borderRadius: 10, padding: "10px 12px",
      display: "flex", flexDirection: "column", gap: 4,
    }} title={`${label}: ${value}`}>
      <div style={{ fontSize: 12, color: THEME.muted, fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 16, color: THEME.text, fontWeight: 800 }}>{value}</div>
    </div>
  );
}
function Grid({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", rowGap: 8, columnGap: 16 }}>{children}</div>; }

const statusBubble = { position: "fixed", top: 16, right: 16, fontSize: 12, fontWeight: 700, color: "#374151",
  background: "rgba(0,0,0,0.04)", border: `1px solid ${THEME.border}`, borderRadius: 999, padding: "6px 12px",
  maxWidth: 520, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

const sectionCard = { background: THEME.card, borderRadius: 12, boxShadow: "0 2px 6px rgba(0,0,0,0.12)", border: `1px solid ${THEME.border}`, overflow: "hidden" };
const sectionHead = { padding: "12px 16px", borderBottom: `1px solid ${THEME.borderSoft}`, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" };
const editBtn = { background: "transparent", color: THEME.accent, border: `1px solid ${THEME.accent}`, borderRadius: 8, padding: "6px 10px", fontWeight: 700, cursor: "pointer" };
const rowKey = { color: THEME.text, fontWeight: 700, padding: "6px 0" };
const rowVal = { color: THEME.text, padding: "6px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderBottom: `1px dashed ${THEME.borderSoft}` };
const primaryBtn = (disabled) => ({ background: THEME.primaryBtn, color: THEME.white, padding: "10px 18px", border: "none", borderRadius: 8, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", boxShadow: "0 2px 6px rgba(0,0,0,0.18)", transition: "transform .15s ease, box-shadow .15s ease", opacity: disabled ? 0.7 : 1 });
const bottomNav = (dim) => ({ position: "fixed", bottom: 22, width: 1200, maxWidth: 980, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: dim ? 0.7 : 1, pointerEvents: dim ? "none" : "auto" });
const backLink = { display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 800, cursor: "pointer", padding: "6px 10px", borderRadius: 8, background: "rgba(31,58,147,0.06)", border: `1px solid ${THEME.borderSoft}` };
