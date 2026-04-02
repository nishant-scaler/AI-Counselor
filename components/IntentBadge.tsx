import { Lead } from "@/types/lead";

interface IntentBadgeProps {
  category: Lead["intentCategory"];
  size?: "sm" | "md";
}

const styles = {
  High: "bg-green-500 text-white",
  Medium: "bg-amber-400 text-amber-900",
  Low: "bg-red-500 text-white",
};

export default function IntentBadge({
  category,
  size = "md",
}: IntentBadgeProps) {
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs";

  return (
    <span
      className={`inline-block font-switzer font-semibold uppercase tracking-widest rounded ${padding} ${styles[category]}`}
    >
      {category} Intent
    </span>
  );
}
