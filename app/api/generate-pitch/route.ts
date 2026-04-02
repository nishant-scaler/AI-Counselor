import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Lead, AIInsights } from "@/types/lead";
import { buildPrompt, MODEL_CONFIG } from "@/lib/prompt";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const lead: Lead = await request.json();

    if (!lead || !lead.name || !lead.designation) {
      return NextResponse.json(
        { error: "Invalid lead data provided." },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey, { apiVersion: "v1beta" });
    const model = genAI.getGenerativeModel({
      model: MODEL_CONFIG.model,
      generationConfig: {
        temperature: MODEL_CONFIG.temperature,
        maxOutputTokens: MODEL_CONFIG.maxOutputTokens,
      },
    });

    const prompt = buildPrompt(lead);
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    console.log("[gemini] raw response (first 300 chars):", rawText.slice(0, 300));

    let insights: AIInsights;
    try {
      // Step 1: Strip markdown fences if present
      let cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      // Step 2: Extract the JSON block (handles thinking-token preamble)
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end !== -1 && end > start) {
        cleaned = cleaned.slice(start, end + 1);
      }

      // Step 3: Parse
      insights = JSON.parse(cleaned);
    } catch {
      // Step 4: Fallback — return structured error instead of crashing
      console.error("[gemini] full response:", rawText);
      return NextResponse.json(
        { error: "AI response parsing failed", raw: rawText },
        { status: 500 }
      );
    }

    // Validate structure
    if (
      !insights.recommendedProgram ||
      !insights.leadObjective ||
      !Array.isArray(insights.keyPoints) ||
      !Array.isArray(insights.objections)
    ) {
      throw new Error("Incomplete AI response structure");
    }

    return NextResponse.json(insights);
  } catch (error) {
    console.error("Error generating AI pitch:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate insights. Please try again.",
      },
      { status: 500 }
    );
  }
}
