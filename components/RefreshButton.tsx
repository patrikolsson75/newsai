"use client";
import { useState } from "react";

export function RefreshButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleRefresh() {
    setState("loading");
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      if (res.ok) {
        setState("done");
        setTimeout(() => window.location.reload(), 800);
      } else {
        setState("error");
        setTimeout(() => setState("idle"), 3000);
      }
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 3000);
    }
  }

  const label =
    state === "loading"
      ? "Hämtar…"
      : state === "done"
      ? "Klart!"
      : state === "error"
      ? "Fel"
      : "Uppdatera";

  return (
    <button
      onClick={handleRefresh}
      disabled={state === "loading" || state === "done"}
      className="text-xs text-stone-400 hover:text-stone-700 border border-stone-200 hover:border-stone-400 px-2.5 py-1 rounded-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {state === "loading" ? (
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 border border-stone-400 border-t-transparent rounded-full animate-spin" />
          {label}
        </span>
      ) : (
        label
      )}
    </button>
  );
}
