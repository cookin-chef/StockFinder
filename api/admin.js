// Vercel Serverless Function — Admin CRUD for stocks.json
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

function getJsonPath() {
  const candidates = [
    path.join(process.cwd(), "stocks.json"),
    path.join(__dirname, "../stocks.json"),
    path.join(__dirname, "../../stocks.json"),
  ];
  for (const p of candidates) {
    try { if (fs.existsSync(p)) return p; } catch {}
  }
  // Default to cwd if none found yet (for writes)
  return path.join(process.cwd(), "stocks.json");
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    try {
      const data = fs.readFileSync(getJsonPath(), "utf-8");
      return res.status(200).json(JSON.parse(data));
    } catch (err) {
      return res.status(500).json({ error: "Could not read stocks.json", detail: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const stocks = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!Array.isArray(stocks)) return res.status(400).json({ error: "Expected array" });
      fs.writeFileSync(getJsonPath(), JSON.stringify(stocks, null, 2));
      return res.status(200).json({ success: true, count: stocks.length });
    } catch (err) {
      return res.status(500).json({ error: "Could not write stocks.json", detail: err.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
