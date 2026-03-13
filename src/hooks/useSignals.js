import { useState, useCallback, useEffect } from "react";

export default function useSignals() {
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/signals");
      const json = await res.json();
      setData(json);
      setLastUpdated(new Date());
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); const iv = setInterval(load, 2 * 60 * 60 * 1000); return () => clearInterval(iv); }, [load]);

  return { data, loading, lastUpdated, load };
}
