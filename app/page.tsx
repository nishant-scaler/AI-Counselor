import { fetchLeads } from "@/lib/sheets";
import LeadDashboard from "@/components/LeadDashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await fetchLeads();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-neutral-100 sticky top-0 bg-white z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 bg-neutral-900 rounded flex items-center justify-center flex-shrink-0">
            <span className="font-khand font-bold text-white text-xs leading-none">
              AC
            </span>
          </div>
          <span className="font-khand font-bold text-xl text-neutral-900 tracking-tight">
            AI Counselor
          </span>
          <div className="ml-auto">
            <span className="font-switzer text-xs text-neutral-400">
              {leads.length} leads loaded
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="font-khand font-bold text-4xl text-neutral-900 mb-1">
            Lead Dashboard
          </h1>
          <p className="font-switzer text-sm text-neutral-500">
            Browse your leads, check intent signals, and generate AI-powered
            pitches.
          </p>
        </div>

        {/* Dashboard (search + grid) */}
        <LeadDashboard leads={leads} />
      </main>
    </div>
  );
}
