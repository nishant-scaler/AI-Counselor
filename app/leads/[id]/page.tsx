import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchLeads } from "@/lib/sheets";
import { pickRelevantAlumni } from "@/lib/alumni";
import IntentBadge from "@/components/IntentBadge";
import AIInsightsPanel from "@/components/AIInsightsPanel";
import AlumniPanel from "@/components/AlumniPanel";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const leads = await fetchLeads();
  const lead = leads.find((l) => l.id === id);

  if (!lead) {
    notFound();
  }

  const matchedAlumni = pickRelevantAlumni(lead);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-neutral-100 sticky top-0 bg-white z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 bg-neutral-900 rounded flex items-center justify-center flex-shrink-0">
            <span className="font-khand font-bold text-white text-xs leading-none">
              AC
            </span>
          </div>
          <span className="font-khand font-bold text-xl text-neutral-900 tracking-tight">
            AI Counselor
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Back navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-switzer text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-8"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-9 gap-6">
          {/* Left column: Lead info */}
          <div className="lg:col-span-2 space-y-5">
            {/* Lead card header */}
            <div className="border border-neutral-200 rounded-xl p-6">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0">
                  <span className="font-khand font-bold text-neutral-700 text-lg leading-none">
                    {lead.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                </div>
                <div>
                  <h1 className="font-khand font-bold text-2xl text-neutral-900 leading-tight">
                    {lead.name}
                  </h1>
                  <p className="font-switzer text-sm text-neutral-500 mt-0.5">
                    {lead.designation}
                  </p>
                </div>
              </div>

              <IntentBadge category={lead.intentCategory} />
            </div>

            {/* Contact info */}
            <div className="border border-neutral-200 rounded-xl p-5">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
                Contact
              </p>
              <ul className="space-y-3">
                <li>
                  <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                    Phone
                  </p>
                  <p className="font-switzer text-sm text-neutral-900 font-medium">
                    {lead.phone}
                  </p>
                </li>
                <li>
                  <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                    Email
                  </p>
                  <p className="font-switzer text-sm text-neutral-900 font-medium break-all">
                    {lead.email}
                  </p>
                </li>
                <li>
                  <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                    Location
                  </p>
                  <p className="font-switzer text-sm text-neutral-900 font-medium">
                    {lead.city}, {lead.country}
                  </p>
                </li>
              </ul>
            </div>

            {/* Professional info */}
            <div className="border border-neutral-200 rounded-xl p-5">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
                Professional
              </p>
              <ul className="space-y-3">
                <li>
                  <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                    Designation
                  </p>
                  <p className="font-switzer text-sm text-neutral-900 font-medium">
                    {lead.designation || "—"}
                  </p>
                </li>
                {lead.currentCompany && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Current Company
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.currentCompany}
                    </p>
                  </li>
                )}
                {lead.yoe && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Experience
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.yoe} years
                    </p>
                  </li>
                )}
                {lead.salary && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Salary / CTC
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.salary}
                    </p>
                  </li>
                )}
                {lead.education && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Education
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.education}
                    </p>
                  </li>
                )}
                {lead.skills && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Skills
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.skills}
                    </p>
                  </li>
                )}
                {lead.careerGoal && (
                  <li>
                    <p className="font-switzer text-xs text-neutral-400 mb-0.5">
                      Career Goal
                    </p>
                    <p className="font-switzer text-sm text-neutral-900 font-medium">
                      {lead.careerGoal}
                    </p>
                  </li>
                )}
              </ul>
            </div>

            {/* Intent signal */}
            <div className="border border-neutral-200 rounded-xl p-5">
              <p className="font-switzer text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                Intent Signal
              </p>

              {/* Score bar */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-electric-blue rounded-full transition-all"
                    style={{ width: `${lead.intentScore}%` }}
                  />
                </div>
                <span className="font-khand font-bold text-lg text-neutral-900 tabular-nums">
                  {lead.intentScore}
                </span>
              </div>

              <p className="font-switzer text-sm text-neutral-600 leading-relaxed">
                {lead.behavioralSummary}
              </p>
            </div>
          </div>

          {/* Middle column: AI Insights */}
          <div className="lg:col-span-4">
            <AIInsightsPanel lead={lead} />
          </div>

          {/* Right column: Matched Alumni */}
          <div className="lg:col-span-3">
            <AlumniPanel alumni={matchedAlumni} leadCompany={lead.currentCompany} />
          </div>
        </div>
      </main>
    </div>
  );
}
