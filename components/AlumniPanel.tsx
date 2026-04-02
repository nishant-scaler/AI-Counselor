"use client";

import { useState } from "react";
import { Alumni } from "@/lib/alumni";
import { Lead } from "@/types/lead";

interface AlumniPanelProps {
  lead: Lead;
}

export default function AlumniPanel({ lead }: AlumniPanelProps) {
  const [alumni, setAlumni] = useState<Alumni[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function findAlumni() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recommend-alumni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to find alumni.");
      setAlumni(data.alumni);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-neutral-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-khand font-bold text-2xl text-neutral-900">
            Matched Alumni
          </h2>
          <p className="font-switzer text-sm text-neutral-500 mt-0.5">
            {lead.currentCompany
              ? `Similar to leads from ${lead.currentCompany}`
              : "Most relevant success stories"}
          </p>
        </div>

        <button
          onClick={findAlumni}
          disabled={loading}
          className="flex-shrink-0 flex items-center gap-2 bg-neutral-900 text-white font-switzer font-semibold text-xs px-3.5 py-2 rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"
                  strokeLinecap="round" strokeDasharray="32" strokeDashoffset="12" />
              </svg>
              Finding…
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
              </svg>
              {alumni ? "Refresh" : "Find Alumni"}
            </>
          )}
        </button>
      </div>

      {/* Empty state */}
      {!alumni && !loading && !error && (
        <div className="bg-neutral-50 border border-neutral-100 rounded-lg py-14 flex flex-col items-center justify-center gap-3">
          <svg className="w-8 h-8 text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
          </svg>
          <p className="font-switzer text-sm text-neutral-400 text-center max-w-[180px]">
            Click &ldquo;Find Alumni&rdquo; to get AI-matched success stories for this lead.
          </p>
        </div>
      )}

      {/* Loading shimmer */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="border border-neutral-100 rounded-xl p-4 animate-pulse">
              <div className="h-4 bg-neutral-100 rounded w-2/3 mb-2" />
              <div className="h-3 bg-neutral-100 rounded w-1/2 mb-4" />
              <div className="flex gap-2">
                <div className="flex-1 h-14 bg-neutral-100 rounded-lg" />
                <div className="w-4" />
                <div className="flex-1 h-14 bg-green-50 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-3 mt-2">
          <p className="font-switzer text-xs text-red-600">{error}</p>
        </div>
      )}

      {/* Results */}
      {alumni && alumni.length === 0 && (
        <div className="bg-neutral-50 border border-neutral-100 rounded-lg py-10 flex flex-col items-center justify-center gap-2 px-4">
          <svg className="w-7 h-7 text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
          </svg>
          <p className="font-switzer text-sm font-semibold text-neutral-500 text-center">
            No matching alumni found
          </p>
          <p className="font-switzer text-xs text-neutral-400 text-center max-w-[200px]">
            No alumni who landed in the same role with a similar YOE were found in the database.
          </p>
        </div>
      )}

      {alumni && alumni.length > 0 && (
        <div className="space-y-4">
          {alumni.map((a, i) => (
            <div
              key={i}
              className="border border-neutral-100 rounded-xl p-4 hover:border-neutral-200 transition-colors"
            >
              {/* Name + program badge */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="font-khand font-bold text-lg text-neutral-900 leading-tight">
                    {a.name}
                  </p>
                  <p className="font-switzer text-xs text-neutral-400 mt-0.5">
                    {a.program.replace("Scaler ", "").replace(" (Software Engineering)", " SE")}
                  </p>
                </div>
                <span className="flex-shrink-0 text-xs font-switzer font-semibold bg-neutral-100 text-neutral-600 rounded-full px-2.5 py-0.5">
                  {a.yoeAtJoining}y exp
                </span>
              </div>

              {/* Before → After */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 bg-neutral-50 rounded-lg px-3 py-2 min-w-0">
                  <p className="font-switzer text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mb-0.5">
                    Before
                  </p>
                  <p className="font-switzer text-xs font-medium text-neutral-700 truncate">
                    {a.previousRole}
                  </p>
                  <p className="font-switzer text-xs text-neutral-500 truncate">
                    {a.previousCompany}
                  </p>
                  {a.previousSalary && (
                    <p className="font-switzer text-xs text-neutral-400 mt-0.5">
                      {a.previousSalary}
                    </p>
                  )}
                </div>

                <svg
                  className="w-4 h-4 flex-shrink-0 text-electric-blue"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>

                <div className="flex-1 bg-green-50 border border-green-100 rounded-lg px-3 py-2 min-w-0">
                  <p className="font-switzer text-[10px] font-semibold uppercase tracking-widest text-green-500 mb-0.5">
                    After
                  </p>
                  <p className="font-switzer text-xs font-medium text-neutral-700 truncate">
                    {a.newRole}
                  </p>
                  <p className="font-switzer text-xs text-neutral-500 truncate">
                    {a.newCompany}
                  </p>
                  {a.newSalary && (
                    <p className="font-switzer text-xs font-semibold text-green-600 mt-0.5">
                      {a.newSalary}
                    </p>
                  )}
                </div>
              </div>

              {/* Quote */}
              {a.quote && (
                <blockquote className="border-l-2 border-electric-blue pl-3 mb-3">
                  <p className="font-switzer text-xs text-neutral-600 leading-relaxed italic">
                    &ldquo;{a.quote}&rdquo;
                  </p>
                </blockquote>
              )}

              {/* Links */}
              <div className="flex items-center gap-3">
                <a
                  href={a.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-switzer text-xs font-semibold text-electric-blue hover:underline underline-offset-2"
                >
                  Read story →
                </a>
                {a.videoUrl && (
                  <a
                    href={a.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-switzer text-xs font-semibold text-red-500 hover:underline underline-offset-2"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    </svg>
                    Watch
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="font-switzer text-[10px] text-neutral-300 mt-4 text-center">
        Source: scaler.com/review
      </p>
    </div>
  );
}
