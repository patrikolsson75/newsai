"use client";

import { useState, useEffect } from "react";
import type { UserCategory, RssFeed } from "@/lib/types";

interface Props {
  initialCategories: UserCategory[];
}

interface CategoryStatus {
  count: number;
  hasCache: boolean;
}

interface QueryTestResult {
  count: number;
  examples: { title: string; source: string }[];
}

function generateId() {
  return `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function SettingsForm({ initialCategories }: Props) {
  const [categories, setCategories] = useState<UserCategory[]>(
    [...initialCategories].sort((a, b) => a.order - b.order)
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [newRssUrl, setNewRssUrl] = useState<Record<string, string>>({});
  const [newRssSource, setNewRssSource] = useState<Record<string, string>>({});
  const [newSearchTerm, setNewHnQuery] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, CategoryStatus>>({});
  const [queryTests, setQueryTests] = useState<Record<string, Record<string, QueryTestResult | "loading" | "error">>>({});

  useEffect(() => {
    fetch("/api/settings/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => {});
  }, []);

  // ── helpers ──────────────────────────────────────────────

  function update(id: string, patch: Partial<UserCategory>) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  }

  function move(id: string, dir: -1 | 1) {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next.map((c, i) => ({ ...c, order: i }));
    });
  }

  function remove(id: string) {
    setCategories((prev) =>
      prev.filter((c) => c.id !== id).map((c, i) => ({ ...c, order: i }))
    );
    setExpandedId(null);
  }

  function addCategory() {
    const newCat: UserCategory = {
      id: generateId(),
      name: "Ny kategori",
      description: "",
      keywords: [],
      priority: 3,
      order: categories.length,
      enabled: true,
      searchTerms: [],
      rssFeeds: [],
      whyItMattersTemplate: "",
    };
    setCategories((prev) => [...prev, newCat]);
    setExpandedId(newCat.id);
  }

  function addHnQuery(id: string) {
    const q = (newSearchTerm[id] ?? "").trim();
    if (!q) return;
    update(id, {
      searchTerms: [...(categories.find((c) => c.id === id)?.searchTerms ?? []), q],
    });
    setNewHnQuery((prev) => ({ ...prev, [id]: "" }));
  }

  function removeHnQuery(id: string, q: string) {
    update(id, {
      searchTerms: (categories.find((c) => c.id === id)?.searchTerms ?? []).filter(
        (x) => x !== q
      ),
    });
    // Clear test result for this query
    setQueryTests((prev) => {
      const cat = { ...prev[id] };
      delete cat[q];
      return { ...prev, [id]: cat };
    });
  }

  function addRss(id: string) {
    const url = (newRssUrl[id] ?? "").trim();
    const source = (newRssSource[id] ?? "").trim();
    if (!url || !source) return;
    const feed: RssFeed = { url, source, language: "en" };
    update(id, {
      rssFeeds: [...(categories.find((c) => c.id === id)?.rssFeeds ?? []), feed],
    });
    setNewRssUrl((prev) => ({ ...prev, [id]: "" }));
    setNewRssSource((prev) => ({ ...prev, [id]: "" }));
  }

  function removeRss(id: string, url: string) {
    update(id, {
      rssFeeds: (categories.find((c) => c.id === id)?.rssFeeds ?? []).filter(
        (f) => f.url !== url
      ),
    });
  }

  async function testHnQuery(catId: string, q: string) {
    setQueryTests((prev) => ({
      ...prev,
      [catId]: { ...(prev[catId] ?? {}), [q]: "loading" },
    }));
    try {
      const params = new URLSearchParams({ q });
      const res = await fetch(`/api/settings/test-query?${params}`);
      const data: QueryTestResult = await res.json();
      setQueryTests((prev) => ({
        ...prev,
        [catId]: { ...(prev[catId] ?? {}), [q]: data },
      }));
    } catch {
      setQueryTests((prev) => ({
        ...prev,
        [catId]: { ...(prev[catId] ?? {}), [q]: "error" },
      }));
    }
  }

  async function save() {
    setSaveState("saving");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categories.map((c, i) => ({ ...c, order: i }))),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2500);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 3000);
    }
  }

  // ── render ────────────────────────────────────────────────

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-stone-800">
            Kategorier och källor
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Ändra ordning med pilarna. Spara → tryck Uppdatera på startsidan.
          </p>
        </div>
        <button
          onClick={save}
          disabled={saveState === "saving"}
          className="text-sm font-medium bg-stone-900 text-white px-4 py-2 rounded-sm hover:bg-stone-700 transition-colors disabled:opacity-50"
        >
          {saveState === "saving"
            ? "Sparar…"
            : saveState === "saved"
            ? "✓ Sparat"
            : saveState === "error"
            ? "Fel – försök igen"
            : "Spara ändringar"}
        </button>
      </div>

      <div className="space-y-2">
        {categories.map((cat, idx) => (
          <CategoryCard
            key={cat.id}
            cat={cat}
            idx={idx}
            total={categories.length}
            expanded={expandedId === cat.id}
            status={status[cat.id]}
            newSearchTerm={newSearchTerm[cat.id] ?? ""}
            newRssUrl={newRssUrl[cat.id] ?? ""}
            newRssSource={newRssSource[cat.id] ?? ""}
            queryTests={queryTests[cat.id] ?? {}}
            onToggle={() =>
              setExpandedId(expandedId === cat.id ? null : cat.id)
            }
            onUpdate={(patch) => update(cat.id, patch)}
            onMoveUp={() => move(cat.id, -1)}
            onMoveDown={() => move(cat.id, 1)}
            onRemove={() => remove(cat.id)}
            onAddSearchTerm={() => addHnQuery(cat.id)}
            onRemoveSearchTerm={(q) => removeHnQuery(cat.id, q)}
            onTestSearchTerm={(q) => testHnQuery(cat.id, q)}
            onAddRss={() => addRss(cat.id)}
            onRemoveRss={(url) => removeRss(cat.id, url)}
            onNewHnQueryChange={(v) =>
              setNewHnQuery((prev) => ({ ...prev, [cat.id]: v }))
            }
            onNewRssUrlChange={(v) =>
              setNewRssUrl((prev) => ({ ...prev, [cat.id]: v }))
            }
            onNewRssSourceChange={(v) =>
              setNewRssSource((prev) => ({ ...prev, [cat.id]: v }))
            }
          />
        ))}
      </div>

      <button
        onClick={addCategory}
        className="mt-4 w-full border border-dashed border-stone-300 text-stone-400 hover:border-stone-500 hover:text-stone-600 py-3 rounded-sm text-sm transition-colors"
      >
        + Lägg till kategori
      </button>
    </div>
  );
}

// ── CategoryCard ──────────────────────────────────────────────

interface CardProps {
  cat: UserCategory;
  idx: number;
  total: number;
  expanded: boolean;
  status: CategoryStatus | undefined;
  newSearchTerm: string;
  newRssUrl: string;
  newRssSource: string;
  queryTests: Record<string, QueryTestResult | "loading" | "error">;
  onToggle: () => void;
  onUpdate: (patch: Partial<UserCategory>) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onAddSearchTerm: () => void;
  onRemoveSearchTerm: (q: string) => void;
  onTestSearchTerm: (q: string) => void;
  onAddRss: () => void;
  onRemoveRss: (url: string) => void;
  onNewHnQueryChange: (v: string) => void;
  onNewRssUrlChange: (v: string) => void;
  onNewRssSourceChange: (v: string) => void;
}

function CategoryCard({
  cat, idx, total, expanded, status,
  newSearchTerm, newRssUrl, newRssSource, queryTests,
  onToggle, onUpdate, onMoveUp, onMoveDown, onRemove,
  onAddSearchTerm, onRemoveSearchTerm, onTestSearchTerm, onAddRss, onRemoveRss,
  onNewHnQueryChange, onNewRssUrlChange, onNewRssSourceChange,
}: CardProps) {

  // Status badge for the row
  const noResults = status?.hasCache && status.count === 0;
  const notFetched = !status?.hasCache;

  return (
    <div
      className={`bg-white border rounded-sm transition-colors ${
        cat.enabled ? "border-stone-200" : "border-stone-100 opacity-60"
      }`}
    >
      {/* Row */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Order buttons */}
        <div className="flex flex-col gap-0.5 shrink-0">
          <button
            onClick={onMoveUp}
            disabled={idx === 0}
            className="text-stone-300 hover:text-stone-600 disabled:opacity-20 leading-none text-sm"
            title="Flytta upp"
          >▲</button>
          <button
            onClick={onMoveDown}
            disabled={idx === total - 1}
            className="text-stone-300 hover:text-stone-600 disabled:opacity-20 leading-none text-sm"
            title="Flytta ner"
          >▼</button>
        </div>

        {/* Toggle */}
        <button
          onClick={() => onUpdate({ enabled: !cat.enabled })}
          title={cat.enabled ? "Inaktivera" : "Aktivera"}
          className={`rounded-full relative transition-colors shrink-0 ${
            cat.enabled ? "bg-stone-800" : "bg-stone-200"
          }`}
          style={{ height: "18px", width: "32px" }}
        >
          <span
            className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
              cat.enabled ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </button>

        {/* Name */}
        <span
          className="flex-1 font-medium text-stone-800 text-sm cursor-pointer truncate"
          onClick={onToggle}
        >
          {cat.name}
        </span>

        {/* Status badge */}
        {noResults && (
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-sm shrink-0">
            Inga resultat
          </span>
        )}
        {notFetched && cat.enabled && (
          <span className="text-xs bg-stone-100 text-stone-400 px-2 py-0.5 rounded-sm shrink-0">
            Ej hämtad
          </span>
        )}
        {status?.hasCache && status.count > 0 && (
          <span className="text-xs text-stone-400 shrink-0">
            {status.count} kluster
          </span>
        )}

        {/* Source counts */}
        <span className="text-xs text-stone-300 shrink-0">
          {(cat.searchTerms?.length ?? 0)} sök
          {(cat.rssFeeds?.length ?? 0) > 0 && ` · ${cat.rssFeeds!.length} RSS`}
        </span>

        {/* Spoiler toggle */}
        {cat.sensitive && (
          <span className="text-xs bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded-sm shrink-0" title="Spoilerskydd aktivt">
            🔒
          </span>
        )}

        <button onClick={onToggle} className="text-stone-300 hover:text-stone-600 text-sm shrink-0">
          {expanded ? "▴" : "▾"}
        </button>
        <button
          onClick={onRemove}
          className="text-stone-200 hover:text-red-400 transition-colors shrink-0 text-sm"
          title="Ta bort kategori"
        >✕</button>
      </div>

      {/* Expanded editor */}
      {expanded && (
        <div className="border-t border-stone-100 px-4 py-4 space-y-5">

          {/* No-results warning */}
          {noResults && (
            <div className="bg-amber-50 border border-amber-200 rounded-sm px-3 py-2 text-xs text-amber-800">
              <strong>Inga artiklar hittades</strong> vid senaste hämtning. Kontrollera dina HN-sökningar nedan – använd "Testa" för att se om de ger träffar.
            </div>
          )}
          {notFetched && cat.enabled && (
            <div className="bg-stone-50 border border-stone-200 rounded-sm px-3 py-2 text-xs text-stone-600">
              Kategorin har inte hämtats än. Spara och tryck "Uppdatera" på startsidan.
            </div>
          )}

          {/* Spoiler protection */}
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <span className="text-xs font-medium text-stone-600">🔒 Spoilerskydd</span>
              <p className="text-xs text-stone-400 mt-0.5">Döljer kategorin tills du trycker "Visa ändå"</p>
            </div>
            <button
              type="button"
              onClick={() => onUpdate({ sensitive: !cat.sensitive })}
              className={`rounded-full relative transition-colors shrink-0 ${
                cat.sensitive ? "bg-stone-800" : "bg-stone-200"
              }`}
              style={{ height: "18px", width: "32px" }}
            >
              <span
                className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                  cat.sensitive ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </label>

          {/* Name + description */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-stone-500 block mb-1">Namn</label>
              <input
                value={cat.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="w-full border border-stone-200 rounded-sm px-2.5 py-1.5 text-sm text-stone-800 focus:outline-none focus:border-stone-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500 block mb-1">Beskrivning</label>
              <input
                value={cat.description}
                onChange={(e) => onUpdate({ description: e.target.value })}
                className="w-full border border-stone-200 rounded-sm px-2.5 py-1.5 text-sm text-stone-800 focus:outline-none focus:border-stone-400"
              />
            </div>
          </div>

          {/* HN queries */}
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-2">
              Söknyckelord
              <span className="font-normal text-stone-400 ml-1">— söks på Google News</span>
            </label>
            <div className="space-y-2 mb-2">
              {(cat.searchTerms ?? []).map((q) => {
                const test = queryTests[q];
                return (
                  <div key={q} className="flex items-start gap-2">
                    <span className="flex items-center gap-1 bg-stone-100 text-stone-700 text-xs px-2 py-1.5 rounded-sm flex-1 min-w-0">
                      <span className="truncate">{q}</span>
                      <button
                        onClick={() => onRemoveSearchTerm(q)}
                        className="text-stone-400 hover:text-red-400 ml-auto shrink-0"
                      >×</button>
                    </span>
                    <button
                      onClick={() => onTestSearchTerm(q)}
                      disabled={test === "loading"}
                      className="text-xs border border-stone-200 px-2 py-1.5 rounded-sm hover:border-stone-400 text-stone-500 shrink-0 disabled:opacity-50"
                    >
                      {test === "loading" ? "…" : "Testa"}
                    </button>
                    {/* Test result */}
                    {test && test !== "loading" && test !== "error" && (
                      <span className={`text-xs px-2 py-1.5 rounded-sm shrink-0 ${
                        test.count === 0
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {test.count === 0 ? "0 träffar" : `${test.count} träffar`}
                      </span>
                    )}
                    {test === "error" && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-1.5 rounded-sm shrink-0">Fel</span>
                    )}
                  </div>
                );
              })}
              {/* Show example titles from the last test */}
              {(cat.searchTerms ?? []).map((q) => {
                const test = queryTests[q];
                if (!test || test === "loading" || test === "error" || test.count === 0) return null;
                return (
                  <div key={`${q}-examples`} className="ml-1 pl-2 border-l border-stone-100 text-xs text-stone-400 space-y-0.5">
                    {test.examples.map((ex) => (
                      <p key={ex.title} className="truncate">↳ {ex.title}</p>
                    ))}
                  </div>
                );
              })}
              {(cat.searchTerms ?? []).length === 0 && (
                <span className="text-xs text-stone-300 italic">Inga söknyckelord tillagda</span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={newSearchTerm}
                onChange={(e) => onNewHnQueryChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onAddSearchTerm()}
                placeholder="t.ex. data governance enterprise"
                className="flex-1 border border-stone-200 rounded-sm px-2.5 py-1.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <button
                onClick={onAddSearchTerm}
                className="text-xs border border-stone-200 px-3 py-1.5 rounded-sm hover:border-stone-400 text-stone-600"
              >
                Lägg till
              </button>
            </div>
          </div>

          {/* RSS feeds */}
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-2">RSS-flöden</label>
            <div className="space-y-1 mb-2">
              {(cat.rssFeeds ?? []).map((feed) => (
                <div
                  key={feed.url}
                  className="flex items-center justify-between bg-stone-50 border border-stone-100 rounded-sm px-3 py-1.5 text-xs text-stone-700"
                >
                  <span className="font-medium shrink-0">{feed.source}</span>
                  <span className="text-stone-400 truncate mx-3">{feed.url}</span>
                  <button
                    onClick={() => onRemoveRss(feed.url)}
                    className="text-stone-300 hover:text-red-400 shrink-0"
                  >✕</button>
                </div>
              ))}
              {(cat.rssFeeds ?? []).length === 0 && (
                <span className="text-xs text-stone-300 italic">Inga RSS-flöden</span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={newRssSource}
                onChange={(e) => onNewRssSourceChange(e.target.value)}
                placeholder="Namn"
                className="w-36 border border-stone-200 rounded-sm px-2.5 py-1.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <input
                value={newRssUrl}
                onChange={(e) => onNewRssUrlChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onAddRss()}
                placeholder="RSS-URL"
                className="flex-1 border border-stone-200 rounded-sm px-2.5 py-1.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <button
                onClick={onAddRss}
                className="text-xs border border-stone-200 px-3 py-1.5 rounded-sm hover:border-stone-400 text-stone-600 shrink-0"
              >
                Lägg till
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
