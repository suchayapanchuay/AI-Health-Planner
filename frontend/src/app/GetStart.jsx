import React from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const THEME = {
  pageBg: "#F7F3EE",
  cardBg: "#EAE3DA",
  text: "#0A1A2F",
  accent: "#1F3A93",
  ctaSecondary: "#5C2C18",
  white: "#FFFFFF",
  border: "rgba(10,26,47,0.12)",
  ctaPrimary: "#4A2E1E",
};

export default function GetStarted() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/setup");
  };

  const handleBack = () => {
    navigate("/");
  };

  return (
    <div
      style={{
        background: THEME.pageBg,
        width: 1440,
        height: 1024,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily:
          "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        position: "relative",
      }}
    >
      <Header />

      {/* CARD */}
      <div
        style={{
          background: THEME.cardBg,
          border: `1px solid ${THEME.border}`,
          borderRadius: 12,
          boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
          width: 760,
          marginTop: 120,
          padding: "60px 56px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            color: THEME.text,
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 16,
          }}
        >
          Welcome!
        </h2>

        <p
          style={{
            color: THEME.ctaSecondary,
            fontSize: 20,
            lineHeight: 1.6,
            marginBottom: 12,
          }}
        >
          Let’s build your personalized health plan.
        </p>

        <p
          style={{
            color: THEME.ctaSecondary,
            fontSize: 18,
            lineHeight: 1.6,
            marginBottom: 28,
          }}
        >
          Your AI assistant will help you create a 7-day meal and workout plan.
        </p>

        <p
          style={{
            color: THEME.text,
            fontSize: 16,
            lineHeight: 1.6,
            opacity: 0.9,
            marginBottom: 36,
          }}
        >
          We’ll ask a few quick questions to tailor your meals and workouts just
          for you.
        </p>

        <button
          onClick={() => navigate("/goal")}
          style={{
            width: 220,
            height: 46,
            background: THEME.ctaPrimary,
            color: THEME.white,
            border: "none",
            borderRadius: 10,
            padding: "12px 20px",
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            transition: "transform 0.15s ease, box-shadow 0.15s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.18)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.15)";
          }}
        >
          Start Setup
        </button>
      </div>

      {/* Back to Home */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleBack}
        onKeyDown={(e) => (e.key === "Enter" ? handleBack() : null)}
        style={{
          position: "absolute",
          bottom: 40,
          left: 60,
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: THEME.accent,
          fontSize: 16,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        <span style={{ fontSize: 18 }}>←</span> Back to Home
      </div>
    </div>
  );
}
