import { useState } from 'react';
import { Header, BottomNav } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { calculateCornPrice, formatRupiah, formatNumber } from '../utils';
import { usePrices } from '../hooks';
import type { CalculationResult } from '../types';
import { Calculator, Share2, RotateCcw } from 'lucide-react';

export function KalkulatorPage() {
  const { prices, loading } = usePrices();
  const [weight, setWeight] = useState('');
  const [moisture, setMoisture] = useState('');
  const [result, setResult] = useState<CalculationResult | null>(null);

  const hpp = prices?.hpp || 5000;

  const handleCalculate = () => {
    const weightNum = parseFloat(weight);
    const moistureNum = parseFloat(moisture);

    if (isNaN(weightNum) || isNaN(moistureNum)) {
      alert('Mohon isi berat dan kadar air dengan benar');
      return;
    }

    if (moistureNum < 0 || moistureNum > 100) {
      alert('Kadar air harus antara 0% - 100%');
      return;
    }

    if (weightNum <= 0) {
      alert('Berat harus lebih dari 0');
      return;
    }

    const calc = calculateCornPrice(weightNum, moistureNum, hpp);
    setResult(calc);
  };

  const handleShare = () => {
    if (!result) return;
    
    const text = `🌽 Perhitungan Harga Jagung

Berat Basah: ${formatNumber(result.inputWeight)} kg
Kadar Air: ${result.inputMoisture}%

📊 HASIL:
Berat Setara KA 15%: ${formatNumber(result.dryWeight)} kg
Nilai HPP: ${formatRupiah(result.estimatedPrice)}

---
Dihitung via Papan Info Tani-Nelayan NTB`;

    if (navigator.share) {
      navigator.share({ text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Hasil disalin ke clipboard!');
    }
  };

  const handleReset = () => {
    setWeight('');
    setMoisture('');
    setResult(null);
  };

  if (loading) {
    return (
      <>
        <Header title="Kalkulator Harga Jagung" showBack />
        <main className="app-main">
          <div className="app-container space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </main>
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <Header title="Kalkulator Harga Jagung" showBack />
      
      <main className="app-main">
        <div className="app-container space-y-4">
          {/* Tip Box */}
          <Card className="border-l-4 border-l-warning bg-warning-bg/50">
            <CardContent className="flex gap-3 p-4">
              <span className="text-xl">💡</span>
              <p className="text-sm text-muted-foreground">
                Hitung harga wajar jagung Anda berdasarkan HPP Pemerintah (Rp {formatNumber(hpp)}/kg untuk kadar air 15%).
              </p>
            </CardContent>
          </Card>

          {/* Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Berat Jagung Basah (kg)</label>
              <Input
                type="number"
                placeholder="Contoh: 1000"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                inputMode="decimal"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Kadar Air Saat Ini (%)</label>
              <Input
                type="number"
                placeholder="Contoh: 30"
                value={moisture}
                onChange={(e) => setMoisture(e.target.value)}
                inputMode="decimal"
              />
            </div>

            <Button size="full" onClick={handleCalculate} className="gap-2">
              <Calculator className="h-5 w-5" />
              HITUNG SEKARANG
            </Button>
          </div>

          {/* Result */}
          {result && (
            <Card className="bg-gradient-to-br from-primary to-primary/80 text-white">
              <CardContent className="p-5 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  📊 HASIL PERHITUNGAN
                </h3>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm opacity-80">Berat Setara KA 15%</p>
                    <p className="text-2xl font-bold">{formatNumber(result.dryWeight)} kg</p>
                  </div>

                  <div>
                    <p className="text-sm opacity-80">Nilai HPP ({formatRupiah(hpp)}/kg)</p>
                    <p className="text-2xl font-bold">{formatRupiah(result.estimatedPrice)}</p>
                  </div>
                </div>

                <div className="bg-white/15 rounded-lg p-3 flex items-start gap-2">
                  <span>⚠️</span>
                  <p className="text-sm">
                    Jika ditawar di bawah {formatRupiah(result.estimatedPrice)}, Anda mungkin dirugikan!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={handleReset} className="bg-white text-primary hover:bg-white/90 gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Ulang
                  </Button>
                  <Button variant="whatsapp" onClick={handleShare} className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Bagikan
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <BottomNav />
    </>
  );
}
