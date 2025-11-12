// src/app/api.js
import { API_BASE } from "./config";
const base = (API_BASE?.trim?.() || "");

async function request(path, { method="GET", body, token } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.detail || "API error");
  return data;
}

export const api = {
  health: () => request("/health"),
  startAnonSession: () => request("/session/anon", { method: "POST" }),
  saveGoals: (payload, token) => request("/onboarding/goals",{ method:"POST", body: payload, token }),
  saveBody: (payload, token) => request("/onboarding/body",{ method:"POST", body: payload, token }),
  saveActivity: (payload, token) => request("/onboarding/activity",{ method:"POST", body: payload, token }),
  saveDiet: (payload, token) => request("/onboarding/diet",{ method:"POST", body: payload, token }),
  saveBudgetMeals: (payload, token) => request("/onboarding/budget_meals",{ method:"POST", body: payload, token }),
  saveHealthSafety: (payload, token) => request("/onboarding/health_safety",{ method:"POST", body: payload, token }),
  getOnboardingSummary: (token) => request("/onboarding/summary",{ token }),

  // NEW: generate evidence-based plan
  generatePlanEvi: (payload, token) =>
    request("/v1/plans/generate", { method: "POST", body: payload, token }),

  // NEW: image generation (for menu/hero)
  genImage: (prompt, size="1024x1024") =>
    request("/v1/images/generate", { method:"POST", body:{ prompt, size } }),
};

export function saveToken(token){ localStorage.setItem("hp_token", token); }
export function loadToken(){ return localStorage.getItem("hp_token"); }
