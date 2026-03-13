export const CATEGORIES = [
  "All","AI Infrastructure","AI Applications","AI Fintech",
  "AI Data","AI Health","AI Chips","AI Mobility"
];

export const ALL_CATEGORIES = [
  "AI Infrastructure","AI Applications","AI Fintech",
  "AI Data","AI Health","AI Chips","AI Mobility"
];

export const CAP_RANGES = [
  { label:"All Caps",     min:0,  max:Infinity },
  { label:"$2B – $5B",   min:2,  max:5        },
  { label:"$5B – $10B",  min:5,  max:10       },
  { label:"$10B – $15B", min:10, max:15       },
];

export const SIGNAL_META = {
  volume_spike:   { icon:"⚡", color:"#ffd166", label:"Volume Spike"   },
  news_momentum:  { icon:"📰", color:"#00b4d8", label:"News Momentum"  },
  insider_buying: { icon:"🐋", color:"#a29bfe", label:"Insider Buying" },
};
