import { useState, useCallback, useEffect } from "react";

export default function useStocks() {
  const [stocks, setStocks]         = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const res  = await fetch("/api/stocks");
      const data = await res.json();
      setStocks(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch {}
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const iv = setInterval(fetchAll, 60000);
    return () => clearInterval(iv);
  }, [fetchAll]);

  return { stocks, refreshing, lastUpdated, fetchAll };
}
