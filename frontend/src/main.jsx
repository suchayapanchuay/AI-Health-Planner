import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Homepage from "./app/Homepage";
import Login from "./app/Login";
import { AuthProvider } from "./app/AuthContext";
import GetStart from "./app/GetStart";
import Goals from "./app/Goals";
import Body from "./app/Body";
import Activity from "./app/Activity";
import Diet from "./app/Diet";
import Budget from "./app/Budget";
import Safety from "./app/Safety";
import Review from "./app/Review";
import Generate from "./app/Generate";
import Plan from "./app/Plan";
import Mark from "./app/Mark";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/start" element={<GetStart />} />
          <Route path="/goal" element={<Goals/>} />
          <Route path="/body" element={<Body/>} />
          <Route path="/activity" element={<Activity/>} />
          <Route path="/diet" element={<Diet/>} />
          <Route path="/budget" element={<Budget/>} />
          <Route path="/safety" element={<Safety/>} />
          <Route path="/review" element={<Review/>} />
          <Route path="/generate" element={<Generate/>} />
          <Route path="/plan" element={<Plan/>} />
          <Route path="/mark" element={<Mark/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
