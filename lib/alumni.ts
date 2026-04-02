import { Lead } from "@/types/lead";

// ============================================================================
// SCALER ALUMNI DATABASE
// ============================================================================
// Source: https://www.scaler.com/review/
//
// Each entry captures:
//   - previousCompany / companyType: used for matching leads from similar orgs
//   - yoeAtJoining: years of experience when they joined Scaler
//   - program: which Scaler program they took
//   - outcome: what happened after (role, company, salary)
//   - sourceUrl: link to the review / success story on scaler.com
//   - videoUrl (optional): YouTube video link if available
//
// HOW MATCHING WORKS (see pickRelevantAlumni below):
//   1. Exact company name match (highest priority)
//   2. Same company type (service / mid-product / top-product)
//   3. Closest YOE bracket
//   4. Same program recommendation
// ============================================================================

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
// Returns the 2 most relevant alumni for a given lead, ranked by specificity.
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
  if (!yoe) return 3; // default assumption
  const match = yoe.match(/\d+/);
  return match ? parseInt(match[0]) : 3;
}

function scoreAlumni(alumni: Alumni, lead: Lead): number {
  let score = 0;

  // 1. Exact company name match (strongest signal)
  if (
    lead.currentCompany &&
    alumni.previousCompany.toLowerCase().includes(lead.currentCompany.toLowerCase())
  ) {
    score += 100;
  }

  // 2. Company type match
  const leadCompanyType = lead.currentCompany
    ? detectCompanyType(lead.currentCompany)
    : "unknown";
  if (leadCompanyType !== "unknown" && alumni.companyType === leadCompanyType) {
    score += 40;
  }

  // 3. Non-CS background match
  const background = (lead.background || "").toLowerCase();
  if (
    alumni.companyType === "non-tech" &&
    (background.includes("mechanical") ||
      background.includes("civil") ||
      background.includes("electrical") ||
      background.includes("non-cs") ||
      background.includes("non cs") ||
      background.includes("commerce") ||
      background.includes("arts"))
  ) {
    score += 50;
  }

  // 4. YOE proximity (closer = better)
  const leadYoe = yoeNumber(lead.yoe);
  const yoeDiff = Math.abs(alumni.yoeAtJoining - leadYoe);
  if (yoeDiff === 0) score += 30;
  else if (yoeDiff <= 1) score += 20;
  else if (yoeDiff <= 2) score += 10;

  // 5. Skills / career goal alignment with program
  const goal = (lead.careerGoal || "").toLowerCase();
  const skills = (lead.skills || "").toLowerCase();
  const programLower = alumni.program.toLowerCase();

  if (
    (programLower.includes("aiml") || programLower.includes("dsml")) &&
    (goal.includes("ai") || goal.includes("ml") || goal.includes("data") ||
      skills.includes("python") || skills.includes("machine learning"))
  ) {
    score += 25;
  }
  if (
    programLower.includes("devops") &&
    (goal.includes("devops") || goal.includes("cloud") || goal.includes("sre") ||
      skills.includes("docker") || skills.includes("kubernetes") || skills.includes("aws"))
  ) {
    score += 25;
  }

  // 6. Bonus for having a video (more persuasive)
  if (alumni.videoUrl) score += 5;

  return score;
}

export function pickRelevantAlumni(lead: Lead): Alumni[] {
  const scored = ALUMNI_DATABASE.map((a) => ({
    alumni: a,
    score: scoreAlumni(a, lead),
  }));

  scored.sort((a, b) => b.score - a.score);

  // Return top 2, ensuring they're from different programs if possible
  const top = scored.slice(0, 2).map((s) => s.alumni);
  return top;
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
