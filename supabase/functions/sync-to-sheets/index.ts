// Edge Function: Sync Inventory & Transactions to Google Sheets via Pica Passthrough

type Env = {
  PICA_SECRET_KEY: string;
  PICA_GOOGLE_SHEETS_CONNECTION_KEY: string;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST,OPTIONS"
    }
  });
}

function getEnv(): Env {
  const PICA_SECRET_KEY = Deno.env.get("PICA_SECRET_KEY");
  const PICA_GOOGLE_SHEETS_CONNECTION_KEY = Deno.env.get("PICA_GOOGLE_SHEETS_CONNECTION_KEY");
  if (!PICA_SECRET_KEY) throw new Error("Missing env PICA_SECRET_KEY");
  if (!PICA_GOOGLE_SHEETS_CONNECTION_KEY) throw new Error("Missing env PICA_GOOGLE_SHEETS_CONNECTION_KEY");
  return { PICA_SECRET_KEY, PICA_GOOGLE_SHEETS_CONNECTION_KEY };
}

async function appendRowToSheet(params: {
  spreadsheetId: string;
  sheetName: string;
  rowValues: Array<string | number | boolean | null>;
}) {
  const { PICA_SECRET_KEY, PICA_GOOGLE_SHEETS_CONNECTION_KEY } = getEnv();

  const actionId = "conn_mod_def::GEoTH1zhltM::PoacHqOaRPqwdc1fIj9oKg";

  // IMPORTANT: URL must end with :append
  const range = `${params.sheetName}:append`;

  const url = `https://api.picaos.com/v1/passthrough/spreadsheets/${encodeURIComponent(
    params.spreadsheetId
  )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;

  const body = {
    values: [params.rowValues],
    majorDimension: "ROWS"
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "x-pica-secret": PICA_SECRET_KEY,
      "x-pica-connection-key": PICA_GOOGLE_SHEETS_CONNECTION_KEY,
      "x-pica-action-id": actionId,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    throw new Error(`Google Sheets append failed: ${res.status} ${JSON.stringify(data)}`);
  }

  return data;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json({ ok: true }, 200);
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

  const url = new URL(req.url);

  try {
    const payload = await req.json();

    if (url.pathname.endsWith("/inventory/add-product")) {
      const spreadsheetId: string = payload.spreadsheetId;
      const sheetName: string = payload.sheetName ?? "Products";
      const p = payload.product ?? {};

      // Map product -> row (matching header: createdAt | productId | name | sku | category | price | cost | stock | unit | notes)
      const createdAt = new Date().toISOString();
      const row = [
        createdAt,
        String(p.productId ?? ""),
        String(p.name ?? ""),
        String(p.sku ?? ""),
        String(p.category ?? ""),
        Number(p.price ?? 0),
        Number(p.cost ?? 0),
        Number(p.stock ?? 0),
        String(p.unit ?? ""),
        String(p.notes ?? "")
      ];

      const gs = await appendRowToSheet({ spreadsheetId, sheetName, rowValues: row });

      return json({
        ok: true,
        googleSheets: {
          spreadsheetId: gs.spreadsheetId,
          updatedRange: gs.updates?.updatedRange,
          updatedRows: gs.updates?.updatedRows,
          updatedColumns: gs.updates?.updatedColumns,
          updatedCells: gs.updates?.updatedCells
        }
      });
    }

    if (url.pathname.endsWith("/transaction/complete")) {
      const spreadsheetId: string = payload.spreadsheetId;
      const sheetName: string = payload.sheetName ?? "Transactions";
      const t = payload.transaction ?? {};

      // Map transaction -> row (matching header: createdAt | transactionId | cashier | customer | subtotal | discount | tax | total | paymentMethod | itemsJson)
      const createdAt = new Date().toISOString();
      const itemsJson = JSON.stringify(t.items ?? []);

      const row = [
        createdAt,
        String(t.transactionId ?? ""),
        String(t.cashier ?? ""),
        String(t.customer ?? ""),
        Number(t.subtotal ?? 0),
        Number(t.discount ?? 0),
        Number(t.tax ?? 0),
        Number(t.total ?? 0),
        String(t.paymentMethod ?? ""),
        itemsJson
      ];

      const gs = await appendRowToSheet({ spreadsheetId, sheetName, rowValues: row });

      return json({
        ok: true,
        googleSheets: {
          spreadsheetId: gs.spreadsheetId,
          updatedRange: gs.updates?.updatedRange,
          updatedRows: gs.updates?.updatedRows,
          updatedColumns: gs.updates?.updatedColumns,
          updatedCells: gs.updates?.updatedCells
        }
      });
    }

    return json({ ok: false, error: "Not found" }, 404);
  } catch (err: any) {
    return json({ ok: false, error: err?.message ?? "Unknown error" }, 500);
  }
});
