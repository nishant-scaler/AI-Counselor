import Link from "next/link";
import { Lead } from "@/types/lead";
import IntentBadge from "./IntentBadge";

interface LeadCardProps {
  lead: Lead;
}

export default function LeadCard({ lead }: LeadCardProps) {
  return (
    <Link href={`/leads/${lead.id}`} className="block group">
      <div className="bg-white border border-neutral-200 rounded-lg p-5 h-full transition-all duration-150 group-hover:border-electric-blue group-hover:shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-10 h-10 rounded bg-neutral-100 flex items-center justify-center flex-shrink-0">
            <span className="font-khand font-bold text-neutral-700 text-base leading-none">
              {lead.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-khand font-bold text-lg text-neutral-900 leading-tight truncate">
              {lead.name}
            </h3>
            <p className="font-switzer text-sm text-neutral-500 truncate mt-0.5">
              {lead.designation}
            </p>
          </div>
        </div>

        {/* Intent + Location */}
        <div className="flex items-center justify-between gap-2">
          <IntentBadge category={lead.intentCategory} size="sm" />
          <span className="font-switzer text-xs text-neutral-400 truncate">
            {lead.city}, {lead.country}
          </span>
        </div>
      </div>
    </Link>
  );
}
