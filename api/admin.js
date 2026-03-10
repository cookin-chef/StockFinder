// Vercel Serverless Function — Admin CRUD for stocks.json
// GET  /api/admin        → returns current stocks list
// POST /api/admin        → saves updated stocks list
import fs from "fs";
import path from "path";

const jsonPath = () => path.join(process.cwd(), "stocks.json");

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    try {
      const data = fs.readFileSync(jsonPath(), "utf-8");
      return res.status(200).json(JSON.parse(data));
    } catch (err) {
      return res.status(500).json({ error: "Could not read stocks.json" });
    }
  }

  if (req.method === "POST") {
    try {
      const stocks = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!Array.isArray(stocks)) return res.status(400).json({ error: "Expected array" });
      fs.writeFileSync(jsonPath(), JSON.stringify(stocks, null, 2));
      return res.status(200).json({ success: true, count: stocks.length });
    } catch (err) {
      return res.status(500).json({ error: "Could not write stocks.json", detail: err.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
