import { useState, useEffect, useCallback } from 'react';
import { getWarehouses, updateWarehouseStatus, type Warehouse } from '../api/client';

interface UseWarehousesOptions {
  locationId?: string;
  autoFetch?: boolean;
}

interface UseWarehousesReturn {
  warehouses: Warehouse[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateStatus: (id: string, status: string, waitTime?: string, capacity?: string) => Promise<boolean>;
}

export function useWarehouses(options: UseWarehousesOptions = {}): UseWarehousesReturn {
  const { locationId, autoFetch = true } = options;
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWarehouses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getWarehouses(locationId);
      if (response.success) {
        setWarehouses(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch warehouses');
    } finally {
      setLoading(false);
    }
  }, [locationId]);

  const updateStatus = useCallback(async (
    id: string, 
    status: string, 
    waitTime?: string, 
    capacity?: string
  ): Promise<boolean> => {
    try {
      const response = await updateWarehouseStatus(id, { status, waitTime, capacity });
      if (response.success) {
        // Update local state
        setWarehouses(prev => 
          prev.map(wh => wh.id === id ? response.data : wh)
        );
        return true;
      }
      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
      return false;
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchWarehouses();
    }
  }, [autoFetch, fetchWarehouses]);

  return {
    warehouses,
    loading,
    error,
    refetch: fetchWarehouses,
    updateStatus,
  };
}
