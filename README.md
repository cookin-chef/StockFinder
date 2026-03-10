# StockFinder

AI sector stock screener with live Massive.com data + admin panel.

## File Structure (all in root)
- `App.jsx`       — React app (screener + admin panel)
- `main.jsx`      — React entry
- `index.html`    — HTML shell
- `stocks.json`   — Your editable stock list
- `api/stocks.js` — Serverless: fetches live data (key hidden here)
- `api/admin.js`  — Serverless: CRUD for stocks.json
- `vite.config.js`, `package.json`, `vercel.json`

## Deploy
1. Upload all files to GitHub (keep api/ folder)
2. Import repo in Vercel
3. Add env var: POLYGON_API_KEY = your Massive.com key
4. Deploy

## Admin Panel
Visit /admin to add/remove stocks and adjust hype scores.
