import React, { useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  accent: "#1F3A93",
  secondary: "#5C2C18",
  border: "rgba(0,0,0,0.12)",
  inputBg: "#F1E8DC",
  inputText: "#000000",
  selectionBg: "#C6D8FF",
  selectionText: "#0B1A2D",
};

export default function SetupGoals() {
  const navigate = useNavigate();
  const [goal, setGoal] = useState("");
  const [kgPerWeek, setKgPerWeek] = useState("");
  const [motivation, setMotivation] = useState("");

  const handleNext = () => {
    navigate("/setup/body");
  };

  const handleBackHome = () => {
    navigate("/");
  };

  return (
    <div
      style={{
        background: THEME.bg,
        width: "1440px",
        height: "1024px",
        margin: "0 auto",
        fontFamily: "Inter, system-ui",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <style>
        {`::selection { background: ${THEME.selectionBg}; color: ${THEME.selectionText}; }`}
      </style>

      <Header />

      {/* Progress Stepper */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: 60,
          marginBottom: 40,
          gap: 8,
        }}
      >
        {["Goals", "Body", "Activity", "Diet", "Budget/Meals", "Health/Safety", "Review"].map(
          (step, idx) => (
            <div
              key={idx}
              style={{
                background: step === "Goals" ? THEME.secondary : "#EAE3DA",
                color: step === "Goals" ? "white" : THEME.text,
                padding: "10px 28px",
                borderRadius: "20px",
                fontWeight: 600,
                fontSize: 16,
                boxShadow:
                  step === "Goals" ? "0 2px 4px rgba(0,0,0,0.15)" : "none",
              }}
            >
              {step}
            </div>
          )
        )}
      </div>

      {/* Main Card */}
      <div
        style={{
          background: THEME.card,
          borderRadius: 12,
          boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          width: 520,
          padding: "40px 36px",
          textAlign: "left",
        }}
      >
        <h2
          style={{
            fontSize: 22,
            color: THEME.text,
            marginBottom: 24,
            fontWeight: 700,
          }}
        >
          What’s your goal?
        </h2>

        {/* Goal Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {["Lose weight", "Maintain weight", "Gain muscle"].map((label) => (
            <label key={label} style={{ color: THEME.text, fontSize: 16 }}>
              <input
                type="radio"
                name="goal"
                value={label}
                checked={goal === label}
                onChange={(e) => setGoal(e.target.value)}
                style={{ marginRight: 10 }}
              />
              {label}
              {(label === "Lose weight" || label === "Gain muscle") && (
                <>
                  {" "}
                  <input
                    type="number"
                    value={goal === label ? kgPerWeek : ""}
                    onChange={(e) => setKgPerWeek(e.target.value)}
                    placeholder="0.5"
                    style={{
                      width: 80,
                      marginLeft: 12,
                      borderRadius: 6,
                      border: `1px solid ${THEME.border}`,
                      background: THEME.inputBg,
                      color: THEME.inputText,
                      padding: "4px 8px",
                      outline: "none",
                    }}
                  />{" "}
                  kg/week
                </>
              )}
            </label>
          ))}
        </div>

        {/* Motivation */}
        <div style={{ marginTop: 28 }}>
          <label
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: 8,
              color: THEME.text,
            }}
          >
            Primary motivation
          </label>
          <input
            type="text"
            placeholder="e.g., Improve stamina, boost confidence"
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            style={{
              width: "100%",
              borderRadius: 6,
              border: `1px solid ${THEME.border}`,
              background: THEME.inputBg,
              color: THEME.inputText,
              padding: "8px 10px",
              outline: "none",
            }}
          />
        </div>
      </div>

      {/* Navigation Buttons */}
      <div
        style={{
          width: "90%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "absolute",
          bottom: 40,
        }}
      >
        <div
          onClick={handleBackHome}
          style={{
            display: "flex",
            alignItems: "center",
            color: THEME.accent,
            fontSize: 16,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          <span style={{ fontSize: 20, marginRight: 8 }}>←</span> Back to Home
        </div>

        <div
          onClick={() => navigate("/body")}
          style={{
            display: "flex",
            alignItems: "center",
            color: THEME.accent,
            fontSize: 16,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Next / {" "}
          <span style={{ fontWeight: 700, color: "#3B5DD9" }}>Generate Plan</span>{" "}
          <span style={{ fontSize: 20, marginLeft: 8 }}>→</span>
        </div>
      </div>
    </div>
  );
}
