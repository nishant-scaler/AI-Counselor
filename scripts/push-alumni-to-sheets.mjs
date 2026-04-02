/**
 * Push Scraped Alumni to Google Sheets
 * -------------------------------------
 * Reads scripts/alumni_raw.json and writes it to a new "Alumni" tab
 * in the existing spreadsheet (same service account as the leads sheet).
 *
 * Run: node scripts/push-alumni-to-sheets.mjs
 *
 * The tab will have these columns:
 *   Name | Current Role | Location | Previous Company | Previous Company Type |
 *   Current Company | Current Company Type | Salary Hike % | Program |
 *   College | LinkedIn URL | Scaler Profile URL
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { createRequire } from "module";
import { readFile as fsReadFile } from "fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Load .env.local manually (Next.js doesn't load it for plain node scripts)
async function loadEnv() {
  try {
    const envPath = path.join(__dirname, "../.env.local");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
    console.log("✅ Loaded .env.local");
  } catch (err) {
    console.warn("⚠️  Could not load .env.local:", err.message);
  }
}

const SHEET_NAME = "Alumni";

const COLUMNS = [
  "Name",
  "Current Role",
  "Previous Role",
  "Location",
  "Previous Company",
  "Previous Company Type",
  "Current Company",
  "Current Company Type",
  "Salary Hike %",
  "YOE",
  "Program",
  "College",
  "LinkedIn URL",
  "Scaler Profile URL",
  "Video URL",
  "Quote",
];

function entryToRow(entry) {
  return [
    entry.name || "",
    entry.currentRole || "",
    entry.previousRole || "",
    entry.location || "",
    entry.previousCompany || "",
    entry.previousCompanyType || "",
    entry.currentCompany || "",
    entry.currentCompanyType || "",
    entry.salaryHike || "",
    entry.yoe || "0",
    entry.program || "",
    entry.college || "",
    entry.linkedInUrl || "",
    entry.profileUrl || "",
    entry.videoUrl || "",
    entry.quote || "",
  ];
}

async function pushToSheets() {
  await loadEnv();

  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
    console.error("❌ Missing environment variables. Check .env.local");
    process.exit(1);
  }

  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");

  // Dynamic import for googleapis (ESM-safe)
  const { google } = await import("googleapis");

  const auth = new google.auth.GoogleAuth({
    credentials: { client_email: clientEmail, private_key: privateKey },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  // ── Load the raw alumni JSON ──────────────────────────────────────────────
  const rawPath = path.join(__dirname, "alumni_raw.json");
  let alumni;
  try {
    alumni = JSON.parse(readFileSync(rawPath, "utf-8"));
  } catch {
    console.error(`❌ Could not read ${rawPath} — run the scraper first`);
    process.exit(1);
  }

  console.log(`📊 Loaded ${alumni.length} alumni entries`);

  // ── Ensure the "Alumni" tab exists ───────────────────────────────────────
  console.log(`🔍 Checking for "${SHEET_NAME}" tab…`);
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const existingSheets = spreadsheet.data.sheets || [];
  const tabExists = existingSheets.some(
    (s) => s.properties?.title === SHEET_NAME
  );

  if (!tabExists) {
    console.log(`  ➕ Creating "${SHEET_NAME}" tab…`);
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: { title: SHEET_NAME },
            },
          },
        ],
      },
    });
    console.log(`  ✅ Tab created`);
  } else {
    console.log(`  ✅ Tab already exists — will overwrite data`);
    // Clear existing content
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range: `${SHEET_NAME}!A:Z`,
    });
    console.log(`  🧹 Cleared existing data`);
  }

  // ── Write headers + rows ─────────────────────────────────────────────────
  const rows = [COLUMNS, ...alumni.map(entryToRow)];

  console.log(`✍️  Writing ${rows.length - 1} rows (+ header)…`);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SHEET_NAME}!A1`,
    valueInputOption: "RAW",
    requestBody: { values: rows },
  });

  console.log(`\n✅ Done! Alumni data written to tab "${SHEET_NAME}".`);
  console.log(`   Spreadsheet: https://docs.google.com/spreadsheets/d/${spreadsheetId}`);
}

pushToSheets().catch((err) => {
  console.error("❌ Failed:", err.message || err);
  process.exit(1);
});
