import { NextResponse } from "next/server";
import { fetchLeads } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const leads = await fetchLeads();
    return NextResponse.json(leads);
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json(
      { error: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}
