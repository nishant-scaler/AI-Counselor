export type IntentCategory = "High" | "Medium" | "Low";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  country: string;
  intentScore: number;
  intentCategory: IntentCategory;
  behavioralSummary: string;
  designation: string;
  salary: string;
  // Extended fields from form (optional — populated when available)
  yoe?: string;            // Years of Experience
  currentCompany?: string;
  careerGoal?: string;
  background?: string;
  skills?: string;
  education?: string;      // Bachelors / Masters combined
}

export interface AIInsights {
  recommendedProgram: {
    name: string;
    justification: string;
  };
  leadObjective: string;
  keyPoints: string[];
  objections: {
    objection: string;
    counter: string;
  }[];
}
