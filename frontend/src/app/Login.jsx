import React from "react";
import Header from "./Header";
import { signInWithGoogle } from "../lib/firebase";
import { useNavigate } from "react-router-dom";

const THEME = {
  pageBg: "#F7F3EE",
  cardBg: "#EAE3DA",
  text: "#0A1A2F",
  accent: "#1F3A93",
  ctaSecondary: "#5C2C18",
  white: "#FFFFFF",
  border: "rgba(10,26,47,0.12)",
};

export default function Login() {
  const navigate = useNavigate();

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
      navigate("/"); // หรือ /dashboard ถ้ามี
    } catch (e) {
      alert(e.message);
    }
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
      }}
    >
      <Header />

      {/* LOGIN CARD */}
      <div
        style={{
          background: THEME.cardBg,
          borderRadius: 12,
          boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
          width: 460,
          marginTop: 160,
          padding: "50px 40px",
          textAlign: "center",
        }}
      >
        {/* Title */}
        <h2 style={{ color: THEME.accent, fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
          Welcome!
        </h2>
        <p style={{ color: THEME.ctaSecondary, fontSize: 18, marginBottom: 40 }}>
          Sign in to continue your health journey.
        </p>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogle}
          style={{
            width: "100%",
            background: THEME.white,
            border: "1px solid rgba(0,0,0,0.1)",
            borderRadius: 8,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
          onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            style={{ width: 22, height: 22 }}
          />
          <span style={{ color: THEME.text, fontSize: 16, fontWeight: 600 }}>
            Continue with Google
          </span>
        </button>

        {/* TERMS */}
        <p style={{ color: THEME.ctaSecondary, marginTop: 36, fontSize: 15, lineHeight: 1.6 }}>
          By continuing, you agree to our{" "}
          <a href="#" style={{ color: THEME.text, fontWeight: 600, textDecoration: "underline" }}>
            Terms
          </a>{" "}
          and{" "}
          <a href="#" style={{ color: THEME.accent, fontWeight: 700, textDecoration: "underline" }}>
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}
