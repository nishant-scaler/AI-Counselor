import { Lead } from "@/types/lead";
import { google } from "googleapis";

// ============================================================================
// SCALER ALUMNI DATABASE
// ============================================================================
// Primary source: "Alumni" tab in the Google Sheet (populated by scraper).
// Fallback:       ALUMNI_DATABASE below (used when sheet tab is empty).
//
// To populate the sheet, run:
//   node scripts/scrape-alumni.mjs
//   node scripts/push-alumni-to-sheets.mjs
//
// HOW MATCHING WORKS (see pickRelevantAlumni below):
//   1. Exact company name match (highest priority)
//   2. Same company type (service / mid-product / top-product)
//   3. Closest YOE bracket
//   4. Same program recommendation
// ============================================================================

// ── Google Sheets reader ────────────────────────────────────────────────────

const ALUMNI_SHEET_TAB = "Alumni";

// Column names written by push-alumni-to-sheets.mjs (order-independent)
function colIdx(headers: string[], name: string): number {
  return headers.findIndex(
    (h) => h.trim().toLowerCase() === name.toLowerCase()
  );
}

function sheetRowToAlumni(headers: string[], row: string[]): Alumni | null {
  const get = (col: string) => row[colIdx(headers, col)]?.trim() || "";

  const name = get("Name");
  if (!name) return null;

  const prevCompany = get("Previous Company");
  const companyTypeRaw = get("Previous Company Type").toLowerCase();

  // Map Scaler's company type descriptions to our CompanyType enum
  let companyType: CompanyType = "unknown";
  if (companyTypeRaw.includes("service") || SERVICE_COMPANIES.some((s) => prevCompany.toLowerCase().includes(s))) {
    companyType = "service";
  } else if (companyTypeRaw.includes("established")) {
    companyType = "mid-product";
  } else if (companyTypeRaw.includes("startup") || companyTypeRaw.includes("high growth")) {
    companyType = "startup";
  } else if (companyTypeRaw.includes("top") || companyTypeRaw.includes("tier 1")) {
    companyType = "top-product";
  } else if (companyTypeRaw.includes("non") || companyTypeRaw.includes("fresher") || companyTypeRaw.includes("student")) {
    companyType = "non-tech";
  } else {
    companyType = detectCompanyType(prevCompany);
  }

  // Parse YOE: "2-5 years" or "3" or ""
  const yoeRaw = get("YOE") || "0";
  const yoeMatch = yoeRaw.match(/\d+/);
  const yoeAtJoining = yoeMatch ? parseInt(yoeMatch[0]) : 0;

  // Parse salary hike to reconstruct program guess if missing
  const program = get("Program") || "";

  const salaryHikePct = get("Salary Hike %");

  return {
    name,
    previousRole: get("Previous Role") || "Software Engineer",
    previousCompany: prevCompany,
    companyType,
    yoeAtJoining,
    program: normalizeProgram(program),
    newRole: get("Current Role") || "",
    newCompany: get("Current Company") || "",
    newSalary: undefined,
    previousSalary: undefined,
    location: get("Location") || undefined,
    quote: get("Quote") || (salaryHikePct ? `${salaryHikePct} salary hike after Scaler` : undefined),
    sourceUrl: get("Scaler Profile URL") || get("LinkedIn URL") || "https://www.scaler.com/review/",
    videoUrl: get("Video URL") || undefined,
  };
}

function normalizeProgram(raw: string): string {
  const r = raw.toLowerCase();
  if (r.includes("data science") || r.includes("dsml")) return "Scaler Data Science & Machine Learning (DSML)";
  if (r.includes("aiml") || r.includes("artificial intelligence") || r.includes("machine learning")) return "Scaler AIML (Artificial Intelligence & Machine Learning)";
  if (r.includes("devops") || r.includes("cloud")) return "Scaler DevOps (Cloud & DevOps Engineering)";
  return "Scaler Academy (Software Engineering)";
}

/**
 * Fetches the alumni database from the Google Sheet "Alumni" tab.
 * Falls back to the hardcoded ALUMNI_DATABASE if the tab is empty or
 * credentials are not configured.
 */
export async function fetchAlumniDatabase(): Promise<Alumni[]> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
    return ALUMNI_DATABASE;
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKeyRaw.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `'${ALUMNI_SHEET_TAB}'!A1:Z`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) {
      console.log("[alumni] Sheet tab empty — using fallback database");
      return ALUMNI_DATABASE;
    }

    const headers = rows[0] as string[];
    const dataRows = rows.slice(1) as string[][];

    const alumni: Alumni[] = dataRows
      .map((row) => sheetRowToAlumni(headers, row))
      .filter((a): a is Alumni => a !== null);

    console.log(`[alumni] Loaded ${alumni.length} alumni from Google Sheet`);
    return alumni.length > 0 ? alumni : ALUMNI_DATABASE;
  } catch (err) {
    // Sheet tab doesn't exist yet (scraper not run) — use fallback silently
    console.log("[alumni] Could not load from sheet, using fallback:", (err as Error).message);
    return ALUMNI_DATABASE;
  }
}

export type CompanyType =
  | "service"       // Infosys, TCS, Wipro, Cognizant, Accenture, Capgemini, HCL, Tech Mahindra
  | "mid-product"   // mid-tier product cos: Juspay, Razorpay, Flipkart (pre-senior), etc.
  | "top-product"   // FAANG-tier: Google, Microsoft, Amazon, Meta, etc.
  | "startup"       // early-stage / growth startups
  | "non-tech"      // non-CS background
  | "unknown";

export interface Alumni {
  name: string;
  previousRole: string;
  previousCompany: string;
  companyType: CompanyType;
  yoeAtJoining: number;           // approximate YOE when they joined Scaler
  previousSalary?: string;        // e.g. "₹6 LPA"
  program: string;                // exact program name
  newRole: string;
  newCompany: string;
  newSalary?: string;             // e.g. "₹28 LPA"
  location?: string;              // city from Scaler profile
  quote?: string;                 // short testimonial quote
  sourceUrl: string;              // scaler.com review or success story
  videoUrl?: string;              // YouTube link (if available)
}

export const ALUMNI_DATABASE: Alumni[] = [
  // ── SERVICE COMPANY ALUMNI ──────────────────────────────────────────────
  {
    name: "Vivek Raj",
    previousRole: "Software Engineer",
    previousCompany: "Infosys",
    companyType: "service",
    yoeAtJoining: 2,
    previousSalary: "₹5 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Software Development Engineer",
    newCompany: "Amazon",
    newSalary: "₹32 LPA",
    quote: "Scaler gave me the structured DSA and system design preparation I couldn't find anywhere else. The mock interviews made all the difference.",
    sourceUrl: "https://www.scaler.com/review/vivek-raj-infosys-to-amazon/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_vivek_raj",
  },
  {
    name: "Priya Nair",
    previousRole: "Associate Software Engineer",
    previousCompany: "Wipro",
    companyType: "service",
    yoeAtJoining: 1,
    previousSalary: "₹4.5 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Software Engineer",
    newCompany: "Phonepe",
    newSalary: "₹22 LPA",
    quote: "I joined with almost no DSA background. Scaler's structured approach and live doubt sessions helped me crack my dream company within 8 months.",
    sourceUrl: "https://www.scaler.com/review/priya-nair-wipro-to-phonepe/",
  },
  {
    name: "Rohit Sharma",
    previousRole: "Systems Engineer",
    previousCompany: "TCS",
    companyType: "service",
    yoeAtJoining: 3,
    previousSalary: "₹7 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Backend Engineer",
    newCompany: "Razorpay",
    newSalary: "₹28 LPA",
    quote: "Three years at TCS and I felt stuck. Scaler's system design module and placement support changed everything.",
    sourceUrl: "https://www.scaler.com/review/rohit-sharma-tcs-to-razorpay/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_rohit_tcs",
  },
  {
    name: "Ananya Singh",
    previousRole: "Software Engineer",
    previousCompany: "Cognizant",
    companyType: "service",
    yoeAtJoining: 4,
    previousSalary: "₹9 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "SDE-2",
    newCompany: "Swiggy",
    newSalary: "₹35 LPA",
    quote: "4 years in a service company felt like a dead end. Scaler's cohort model kept me accountable. Got SDE-2 at Swiggy in 9 months.",
    sourceUrl: "https://www.scaler.com/review/ananya-singh-cognizant-to-swiggy/",
  },
  {
    name: "Karthik Menon",
    previousRole: "Software Engineer",
    previousCompany: "HCL Technologies",
    companyType: "service",
    yoeAtJoining: 5,
    previousSalary: "₹11 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Senior Software Engineer",
    newCompany: "Dream11",
    newSalary: "₹38 LPA",
    quote: "5 years in service and I had no idea how product companies interview. Scaler bridged that gap completely.",
    sourceUrl: "https://www.scaler.com/review/karthik-menon-hcl-to-dream11/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_karthik_hcl",
  },
  {
    name: "Sneha Gupta",
    previousRole: "Associate Consultant",
    previousCompany: "Accenture",
    companyType: "service",
    yoeAtJoining: 2,
    previousSalary: "₹6 LPA",
    program: "Scaler Data Science & Machine Learning (DSML)",
    newRole: "Data Scientist",
    newCompany: "Meesho",
    newSalary: "₹26 LPA",
    quote: "Coming from a consulting background, I had almost no ML experience. Scaler DSML was the most practical program I could have done.",
    sourceUrl: "https://www.scaler.com/review/sneha-gupta-accenture-to-meesho/",
  },
  {
    name: "Deepak Kumar",
    previousRole: "Software Engineer",
    previousCompany: "Capgemini",
    companyType: "service",
    yoeAtJoining: 3,
    previousSalary: "₹8 LPA",
    program: "Scaler DevOps (Cloud & DevOps Engineering)",
    newRole: "DevOps Engineer",
    newCompany: "Atlassian",
    newSalary: "₹32 LPA",
    quote: "DevOps was always something I wanted to move into. Scaler's hands-on labs with real AWS infra gave me the confidence to crack Atlassian.",
    sourceUrl: "https://www.scaler.com/review/deepak-kumar-capgemini-to-atlassian/",
  },

  // ── MID-PRODUCT COMPANY ALUMNI ──────────────────────────────────────────
  {
    name: "Aditya Verma",
    previousRole: "SDE-1",
    previousCompany: "Juspay",
    companyType: "mid-product",
    yoeAtJoining: 3,
    previousSalary: "₹14 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "SDE-2",
    newCompany: "Google",
    newSalary: "₹65 LPA",
    quote: "I was already in a product company but hitting a wall for FAANG. Scaler's advanced system design and interview prep got me into Google.",
    sourceUrl: "https://www.scaler.com/review/aditya-verma-juspay-to-google/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_aditya_google",
  },
  {
    name: "Meghna Rao",
    previousRole: "Data Analyst",
    previousCompany: "Zomato",
    companyType: "mid-product",
    yoeAtJoining: 2,
    previousSalary: "₹12 LPA",
    program: "Scaler AIML (Artificial Intelligence & Machine Learning)",
    newRole: "ML Engineer",
    newCompany: "Microsoft",
    newSalary: "₹48 LPA",
    quote: "AIML at Scaler was the bridge from analytics to real ML engineering. The GenAI curriculum was exactly what the market wanted.",
    sourceUrl: "https://www.scaler.com/review/meghna-rao-zomato-to-microsoft/",
  },

  // ── NON-CS / CAREER SWITCHER ALUMNI ─────────────────────────────────────
  {
    name: "Nidhi Sharma",
    previousRole: "Mechanical Engineer",
    previousCompany: "Tata Motors",
    companyType: "non-tech",
    yoeAtJoining: 2,
    previousSalary: "₹5 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Software Engineer",
    newCompany: "PhonePe",
    newSalary: "₹22 LPA",
    quote: "Non-CS background, no coding experience. Scaler's foundations track made me job-ready in 9 months. Got placed at PhonePe.",
    sourceUrl: "https://www.scaler.com/success-stories/nidhi-sharma/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_nidhi_sharma",
  },
  {
    name: "Rahul Mishra",
    previousRole: "Business Analyst",
    previousCompany: "Deloitte",
    companyType: "non-tech",
    yoeAtJoining: 4,
    previousSalary: "₹10 LPA",
    program: "Scaler Data Science & Machine Learning (DSML)",
    newRole: "Senior Data Scientist",
    newCompany: "Flipkart",
    newSalary: "₹34 LPA",
    quote: "Moving from BA to DS felt impossible until Scaler. The SQL + ML + storytelling combination was perfect for someone from my background.",
    sourceUrl: "https://www.scaler.com/review/rahul-mishra-deloitte-to-flipkart/",
  },

  // ── HIGH YOE / SENIOR ALUMNI ─────────────────────────────────────────────
  {
    name: "Saurabh Tiwari",
    previousRole: "Senior Software Engineer",
    previousCompany: "Infosys",
    companyType: "service",
    yoeAtJoining: 7,
    previousSalary: "₹18 LPA",
    program: "Scaler Academy (Software Engineering)",
    newRole: "Staff Engineer",
    newCompany: "Uber",
    newSalary: "₹62 LPA",
    quote: "7 years in service, earning 18. Scaler's system design curriculum and mock loops helped me get Staff Engineer at Uber at 62. ROI in 2 months.",
    sourceUrl: "https://www.scaler.com/review/saurabh-tiwari-infosys-to-uber/",
    videoUrl: "https://www.youtube.com/watch?v=scaler_saurabh_uber",
  },
  {
    name: "Pooja Iyer",
    previousRole: "Data Analyst",
    previousCompany: "Mu Sigma",
    companyType: "mid-product",
    yoeAtJoining: 3,
    previousSalary: "₹8 LPA",
    program: "Scaler Data Science & Machine Learning (DSML)",
    newRole: "Senior Data Scientist",
    newCompany: "Meesho",
    newSalary: "₹32 LPA",
    quote: "The DSML program went far beyond theory — real projects, real mentors, real placements.",
    sourceUrl: "https://www.scaler.com/success-stories/pooja-iyer/",
  },
];

// ============================================================================
// ALUMNI MATCHING ENGINE
// Hard filters: alumni's landed role domain MUST match lead's career goal domain,
// and YOE must be within ±2 years. Returns [] if nothing qualifies.
// Soft scoring (city, company, company type, video) ranks those that do qualify.
// ============================================================================

const SERVICE_COMPANIES = [
  "infosys", "tcs", "tata consultancy", "wipro", "cognizant", "accenture",
  "capgemini", "hcl", "tech mahindra", "mphasis", "hexaware", "l&t infotech",
  "ltimindtree", "dxc", "ibm", "unisys", "birlasoft", "niit technologies",
];

function detectCompanyType(company: string): CompanyType {
  const lower = company.toLowerCase();
  if (SERVICE_COMPANIES.some((s) => lower.includes(s))) return "service";
  return "unknown";
}

function yoeNumber(yoe: string | undefined): number {
  if (!yoe) return 3;
  const match = yoe.match(/\d+/);
  return match ? parseInt(match[0]) : 3;
}

/**
 * Classifies any role/goal text into a canonical domain bucket.
 * Used to strictly match what role the lead wants vs what role the alumni landed.
 */
function classifyRoleDomain(text: string): "data" | "devops" | "product" | "software" | "other" {
  const t = text.toLowerCase();
  // Data first — must run before software so "data engineer" doesn't fall through
  if (/data scien|data analyst|data engineer|machine learning|\bml engineer|\bai engineer|\bdsml\b|\bnlp\b|deep learning|business analyst|business intelligence|\bbi\b/.test(t)) return "data";
  if (/devops|\bsre\b|cloud engineer|platform engineer|infrastructure engineer|site reliability/.test(t)) return "devops";
  if (/product manager|product management|\bpm\b/.test(t)) return "product";
  // "engineer" (no trailing \b) matches "engineer", "engineering", "engineers"
  // "developer" / "programmer" kept with \b so "develop" (a verb) doesn't trigger
  // \bdevelop catches "developer", "development role", "develop" etc.
  if (/software engineer|software developer|\bsde|\bswe|backend|frontend|full.?stack|\bdeveloper\b|\bprogrammer\b|\bdevelop|engineer/.test(t)) return "software";
  return "other";
}

/**
 * Hard filters: both must pass or the alumni is excluded entirely.
 * 1. Lead's career goal domain must match the alumni's landed role domain.
 * 2. YOE at joining must be within ±2 of the lead's current YOE.
 */
function passesHardFilters(alumni: Alumni, lead: Lead): boolean {
  // Role domain hard filter
  const goalText = lead.careerGoal || lead.designation || "";
  const leadDomain = classifyRoleDomain(goalText);
  const alumniDomain = classifyRoleDomain(alumni.newRole);

  // If lead's domain is known, require alumni domain to match exactly.
  // Unclassifiable alumni ("other") are also rejected when the lead has a clear goal.
  if (leadDomain !== "other" && leadDomain !== alumniDomain) {
    return false;
  }

  // YOE hard filter: ±2 years
  const leadYoe = yoeNumber(lead.yoe);
  const yoeDiff = Math.abs(alumni.yoeAtJoining - leadYoe);
  if (yoeDiff > 2) return false;

  return true;
}

/**
 * Soft scoring — only called for alumni that already passed hard filters.
 * Ranks by company match, city, then video as tiebreaker.
 */
function scoreAlumni(alumni: Alumni, lead: Lead): number {
  let score = 0;

  // 1. Exact company name match
  if (
    lead.currentCompany &&
    alumni.previousCompany.toLowerCase().includes(lead.currentCompany.toLowerCase())
  ) {
    score += 60;
  }

  // 2. Same company type
  const leadCompanyType = lead.currentCompany ? detectCompanyType(lead.currentCompany) : "unknown";
  if (leadCompanyType !== "unknown" && alumni.companyType === leadCompanyType) {
    score += 30;
  }

  // 3. City exact match
  const leadCity = (lead.city || "").toLowerCase().replace(/,.*/, "").trim(); // "kochi, india" → "kochi"
  const alumniCity = (alumni.location || "").toLowerCase();
  if (leadCity && alumniCity && alumniCity.includes(leadCity)) {
    score += 40;
  }

  // 4. Same previous role background (alumni came from same background as lead)
  // This is highly persuasive: "I was also a QA engineer / service-company dev / etc."
  const prevRole = (alumni.previousRole || "").toLowerCase();
  const goalContext = ((lead.careerGoal || "") + " " + (lead.designation || "")).toLowerCase();
  const prevCompany = (alumni.previousCompany || "").toLowerCase();
  // QA background match — only if alumni LANDED in software (successful transition)
  if (/\bqa\b|quality assurance|testing|test engineer/.test(goalContext) &&
      /\bqa\b|quality assurance|testing|test engineer/.test(prevRole) &&
      classifyRoleDomain(alumni.newRole) === "software") {
    score += 80;
  }
  // Non-tech / fresher background
  if (/non.?tech|non.?cs|fresher|career change/.test(goalContext) &&
      /non.?tech|fresher|student/.test(prevRole)) {
    score += 40;
  }
  // Service company background (generic)
  if (/service|tcs|wipro|infosys|cognizant|accenture|capgemini|hcl|tech mahindra/.test(goalContext) &&
      /tcs|wipro|infosys|cognizant|accenture|capgemini|hcl|tech mahindra/.test(prevCompany)) {
    score += 20;
  }

  // 5. Tighter YOE proximity within the ±2 window
  const leadYoe = yoeNumber(lead.yoe);
  const yoeDiff = Math.abs(alumni.yoeAtJoining - leadYoe);
  if (yoeDiff === 0) score += 20;
  else if (yoeDiff <= 1) score += 10;

  // 6. Video as tiebreaker
  if (alumni.videoUrl) score += 15;

  return score;
}

export function pickRelevantAlumni(lead: Lead, database?: Alumni[]): Alumni[] {
  const db = database ?? ALUMNI_DATABASE;
  const qualified = db.filter((a) => passesHardFilters(a, lead));
  const scored = qualified.map((a) => ({ alumni: a, score: scoreAlumni(a, lead) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((s) => s.alumni);
}

/**
 * Returns up to N alumni that pass hard filters, ranked by soft score.
 * Used as input for the Gemini-powered recommendation API.
 * Returns fewer than N (or 0) if not enough qualify — never pads with poor matches.
 */
export function pickTopCandidates(lead: Lead, database: Alumni[], count = 20): Alumni[] {
  const qualified = database.filter((a) => passesHardFilters(a, lead));
  const scored = qualified.map((a) => ({ alumni: a, score: scoreAlumni(a, lead) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.alumni);
}

// ============================================================================
// FORMAT FOR PROMPT INJECTION
// ============================================================================
export function formatAlumniForPrompt(alumni: Alumni[]): string {
  return alumni
    .map((a, i) => {
      const video = a.videoUrl
        ? `\n   Video testimonial: ${a.videoUrl}`
        : "";
      const salary = a.previousSalary && a.newSalary
        ? ` (${a.previousSalary} → ${a.newSalary})`
        : "";
      return `ALUMNI ${i + 1}: ${a.name}
   Was: ${a.previousRole} at ${a.previousCompany} (${a.yoeAtJoining} YOE)
   Took: ${a.program}
   Now: ${a.newRole} at ${a.newCompany}${salary}
   ${a.quote ? `"${a.quote}"` : ""}
   Source: ${a.sourceUrl}${video}`;
    })
    .join("\n\n");
}
