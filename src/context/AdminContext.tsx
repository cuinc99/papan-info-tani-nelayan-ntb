import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { login as apiLogin, logout as apiLogout, getCurrentAdmin, clearToken } from '../api/client';

interface AdminInfo {
  id: string;
  username: string;
  role: string;
}

interface AdminContextType {
  isAuthenticated: boolean;
  admin: AdminInfo | null;
  loading: boolean;
  error: string | null;
  login: (pin: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | null>(null);

const TOKEN_KEY = 'admin_token';

function getInitialAuth(): boolean {
  if (typeof window !== 'undefined') {
    return !!sessionStorage.getItem(TOKEN_KEY);
  }
  return false;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuth);
  const [admin, setAdmin] = useState<AdminInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    if (!sessionStorage.getItem(TOKEN_KEY)) {
      setIsAuthenticated(false);
      setAdmin(null);
      return;
    }

    try {
      const response = await getCurrentAdmin();
      if (response.success) {
        setAdmin(response.data);
        setIsAuthenticated(true);
      }
    } catch {
      // Token invalid or expired
      clearToken();
      setIsAuthenticated(false);
      setAdmin(null);
    }
  }, []);

  const login = useCallback(async (pin: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiLogin(pin);
      if (response.success) {
        setIsAuthenticated(true);
        setAdmin(response.data.admin);
        return true;
      }
      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await apiLogout();
    } catch {
      // Ignore errors, just clear local state
    } finally {
      clearToken();
      setIsAuthenticated(false);
      setAdmin(null);
      setLoading(false);
    }
  }, []);

  return (
    <AdminContext.Provider value={{ 
      isAuthenticated, 
      admin, 
      loading, 
      error, 
      login, 
      logout, 
      checkAuth 
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
}
