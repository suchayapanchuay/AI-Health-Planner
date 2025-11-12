// src/app/Homepage.jsx
import React, { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { api, saveToken } from "./api";

const THEME = {
  pageBg: "#F7F3EE",
  text: "#0A1A2F",
  textMut: "#4B5563",
  brand: "#0F2350",
  brandSoft: "#E7E0D6",
  accent: "#1F3A93",
  accentDark: "#132A73",
  ctaSecondary: "#5C2C18",
  white: "#FFFFFF",
  border: "rgba(10,26,47,0.12)",
};

const Page = ({ children }) => (
  <div
    style={{
      background: THEME.pageBg,
      width: 1440,
      minHeight: 1024,
      margin: "0 auto",
      boxShadow: "0 0 0 1px rgba(0,0,0,0.04)",
      fontFamily:
        "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
    }}
  >
    {children}
  </div>
);

const Container = ({ children, style }) => (
  <div
    style={{
      maxWidth: 1200,
      margin: "0 auto",
      padding: "0 24px",
      ...style,
    }}
  >
    {children}
  </div>
);

const PrimaryBtn = ({ children, ...props }) => (
  <button
    {...props}
    style={{
      background: THEME.accent,
      color: THEME.white,
      padding: "12px 18px",
      borderRadius: 10,
      border: `1px solid ${THEME.accentDark}`,
      fontWeight: 600,
      boxShadow: "0 2px 0 rgba(0,0,0,0.2)",
      cursor: "pointer",
    }}
  >
    {children}
  </button>
);

const SecondaryBtn = ({ children, ...props }) => (
  <button
    {...props}
    style={{
      background: THEME.ctaSecondary,
      color: THEME.white,
      padding: "12px 18px",
      borderRadius: 10,
      border: `1px solid ${THEME.ctaSecondary}`,
      fontWeight: 600,
      boxShadow: "0 2px 0 rgba(0,0,0,0.25)",
      cursor: "pointer",
    }}
  >
    {children}
  </button>
);

/* ---------- How It Works: helper row ---------- */
const StepRow = ({ step, text, bg, color }) => (
  <div
    style={{
      background: bg,
      color,
      display: "flex",
      alignItems: "center",
      padding: "28px 32px",
      borderBottom: `1px solid ${THEME.border}`,
    }}
  >
    <div style={{ fontWeight: 800, fontSize: 18, width: 120 }}>{`STEP ${step}`}</div>
    <div style={{ fontSize: 18, lineHeight: 1.4 }}>{text}</div>
  </div>
);

export default function Homepage() {
  const navigate = useNavigate();
  const [health, setHealth] = useState({ ok: false, msg: "Checking..." });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.health(); // GET /health
        setHealth({ ok: true, msg: typeof res === "string" ? res : res?.status || "OK" });
      } catch (e) {
        setHealth({ ok: false, msg: e.message });
      }
    })();
  }, []);

  async function handleStart() {
    try {
      const { token } = await api.startAnonSession(); // POST /session/anon
      saveToken(token);
      navigate("/goal");
    } catch (e) {
      alert("เริ่มใช้งานไม่สำเร็จ: " + e.message);
    }
  }

  return (
    <Page>
      {/* Sticky Header + Scroll-Spy อยู่ใน Header.jsx */}
      <Header />

      {/* Backend status badge */}
      <div style={{ position: "sticky", top: 0, zIndex: 5 }}>
        <Container style={{ paddingTop: 8, paddingBottom: 0 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: health.ok ? "#DCFCE7" : "#FEE2E2",
              color: health.ok ? "#065F46" : "#991B1B",
              border: `1px solid ${health.ok ? "rgba(6,95,70,.25)" : "rgba(153,27,27,.25)"}`,
              borderRadius: 999,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 700,
            }}
            title={health.msg}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: health.ok ? "#16A34A" : "#EF4444",
              }}
            />
          </div>
        </Container>
      </div>

      {/* ===================== HERO ===================== */}
      <section id="home" style={{ scrollMarginTop: 90 }}>
        <Container style={{ paddingTop: 64, paddingBottom: 24 }}>
          <h1
            style={{
              fontSize: 40,
              lineHeight: 1.25,
              margin: 0,
              color: THEME.text,
            }}
          >
            Start your personalized health journey with AI.
          </h1>
          <p
            style={{
              marginTop: 12,
              color: THEME.textMut,
              maxWidth: 760,
              fontSize: 18,
            }}
          >
            Plan your meals and workouts effortlessly — tailored to your goals,
            body, and lifestyle.
          </p>

          <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
            <PrimaryBtn onClick={handleStart}>Get Started Free</PrimaryBtn>
            <SecondaryBtn
              onClick={() => {
                const el = document.getElementById("how");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              See How It Works
            </SecondaryBtn>
          </div>
        </Container>
      </section>

      {/* ===================== PROMO STRIP ===================== */}
      <section
        style={{
          background: THEME.brandSoft,
          borderTop: `1px solid ${THEME.border}`,
          borderBottom: `1px solid ${THEME.border}`,
        }}
      >
        <Container style={{ textAlign: "center", paddingTop: 22, paddingBottom: 22 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: THEME.brand }}>
            AI designs your weekly health plan in seconds - uniquely for you
          </div>
          <div
            style={{
              marginTop: 6,
              color: THEME.text,
              opacity: 0.85,
              fontWeight: 700,
            }}
          >
            Your personal AI wellness assistant - start in minutes.
          </div>
        </Container>
      </section>

      {/* ===================== VALUE (Rename: FEATURES OVERVIEW) ===================== */}
      <section style={{ scrollMarginTop: 90 }}>
        <Container style={{ paddingTop: 36, paddingBottom: 48 }}>
          <h2
            style={{
              fontSize: 32,
              textAlign: "center",
              margin: 0,
              color: THEME.brand,
            }}
          >
            Value Proposition Section
          </h2>
          <p
            style={{
              textAlign: "center",
              marginTop: 8,
              color: THEME.text,
              fontWeight: 700,
            }}
          >
            Why choose AI Personal Health Planner?
          </p>

          <div
            style={{
              marginTop: 24,
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 18,
            }}
          >
            <div
              style={{
                background: "#6E532D",
                color: THEME.white,
                borderRadius: 8,
                padding: 22,
              }}
            >
              <div style={{ fontWeight: 800 }}>Personalized by AI</div>
              <p style={{ marginTop: 8, opacity: 0.95 }}>
                Smart algorithms analyze your profile and goals to build a truly
                personal plan.
              </p>
            </div>

            <div
              style={{
                background: THEME.white,
                border: `1px solid ${THEME.border}`,
                borderRadius: 8,
                padding: 22,
              }}
            >
              <div style={{ fontWeight: 800, color: THEME.text }}>
                Thai Nutrition-Based Meals
              </div>
              <p style={{ marginTop: 8, color: THEME.textMut }}>
                Delicious Thai dishes crafted with proper calories and nutrition
                balance.
              </p>
            </div>

            <div
              style={{
                background: THEME.white,
                border: `1px solid ${THEME.border}`,
                borderRadius: 8,
                padding: 22,
              }}
            >
              <div style={{ fontWeight: 800, color: THEME.text }}>
                Workouts for Your Level
              </div>
              <p style={{ marginTop: 8, color: THEME.textMut }}>
                Get workout routines designed for your ability — never too easy,
                never too hard.
              </p>
            </div>

            <div
              style={{
                background: "#6E532D",
                color: THEME.white,
                borderRadius: 8,
                padding: 22,
              }}
            >
              <div style={{ fontWeight: 800 }}>Smart Weekly Tracking</div>
              <p style={{ marginTop: 8, opacity: 0.95 }}>
                Track progress and receive new suggestions automatically every
                week.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section id="how" style={{ scrollMarginTop: 90 }}>
        <Container style={{ paddingTop: 16, paddingBottom: 48 }}>
          <h2
            style={{
              fontSize: 32,
              textAlign: "center",
              color: THEME.brand,
              marginBottom: 8,
            }}
          >
            How It Works Section
          </h2>
          <p
            style={{
              textAlign: "center",
              color: THEME.ctaSecondary,
              fontWeight: 700,
              fontSize: 18,
              marginBottom: 24,
            }}
          >
            How It Works in 3 Simple Steps
          </p>

          <div
            style={{
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              border: `1px solid ${THEME.border}`,
            }}
          >
            <StepRow
              step="1"
              text="Tell us about yourself — Enter your age, gender, weight, and fitness goal."
              bg="#EFEAE4"
              color={THEME.text}
            />
            <StepRow
              step="2"
              text="Get your 7-day personalized plan — Instantly receive meal and workout recommendations tailored for you."
              bg="#D4BB8A"
              color={THEME.text}
            />
            <StepRow
              step="3"
              text="Track & improve automatically — AI analyzes your weekly progress and adjusts your plan accordingly."
              bg="#1C2743"
              color={THEME.white}
            />
          </div>

          <div style={{ textAlign: "center" }}>
            <button
              onClick={() => navigate("/goal")}
              style={{
                background: THEME.ctaSecondary,
                color: THEME.white,
                border: `1px solid ${THEME.ctaSecondary}`,
                padding: "12px 24px",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 16,
                boxShadow: "0 2px 0 rgba(0,0,0,0.25)",
                cursor: "pointer",
                marginTop: 36,
              }}
            >
              Get Started in 3 Steps
            </button>
          </div>
        </Container>
      </section>

      {/* ===================== FEATURE HIGHLIGHTS (2x2) ===================== */}
      <section id="features" style={{ scrollMarginTop: 90 }}>
        <Container style={{ paddingTop: 36, paddingBottom: 48 }}>
          <h2
            style={{
              fontSize: 32,
              textAlign: "center",
              color: THEME.brand,
              marginBottom: 8,
            }}
          >
            Feature Highlights Section
          </h2>
          <p
            style={{
              textAlign: "center",
              color: THEME.ctaSecondary,
              fontWeight: 700,
              fontSize: 18,
              marginBottom: 32,
            }}
          >
            Everything you need for your health journey
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gridTemplateRows: "repeat(2, auto)",
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                background: "#3B1E12",
                color: THEME.white,
                padding: "28px 32px",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>Weekly Planner</div>
              <p style={{ marginTop: 8 }}>
                Plan your meals and workouts week by week — all in one dashboard.
              </p>
            </div>

            <div
              style={{
                background: "#EAE3DA",
                color: THEME.text,
                padding: "28px 32px",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>Checklist & Tracking</div>
              <p style={{ marginTop: 8 }}>
                Log your daily meals, workouts, and water intake easily.
              </p>
            </div>

            <div
              style={{
                background: "#EAE3DA",
                color: THEME.text,
                padding: "28px 32px",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>AI Feedback</div>
              <p style={{ marginTop: 8 }}>
                Get instant insights and personalized tips every week.
              </p>
            </div>

            <div
              style={{
                background: "#3B1E12",
                color: THEME.white,
                padding: "28px 32px",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>Smart Grocery List</div>
              <p style={{ marginTop: 8 }}>
                Automatically generate a shopping list based on your weekly meal plan.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer
        id="contact"
        style={{
          background: "#EAE3DA",
          borderTop: `1px solid ${THEME.border}`,
          paddingTop: 48,
          paddingBottom: 24,
          scrollMarginTop: 90,
        }}
      >
        <Container>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 40,
              alignItems: "flex-start",
            }}
          >
            {/* LEFT - About */}
            <div>
              <h3
                style={{
                  color: THEME.brand,
                  fontWeight: 800,
                  fontSize: 20,
                  marginBottom: 12,
                }}
              >
                HEALTH PLANNER
              </h3>
              <p
                style={{
                  color: THEME.text,
                  fontSize: 16,
                  lineHeight: 1.6,
                  maxWidth: 340,
                }}
              >
                A Health Planner is a system, app, or personal assistant that
                helps people organize, plan, and track their health in a
                structured way. It combines tools for nutrition, exercise, and
                daily wellness management — all in one place.
              </p>
            </div>

            {/* CENTER - Quick Links */}
            <div>
              <h3
                style={{
                  color: THEME.brand,
                  fontWeight: 800,
                  fontSize: 18,
                  marginBottom: 12,
                }}
              >
                Quick Links
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                <li style={{ marginBottom: 8 }}>
                  <a
                    href="/#home"
                    style={{
                      textDecoration: "none",
                      color: THEME.text,
                      fontSize: 16,
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById("home");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    Home
                  </a>
                </li>
                <li style={{ marginBottom: 8 }}>
                  <a
                    href="/#how"
                    style={{
                      textDecoration: "none",
                      color: THEME.text,
                      fontSize: 16,
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById("how");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    How It Works
                  </a>
                </li>
                <li style={{ marginBottom: 8 }}>
                  <a
                    href="/#features"
                    style={{
                      textDecoration: "none",
                      color: THEME.text,
                      fontSize: 16,
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById("features");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="/goal"
                    style={{
                      textDecoration: "none",
                      color: THEME.text,
                      fontSize: 16,
                      cursor: "pointer",
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/goal");
                    }}
                  >
                    Get Started Free
                  </a>
                </li>
              </ul>
            </div>

            {/* RIGHT - Contact */}
            <div>
              <h3
                style={{
                  color: THEME.brand,
                  fontWeight: 800,
                  fontSize: 18,
                  marginBottom: 12,
                }}
              >
                Contact
              </h3>
              <p
                style={{
                  color: THEME.text,
                  fontSize: 16,
                  marginBottom: 8,
                }}
              >
                healthplanner@onenight.co.th
              </p>
              <p style={{ color: THEME.text, fontSize: 16 }}>
                Bangkok, Thailand
              </p>
            </div>
          </div>

          {/* COPYRIGHT */}
          <div
            style={{
              textAlign: "center",
              color: THEME.brand,
              fontSize: 14,
              fontWeight: 700,
              marginTop: 48,
            }}
          >
            © {new Date().getFullYear()} AI Personal Health Planner. All rights
            reserved.
          </div>
        </Container>
      </footer>
    </Page>
  );
}
