import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAdmin } from '../context/AdminContext';
import { Lock, Delete, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading, checkAuth } = useAdmin();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  // Check auth and redirect if already logged in
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleNumber = async (num: string) => {
    if (loading || pin.length >= 4) return;
    
    const newPin = pin + num;
    setPin(newPin);
    
    if (newPin.length === 4) {
      const success = await login(newPin);
      if (success) {
        navigate('/admin/dashboard');
      } else {
        setError(true);
        setTimeout(() => {
          setError(false);
          setPin('');
        }, 1500);
      }
    }
  };

  const handleDelete = () => {
    if (!loading) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleClear = () => {
    if (!loading) {
      setPin('');
    }
  };

  // Show loading or nothing while checking auth
  if (isAuthenticated) {
    return null;
  }

  return (
    <>
      <Header title="Admin Login" showBack />
      
      <main className="app-main">
        <div className="app-container flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
          <Card className="w-full max-w-[320px]">
            <CardContent className="p-6 space-y-6">
              {/* Icon */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Lock className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold">Masukkan PIN Admin</h2>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-danger-bg text-danger text-sm text-center py-2 px-4 rounded-lg">
                  PIN salah! Silakan coba lagi.
                </div>
              )}

              {/* PIN Display */}
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i} 
                    className={cn(
                      "w-4 h-4 rounded-full border-2 transition-all",
                      i < pin.length 
                        ? "bg-primary border-primary" 
                        : "border-border"
                    )}
                  />
                ))}
              </div>

              {/* Pin Pad */}
              <div className="grid grid-cols-3 gap-3">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <Button
                    key={num}
                    variant="outline"
                    className="h-14 text-xl font-medium"
                    onClick={() => handleNumber(num)}
                    disabled={loading}
                  >
                    {num}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  className="h-14"
                  onClick={handleClear}
                  disabled={loading}
                >
                  <RotateCcw className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  className="h-14 text-xl font-medium"
                  onClick={() => handleNumber('0')}
                  disabled={loading}
                >
                  0
                </Button>
                <Button
                  variant="outline"
                  className="h-14"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  <Delete className="h-5 w-5" />
                </Button>
              </div>

              {/* Hint */}
              <p className="text-center text-sm text-muted-foreground">
                PIN default: 1234
              </p>

              {loading && (
                <p className="text-center text-sm text-muted-foreground">
                  Memverifikasi...
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
