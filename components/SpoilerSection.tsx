"use client";

import { useState } from "react";

interface SpoilerSectionProps {
  title: string;
  clusterCount: number;
  children: React.ReactNode;
}

export function SpoilerSection({ title, clusterCount, children }: SpoilerSectionProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="mb-7 sm:mb-10">
      <div className="border-b border-stone-200 pb-1.5 mb-4 flex items-center justify-between">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-stone-700">
          {title}
        </h2>
        {revealed && (
          <button
            onClick={() => setRevealed(false)}
            className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
          >
            Dölj
          </button>
        )}
      </div>

      {revealed ? (
        children
      ) : (
        <button
          onClick={() => setRevealed(true)}
          className="w-full text-left border border-dashed border-stone-300 rounded-sm px-4 py-5 hover:border-stone-400 hover:bg-white transition-colors group"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-stone-500 group-hover:text-stone-700 transition-colors">
                🔒 Spoilerskydd aktivt
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                {clusterCount} {clusterCount === 1 ? "historia" : "historier"} dolda
              </p>
            </div>
            <span className="text-xs font-medium text-stone-500 group-hover:text-stone-800 border border-stone-200 group-hover:border-stone-400 px-3 py-1.5 rounded-sm transition-colors shrink-0">
              Visa ändå →
            </span>
          </div>
        </button>
      )}
    </section>
  );
}
