// src/pages/HealthPlannerDay.jsx
import React, { useEffect, useMemo, useState, useId, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";

const C = {
  bg: "#FAF7F2",
  text: "#0B1A2D",
  muted: "#536174",
  accent: "#3B5DD9",
  teal: "#0F3B36",
  card: "#FFFFFF",
  border: "rgba(0,0,0,0.14)",
  shadow: "0 6px 18px rgba(0,0,0,0.10)",
  track: "#E7EBF2",
};

const STORAGE_KEY_PREFIX = "healthPlannerDay:";
const NOTES_KEY_PREFIX = "healthPlannerNotes:";

/* ---------- utils (date & storage) ---------- */
function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`; // YYYY-MM-DD
}
function formatDateLabel(d) {
  const opts = { weekday: "long", month: "long", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", opts).format(d);
}
function loadDayState(key) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}
function saveDayState(key, state) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(state));
  } catch {}
}
function loadNotes(key) {
  try {
    return localStorage.getItem(NOTES_KEY_PREFIX + key) || "";
  } catch {}
  return "";
}
function saveNotes(key, text) {
  try {
    localStorage.setItem(NOTES_KEY_PREFIX + key, text || "");
  } catch {}
}
function defaultDayState() {
  return {
    meals: { breakfast: true, lunch: true, dinner: true, snack: false },
    workouts: { jog: true, yoga: false },
    hydrationGoal: 8,
    glasses: 7,
    sleep: { gt7: true, before23: false, breathing: false },
  };
}

/* คำนวณคะแนนจาก state ของวัน (ใช้กับ trend/streak) */
function computeScore(day) {
  const { meals, workouts, hydrationGoal, glasses, sleep } = day;
  const checks =
    (meals.breakfast ? 1 : 0) +
    (meals.lunch ? 1 : 0) +
    (meals.dinner ? 1 : 0) +
    (meals.snack ? 1 : 0) +
    (workouts.jog ? 1 : 0) +
    (workouts.yoga ? 1 : 0) +
    (sleep.gt7 ? 1 : 0) +
    (sleep.before23 ? 1 : 0) +
    (sleep.breathing ? 1 : 0);
  const total = 9;
  const hydrationRatio = Math.min(1, (glasses ?? 0) / (hydrationGoal || 8));
  const pct = (checks / total) * 0.85 + hydrationRatio * 0.15;
  return Math.round(pct * 100);
}

export default function HealthPlannerDay() {
  const navigate = useNavigate();
  const [name] = useState("Suchaya");

  // ---- date navigation ----
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const dKey = dateKey(currentDate);
  const [day, setDay] = useState(() => loadDayState(dKey) || defaultDayState());
  const [notes, setNotes] = useState(() => loadNotes(dKey));

  // เมื่อเปลี่ยนวัน โหลด state และโน้ตของวันนั้น
  useEffect(() => {
    setDay(loadDayState(dKey) || defaultDayState());
    setNotes(loadNotes(dKey));
  }, [dKey]);

  // บันทึกอัตโนมัติเมื่อ state/notes ของวันเปลี่ยน
  useEffect(() => {
    saveDayState(dKey, day);
  }, [dKey, day]);
  useEffect(() => {
    saveNotes(dKey, notes);
  }, [dKey, notes]);

  // ---- shorthand ----
  const { meals, workouts, hydrationGoal, glasses, sleep } = day;

  // ---- calc (เฉพาะหน้าปัจจุบัน) ----
  const kcalTarget = 1750;
  const MEAL_KCAL = { breakfast: 350, lunch: 560, dinner: 420, snack: 180 };
  const kcalConsumed = useMemo(
    () => Object.entries(meals).reduce((s, [k, v]) => s + (v ? (MEAL_KCAL[k] || 0) : 0), 0),
    [meals]
  );
  const kcalRemaining = Math.max(0, kcalTarget - kcalConsumed);

  const score = useMemo(() => computeScore(day), [day]);
  const ringColor = score >= 80 ? "#0F766E" : score >= 60 ? "#3B82F6" : "#F59E0B";
  const hydrationText =
    glasses >= hydrationGoal
      ? "Great! You hit your goal."
      : glasses === hydrationGoal - 1
      ? "Almost there! One more glass to hit your goal."
      : `You need ${Math.max(0, hydrationGoal - glasses)} more glasses.`;

  // ---- update helpers ----
  const toggleKey = (path, key) => {
    setDay((prev) => ({
      ...prev,
      [path]: { ...prev[path], [key]: !prev[path][key] },
    }));
  };
  const addGlass = (n) =>
    setDay((prev) => ({
      ...prev,
      glasses: Math.max(0, Math.min(12, (prev.glasses ?? 0) + n)),
    }));

  // ---- date nav handlers ----
  const goPrevDay = () =>
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  const goNextDay = () =>
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));

  const dateLabel = formatDateLabel(currentDate);

  // ---- keyboard shortcuts ----
  const onKeyGlobal = useCallback(
    (e) => {
      if (e.key === "ArrowLeft") goPrevDay();
      else if (e.key === "ArrowRight") goNextDay();
      else if (e.key.toLowerCase?.() === "b") navigate("/plan");
    },
    [navigate]
  );
  useEffect(() => {
    window.addEventListener("keydown", onKeyGlobal);
    return () => window.removeEventListener("keydown", onKeyGlobal);
  }, [onKeyGlobal]);

  // ---- 7-day trend & streak ----
  const trend = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - i);
      const k = dateKey(d);
      const st = loadDayState(k) || defaultDayState();
      days.push({ key: k, score: computeScore(st) });
    }
    return days;
  }, [currentDate]);

  const streak = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - i);
      const k = dateKey(d);
      const st = loadDayState(k) || defaultDayState();
      const s = computeScore(st);
      if (s >= 70) count++;
      else break;
    }
    return count;
  }, [currentDate]);

  return (
    <div
      style={{
        width: 1440,
        minHeight: 1024,
        background: C.bg,
        margin: "0 auto",
        overflowY: "auto",
        fontFamily:
          "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        position: "relative",
        color: C.text,
        paddingBottom: 48,
      }}
    >
      <style>{`
        ::selection{background:#C6D8FF;color:#0B1A2D}
        .card{background:#fff;border:1px solid ${C.border};box-shadow:${C.shadow};border-radius:16px}
        .divider{height:1px;background:${C.border}}
        .muted{color:${C.muted}}
        .chip{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:999px;background:#F0F4FF;border:1px solid #D6E0FF;color:#2B4FD6;font-weight:800;font-size:12px}
        .section{padding:14px 22px 16px}
        .sectionHeader{padding:14px 22px 8px;display:flex;align-items:center;gap:10px;font-weight:900}
        .btn{cursor:pointer;font-weight:800;border-radius:10px;transition:transform 120ms ease,opacity 120ms ease}
        .btn:active{transform:translateY(1px)}

        /* ====== ขยายกรอบของ list ====== */
        .chk{
          width:20px; height:20px;
          vertical-align:middle;
          cursor:pointer;
          accent-color:${C.accent};
        }
        .row{
          display:flex; align-items:center; gap:14px;
          padding:14px 16px;
          border-radius:14px;
          border:2px solid ${C.border};
          transition: background 120ms ease, border-color 120ms ease;
        }
        .row:hover{ background:#F0F4FF; }
        .row.checked{
          background:#EEF3FF;
          border-color:#C7D2FE !important;
          border-width:2px;
        }
        .row.checked:hover{ background:#E6EDFF; }
        .row:focus-visible{
          outline:2px solid #C7D2FE;
          outline-offset:2px;
          border-radius:14px;
        }

        .kbd{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;background:#F3F4F6;border:1px solid #E5E7EB;border-bottom-width:2px;border-radius:6px;padding:0 6px;font-size:11px}
        .pill{padding:4px 8px;border-radius:999px;border:1px solid ${C.border};font-weight:800}

        .nav-hit{
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          gap:10px;
          user-select:none;
        }
        .nav-hit:focus-visible{
          outline:2px solid #C7D2FE;
          outline-offset:3px;
          border-radius:8px;
        }

        .backBtn{
          display:inline-flex;
          align-items:center;
          gap:8px;
          padding:10px 18px;
          border-radius:14px;
          border:2px solid ${C.accent};
          background:#fff;
          font-weight:900;
          color:${C.accent};
          box-shadow:0 4px 10px rgba(0,0,0,0.08);
        }
        .backBtn:hover{ background:#E9F1FF; }
      `}</style>

      <Header />

      {/* Left / Right arrows */}
      <div style={{ position: "absolute", top: 120, left: 24, display: "flex", alignItems: "center", gap: 14 }}>
        <NavArrow label="View yesterday" dir="left" onClick={goPrevDay} />
      </div>
      <div style={{ position: "absolute", top: 120, right: 28, display: "flex", alignItems: "center", gap: 12 }}>
        <span
          className="muted nav-hit"
          role="button"
          tabIndex={0}
          onClick={goNextDay}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && goNextDay()}
          style={{ fontWeight: 700 }}
          aria-label="View tomorrow"
          title="View tomorrow (→)"
        >
          View tomorrow
        </span>
        <NavArrow label="" dir="right" onClick={goNextDay} />
      </div>

      {/* Centered Back Button */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
        }}
      >
        <button
          className="backBtn btn"
          onClick={() => navigate("/plan")}
          title="Back to Plan (B)"
          aria-label="Back to Plan"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: 16 }}>←</span>
          <span style={{ color: C.accent }}>Back to Plan</span>
        </button>
      </div>

      {/* Date */}
      <div style={{ position: "relative", marginTop: 120, textAlign: "center" }}>
        <div style={{ fontSize: 24, fontWeight: 900 }}>{dateLabel}</div>
        {/* Streak badge */}
        <div style={{ marginTop: 8 }}>
          <span className="chip" title="Good-day streak (score ≥ 70)">
            🔥 {streak}-day streak
          </span>
        </div>
      </div>

      {/* Main card (กว้างขึ้นเล็กน้อย) */}
      <div
        className="card"
        style={{
          position: "relative",
          margin: "22px auto 40px",
          width: 780, // เดิม 720
          maxWidth: "92vw",
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 220px",
            gap: 20,
            padding: "18px 22px",
            alignItems: "center",
          }}
        >
          <div>
            <div className="muted" style={{ fontWeight: 800, fontSize: 15 }}>
              {greetingByTime()}, {name}
            </div>
            <div className="muted" style={{ fontSize: 13 }}>Here’s your progress today</div>

            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="chip" title={`Target 1750 kcal • Consumed ${kcalConsumed} kcal`}>
                <span>🔥</span>
                <span>{kcalRemaining} kcal remaining</span>
              </span>
              {score >= 80 && (
                <span className="chip" style={{ background:"#E7FFF7", borderColor:"#B8F2E1", color:"#056E5E" }} title="Great job!">
                  🎉 Great day!
                </span>
              )}
            </div>

            <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
              Mark items you completed today • Shortcuts: <span className="kbd">←</span>/<span className="kbd">→</span> day, <span className="kbd">B</span> back
            </div>
          </div>

          {/* Donut score + 7-day trend */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <ScoreRing score={score} ringColor={ringColor} />
            <Sparkline7 days={trend} />
          </div>
        </div>

        <div className="divider" />

        {/* Meals */}
        <h3 className="sectionHeader">
          <span style={{ fontSize: 18 }}>🍽️</span> <span>Meals</span>
        </h3>
        <div className="section" style={{ paddingTop: 6 }}>
          <ChecklistRow
            label="Breakfast"
            checked={meals.breakfast}
            onChange={() => toggleKey("meals", "breakfast")}
          />
          <ChecklistRow
            label="Lunch"
            checked={meals.lunch}
            onChange={() => toggleKey("meals", "lunch")}
          />
          <ChecklistRow
            label="Dinner"
            checked={meals.dinner}
            onChange={() => toggleKey("meals", "dinner")}
          />
          <ChecklistRow
            label="Snack"
            checked={meals.snack}
            onChange={() => toggleKey("meals", "snack")}
          />
        </div>

        <div className="divider" />

        {/* Workouts */}
        <h3 className="sectionHeader">
          <span style={{ fontSize: 18 }}>🏋️</span> <span>Workouts</span>
        </h3>
        <div className="section" style={{ paddingTop: 6, display: "grid", rowGap: 10 }}>
          <WorkoutRow
            label="Jogging"
            time="6:00 PM"
            checked={workouts.jog}
            onChange={() => toggleKey("workouts", "jog")}
          />
          <WorkoutRow
            label="Yoga Stretch"
            time="8:00 PM"
            checked={workouts.yoga}
            onChange={() => toggleKey("workouts", "yoga")}
          />
        </div>

        <div className="divider" />

        {/* Hydration */}
        <h3 className="sectionHeader">
          <span style={{ fontSize: 18 }}>💧</span> <span>Hydration</span>
        </h3>
        <div className="section">
          <ProgressBar value={glasses} max={hydrationGoal} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
            <button
              className="btn"
              onClick={() => addGlass(1)}
              style={{
                padding: "8px 12px",
                background: C.accent,
                color: "#fff",
                border: "none",
                borderRadius: 10,
                fontSize: 13,
              }}
            >
              + 1 glass
            </button>
            <button
              className="btn"
              onClick={() => addGlass(-1)}
              style={{
                padding: "8px 12px",
                background: "#fff",
                color: C.text,
                border: `2px solid ${C.border}`,
                borderRadius: 10,
                fontSize: 13,
              }}
            >
              − 1
            </button>
            <span className="pill" title="Target glasses today">
              {glasses}/{hydrationGoal}
            </span>
          </div>
          <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>{hydrationText}</div>
        </div>

        <div className="divider" />

        {/* Sleep & Recovery */}
        <h3 className="sectionHeader">
          <span style={{ fontSize: 18 }}>🕓</span> <span>Sleep & Recovery</span>
        </h3>
        <div className="section">
          <ChecklistRow
            label="Sleep > 7 hr"
            checked={sleep.gt7}
            onChange={() => toggleKey("sleep", "gt7")}
          />
          <ChecklistRow
            label="In-bed before 23:00"
            checked={sleep.before23}
            onChange={() => toggleKey("sleep", "before23")}
          />
          <ChecklistRow
            label="5–30 min breathing"
            checked={sleep.breathing}
            onChange={() => toggleKey("sleep", "breathing")}
          />

          {/* AI tip banner */}
          <div
            style={{
              marginTop: 16,
              background: "#3C917E",
              color: "#fff",
              borderRadius: 12,
              padding: "12px 14px",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 26,
                height: 26,
                borderRadius: 8,
                background: "#2F6F62",
                fontWeight: 800,
              }}
            >
              AI
            </span>
            <div>
              You’re {Math.max(0, 80 - score)}% away from 80% — <span style={{ opacity: 0.9 }}>Let’s finish strong</span>
            </div>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
            Tip: กด <span className="kbd">Space</span> เพื่อเช็ก/ยกเลิกรายการที่โฟกัสอยู่
          </div>
        </div>

        <div className="divider" />

        {/* Daily notes */}
        <h3 className="sectionHeader">
          <span style={{ fontSize: 18 }}>📝</span> <span>Daily Notes</span>
        </h3>
        <div className="section">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="จดอะไรสั้นๆ เกี่ยวกับวันนี้ เช่น อารมณ์ อุปสรรค หรือชัยชนะเล็กๆ"
            style={{
              width: "100%",
              minHeight: 80,
              padding: 12,
              borderRadius: 12,
              border: `1px solid ${C.border}`,
              fontFamily: "Inter, system-ui",
              fontSize: 14,
              resize: "vertical",
            }}
          />
          <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
            Notes จะถูกบันทึกแยกตามวันโดยอัตโนมัติ
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sub Components ---------- */

function NavArrow({ label, dir = "left", onClick }) {
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
    }
  };
  return (
    <div className="nav-hit" role="button" tabIndex={0} onClick={onClick} onKeyDown={onKey} aria-label={label || (dir === "left" ? "Previous day" : "Next day")}>
      {dir === "left" && <span style={{ fontSize: 22 }}>←</span>}
      {label && (
        <span style={{ color: C.muted, fontWeight: 700 }}>
          {label}
        </span>
      )}
      {dir === "right" && <span style={{ fontSize: 22 }}>→</span>}
    </div>
  );
}

function ChecklistRow({ label, checked, onChange }) {
  const id = useId();
  const onKey = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange();
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onKeyDown={onKey}
      onClick={onChange}
      className={`row ${checked ? "checked" : ""}`}
      style={{ border: `2px solid ${checked ? "#C7D2FE" : C.border}` }}
    >
      <input
        id={id}
        type="checkbox"
        className="chk"
        checked={checked}
        onChange={onChange}
        onClick={(e) => e.stopPropagation()}
        style={{ accentColor: C.accent }}
      />
      <label htmlFor={id} style={{ cursor: "pointer", fontWeight: 800 }}>
        {label}
      </label>
    </div>
  );
}

function WorkoutRow({ label, time, checked, onChange }) {
  const id = useId();
  const onKey = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange();
    }
  };
  return (
    <div
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onKeyDown={onKey}
      onClick={onChange}
      className={`row ${checked ? "checked" : ""}`}
      style={{
        border: `2px solid ${checked ? "#C7D2FE" : C.border}`,
        justifyContent: "space-between"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input
          id={id}
          type="checkbox"
          className="chk"
          checked={checked}
          onChange={onChange}
          onClick={(e) => e.stopPropagation()}
          style={{ accentColor: C.accent }}
        />
        <label htmlFor={id} style={{ cursor: "pointer", fontWeight: 900 }}>
          {label}
        </label>
      </div>
      <div className="muted" style={{ fontWeight: 800 }}>{time}</div>
    </div>
  );
}

function ProgressBar({ value, max }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            position: "relative",
            height: 10,
            borderRadius: 999,
            background: C.track,
            width: "100%",
            maxWidth: 460,
            overflow: "hidden",
          }}
          aria-label="Hydration progress"
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${pct}%`,
              background:
                "linear-gradient(90deg, #5D84FF 0%, #3B5DD9 100%)",
              borderRadius: 999,
              transition: "width 220ms ease",
            }}
          />
        </div>
      </div>
    </>
  );
}

function ScoreRing({ score, ringColor }) {
  const size = 110,
    stroke = 10,
    radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <linearGradient id="grad" x1="0" x2="1">
          <stop offset="0%" stopColor={ringColor} />
          <stop offset="100%" stopColor="#9BD1C6" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="#EDF1F7" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="url(#grad)"
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <foreignObject x="22" y="22" width="66" height="66">
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 900,
            color: C.teal,
            textAlign: "center",
            lineHeight: "18px",
          }}
        >
          <div>
            <div className="muted" style={{ fontSize: 10, fontWeight: 800 }}>
              Today’s<br />Score
            </div>
            {score}
          </div>
        </div>
      </foreignObject>
    </svg>
  );
}

/* Sparkline 7-day trend (no footer text) */
function Sparkline7({ days }) {
  const w = 110, h = 66, pad = 6;
  const max = 100, min = 0;
  const step = (w - pad * 2) / (days.length - 1 || 1);
  const pts = days.map((d, i) => {
    const x = pad + i * step;
    const y = pad + (1 - (d.score - min) / (max - min)) * (h - pad * 2);
    return [x, y];
  });
  const dAttr = pts.map((p, i) => (i === 0 ? `M ${p[0]},${p[1]}` : `L ${p[0]},${p[1]}`)).join(" ");

  return (
    <div title="7-day score trend" style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label="7-day trend">
        <rect x="0" y="0" width={w} height={h} rx="8" ry="8" fill="#F4F7FF" stroke="#E2E8FF" />
        <path d={dAttr} fill="none" stroke="#3B5DD9" strokeWidth="2" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.5" fill="#3B5DD9" />
        ))}
      </svg>
    </div>
  );
}

/* ---------- misc ---------- */
function greetingByTime() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
