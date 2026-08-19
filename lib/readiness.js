"use client";

import { supabase } from "./supabaseClient";
import { READINESS_MODULES } from "./placementData";

// Marks one specific module complete (idempotent -- doing it twice has
// no extra effect). This replaces the old "+N points per AI call"
// system: readiness is now always exactly explainable as "which
// modules are checked off," visible as a checklist on the dashboard.
export async function completeModule(profile, moduleId) {
  if (!profile?.id) return null;

  const current = Array.isArray(profile.completed_modules) ? profile.completed_modules : [];
  if (current.includes(moduleId)) return null; // already done, no-op

  const next = [...current, moduleId];

  const { error } = await supabase
    .from("profiles")
    .update({ completed_modules: next })
    .eq("id", profile.id);

  if (error) {
    console.error("Failed to update completed_modules:", error);
    return null;
  }

  return next;
}

// Derives the overall % and per-category breakdown directly from the
// list of completed module ids -- nothing stored redundantly, nothing
// that can drift out of sync with what the student actually did.
export function computeReadiness(completedModules) {
  const completed = new Set(Array.isArray(completedModules) ? completedModules : []);

  const categoryMax = {};
  const categoryEarned = {};
  let overall = 0;

  for (const m of READINESS_MODULES) {
    categoryMax[m.category] = (categoryMax[m.category] || 0) + m.points;
    if (completed.has(m.id)) {
      categoryEarned[m.category] = (categoryEarned[m.category] || 0) + m.points;
      overall += m.points;
    }
  }

  const breakdown = {};
  Object.keys(categoryMax).forEach((cat) => {
    breakdown[cat] = Math.round(((categoryEarned[cat] || 0) / categoryMax[cat]) * 100);
  });

  return { overall: Math.round(overall), breakdown };
}
