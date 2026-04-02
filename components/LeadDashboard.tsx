"use client";

import { useState, useMemo } from "react";
import { Lead } from "@/types/lead";
import LeadCard from "./LeadCard";

interface LeadDashboardProps {
  leads: Lead[];
}

export default function LeadDashboard({ leads }: LeadDashboardProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "High" | "Medium" | "Low">(
    "All"
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return leads.filter((lead) => {
      const matchesQuery =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.designation.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q);

      const matchesFilter =
        filter === "All" || lead.intentCategory === filter;

      return matchesQuery && matchesFilter;
    });
  }, [leads, query, filter]);

  const counts = useMemo(
    () => ({
      All: leads.length,
      High: leads.filter((l) => l.intentCategory === "High").length,
      Medium: leads.filter((l) => l.intentCategory === "Medium").length,
      Low: leads.filter((l) => l.intentCategory === "Low").length,
    }),
    [leads]
  );

  return (
    <section>
      {/* Search + Filters */}
      <div className="mb-8 space-y-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, designation, city…"
          className="w-full font-switzer text-sm border border-neutral-300 rounded-lg px-4 py-3 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-electric-blue transition-colors"
        />

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {(["All", "High", "Medium", "Low"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`font-switzer text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded transition-colors ${
                filter === f
                  ? "bg-neutral-900 text-white"
                  : "bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-400"
              }`}
            >
              {f}
              <span className="ml-1.5 opacity-60">({counts[f]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="font-switzer text-xs text-neutral-400 uppercase tracking-wider mb-4">
        {filtered.length} lead{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="font-switzer text-neutral-400 text-sm">
            No leads found matching your search.
          </p>
        </div>
      )}
    </section>
  );
}
