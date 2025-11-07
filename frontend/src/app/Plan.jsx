// src/pages/MyPlanFixed.jsx
import React, { useState, useRef, useMemo } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const C = {
  bg: "#FAF7F2",
  text: "#0B1A2D",
  muted: "#536174",
  accent: "#3B5DD9",
  teal: "#0F3B36",
  card: "#FFFFFF",
  border: "rgba(0,0,0,0.14)",
  shadow: "0 2px 6px rgba(0,0,0,0.12)",
  track: "#D9DCE2",
  tip: "#E9F1FF",
};

const TAB_ACCENTS = ["#3B5DD9", "#22A06B", "#F59E0B", "#0F3B36"];

/* ---------- ธีมรายวัน (Mon..Sun = 0..6) ---------- */
const DAY_THEMES = [
  { name: "Kickstart Monday", badgeEmoji: "🚀", accent: "#3B5DD9", confetti: ["💪","☕️","🗒️"], tip: "Map your week: ตั้งเป้าหมายเล็กๆ และจัดตารางมื้อ/ออกกำลังให้ชัด!" },
  { name: "Tidy Tuesday", badgeEmoji: "🧹", accent: "#22A06B", confetti: ["✅","📈","🥗"], tip: "เก็บงานคั่งค้าง จัดครัว/กล่องอาหารให้พร้อม—กินสะอาด ทำงานลื่น!" },
  { name: "Wellness Wednesday", badgeEmoji: "🧘‍♂️", accent: "#7C3AED", confetti: ["🧘‍♂️","🥗","💧"], tip: "โฟกัสการฟื้นตัว: ดื่มน้ำให้พอ, ยืดเหยียด, เดินให้ครบก้าว." },
  { name: "Thoughtful Thursday", badgeEmoji: "🧠", accent: "#0F766E", confetti: ["🧠","📝","🔁"], tip: "ทบทวนความคืบหน้า ปรับแผนมื้อ/เวิร์กเอาต์เล็กน้อยให้เหมาะจริง." },
  { name: "Focus Friday", badgeEmoji: "🎯", accent: "#F59E0B", confetti: ["🎯","🎵","🍣"], tip: "ปิดงานสำคัญให้จบเร็ว—เย็นนี้ให้รางวัลตัวเองเล็กๆ ได้เลย!" },
  { name: "Sweat Saturday", badgeEmoji: "🏃‍♂️", accent: "#EC4899", confetti: ["🏃‍♂️","🚴‍♀️","⛰️"], tip: "ออกกำลังนอกบ้านหน่อย! ปรับให้สนุก—เพื่อน/ครอบครัวชวนได้." },
  { name: "Sunday Funday", badgeEmoji: "☀️", accent: "#FF8A00", confetti: ["🎉","✨","🌈","☕️","🧘‍♂️"], tip: "Easy Sunday! active recovery เบาๆ + เตรียมมื้อสำหรับสัปดาห์หน้า." },
];

/* ----------------- DATA ----------------- */
const BASE_DAILY = [
  { time: "7.30 AM", title: "Breakfast", desc: "Oatmeal with Banana", kcal: "350 kcal", emoji: "🥣" },
  { time: "01.00 PM", title: "Lunch", desc: "Chicken Breast with Rice", kcal: "550 kcal", emoji: "🥗" },
  { time: "06.00 PM", title: "Workout", desc: "Jogging", kcal: "250 kcal", emoji: "🏃‍♂️" },
  { time: "07.00 PM", title: "Dinner", desc: "Tofy & Minced Pork Soup", kcal: "400 kcal", emoji: "🍲" },
];

const BASE_MEALS_VIEW = [
  { time: "7.30 AM", title: "Breakfast", desc: "Thai Basil Chicken", kcal: "410 kcal", emoji: "🍛" },
  { time: "01.00 PM", title: "Lunch",      desc: "Grilled Salmon",   kcal: "560 kcal", emoji: "🐟" },
  { time: "01.00 PM", title: "Lunch",      desc: "Green Curry",      kcal: "650 kcal", emoji: "🥘" },
  { time: "07.00 PM", title: "Dinner",     desc: "Yogurt & Fruit",   kcal: "180 kcal", emoji: "🍊" },
];

const BASE_WORKOUTS_VIEW = [
  { time:"06.00 PM", title:"Workout", emoji:"🏋️‍♀️", name:"Strength Training", slot:"9:00 AM - 9:45 AM", meta:"Medium : Home", list:["Globet Squat","Lunges","Deadlift"] },
  { time:"06.00 PM", title:"Workout", emoji:"🏃‍♂️", name:"Jogging", slot:"6:00 PM - 7:00 PM", meta:"Moderate : Outdoor", list:[] },
  { time:"06.00 PM", title:"Workout", emoji:"👟",   name:"Running", slot:"5:00 PM - 6:00 PM", meta:"Moderate : Outdoor", list:[] },
  { time:"06.00 PM", title:"Workout", emoji:"🧘‍♀️", name:"Stretching", slot:"5:30 PM - 5:45 PM", meta:"Light : Home", list:["Hamstring Stretch","Quad Stretch","Hip Flexor Stretch"] },
];

const WEEK = [
  { label: "Monday, October 16",    daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Tuesday, October 17",   daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Wednesday, October 18", daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Thursday, October 19",  daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Friday, October 20",    daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Saturday, October 21",  daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
  { label: "Sunday, October 22",    daily: BASE_DAILY, mealsView: BASE_MEALS_VIEW, workoutsView: BASE_WORKOUTS_VIEW },
];

const TARGET_KCAL = 1750;

/* --------------- COMPONENT --------------- */
export default function MyPlanFixed() {
  const tabs = ["Daily", "Meals", "Workouts", "Summary"];
  const [activeTab, setActiveTab] = useState(0);
  const [kick, setKick] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  const railRef = useRef(null);

  // 🔹 โมดัลยืนยันทำแบบสอบถามใหม่
  const [showConfirm, setShowConfirm] = useState(false);

  // 🔹 แผนทั้งสัปดาห์ (แก้เฉพาะวันที่ rebuild)
  const [weekPlan, setWeekPlan] = useState(WEEK);

  const BASE_CARD_H = 300; // ทุกแท็บขนาดพื้นฐานเท่ากับ Daily

  const currentDay = weekPlan[dayIndex];
  const theme = DAY_THEMES[dayIndex]; // ธีมของวัน
  const dayAccent = theme.accent;

  // เลือกการ์ดตามแท็บ
  const view =
    activeTab === 1
      ? { kind: "meals", cards: currentDay.mealsView }
      : activeTab === 2
      ? { kind: "workouts", cards: currentDay.workoutsView }
      : { kind: "daily", cards: currentDay.daily };

  // รางสูงขึ้นเล็กน้อยเมื่อ workouts มีลิสต์ยาว
  const EXTRA_RAIL =
    view.kind === "workouts"
      ? Math.min(60, Math.max(...view.cards.map(c => (c.list?.length || 0))) * 12)
      : 0;

  const railTop = 264;
  const railHeight = BASE_CARD_H + EXTRA_RAIL;

  const tipTop = railTop + railHeight + 26;
  const buttonsTop = tipTop + 110;

  const changeDay = (dir) => {
    setDayIndex((d) => {
      const n = (d + (dir === "next" ? 1 : -1) + 7) % 7;
      if (railRef.current) railRef.current.scrollTo({ left: 0, behavior: "auto" });
      return n;
    });
  };

  const navigate = useNavigate();

  /* ---------- SUMMARY: สถิติทั้งสัปดาห์ ---------- */
  const weekStats = useMemo(() => computeWeekStats(weekPlan), [weekPlan]);

  return (
    <div
      style={{
        width: 1440,
        height: 1024,
        background: C.bg,
        margin: "0 auto",
        overflow: "hidden",
        fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        position: "relative",
        color: C.text,
      }}
    >
      <style>{`
        ::selection{background:#C6D8FF;color:#0B1A2D}
        @keyframes tab-pop {
          0%{transform:translateY(0) scale(1)}
          45%{transform:translateY(-2px) scale(1.08)}
          100%{transform:translateY(0) scale(1)}
        }
        @keyframes sun-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        @keyframes confetti-fall {
          0%{transform:translateY(-8px) rotate(0);opacity:0}
          20%{opacity:1}
          100%{transform:translateY(20px) rotate(20deg);opacity:0}
        }
      `}</style>

      <Header />

      {/* Title */}
      <div style={{ position: "absolute", top: 120, left: 0, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 28, fontWeight: 800 }}>My Plan</div>
      </div>

      {/* Date + Tabs */}
      <div style={{ position: "absolute", top: 180, left: 380, width: 960 }}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          {/* Date + Badge ของวัน */}
          <div style={{ fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", gap: 12 }}>
            {currentDay.label}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 10px",
                borderRadius: 999,
                background: `${dayAccent}20`,
                color: dayAccent,
                fontSize: 14,
                fontWeight: 800,
                border: `1px solid ${dayAccent}55`,
              }}
              title={theme.name}
            >
              <span style={{ animation: "sun-bounce 1.6s ease-in-out infinite" }}>{theme.badgeEmoji}</span>
              {theme.name}
            </span>
          </div>

          {/* Tabs (ใช้สีประจำวัน) */}
          <div
            role="tablist"
            aria-label="Plan sections"
            style={{ position: "relative", display: "flex", gap: 64, fontSize: 18, fontWeight: 700 }}
          >
            {tabs.map((t, idx) => {
              const isActive = idx === activeTab;
              return (
                <button
                  key={`tab-${idx}`}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => { setActiveTab(idx); setKick(k => k + 1); }}
                  style={{ all: "unset", cursor: "pointer" }}
                >
                  <span
                    key={isActive ? `on-${kick}` : `off-${idx}`}
                    style={{
                      display: "inline-block",
                      fontWeight: isActive ? 800 : 700,
                      color: isActive ? dayAccent : C.text,
                      transition: "color 200ms ease",
                      animation: isActive ? "tab-pop 240ms ease" : "none",
                    }}
                  >
                    {t}
                  </span>
                </button>
              );
            })}

            {/* รางเทา */}
            <div
              style={{
                position: "absolute",
                bottom: -10,
                left: 0,
                right: 0,
                height: 8,
                background: C.track,
                borderRadius: 8,
                pointerEvents: "none",
              }}
            />
            {/* แถบสีวิ่ง = สีประจำวัน */}
            <div
              style={{
                position: "absolute",
                bottom: -10,
                left: 0,
                height: 8,
                width: `${(activeTab / (tabs.length - 1)) * 100}%`,
                background: dayAccent,
                borderRadius: 8,
                transition: "width 240ms ease, background 160ms ease",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {/* คอนเฟตตี้ของวัน */}
        <div style={{ position: "relative", height: 0 }}>
          {theme.confetti.map((e, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                top: -18,
                left: `${15 + i * (70 / Math.max(1, theme.confetti.length - 1))}%`,
                animation: "confetti-fall 1.8s ease-in-out infinite",
                animationDelay: `${i * 0.15}s`,
                pointerEvents: "none",
                fontSize: 16,
              }}
            >
              {e}
            </span>
          ))}
        </div>
      </div>

      {/* LEFT column — Donut */}
      <div
        style={{
          position: "absolute",
          top: 194,
          left: 44,
          width: 270,
          height: 270,
          background: C.card,
          borderRadius: 12,
          border: `1px solid ${C.border}`,
          boxShadow: C.shadow,
          display: "grid",
          gridTemplateColumns: "180px 1fr",
          columnGap: 10,
          alignItems: "center",
          padding: 14,
        }}
      >
        <div style={{ position: "relative", width: 180, height: 180, marginLeft: 2 }}>
          <div
            style={{
              width: 180,
              height: 180,
              borderRadius: "50%",
              background:
                "conic-gradient(#5D84FF 0 45%, #E9C874 45% 70%, #78C3B0 70% 100%)",
              boxShadow: "inset 0 2px 4px rgba(0,0,0,0.12)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 35,
              left: 35,
              width: 110,
              height: 110,
              borderRadius: "50%",
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              fontWeight: 800,
            }}
          >
            <div style={{ fontSize: 13, color: "#6A7A8D", marginBottom: 2 }}>Calories</div>
            <div style={{ fontSize: 34, lineHeight: "30px" }}>1.750</div>
            <div style={{ fontSize: 14, marginTop: 2 }}>kcal</div>
          </div>
        </div>

        <div style={{ fontSize: 12 }}>
          <div style={{ marginBottom: 8 }}>
            <span style={{ color: "#5D84FF", fontWeight: 700 }}>45%</span> 30%
          </div>
          <div style={{ marginBottom: 8 }}>
            <span style={{ color: "#E9C874", fontWeight: 700 }}>25%</span> Fat
          </div>
          <div>
            <span style={{ color: "#78C3B0", fontWeight: 700 }}>30%</span> Protein
          </div>
        </div>
      </div>

      {/* Weekly Summary (คงเดิม) */}
      <div
        style={{
          position: "absolute",
          top: 510,
          left: 44,
          width: 300,
          minHeight: 280,
          background: "#EAF4EE",
          borderRadius: 12,
          border: `1px solid ${C.border}`,
          boxShadow: C.shadow,
          padding: "18px 18px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontWeight: 800, marginBottom: 10 }}>Weekly Summary</div>
        <RowDot text="3 MEALS + 1 SNACK / DAY" />
        <RowDot text="4 WORKOUTS / WEEK" />
        <RowDot text="Wake-up time 6:30 AM" />
        <div style={{ borderTop: `1px solid ${C.border}`, margin: "14px 0" }} />
        <div style={{ fontWeight: 800, marginBottom: 10 }}>BALANCED NUTRITION</div>
        <div style={{ lineHeight: "22px" }}>
          <div><b>Goal :</b> Lose weight (1.5 kg/week)</div>
          <div><b>Time period :</b> Oct 16 - 02</div>
        </div>
      </div>

      {/* ======= CONTENT AREA ======= */}
      {activeTab !== 3 ? (
        <>
          {/* RAIL: การ์ดแนวนอน */}
          <div
            ref={railRef}
            style={{
              position: "absolute",
              top: railTop,
              left: 400,
              right: 100,
              height: railHeight,
              display: "flex",
              gap: 24,
              overflowX: "auto",
              overflowY: "hidden",
              paddingBottom: 10,
              scrollBehavior: "smooth",
            }}
          >
            {view.cards.map((m, i) => {
              const extraForThisCard =
                view.kind === "workouts" ? Math.min(60, (m.list?.length || 0) * 12) : 0;
              const cardH = BASE_CARD_H + extraForThisCard;

              if (view.kind === "workouts") {
                return (
                  <div key={`wo-${i}`} style={cardStyle(cardH)}>
                    <div style={{ fontSize: 13, color: C.muted }}>{m.time}</div>
                    <div style={{ fontWeight: 800, marginTop: 2, fontSize: 18 }}>{m.title}</div>
                    <div style={{ fontSize: 56, textAlign: "center", margin: "8px 0 6px" }}>{m.emoji}</div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>{m.name}</div>
                    <div style={{ fontSize: 14, fontWeight: 800, marginTop: 2 }}>{m.slot}</div>
                    <div style={{ color: dayAccent, marginTop: 4, fontSize: 14 }}>{m.meta}</div>
                    {m.list?.length > 0 && (
                      <div style={{ marginTop: 8, fontSize: 14, lineHeight: "20px" }}>
                        {m.list.map((li, idx2) => <div key={idx2}>{li}</div>)}
                      </div>
                    )}
                  </div>
                );
              }

              if (view.kind === "meals") {
                return (
                  <div key={`meal-${i}`} style={cardStyle(BASE_CARD_H)}>
                    <div style={{ fontSize: 13, color: C.muted }}>{m.time}</div>
                    <div style={{ fontWeight: 800, marginTop: 4 }}>{m.title}</div>
                    <div style={{ fontSize: 64, textAlign: "center", margin: "10px 0 6px" }}>{m.emoji}</div>
                    <div style={{ fontSize: 14 }}>{m.desc}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{m.kcal}</div>
                    <button style={btnOutline(dayAccent)}>Change</button>
                  </div>
                );
              }

              // Daily
              return (
                <div key={`daily-${i}`} style={cardStyle(BASE_CARD_H)}>
                  <div style={{ fontSize: 13, color: C.muted }}>{m.time}</div>
                  <div style={{ fontWeight: 800, marginTop: 4 }}>{m.title}</div>
                  <div style={{ fontSize: 64, textAlign: "center", margin: "10px 0 6px" }}>{m.emoji}</div>
                  <div style={{ fontSize: 14 }}>{m.desc}</div>
                  <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{m.kcal}</div>
                  <button style={btnOutline(dayAccent)}>Change</button>
                </div>
              );
            })}
          </div>

          {/* Arrows (เปลี่ยนวัน) */}
          <div
            onClick={() => changeDay("prev")}
            style={navArrowStyle({ left: 360 })}
            aria-label="Previous day"
            title="Previous day"
          >
            ‹
          </div>

          <div
            onClick={() => changeDay("next")}
            style={navArrowStyle({ right: 60 })}
            aria-label="Next day"
            title="Next day"
          >
            ›
          </div>

          {/* Tip (ข้อความเฉพาะวัน) */}
          <div
            style={{
              position: "absolute",
              top: tipTop,
              left: 498,
              width: 600,
              height: 44,
              background: C.tip,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 16px",
              fontSize: 14,
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
            }}
          >
            <span style={{ fontSize: 18 }}>💡</span>
            {theme.tip}
          </div>

          {/* Bottom buttons */}
          <button
            onClick={() => {
              const updated = rebuildTodayPlan(currentDay, dayIndex);
              setWeekPlan((prev) =>
                prev.map((d, i) => (i === dayIndex ? { ...d, ...updated } : d))
              );
            }}
            style={{
              position: "absolute",
              top: buttonsTop,
              left: 536,
              width: 196,
              height: 44,
              borderRadius: 10,
              border: `2px solid ${C.teal}`,
              background: "#fff",
              color: C.teal,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Rebuild Plan
          </button>
          <button
            onClick={() => navigate("/mark")}
            style={{
              position: "absolute",
              top: buttonsTop,
              left: 770,
              width: 220,
              height: 44,
              borderRadius: 10,
              border: "none",
              background: C.teal,
              color: "#fff",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Mark as Complete
          </button>
        </>
      ) : (
        /* ======= SUMMARY TAB ======= */
        <>
          {/* Top row: 3 mini-stats + print */}
          <div
            style={{
              position: "absolute",
              top: railTop,
              left: 400,
              right: 100,
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr) 160px",
              gap: 16,
            }}
          >
            <MiniStat
              title="Avg kcal / day"
              value={`${Math.round(weekStats.avgKcal)} kcal`}
              sub={`${weekStats.minKcal}–${weekStats.maxKcal}`}
              color="#3B5DD9"
            />
            <MiniStat
              title="Workouts this week"
              value={`${weekStats.totalWorkouts}`}
              sub={`${Math.round(weekStats.workoutDaysPct)}% days active`}
              color="#22A06B"
            />
            <MiniStat
              title="Meals + Snack / day"
              value={`${weekStats.avgMealsPerDay.toFixed(1)}`}
              sub={`Meals ${weekStats.avgMealsOnly.toFixed(1)} • Snack ${weekStats.avgSnackPerDay.toFixed(1)}`}
              color="#F59E0B"
            />
            <button
              onClick={() => window.print()}
              style={{
                height: 64,
                borderRadius: 12,
                border: `2px solid ${C.border}`,
                background: "#fff",
                fontWeight: 900,
                cursor: "pointer",
              }}
              title="Print / Save as PDF"
            >
              🖨️ Export
            </button>
          </div>

          {/* Sparkline calories vs target */}
          <div
            style={{
              position: "absolute",
              top: railTop + 120,
              left: 400,
              right: 100,
              height: 170,
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              boxShadow: C.shadow,
              padding: 16,
            }}
          >
            <div style={{ fontWeight: 900, marginBottom: 6 }}>7-Day Calories Trend</div>
            <CaloriesSparkline data={weekStats.kcalByDay} target={TARGET_KCAL} />
          </div>

          {/* Best / Needs attention + Top dishes / Workout mix */}
          <div
            style={{
              position: "absolute",
              top: railTop + 340,
              left: 400,
              right: 100,
              display: "grid",
              gridTemplateColumns: "1.2fr 1fr",
              gap: 16,
            }}
          >
            <div
              style={{
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                boxShadow: C.shadow,
                padding: 16,
              }}
            >
              <div style={{ fontWeight: 900, marginBottom: 10 }}>Highlights</div>
              <ul style={{ margin: 0, paddingLeft: 16, lineHeight: "22px" }}>
                <li>
                  <b>Best day:</b> {weekStats.bestDay.label} ({weekStats.bestDay.kcal} kcal)
                </li>
                <li>
                  <b>Needs attention:</b> {weekStats.worstDay.label} ({weekStats.worstDay.kcal} kcal)
                </li>
                <li>
                  <b>Variance:</b> {weekStats.variance} kcal range across week
                </li>
              </ul>
              <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: C.tip, fontWeight: 800 }}>
                {weekStats.suggestion}
              </div>
            </div>

            <div style={{ display: "grid", gap: 16 }}>
              <div
                style={{
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  boxShadow: C.shadow,
                  padding: 16,
                }}
              >
                <div style={{ fontWeight: 900, marginBottom: 8 }}>Top dishes</div>
                {weekStats.topDishes.length ? (
                  <ol style={{ paddingLeft: 18, margin: 0 }}>
                    {weekStats.topDishes.slice(0, 5).map((t, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>
                        <b>{t.name}</b> <span style={{ color: C.muted }}>×{t.count}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="muted">No dishes counted</div>
                )}
              </div>

              <div
                style={{
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  boxShadow: C.shadow,
                  padding: 16,
                }}
              >
                <div style={{ fontWeight: 900, marginBottom: 8 }}>Workout mix</div>
                {weekStats.workoutMix.length ? (
                  <ul style={{ paddingLeft: 16, margin: 0 }}>
                    {weekStats.workoutMix.map((w, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>
                        <b>{w.name}</b> <span style={{ color: C.muted }}>×{w.count}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="muted">No workouts</div>
                )}
              </div>
            </div>
          </div>

          {/* Rebuild buttons for whole week */}
          <div
            style={{
              position: "absolute",
              top: railTop + 660,
              right: 620,
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
            }}
          >
            <button
              onClick={() => {
                // rebuild current day only
                const updated = rebuildTodayPlan(currentDay, dayIndex);
                setWeekPlan((prev) =>
                  prev.map((d, i) => (i === dayIndex ? { ...d, ...updated } : d))
                );
              }}
              style={{
                height: 44,
                borderRadius: 10,
                border: `2px solid ${C.teal}`,
                background: "#fff",
                color: C.teal,
                fontWeight: 800,
                cursor: "pointer",
                padding: "0 16px",
              }}
            >
              Rebuild Today
            </button>
            <button
              onClick={() => {
                // rebuild all 7 days
                setWeekPlan((prev) =>
                  prev.map((d, i) => {
                    const rebuilt = rebuildTodayPlan(d, i);
                    return { ...d, ...rebuilt };
                  })
                );
              }}
              style={{
                height: 44,
                borderRadius: 10,
                border: "none",
                background: C.teal,
                color: "#fff",
                fontWeight: 800,
                cursor: "pointer",
                padding: "0 16px",
              }}
            >
              Rebuild Full Week
            </button>
          </div>
        </>
      )}

      {/* Left-bottom CTA — เปิดโมดัลยืนยันก่อนทำใหม่ */}
      <button
        onClick={() => setShowConfirm(true)}
        style={{
          position: "absolute",
          left: 55,
          bottom: 44,
          width: 270,
          height: 44,
          top:820,
          borderRadius: 8,
          background: C.accent,
          color: "#fff",
          border: "none",
          fontWeight: 800,
          cursor: "pointer",
          boxShadow: C.shadow,
        }}
      >
        Make a new questionnaire
      </button>

      {/* Modal ยืนยัน */}
      {showConfirm && (
        <ConfirmResetModal
          accent={dayAccent}
          onCancel={() => setShowConfirm(false)}
          onConfirm={(reason) => {
            setShowConfirm(false);
            navigate("/goal", { state: { reason } });
          }}
        />
      )}
    </div>
  );
}

/* ---------- Small helpers ---------- */
function cardStyle(h) {
  return {
    position: "relative",
    minWidth: 220,
    height: h,
    background: C.card,
    borderRadius: 12,
    border: `1px solid ${C.border}`,
    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
    padding: "14px 16px",
    boxSizing: "border-box",
    flexShrink: 0,
  };
}

function btnOutline(color) {
  return {
    position: "absolute",
    bottom: 14,
    left: 16,
    right: 16,
    height: 32,
    borderRadius: 8,
    border: `1.5px solid ${color}`,
    background: "#fff",
    color,
    fontSize: 13,
    fontWeight: 800,
    cursor: "pointer",
  };
}

function navArrowStyle(pos) {
  return {
    position: "absolute",
    top: 264 + 300 / 2 - 16,
    ...pos,
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "transparent",
    color: TAB_ACCENTS[0],
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    userSelect: "none",
    cursor: "pointer",
    fontSize: 36,
    lineHeight: "36px",
  };
}

/* bullet ใน Weekly Summary */
function RowDot({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
      <span style={{ width: 14, height: 14, background: "#7FC3B1", borderRadius: "50%", display: "inline-block" }} />
      <span style={{ fontWeight: 800 }}>{text}</span>
    </div>
  );
}

/* ---------- Mini stat card ---------- */
function MiniStat({ title, value, sub, color = C.accent }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        boxShadow: C.shadow,
        padding: 14,
      }}
    >
      <div style={{ fontSize: 12, color: C.muted, fontWeight: 800 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 900, color, marginTop: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

/* ---------- Sparkline (Calories) ---------- */
function CaloriesSparkline({ data, target }) {
  const w = 760, h = 100, pad = 10;
  const xs = data.map((d, i) => pad + (i * (w - pad * 2)) / (Math.max(1, data.length - 1)));
  const ys = (() => {
    const min = Math.min(...data.concat([target - 300]));
    const max = Math.max(...data.concat([target + 300]));
    return data.map((v) => {
      const t = (v - min) / (max - min || 1);
      return pad + (1 - t) * (h - pad * 2);
    });
  })();
  const dAttr = xs.map((x, i) => `${i ? "L" : "M"} ${x},${ys[i]}`).join(" ");

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Calories trend">
      {/* target line */}
      <line
        x1={pad}
        x2={w - pad}
        y1={mapToY(target, data, h, pad)}
        y2={mapToY(target, data, h, pad)}
        stroke="#E11D48"
        strokeDasharray="4 4"
      />
      {/* polyline */}
      <path d={dAttr} fill="none" stroke="#3B5DD9" strokeWidth="2" />
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r="3" fill="#3B5DD9" />
      ))}
    </svg>
  );
}

function mapToY(val, data, h, pad) {
  const min = Math.min(...data.concat([TARGET_KCAL - 300]));
  const max = Math.max(...data.concat([TARGET_KCAL + 300]));
  const t = (val - min) / (max - min || 1);
  return pad + (1 - t) * (h - pad * 2);
}

/* ---------- Modal Component ---------- */
function ConfirmResetModal({ onCancel, onConfirm, accent }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const close = () => onCancel();

  const confirm = () => {
    if (!reason.trim()) {
      setError("โปรดระบุเหตุผลสั้นๆ ว่าทำไมถึงต้องทำใหม่");
      return;
    }
    onConfirm(reason.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-reset-title"
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520,
          background: "#fff",
          borderRadius: 12,
          border: `1px solid ${C.border}`,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          padding: 20,
        }}
      >
        <div id="confirm-reset-title" style={{ fontWeight: 900, fontSize: 18, marginBottom: 8 }}>
          สร้างแบบสอบถามใหม่ใช่ไหม?
        </div>
        <div style={{ color: C.muted, marginBottom: 12 }}>
          การสร้างแบบสอบถามใหม่อาจล้างการตั้งค่าบางอย่าง คุณแน่ใจหรือไม่ที่จะทำใหม่ และช่วยบอกเหตุผลสั้นๆ เพื่อให้เราแนะนำได้แม่นขึ้น
        </div>
        <label style={{ fontWeight: 800, fontSize: 14, display: "block", marginBottom: 6 }}>
          เพราะอะไรถึงต้องทำใหม่?
        </label>
        <textarea
          value={reason}
          onChange={(e) => { setReason(e.target.value); setError(""); }}
          placeholder="เช่น เป้าหมายเปลี่ยน / น้ำหนักเปลี่ยน / เวลาว่างไม่เหมือนเดิม / อาหารที่แพ้ ฯลฯ"
          rows={4}
          style={{
            width: "100%",
            resize: "vertical",
            borderRadius: 10,
            border: `1.5px solid ${error ? "#EF4444" : C.border}`,
            padding: "10px 12px",
            outline: "none",
            fontFamily: "Inter, system-ui",
            boxSizing: "border-box",
          }}
        />
        {error && <div style={{ color: "#B91C1C", fontSize: 12, marginTop: 6 }}>{error}</div>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 14 }}>
          <button
            onClick={close}
            style={{
              height: 40,
              padding: "0 16px",
              borderRadius: 10,
              border: `2px solid ${C.border}`,
              background: "#fff",
              color: C.text,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ยกเลิก
          </button>
          <button
            onClick={confirm}
            style={{
              height: 40,
              padding: "0 16px",
              borderRadius: 10,
              border: "none",
              background: accent || C.accent,
              color: "#fff",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ยืนยันและทำใหม่
          </button>
        </div>
      </div>
    </div>
  );
}

/* ========= PLAN BUILDER: pools & helpers ========= */

// พูลเมนู แบ่งตามประเภท เพื่อคุมพลังงานรวมใกล้ 1,750 kcal
const POOL = {
  breakfast: [
    { desc: "Oatmeal + Banana", kcal: 350, emoji: "🥣" },
    { desc: "Yogurt + Granola + Fruit", kcal: 320, emoji: "🥣" },
    { desc: "Egg White Omelet + Toast", kcal: 330, emoji: "🍳" },
    { desc: "Chicken Porridge", kcal: 300, emoji: "🍚" },
  ],
  lunch: [
    { desc: "Grilled Chicken + Rice + Veg", kcal: 560, emoji: "🥗" },
    { desc: "Thai Basil Chicken (lean) + Rice", kcal: 540, emoji: "🍛" },
    { desc: "Salmon Teriyaki + Rice", kcal: 620, emoji: "🐟" },
    { desc: "Green Curry (light) + Rice", kcal: 600, emoji: "🥘" },
  ],
  dinner: [
    { desc: "Tofu & Minced Pork Soup", kcal: 420, emoji: "🍲" },
    { desc: "Stir-fry Veg + Lean Pork", kcal: 400, emoji: "🥬" },
    { desc: "Brown Rice + Chicken Breast", kcal: 430, emoji: "🍗" },
    { desc: "Salad + Tuna (olive oil light)", kcal: 390, emoji: "🥗" },
  ],
  snack: [
    { desc: "Yogurt & Fruit", kcal: 180, emoji: "🍊" },
    { desc: "Banana + Peanut (small)", kcal: 200, emoji: "🍌" },
    { desc: "Protein Shake (water)", kcal: 150, emoji: "🥤" },
    { desc: "Apple + Almonds", kcal: 190, emoji: "🍎" },
  ],
};

// เวิร์กเอาต์พูล (ใช้กับแท็บ Workouts และแทรก 1 รายการใน Daily)
const WORKOUT_POOL = [
  { name: "Strength Training", emoji: "🏋️‍♀️", slot: "6:00 PM - 6:45 PM", meta: "Medium : Home", list: ["Goblet Squat","Lunges","Deadlift"] },
  { name: "Jogging", emoji: "🏃‍♂️", slot: "6:00 PM - 7:00 PM", meta: "Moderate : Outdoor", list: [] },
  { name: "Running", emoji: "👟", slot: "5:00 PM - 6:00 PM", meta: "Moderate : Outdoor", list: [] },
  { name: "Stretching", emoji: "🧘‍♀️", slot: "5:30 PM - 5:45 PM", meta: "Light : Home", list: ["Hamstring Stretch","Quad Stretch","Hip Flexor Stretch"] },
];

const TOLERANCE = 120;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildMealsNearTarget() {
  // ลองสุ่มหลายครั้งเพื่อให้พลังงานรวมใกล้เป้าหมาย
  let best = null;
  let bestDiff = Infinity;

  for (let i = 0; i < 200; i++) {
    const b = pick(POOL.breakfast);
    const l = pick(POOL.lunch);
    const d = pick(POOL.dinner);
    const s = pick(POOL.snack);

    const total = b.kcal + l.kcal + d.kcal + s.kcal;
    const diff = Math.abs(TARGET_KCAL - total);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = { b, l, d, s, total };
      if (diff <= TOLERANCE) break;
    }
  }

  // จัดรูปแบบตามโครงหน้าเดิม
  const mealsView = [
    { time: "7.30 AM", title: "Breakfast", desc: best.b.desc, kcal: `${best.b.kcal} kcal`, emoji: best.b.emoji },
    { time: "01.00 PM", title: "Lunch", desc: best.l.desc, kcal: `${best.l.kcal} kcal`, emoji: best.l.emoji },
    { time: "04.00 PM", title: "Snack", desc: best.s.desc, kcal: `${best.s.kcal} kcal`, emoji: "🍪" },
    { time: "07.00 PM", title: "Dinner", desc: best.d.desc, kcal: `${best.d.kcal} kcal`, emoji: best.d.emoji },
  ];

  return { mealsView, totalKcal: best.total };
}

function buildWorkoutsView() {
  // สุ่ม 3-4 รายการสำหรับแท็บ Workouts
  const count = 3 + Math.floor(Math.random() * 2); // 3 หรือ 4
  const chosen = [];
  const poolCopy = [...WORKOUT_POOL];
  for (let i = 0; i < count && poolCopy.length; i++) {
    const idx = Math.floor(Math.random() * poolCopy.length);
    chosen.push(poolCopy.splice(idx, 1)[0]);
  }

  return chosen.map((w) => ({
    time: "06.00 PM",
    title: "Workout",
    emoji: w.emoji,
    name: w.name,
    slot: w.slot,
    meta: w.meta,
    list: w.list,
  }));
}

function buildDaily(mealsView, workoutsView) {
  // Daily ต้องมี 4 ใบ: Breakfast, Lunch, Workout, Dinner (ตามหน้าเดิม)
  const b = mealsView.find((m) => m.title === "Breakfast");
  const l = mealsView.find((m) => m.title === "Lunch");
  const d = mealsView.find((m) => m.title === "Dinner");
  const w = workoutsView[0] || {
    time: "06.00 PM", title: "Workout", emoji: "🏃‍♂️", name: "Jogging",
    slot: "6:00 PM - 7:00 PM", meta: "Moderate : Outdoor", list: []
  };

  return [
    { time: b.time, title: b.title, desc: b.desc, kcal: b.kcal, emoji: b.emoji },
    { time: l.time, title: l.title, desc: l.desc, kcal: l.kcal, emoji: l.emoji },
    { time: w.time, title: "Workout", desc: w.name, kcal: "250 kcal", emoji: w.emoji },
    { time: d.time, title: d.title, desc: d.desc, kcal: d.kcal, emoji: d.emoji },
  ];
}

function rebuildTodayPlan(currentDay, dayIndex) {
  const { mealsView } = buildMealsNearTarget();
  const workoutsView = buildWorkoutsView();
  const daily = buildDaily(mealsView, workoutsView);
  return { daily, mealsView, workoutsView };
}

/* ========= SUMMARY HELPERS ========= */

function parseKcal(str) {
  if (typeof str === "number") return str;
  const m = String(str).match(/([\d.]+)/);
  return m ? Number(m[1]) : 0;
}

function dayTotalKcal(day) {
  // รวมจาก mealsView (เพราะ daily มี workout 250 kcal ปน)
  return (day.mealsView || []).reduce((s, m) => s + parseKcal(m.kcal), 0);
}

function computeWeekStats(week) {
  const kcalByDay = week.map(dayTotalKcal);
  const minKcal = Math.min(...kcalByDay);
  const maxKcal = Math.max(...kcalByDay);
  const avgKcal = kcalByDay.reduce((a, b) => a + b, 0) / (kcalByDay.length || 1);
  const variance = maxKcal - minKcal;

  // workouts
  const totalWorkouts = week.reduce((s, d) => s + (d.workoutsView?.length || 0), 0);
  const workoutDays = week.filter((d) => (d.workoutsView?.length || 0) > 0).length;
  const workoutDaysPct = (workoutDays / (week.length || 1)) * 100;

  // best/worst day
  const bestIdx = kcalByDay.reduce((bi, v, i) => {
    const bd = Math.abs(v - TARGET_KCAL) < Math.abs(kcalByDay[bi] - TARGET_KCAL) ? i : bi;
    return bd;
  }, 0);
  const worstIdx = kcalByDay.indexOf(maxKcal); // แคลสูงสุดเป็นกรณีที่ต้องระวัง

  const bestDay = { label: week[bestIdx].label, kcal: kcalByDay[bestIdx] };
  const worstDay = { label: week[worstIdx].label, kcal: kcalByDay[worstIdx] };

  // top dishes
  const counter = new Map();
  week.forEach((d) => (d.mealsView || []).forEach((m) => {
    const k = m.desc;
    counter.set(k, (counter.get(k) || 0) + 1);
  }));
  const topDishes = [...counter.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  // workout mix
  const wMap = new Map();
  week.forEach((d) => (d.workoutsView || []).forEach((w) => {
    const k = w.name;
    wMap.set(k, (wMap.get(k) || 0) + 1);
  }));
  const workoutMix = [...wMap.entries()].map(([name, count]) => ({ name, count }));

  // suggestion
  let suggestion = "สัปดาห์นี้ภาพรวมดีมาก! รักษาความสม่ำเสมอไว้ และเตรียมมื้อให้ล่วงหน้าจะช่วยคุมแคลได้แม่นขึ้น 😊";
  if (avgKcal > TARGET_KCAL + 120) {
    suggestion = "แคลเฉลี่ยสูงกว่าเป้าหมาย ลองลด portion ข้าว/ซอสหวาน และเพิ่มโปรตีนไม่ติดมัน/ผักใบเขียว 🥗";
  } else if (avgKcal < TARGET_KCAL - 120) {
    suggestion = "แคลเฉลี่ยต่ำกว่าเป้าหมายมาก อาจเสี่ยงหิวระหว่างวัน เพิ่มสแน็กโปรตีน/ถั่วเล็กน้อย หรือเพิ่มคาร์บเชิงซ้อน 🍚";
  } else if (variance > 400) {
    suggestion = "ความแกว่งของแคลแต่ละวันสูง ลองทำ meal-prep 2–3 เมนูหมุนเวียน เพื่อคุมสม่ำเสมอมากขึ้น 📦";
  } else if (workoutDaysPct < 50) {
    suggestion = "วันออกกำลังยังน้อย ลองจองเวลาล่วงหน้าหรือทำ micro-workout 10–15 นาทีเพิ่มในวันที่ยุ่ง 🏃‍♀️";
  }

  // meals/snack avg
  const mealsPerDay = week.map((d) => (d.mealsView || []).filter(m => m.title !== "Snack").length);
  const snackPerDay = week.map((d) => (d.mealsView || []).filter(m => m.title === "Snack").length);
  const avgMealsOnly = mealsPerDay.reduce((a,b)=>a+b,0)/(week.length||1);
  const avgSnackPerDay = snackPerDay.reduce((a,b)=>a+b,0)/(week.length||1);
  const avgMealsPerDay = avgMealsOnly + avgSnackPerDay;

  return {
    kcalByDay,
    minKcal,
    maxKcal,
    avgKcal,
    variance,
    totalWorkouts,
    workoutDaysPct,
    bestDay,
    worstDay,
    topDishes,
    workoutMix,
    suggestion,
    avgMealsOnly,
    avgSnackPerDay,
    avgMealsPerDay,
  };
}
