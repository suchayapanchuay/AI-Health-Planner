// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// นำเข้าหน้าของคุณ
import Homepage from "./app/Homepage.jsx";
import SetupGoals from "./app/Goals.jsx"; // หน้า Goal
import SetupBody from "./app/Body.jsx";   // หน้า Body ที่เพิ่งทำ
import SetupActivity from "./app/Activity.jsx";
import SetupDiet from "./app/Diet.jsx";
import SetupBudget from "./app/Budget.jsx";
import SetupSafety from "./app/Safety.jsx";
import SetupReview from "./app/Review.jsx";
import Generate from "./app/Generate";
import PlanPage from "./app/Plan.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/goal" element={<SetupGoals />} />
      <Route path="/body" element={<SetupBody />} />
      <Route path="/activity" element={<SetupActivity />} />
      <Route path="/diet" element={<SetupDiet />} />
      <Route path="/budget" element={<SetupBudget />} />
      <Route path="/safety" element={<SetupSafety />} />
      <Route path="/review" element={<SetupReview />} />
      <Route path="/generate" element={<Generate/>} />
      <Route path="/plan" element={<PlanPage />} />
      {/* ตัวอย่างหน้าอื่น ถ้าจะไปต่อ */}
      {/* <Route path="/setup/activity" element={<SetupActivity />} /> */}

      {/* เผื่อเส้นทางสะกดผิด ให้เด้งกลับหน้าแรก */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
