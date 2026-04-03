import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Lead } from "@/types/lead";
import { fetchAlumniDatabase, pickTopCandidates, Alumni } from "@/lib/alumni";
import { MODEL_CONFIG } from "@/lib/prompt";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key not configured." }, { status: 500 });
    }

    const lead: Lead = await request.json();
    if (!lead?.name || !lead?.designation) {
      return NextResponse.json({ error: "Invalid lead data." }, { status: 400 });
    }

    // Step 1: Load DB and apply hard filters (role domain + YOE ±2)
    // pickTopCandidates returns 0 if nothing qualifies — we never fall back to poor matches
    const db = await fetchAlumniDatabase();
    const candidates = pickTopCandidates(lead, db, 20);

    if (candidates.length === 0) {
      return NextResponse.json({ alumni: [], reason: "No alumni matched the role domain and YOE criteria." });
    }

    // Step 2: Gemini picks the best 3 (or fewer) from the pre-qualified pool
    const candidateLines = candidates.map((a, i) => {
      const yoe = a.yoeAtJoining > 0 ? `${a.yoeAtJoining}y exp` : "unknown exp";
      return `${i + 1}. ${a.name} | ${yoe} | ${a.location || "?"} | Was: ${a.previousRole} at ${a.previousCompany} | Now: ${a.newRole} at ${a.newCompany} | Video: ${a.videoUrl ? "YES" : "no"}`;
    }).join("\n");

    const pick = Math.min(3, candidates.length);

    const prompt = `You are a sales assistant for Scaler Academy.

LEAD PROFILE:
- Designation: ${lead.designation}
- Company: ${lead.currentCompany || "unknown"}
- City: ${lead.city || "unknown"}
- Experience: ${lead.yoe || "unknown"} years
- Career Goal: ${lead.careerGoal || "not specified"}

QUALIFIED ALUMNI (already filtered: landed role matches lead's goal, YOE within ±2):
${candidateLines}

TASK: Pick the ${pick} most persuasive alumni to show this lead.
Priority order (strict):
1. Same previous background as lead's current situation — if the lead is transitioning FROM a role (e.g., QA, testing, non-tech, data analyst), prefer alumni who ALSO came FROM that same role type. This is the strongest "I was exactly like you" proof.
2. Same company as the lead (proves they understand the lead's exact company culture)
3. Same city as the lead
4. Same company type (e.g. both from a service company like TCS/Wipro/Infosys)
5. Prefer "Video: YES" as tiebreaker between otherwise equal candidates

Return ONLY a JSON array of exactly ${pick} names from the list above. Example: ["Name A", "Name B"]`;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: MODEL_CONFIG.model,
      generationConfig: { temperature: 0.1, maxOutputTokens: 200 },
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    let pickedNames: string[] = [];
    try {
      const start = rawText.indexOf("[");
      const end = rawText.lastIndexOf("]");
      if (start !== -1 && end !== -1) {
        pickedNames = JSON.parse(rawText.slice(start, end + 1));
      }
    } catch {
      console.error("[recommend-alumni] Gemini parse error, raw:", rawText);
    }

    const byName = new Map(candidates.map((a) => [a.name.toLowerCase(), a]));
    let finalAlumni: Alumni[] = pickedNames
      .map((n) => byName.get(n.toLowerCase()))
      .filter((a): a is Alumni => !!a);

    // If Gemini hallucinated names, fall back to the top pre-ranked candidates
    if (finalAlumni.length === 0) {
      finalAlumni = candidates.slice(0, pick);
    }

    return NextResponse.json({ alumni: finalAlumni });
  } catch (err) {
    console.error("[recommend-alumni] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to recommend alumni." },
      { status: 500 }
    );
  }
}
