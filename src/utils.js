export const fmtB     = n => n ? `$${n.toFixed(1)}B` : "—";
export const fmtRev   = n => !n ? "—" : n >= 1000 ? `$${(n/1000).toFixed(1)}B` : `$${n}M`;
export const fmtPrice = n => n ? `$${n.toFixed(2)}` : "—";
export const fmtVol   = n => !n ? "—" : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : `${(n/1e3).toFixed(0)}K`;
