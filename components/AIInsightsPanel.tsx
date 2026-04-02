"use client";

import { useState } from "react";
import { Lead, AIInsights } from "@/types/lead";

interface AIInsightsPanelProps {
  lead: Lead;
}

export default function AIInsightsPanel({ lead }: AIInsightsPanelProps) {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateInsights() {
    setLoading(true);
    setError(null);
    setInsights(null);

    try {
      const res = await fetch("/api/generate-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate insights.");
      }

      setInsights(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-neutral-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-khand font-bold text-2xl text-neutral-900">
            AI Insights
          </h2>
          <p className="font-switzer text-sm text-neutral-500 mt-0.5">
            Personalized pitch powered by Gemini
          </p>
        </div>

        <button
          onClick={generateInsights}
          disabled={loading}
          className="flex items-center gap-2 bg-electric-blue text-white font-switzer font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-electric-blue-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="32"
                  strokeDashoffset="12"
                />
              </svg>
              Generating…
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
              Generate AI Pitch
            </>
          )}
        </button>
      </div>

      {/* Empty state */}
      {!insights && !loading && !error && (
        <div className="bg-neutral-50 border border-neutral-100 rounded-lg py-14 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-neutral-200 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-neutral-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          </div>
          <p className="font-switzer text-sm text-neutral-400 text-center max-w-xs">
            Click &ldquo;Generate AI Pitch&rdquo; to get a personalized pitch
            script, objection handlers, and program recommendation for this
            lead.
          </p>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="border border-neutral-100 rounded-lg p-5">
              <div className="h-3 bg-neutral-100 rounded w-1/4 mb-3" />
              <div className="h-4 bg-neutral-100 rounded w-3/4 mb-2" />
              <div className="h-4 bg-neutral-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-5">
          <p className="font-switzer text-sm text-red-700 font-medium">
            {error}
          </p>
          <button
            onClick={generateInsights}
            className="mt-3 font-switzer text-xs font-semibold text-red-600 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* AI Output */}
      {insights && (
        <div>
          {/* Section navigation */}
          <nav className="flex flex-wrap gap-2 mb-5 pb-5 border-b border-neutral-100">
            {[
              { label: "Recommended Program", href: "#section-program" },
              { label: "Lead Objective", href: "#section-objective" },
              { label: "Key Talking Points", href: "#section-points" },
              { label: "Top 3 Objections", href: "#section-objections" },
            ].map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="font-switzer text-xs font-semibold text-electric-blue border border-electric-blue rounded-full px-3 py-1 hover:bg-electric-blue hover:text-white transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="space-y-5">
            {/* Recommended Program */}
            <div id="section-program" className="border border-electric-blue rounded-lg p-5 scroll-mt-6">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-electric-blue mb-2">
                Recommended Program
              </p>
              <h3 className="font-khand font-bold text-2xl text-neutral-900 mb-2">
                {insights.recommendedProgram.name}
              </h3>
              <p className="font-switzer text-sm text-neutral-600 leading-relaxed">
                {insights.recommendedProgram.justification}
              </p>
            </div>

            {/* Lead Objective */}
            <div id="section-objective" className="border border-neutral-200 rounded-lg p-5 scroll-mt-6">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-2">
                Lead Objective
              </p>
              <p className="font-switzer text-sm text-neutral-800 leading-relaxed">
                {insights.leadObjective}
              </p>
            </div>

            {/* Key Talking Points */}
            <div id="section-points" className="border border-neutral-200 rounded-lg p-5 scroll-mt-6">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
                Key Talking Points
              </p>
              <ul className="space-y-3">
                {insights.keyPoints.map((point, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-electric-blue text-white flex items-center justify-center font-khand font-bold text-xs mt-0.5">
                      {i + 1}
                    </span>
                    <p className="font-switzer text-sm text-neutral-700 leading-relaxed">
                      {point}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Objections */}
            <div id="section-objections" className="border border-neutral-200 rounded-lg p-5 scroll-mt-6">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
                Top 3 Objections &amp; Counters
              </p>
              <div className="space-y-5">
                {insights.objections.map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center">
                      <span className="font-khand font-bold text-xs text-neutral-600">
                        {i + 1}
                      </span>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-neutral-50 border border-neutral-100 rounded-lg px-4 py-3">
                        <p className="font-switzer text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                          Objection
                        </p>
                        <p className="font-switzer text-sm text-neutral-700 leading-relaxed">
                          {item.objection}
                        </p>
                      </div>
                      <div className="bg-electric-blue-light border border-blue-100 rounded-lg px-4 py-3">
                        <p className="font-switzer text-xs font-semibold text-electric-blue uppercase tracking-wider mb-1">
                          Counter
                        </p>
                        <p className="font-switzer text-sm text-neutral-800 leading-relaxed">
                          {item.counter}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
