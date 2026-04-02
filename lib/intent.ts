import { IntentCategory } from "@/types/lead";

export function categorizeIntent(score: number): IntentCategory {
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

export function generateBehavioralSummary(score: number): string {
  if (score >= 85) {
    return "Visited pricing page 3+ times, attended a masterclass, downloaded brochure";
  }
  if (score >= 70) {
    return "Visited pricing page twice, attended a masterclass, downloaded brochure";
  }
  if (score >= 55) {
    return "Downloaded brochure, visited pricing page once";
  }
  if (score >= 40) {
    return "Downloaded brochure, viewed course overview";
  }
  if (score >= 20) {
    return "Viewed course overview page, minimal engagement";
  }
  return "Passive visitor, viewed homepage only";
}
