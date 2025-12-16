import { useState, useEffect, useCallback } from 'react';
import { getPrices, type PriceInfo } from '../api/client';

interface UsePricesReturn {
  prices: PriceInfo | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePrices(): UsePricesReturn {
  const [prices, setPrices] = useState<PriceInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getPrices();
      if (response.success) {
        setPrices(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch prices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  return {
    prices,
    loading,
    error,
    refetch: fetchPrices,
  };
}
