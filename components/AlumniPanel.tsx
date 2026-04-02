import { Alumni } from "@/lib/alumni";

interface AlumniPanelProps {
  alumni: Alumni[];
  leadCompany?: string;
}

export default function AlumniPanel({ alumni, leadCompany }: AlumniPanelProps) {
  return (
    <div className="border border-neutral-200 rounded-xl p-6 h-full">
      <div className="mb-5">
        <h2 className="font-khand font-bold text-2xl text-neutral-900">
          Matched Alumni
        </h2>
        <p className="font-switzer text-sm text-neutral-500 mt-0.5">
          {leadCompany
            ? `Similar to leads from ${leadCompany}`
            : "Most relevant success stories"}
        </p>
      </div>

      {alumni.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-lg py-10 flex flex-col items-center justify-center gap-2">
          <p className="font-switzer text-sm text-neutral-400 text-center">
            No closely matched alumni found.
          </p>
        </div>
      ) : (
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
