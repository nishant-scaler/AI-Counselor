/**
 * Scaler Alumni Scraper
 * ---------------------
 * Scrapes https://www.scaler.com/review/?keywords=2_to_5_years_experience&advanced_keyword=experience,min=0,max=10
 * with infinite scroll support (2s wait per scroll).
 *
 * Outputs: scripts/alumni_raw.json
 *
 * Run: node scripts/scrape-alumni.mjs
 */

import puppeteer from "puppeteer";
import { writeFileSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TARGET_URL =
  "https://www.scaler.com/review/?keywords=2_to_5_years_experience&advanced_keyword=experience,min=0,max=10";

const SCROLL_WAIT_MS = 2000;
const MAX_STALL_COUNT = 4; // stop if height doesn't change N times in a row
const DEBUG_STOP_AFTER = 0; // set to 0 to do full scrape

// ─── Helpers ────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function scrape() {
  console.log("🚀 Launching browser…");
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.setUserAgent(
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );

  // ── Intercept XHR/fetch to capture testimonials API responses ───────────
  const apiData = [];
  const apiRequests = [];

  // Use response interception to capture actual JSON from the testimonials API
  page.on("response", async (response) => {
    const url = response.url();
    if (url.includes("testimonials") || url.includes("success-stories")) {
      try {
        const json = await response.json();
        apiData.push({ url, data: json });
        console.log(`  📡 Captured API response: ${url.substring(0, 80)}`);
      } catch {
        // Not JSON or already consumed
      }
    }
  });

  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const url = req.url();
    if (
      (url.includes("/api/") || url.includes("/success-stories") || url.includes("testimonials")) &&
      !url.includes("assets")
    ) {
      apiRequests.push(url);
    }
    req.continue();
  });

  console.log(`📄 Navigating to ${TARGET_URL}`);
  await page.goto(TARGET_URL, { waitUntil: "networkidle2", timeout: 60000 });

  // ── Infinite scroll ───────────────────────────────────────────────────────
  let prevHeight = 0;
  let stallCount = 0;
  let scrollCount = 0;

  console.log("🔄 Starting infinite scroll…");
  while (stallCount < MAX_STALL_COUNT) {
    const newHeight = await page.evaluate(() => document.body.scrollHeight);

    if (newHeight === prevHeight) {
      stallCount++;
      console.log(`  ↕ No new height (${stallCount}/${MAX_STALL_COUNT})`);
    } else {
      stallCount = 0;
      scrollCount++;
      prevHeight = newHeight;
      console.log(`  ↓ Scroll #${scrollCount} — height: ${newHeight}px`);
    }

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await sleep(SCROLL_WAIT_MS);

    if (DEBUG_STOP_AFTER > 0 && scrollCount >= DEBUG_STOP_AFTER) {
      console.log(`  🔍 DEBUG: stopping after ${scrollCount} scrolls`);
      break;
    }
  }

  console.log(`✅ Scroll complete after ${scrollCount} scrolls`);

  // ── Try to extract from captured API responses ────────────────────────────
  let apiAlumni = [];
  if (apiData.length > 0) {
    console.log(`\n📡 Processing ${apiData.length} captured API responses…`);

    // JSON:API format: response = { data: { data: [...], total_entries: N }, ... }
    // Each item: { id, type, attributes: { name, ... } }
    for (const { url, data } of apiData) {
      // Handle nested data.data (JSON:API)
      const rawItems =
        data?.data?.data ||   // JSON:API wrapper
        data?.data ||
        data?.success_stories ||
        data?.alumni ||
        data?.testimonials ||
        data?.results ||
        data?.items ||
        (Array.isArray(data) ? data : null);

      if (rawItems && Array.isArray(rawItems)) {
        console.log(`  ${url.substring(0, 60)}: ${rawItems.length} items`);
        for (const item of rawItems) {
          // Unwrap JSON:API attributes if present
          const entry = item?.attributes ? item.attributes : item;
          apiAlumni.push(entry);
        }
      }
    }
    console.log(`  Total API alumni pushed: ${apiAlumni.length}`);

    // Dedup by name (same person appears in multiple scroll loads)
    const seen = new Set();
    const deduped = apiAlumni.filter((a) => {
      const key = (a?.name || "").toLowerCase().trim();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    apiAlumni = deduped;
    console.log(`  After dedup: ${apiAlumni.length} unique alumni`);
  }

  // ── Extract JSON-LD Dataset ───────────────────────────────────────────────
  console.log("\n🔍 Extracting JSON-LD Dataset entries…");

  const jsonLdAlumni = await page.evaluate(() => {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]'
    );
    for (const script of scripts) {
      try {
        const data = JSON.parse(script.textContent || "");
        if (data["@type"] === "Dataset" && Array.isArray(data.itemListElement)) {
          return data.itemListElement;
        }
      } catch {
        /* ignore parse errors */
      }
    }
    return [];
  });

  console.log(`  JSON-LD Dataset entries: ${jsonLdAlumni.length}`);

  // ── Extract DOM cards (catches infinite-scroll-loaded entries) ────────────
  console.log("🔍 Extracting DOM cards…");

  const domAlumni = await page.evaluate(() => {
    const results = [];

    // Each alumni card has a profile image from the CDN
    // Pattern: d2beiqkhq929f0.cloudfront.net/.../success-story-image_id.png
    const profileImages = document.querySelectorAll(
      'img[src*="success-story-image_id"]'
    );

    for (const img of profileImages) {
      try {
        // Walk up to find a card-level container
        let card = img.parentElement;
        for (let i = 0; i < 8; i++) {
          if (!card) break;
          const text = (card.innerText || "").trim();
          if (
            text.includes("Salary Hike") ||
            text.includes("Pre Scaler") ||
            text.includes("View Profile")
          ) break;
          card = card.parentElement;
        }
        if (!card) continue;

        const cardText = (card.innerText || "").trim();

        // ── Name: extract from "Connect 1-1 with [Name]" pattern ─────────
        // This is the most reliable name source across all card types
        let name = "";
        const connectMatch = cardText.match(/Connect 1-1 with (.+?)(?:\n|$)/);
        if (connectMatch) name = connectMatch[1].trim();

        // ── Current Role: text after bag icon, before location ────────────
        let currentRole = "";
        const bagIcon = card.querySelector('img[src*="bagIcon"]');
        if (bagIcon) {
          // Get text nodes after bag icon
          let node = bagIcon.nextSibling;
          while (node) {
            const t = (node.textContent || "").trim();
            if (t && t.length > 1 && !t.includes(".svg")) {
              currentRole = t;
              break;
            }
            node = node.nextSibling;
          }
          if (!currentRole) {
            const nextEl = bagIcon.nextElementSibling;
            if (nextEl) currentRole = (nextEl.textContent || "").trim();
          }
        }

        // ── Location: text after location icon ────────────────────────────
        let location = "";
        const locIcon = card.querySelector('img[src*="location"]');
        if (locIcon) {
          let node = locIcon.nextSibling;
          while (node) {
            const t = (node.textContent || "").trim();
            if (t && t.length > 1) { location = t; break; }
            node = node.nextSibling;
          }
          if (!location) {
            const nextEl = locIcon.nextElementSibling;
            if (nextEl) location = (nextEl.textContent || "").trim();
          }
        }

        // ── Previous Company: text between "Pre Scaler" and arrow ─────────
        let prevCompany = "";
        const lines = cardText.split("\n").map(s => s.trim()).filter(Boolean);
        for (let i = 0; i < lines.length; i++) {
          if (lines[i] === "Pre Scaler" && i + 1 < lines.length) {
            prevCompany = lines[i + 1];
            break;
          }
        }

        // ── Salary Hike ───────────────────────────────────────────────────
        let salaryHike = "";
        const hikeMatch = cardText.match(/(\d+)%\s*Salary Hike/);
        if (hikeMatch) salaryHike = hikeMatch[1] + "%";
        else if (cardText.includes("Connect to know Salary Hike")) salaryHike = "undisclosed";

        // ── Profile URL ───────────────────────────────────────────────────
        let profileUrl = "";
        const links = card.querySelectorAll("a");
        for (const link of links) {
          const href = link.href || "";
          if (href.includes("/review/") && href !== window.location.href && href.length > window.location.href.length) {
            profileUrl = href;
            break;
          }
        }

        if (name) {
          results.push({
            name,
            currentRole: currentRole.trim(),
            location: location.trim(),
            previousCompany: prevCompany.trim(),
            salaryHike: salaryHike.trim(),
            profileUrl,
            profileImageUrl: img.src || "",
          });
        }
      } catch {
        // skip
      }
    }

    return results;
  });

  console.log(`  DOM card entries: ${domAlumni.length}`);

  // ── If API gave us data, map it directly and save ────────────────────────
  if (apiAlumni.length > 0) {
    console.log(`\n🎯 Using API data (${apiAlumni.length} entries)…`);

    // Map confirmed API fields (from debug run)
    const mapped = apiAlumni.map((item) => ({
      name: item.name || "",
      currentRole: item.role || "",
      previousRole: item.pre_scaler_role || "",
      location: item.city || "",
      previousCompany: item.pre_academy_company || "",
      previousCompanyType: item.pre_academy_segment || "",
      currentCompany: item.post_academy_company || "",
      currentCompanyType: item.post_academy_segment || "",
      salaryHike: item.growth != null ? `${item.growth}%` : "",
      program: item.program || item.program_label || "",
      college: item.college || "",
      linkedInUrl: item.linkedin || "",
      profileUrl: item.user_slug
        ? `https://www.scaler.com/success-stories/${item.user_slug}/`
        : "",
      profileImageUrl: item.image_url || "",
      yoe: item.experience != null ? String(item.experience) : "",
      videoUrl: item.video_blog || "",
      quote: item.content
        ? (item.content.split("\n").filter(Boolean)[0] || "").slice(0, 200)
        : "",
    }));

    const outPath = path.join(__dirname, "alumni_raw.json");
    writeFileSync(outPath, JSON.stringify(mapped, null, 2), "utf-8");
    console.log(`\n💾 Saved ${mapped.length} entries to ${outPath}`);
    await browser.close();
    console.log("\n✅ Done!");
    return;
  }

  // ── Fallback: merge JSON-LD + DOM ─────────────────────────────────────────
  // Prefer JSON-LD (richer: has college, program, linkedIn, company type)
  // Merge by name, adding DOM fields where JSON-LD is missing

  const jsonLdByName = new Map();
  for (const entry of jsonLdAlumni) {
    if (entry.name) jsonLdByName.set(entry.name.trim().toLowerCase(), entry);
  }

  const domByName = new Map();
  for (const entry of domAlumni) {
    if (entry.name) domByName.set(entry.name.trim().toLowerCase(), entry);
  }

  // Start with JSON-LD entries, enrich with DOM data
  const merged = [];
  const seenNames = new Set();

  for (const [nameLower, jsonEntry] of jsonLdByName) {
    const domEntry = domByName.get(nameLower) || {};
    const workplaces = jsonEntry.workplace || [];
    const prevWork = workplaces.find((w) => w.role === "Previous Employer") || {};
    const currWork = workplaces.find((w) => w.role === "Current Employer") || {};

    merged.push({
      name: jsonEntry.name || domEntry.name || "",
      currentRole: jsonEntry.position || domEntry.currentRole || "",
      location: domEntry.location || "",
      previousCompany: prevWork.name || domEntry.previousCompany || "",
      previousCompanyType: prevWork.description || "",
      currentCompany: currWork.name || "",
      currentCompanyType: currWork.description || "",
      salaryHike: domEntry.salaryHike || "",
      program: jsonEntry.education?.programName || "",
      college: jsonEntry.alumniOf?.name || "",
      linkedInUrl: jsonEntry.url || "",
      profileUrl: domEntry.profileUrl || (jsonEntry.item || ""),
      profileImageUrl: domEntry.profileImageUrl || jsonEntry.image || "",
    });
    seenNames.add(nameLower);
  }

  // Add DOM-only entries (scroll-loaded, not in JSON-LD)
  for (const [nameLower, domEntry] of domByName) {
    if (!seenNames.has(nameLower)) {
      merged.push({
        name: domEntry.name || "",
        currentRole: domEntry.currentRole || "",
        location: domEntry.location || "",
        previousCompany: domEntry.previousCompany || "",
        previousCompanyType: "",
        currentCompany: "",
        currentCompanyType: "",
        salaryHike: domEntry.salaryHike || "",
        program: "",
        college: "",
        linkedInUrl: "",
        profileUrl: domEntry.profileUrl || "",
        profileImageUrl: domEntry.profileImageUrl || "",
      });
    }
  }

  console.log(`\n📊 Total merged alumni: ${merged.length}`);

  // ── Save ─────────────────────────────────────────────────────────────────
  const outPath = path.join(__dirname, "alumni_raw.json");
  writeFileSync(outPath, JSON.stringify(merged, null, 2), "utf-8");
  console.log(`\n💾 Saved to ${outPath}`);

  // Print a sample
  if (merged.length > 0) {
    console.log("\n📋 Sample entry:");
    console.log(JSON.stringify(merged[0], null, 2));
  }

  await browser.close();
  console.log("\n✅ Done!");
}

scrape().catch((err) => {
  console.error("❌ Scrape failed:", err);
  process.exit(1);
});
