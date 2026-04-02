import { Lead } from "@/types/lead";
import { SCALER_CONTEXT } from "@/lib/scaler-context";
import { pickRelevantAlumni, formatAlumniForPrompt, fetchAlumniDatabase } from "@/lib/alumni";

// ============================================================================
// PROGRAMS — Must match exactly what's in lib/scaler-context.ts
// Add or rename programs here and in scaler-context.ts together.
// ============================================================================
export const PROGRAMS = [
  "Scaler Academy (Software Engineering)",
  "Scaler Data Science & Machine Learning (DSML)",
  "Scaler AIML (Artificial Intelligence & Machine Learning)",
  "Scaler DevOps (Cloud & DevOps Engineering)",
];

// ============================================================================
// GEMINI MODEL SETTINGS
// temperature: 0.0 = deterministic/safe  |  1.0 = creative/varied
// maxOutputTokens: capped at 1024 to control cost (~₹0.02 per generation)
//   At this setting: ₹100 covers ~5,000 pitch generations.
// ============================================================================
export const MODEL_CONFIG = {
  model: "gemini-2.5-flash",
  temperature: 0.3,
  maxOutputTokens: 4096,
};

// ============================================================================
// PROMPT BUILDER
//
// This is the main thing to edit when you want to change how pitches are
// generated. The function receives the full lead object — use any field.
//
// Available lead fields:
//   lead.name, lead.email, lead.phone
//   lead.city, lead.country
//   lead.designation, lead.currentCompany, lead.yoe
//   lead.salary
//   lead.intentCategory ("High" | "Medium" | "Low"), lead.intentScore (0–100)
//   lead.behavioralSummary   ← from "Actions Done" column in sheet
//   lead.careerGoal          ← from "Career Goal" column
//   lead.background          ← from "Background" column
//   lead.skills              ← from "Skills" column
//   lead.education           ← Bachelor's + Master's combined
//
// The AI must return a JSON object matching the AIInsights type in types/lead.ts
// ============================================================================
export async function buildPrompt(lead: Lead): Promise<string> {
  const programList = PROGRAMS.map((p) => `- ${p}`).join("\n");
  const alumniDatabase = await fetchAlumniDatabase();
  const matchedAlumni = pickRelevantAlumni(lead, alumniDatabase);
  const alumniSection = formatAlumniForPrompt(matchedAlumni);

  return `You are an expert Scaler Academy sales counsellor. Your job is to craft a highly personalized, conversion-focused pitch for the lead below using your deep knowledge of Scaler's programs, placement outcomes, and student success stories.

---
${SCALER_CONTEXT}
---

## MATCHED ALUMNI (most relevant to this lead — use these for social proof)
${alumniSection}
---

LEAD PROFILE:
- Name: ${lead.name}
- Current Designation: ${lead.designation}${lead.currentCompany ? ` at ${lead.currentCompany}` : ""}
- Annual Salary: ${lead.salary || "Not provided"}
- Years of Experience: ${lead.yoe || "Not specified"}
- Location: ${lead.city}, ${lead.country}
- Intent Level: ${lead.intentCategory} (Score: ${lead.intentScore}/100)
- Behavioral Signals: ${lead.behavioralSummary}${lead.careerGoal ? `\n- Stated Career Goal: ${lead.careerGoal}` : ""}${lead.background ? `\n- Background: ${lead.background}` : ""}${lead.skills ? `\n- Skills: ${lead.skills}` : ""}${lead.education ? `\n- Education: ${lead.education}` : ""}

AVAILABLE PROGRAMS (pick the single best fit):
${programList}

INSTRUCTIONS:
- Use the Scaler context above to make every word specific to this lead.
- Reference real placement numbers and student stories where relevant.
- Do NOT be generic. Every sentence should feel written for this specific person.

---

OBJECTION GENERATION FRAMEWORK:
Derive the 3 objections from this lead's actual profile — NOT generic ones. Use this logic:

1. CAREER STAGE (YOE: ${lead.yoe || "unknown"})
   - YOE < 2 → confusion, direction, fundamentals gap
   - YOE 2–5 → growth stagnation, stuck at current company
   - YOE 5+ → ROI relevance, "do I still need this?", leadership transition

2. FINANCIAL (Salary: ${lead.salary || "unknown"})
   - < ₹10 LPA → affordability concern
   - ₹10–25 LPA → ROI vs risk tradeoff
   - ₹25+ LPA → opportunity cost, time vs return

3. INTENT LEVEL (${lead.intentCategory})
   - High → timing hesitation, final push resistance
   - Medium → skepticism, "let me compare alternatives"
   - Low → lack of urgency, "maybe later"

4. BACKGROUND
   - Non-CS background → self-doubt ("can I compete?")
   - Weak skills → fear of difficulty
   - Strong skills → "do I really need this?"

Each objection MUST:
- Sound like a real sentence this lead would say out loud
- Include at least one of: their role, salary range, or YOE
- NOT be generic (e.g. "too expensive" is only valid if salary < ₹15 LPA)

Each counter MUST:
- Directly address the specific objection — no tangents
- Use at least one of: Scaler program structure, placement data, EMI/ISA terms, a student story from similar background
- Feel like a natural continuation of a real sales conversation

---

Return a valid JSON object with exactly this structure:
{
  "recommendedProgram": {
    "name": "exact program name from the list above",
    "justification": "2-3 sentences on why this program fits — cite curriculum, outcomes, or relevant data"
  },
  "leadObjective": "3-part structured statement: (1) current situation + pain point, (2) specific outcome they want, (3) what is blocking them. Format: '[Name] is a [role] at [company type] earning [salary]. They want to [specific goal] but are blocked by [specific gap].'",
  "keyPoints": [
    "Hook: Acknowledge their role, company type (service vs product), and salary. Make them feel seen in one sentence.",
    "Ceiling: Name the exact career ceiling they'll hit staying on their current path — be specific to their YOE and designation.",
    "Fit + Schedule: Why this program solves their gap. Mention 3 days/week classes (Mon-Wed-Fri or Tue-Thu-Sat, 7–10 AM or 9 PM–12 AM batch).",
    "Proof + ROI: Cite the single most relevant alumni from the MATCHED ALUMNI section above (include the source link and video link if available). Calculate their expected post-Scaler salary in ₹ from their current figure."
  ],
  "objections": [
    {
      "objection": "First objection derived from career stage — sounds like a real sentence ${lead.designation}${lead.yoe ? ` with ${lead.yoe} YOE` : ""} would say",
      "counter": "Counter using Scaler-specific facts directly addressing this specific concern"
    },
    {
      "objection": "Second objection derived from financial situation — specific to ${lead.salary || "their salary"}",
      "counter": "Counter using EMI/ISA, ROI calculation, or placement data relevant to this financial concern"
    },
    {
      "objection": "Third objection derived from intent level (${lead.intentCategory}) or background — sounds like a real sentence they'd say",
      "counter": "Counter using a MATCHED ALUMNI story (with source/video link) and/or a program-specific feature that removes this hesitation"
    }
  ]
}

CRITICAL OUTPUT REQUIREMENTS:
- Output MUST be valid JSON
- Do NOT include markdown (no \`\`\`json)
- Do NOT include any text before or after the JSON
- Do NOT include trailing commas
- Ensure all keys and strings are properly quoted
- Response must be directly parsable using JSON.parse()
- If unsure, still return best-effort valid JSON

Return ONLY the JSON object.`;
}
