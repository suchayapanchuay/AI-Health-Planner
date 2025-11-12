// src/pages/GeneratePlanLoading.jsx
import React, { useEffect, useMemo, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { api, loadToken } from "./api";

const THEME = { bg:"#FAF7F2", text:"#0B1A2D", muted:"#3A4A5E", barTrack:"#D9DCE2", barFill:"#23408E", icon:"#23408E", btn:"#3B5DD9", btnText:"#FFFFFF" };

export default function GeneratePlanLoading() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const steps = useMemo(() => [
    { key:"analyze",   label:"Analyzing your personal data ...",        icon:"✔" },
    { key:"calc",      label:"Calculating your calorie & protein ...",  icon:"⚙️" },
    { key:"meal",      label:"Creating your meal plan ...",             icon:"🍽️" },
    { key:"workout",   label:"Designing your workout plan ...",         icon:"💪" },
    { key:"schedule",  label:"Aligning with your schedule ...",         icon:"🕒" },
    { key:"dashboard", label:"Preparing dashboard ...",                 icon:"📊" },
  ], []);

  const completedIdx = Math.floor((progress / 100) * steps.length) - 1;

  useEffect(() => {
    // 1) ดันแอนิเมชัน progress
    const id = setInterval(() => {
      setProgress((p) => Math.min(p + Math.max(1, 4 - Math.floor(p / 25)), 100));
    }, 180);
    // 2) ขอ summary ใน localStorage → เรียก /v1/plans/generate
    (async () => {
      try {
        const token = loadToken?.();
        const goals = JSON.parse(localStorage.getItem("onboarding_goals") || "{}");
        const body  = JSON.parse(localStorage.getItem("onboarding_body")  || "{}");
        const act   = JSON.parse(localStorage.getItem("onboarding_activity") || "{}");

        const payload = {
          goals: {
            goal: goals.goal || "Lose weight",
            kg_per_week: Number(goals.kg_per_week) || 0.5,
            motivation: goals.motivation || ""
          },
          body: {
            sex: body.sex || "na",
            age: Number(body.age) || 25,
            height_cm: Number(body.height_cm || body.height) || 170,
            weight_kg: Number(body.weight_kg || body.weight) || 65,
            goal_weight_kg: Number(body.goal_weight_kg || body.goal_weight) || null
          },
          activity: {
            activity_level: act.activity_level || act.activity || "moderate",
            resistance_days_per_week: Number(act.resist_days) || 3,
            cardio_preference: act.cardio || "",
            work_type: act.work_type || "",
            wake_time: act.wake_time || "",
            work_days_per_week: Number(act.work_days) || 5,
            work_hours_per_day: Number(act.work_hours) || 8,
            meal_times: {
              breakfast: act.meal_breakfast || "07:30",
              lunch:     act.meal_lunch     || "12:30",
              dinner:    act.meal_dinner    || "19:00",
            },
            available_time: {
              morning: act.time_morning || "20m",
              noon:    act.time_noon    || "20m",
              evening: act.time_evening || "45m",
            },
            preferred_exercise_type: act.preferred_exercise_type || act.preferred_type || ""
          }
        };

        const plan = await api.generatePlanEvi(payload, token);

        // (ออปชัน) สร้างรูปภาพฮีโร่ของแผน
        try {
          const img = await api.genImage(`healthy Thai meal plan, balanced nutrition, ${plan.target_kcal} kcal/day, clean background, top-down food photography`);
          plan.hero_image_url = img?.url;
        } catch { /* เงียบ ๆ ถ้าล้มเหลว */ }

        localStorage.setItem("generated_plan", JSON.stringify(plan));
      } catch (e) {
        setError(e?.message || "Generate failed");
      }
    })();

    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ background:THEME.bg, width:1440, height:1024, margin:"0 auto",
      fontFamily:"Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
      display:"flex", flexDirection:"column", alignItems:"center" }}>
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>
      <Header />
      <div style={{ marginTop:72, textAlign:"center" }}>
        <h1 style={{ color:THEME.text, fontSize:36, fontWeight:800, marginBottom:10 }}>
          Generate your 7-day plan
        </h1>
        <p style={{ color:THEME.muted, maxWidth:520, lineHeight:1.6, margin:"0 auto" }}>
          Please wait while our AI analyzes your lifestyle and creates a plan just for you.
        </p>
      </div>

      {/* Progress */}
      <div style={{ width:680, marginTop:36 }}>
        <div style={{ width:"100%", height:10, background:THEME.barTrack, borderRadius:6, overflow:"hidden" }}>
          <div style={{ width:`${progress}%`, height:"100%", background:THEME.barFill, transition:"width .18s ease" }} />
        </div>
      </div>

      {/* Steps */}
      <div style={{ marginTop:28, width:680 }}>
        {steps.map((s, idx) => {
          const done = idx <= completedIdx;
          return (
            <div key={s.key} style={{ display:"flex", alignItems:"center", gap:14, padding:"10px 0" }}>
              <span aria-hidden style={{ width:22, textAlign:"center", color:THEME.icon, fontSize:18 }}>
                {done ? "✔" : s.icon}
              </span>
              <span style={{ color: done ? THEME.text : THEME.muted, fontWeight: done ? 600 : 500 }}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {error && <div style={{ marginTop:16, color:"#B91C1C", fontWeight:800 }}>{error}</div>}

      <div style={{ marginTop:28, color:THEME.muted, textAlign:"center" }}>
        Every healthy change starts with one small step.
      </div>

      {/* CTA: ไปหน้า Plan เมื่อพร้อม */}
      <button
        onClick={() => navigate("/plan")}
        disabled={progress < 100}
        style={{
          marginTop: 28,
          background: progress < 100 ? "#98AFE8" : THEME.btn,
          color: THEME.btnText,
          padding: "12px 22px",
          border: "none", borderRadius: 10, fontWeight: 700,
          cursor: progress < 100 ? "not-allowed" : "pointer",
          boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          transition: "transform .15s ease, box-shadow .15s ease, background .15s ease",
        }}
      >
        View My Plan
      </button>
    </div>
  );
}
