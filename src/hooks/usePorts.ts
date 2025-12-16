import { useState, useEffect, useCallback } from 'react';
import { getPorts, type Port } from '../api/client';

interface UsePortsReturn {
  ports: Port[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePorts(): UsePortsReturn {
  const [ports, setPorts] = useState<Port[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPorts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getPorts();
      if (response.success) {
        setPorts(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch ports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPorts();
  }, [fetchPorts]);

  return {
    ports,
    loading,
    error,
    refetch: fetchPorts,
  };
}
