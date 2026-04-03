import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ error: "Endpoint disabled" }, { status: 404 });
}

  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
    return NextResponse.json({ error: "Missing env" }, { status: 500 });
  }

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
    range: `'Alumni'!A1:Z`,
  });

  const rows = response.data.values || [];
  if (rows.length < 2) return NextResponse.json({ headers: [], sample: [] });

  const headers = rows[0] as string[];
  const sample = rows.slice(1, 6) as string[][];

  return NextResponse.json({
    headers,
    totalRows: rows.length - 1,
    sample: sample.map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = row[i] || ""; });
      return obj;
    }),
  });
}
