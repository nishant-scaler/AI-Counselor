import { google } from "googleapis";
import { Lead } from "@/types/lead";
import { categorizeIntent, generateBehavioralSummary } from "@/lib/intent";

// Sample leads used when Google Sheets credentials are not configured
const SAMPLE_LEADS: Lead[] = [
  {
    id: "1",
    name: "Priya Sharma",
    phone: "+91 98765 43210",
    email: "priya.sharma@example.com",
    city: "Bangalore",
    country: "India",
    intentScore: 82,
    intentCategory: "High",
    behavioralSummary:
      "Visited pricing page twice, attended a masterclass, downloaded brochure",
    designation: "Senior Software Engineer",
    salary: "18 LPA",
  },
  {
    id: "2",
    name: "Rahul Mehta",
    phone: "+91 87654 32109",
    email: "rahul.mehta@example.com",
    city: "Mumbai",
    country: "India",
    intentScore: 55,
    intentCategory: "Medium",
    behavioralSummary: "Downloaded brochure, visited pricing page once",
    designation: "Marketing Manager",
    salary: "12 LPA",
  },
  {
    id: "3",
    name: "Anjali Patel",
    phone: "+91 76543 21098",
    email: "anjali.patel@example.com",
    city: "Hyderabad",
    country: "India",
    intentScore: 28,
    intentCategory: "Low",
    behavioralSummary: "Viewed course overview page, minimal engagement",
    designation: "Business Analyst",
    salary: "8 LPA",
  },
  {
    id: "4",
    name: "Vikram Singh",
    phone: "+91 65432 10987",
    email: "vikram.singh@example.com",
    city: "Delhi",
    country: "India",
    intentScore: 91,
    intentCategory: "High",
    behavioralSummary:
      "Visited pricing page 3+ times, attended a masterclass, downloaded brochure",
    designation: "Product Manager",
    salary: "25 LPA",
  },
  {
    id: "5",
    name: "Deepika Nair",
    phone: "+91 54321 09876",
    email: "deepika.nair@example.com",
    city: "Chennai",
    country: "India",
    intentScore: 63,
    intentCategory: "Medium",
    behavioralSummary: "Downloaded brochure, visited pricing page once",
    designation: "Data Analyst",
    salary: "10 LPA",
  },
  {
    id: "6",
    name: "Arjun Reddy",
    phone: "+91 43210 98765",
    email: "arjun.reddy@example.com",
    city: "Pune",
    country: "India",
    intentScore: 44,
    intentCategory: "Medium",
    behavioralSummary: "Downloaded brochure, viewed course overview",
    designation: "Software Developer",
    salary: "14 LPA",
  },
  {
    id: "7",
    name: "Sneha Krishnan",
    phone: "+91 32109 87654",
    email: "sneha.krishnan@example.com",
    city: "Bangalore",
    country: "India",
    intentScore: 75,
    intentCategory: "High",
    behavioralSummary:
      "Visited pricing page twice, attended a masterclass, downloaded brochure",
    designation: "UX Designer",
    salary: "16 LPA",
  },
  {
    id: "8",
    name: "Karan Malhotra",
    phone: "+91 21098 76543",
    email: "karan.malhotra@example.com",
    city: "Gurgaon",
    country: "India",
    intentScore: 15,
    intentCategory: "Low",
    behavioralSummary: "Passive visitor, viewed homepage only",
    designation: "Finance Analyst",
    salary: "9 LPA",
  },
];

function isGoogleSheetsConfigured(): boolean {
  return !!(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}

// ---------------------------------------------------------------------------
// Header-driven column detection
// Reads the actual header row from the sheet and matches each field by keyword.
// This means column order in the form does not matter.
// ---------------------------------------------------------------------------
function findCol(headers: string[], ...keywords: string[]): number {
  const h = headers.map((v) => (v ?? "").toLowerCase().trim());
  for (const kw of keywords) {
    const idx = h.findIndex((v) => v.includes(kw.toLowerCase()));
    if (idx !== -1) return idx;
  }
  return -1;
}

async function fetchFromGoogleSheets(): Promise<Lead[]> {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  // Fetch all columns including header row
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range: "'Form responses'!A1:Z",
  });

  const allRows = response.data.values || [];
  if (allRows.length < 2) return [];

  const headers = allRows[0] as string[];
  const dataRows = allRows.slice(1);

  // Log headers once (visible in `npm run dev` terminal) so you can verify mapping
  console.log("[sheets] Detected headers:", headers);

  // Build column index map from actual header names
  const COL = {
    name:           findCol(headers, "name", "full name", "student name"),
    email:          findCol(headers, "email"),
    phone:          findCol(headers, "phone", "mobile", "contact"),
    city:           findCol(headers, "city"),
    country:        findCol(headers, "country"),
    designation:    findCol(headers, "designation", "role", "job title", "position", "current role"),
    salary:         findCol(headers, "salary", "ctc", "compensation", "package"),
    intentScore:    findCol(headers, "intent score", "score"),
    behavioral:     findCol(headers, "behavioral", "actions done", "actions", "activity", "activities", "signals", "brochure", "visited"),
    age:            findCol(headers, "age"),
    yoe:            findCol(headers, "yoe", "years of experience", "experience"),
    currentCompany: findCol(headers, "current company", "company", "employer"),
    careerGoal:     findCol(headers, "career goal", "goal"),
    background:     findCol(headers, "background"),
    skills:         findCol(headers, "skill"),
    bachelors:      findCol(headers, "bachelor"),
    masters:        findCol(headers, "master"),
  };

  console.log("[sheets] Column map:", COL);

  return dataRows
    .filter((row) => {
      // Skip rows where the primary identifier (email or name) is empty
      const identifier = COL.email !== -1 ? row[COL.email] : row[COL.name];
      return !!identifier;
    })
    .map((row, index) => {
      const raw = (i: number) => (i !== -1 ? (row[i] ?? "") : "");

      // Intent score: parse from dedicated column or default 0
      const intentScore = COL.intentScore !== -1
        ? (parseInt(raw(COL.intentScore)) || 0)
        : 0;

      // Behavioral summary: use sheet value if available, otherwise compute from score
      const sheetBehavioral = raw(COL.behavioral);
      const behavioralSummary = sheetBehavioral
        ? sheetBehavioral
        : generateBehavioralSummary(intentScore);

      // Education: combine bachelors + masters if available
      const bachelors = raw(COL.bachelors);
      const masters = raw(COL.masters);
      const education = [bachelors, masters].filter(Boolean).join(" | ") || undefined;

      return {
        id: String(index + 1),
        name:           raw(COL.name) || raw(COL.email),
        phone:          raw(COL.phone),
        email:          raw(COL.email),
        city:           raw(COL.city),
        country:        raw(COL.country),
        intentScore,
        intentCategory: categorizeIntent(intentScore),
        behavioralSummary,
        designation:    raw(COL.designation),
        salary:         raw(COL.salary),
        yoe:            raw(COL.yoe) || undefined,
        currentCompany: raw(COL.currentCompany) || undefined,
        careerGoal:     raw(COL.careerGoal) || undefined,
        background:     raw(COL.background) || undefined,
        skills:         raw(COL.skills) || undefined,
        education,
      };
    });
}

export async function fetchLeads(): Promise<Lead[]> {
  if (!isGoogleSheetsConfigured()) {
    // Return sample data for demo / local development
    return SAMPLE_LEADS;
  }

  return fetchFromGoogleSheets();
}
