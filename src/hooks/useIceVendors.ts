import { useState, useEffect, useCallback } from 'react';
import { getIceVendors, updateIceVendorStatus, type IceVendor } from '../api/client';

interface UseIceVendorsOptions {
  portId?: string;
  autoFetch?: boolean;
}

interface UseIceVendorsReturn {
  vendors: IceVendor[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateStatus: (id: string, status: string, restockTime?: string) => Promise<boolean>;
}

export function useIceVendors(options: UseIceVendorsOptions = {}): UseIceVendorsReturn {
  const { portId, autoFetch = true } = options;
  const [vendors, setVendors] = useState<IceVendor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getIceVendors(portId);
      if (response.success) {
        setVendors(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vendors');
    } finally {
      setLoading(false);
    }
  }, [portId]);

  const updateStatus = useCallback(async (
    id: string, 
    status: string, 
    restockTime?: string
  ): Promise<boolean> => {
    try {
      const response = await updateIceVendorStatus(id, { status, restockTime });
      if (response.success) {
        // Update local state
        setVendors(prev => 
          prev.map(v => v.id === id ? response.data : v)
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
      fetchVendors();
    }
  }, [autoFetch, fetchVendors]);

  return {
    vendors,
    loading,
    error,
    refetch: fetchVendors,
    updateStatus,
  };
}
