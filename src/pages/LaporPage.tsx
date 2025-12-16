import { useState } from 'react';
import { Header, BottomNav } from '../components/common/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createReport, markReportSent } from '../api/client';
import { Wheat, Snowflake, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LaporPage() {
  const [reportType, setReportType] = useState<'gudang' | 'es'>('gudang');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!details.trim()) {
      alert('Mohon isi detail laporan');
      return;
    }

    if (details.trim().length < 10) {
      alert('Detail laporan minimal 10 karakter');
      return;
    }

    setLoading(true);
    
    try {
      const type = reportType === 'gudang' ? 'pertanian' : 'perikanan';
      
      const response = await createReport({
        type,
        message: details.trim(),
      });

      if (response.success) {
        window.open(response.data.whatsappUrl, '_blank');
        await markReportSent(response.data.id);
        
        setSuccess(true);
        setDetails('');
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Gagal mengirim laporan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header title="Lapor Pak!" showBack />
      
      <main className="app-main">
        <div className="app-container space-y-4">
          {success && (
            <div className="app-toast">
              ✅ Laporan berhasil disimpan! WhatsApp akan terbuka...
            </div>
          )}

          {/* Tip Box */}
          <Card className="border-l-4 border-l-primary bg-success-bg/50 p-4">
            <div className="flex gap-3">
              <span className="text-xl">📢</span>
              <p className="text-sm text-muted-foreground">
                Laporkan masalah yang Anda temui di lapangan. Laporan akan disimpan dan dikirim ke Dinas terkait via WhatsApp.
              </p>
            </div>
          </Card>

          {/* Report Type Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Jenis Laporan</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                className={cn(
                  "p-4 rounded-xl border-2 text-center transition-all",
                  reportType === 'gudang' 
                    ? "border-primary bg-success-bg" 
                    : "border-border bg-card hover:border-muted-foreground"
                )}
                onClick={() => setReportType('gudang')}
                disabled={loading}
              >
                <Wheat className="h-8 w-8 mx-auto mb-2 text-success" />
                <span className="font-semibold">Gudang Jagung</span>
              </button>
              <button
                className={cn(
                  "p-4 rounded-xl border-2 text-center transition-all",
                  reportType === 'es' 
                    ? "border-primary bg-success-bg" 
                    : "border-border bg-card hover:border-muted-foreground"
                )}
                onClick={() => setReportType('es')}
                disabled={loading}
              >
                <Snowflake className="h-8 w-8 mx-auto mb-2 text-secondary" />
                <span className="font-semibold">Stok Es</span>
              </button>
            </div>
          </div>

          {/* Detail Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Detail Masalah</label>
            <Textarea
              rows={5}
              placeholder="Jelaskan masalah yang Anda temui...&#10;&#10;Contoh: Gudang X menolak membeli dengan harga HPP, atau Pabrik es Y menimbun stok."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Submit Button */}
          <Button 
            variant="whatsapp" 
            size="full"
            onClick={handleSubmit}
            disabled={loading}
            className="gap-2"
          >
            <Send className="h-5 w-5" />
            {loading ? 'Mengirim...' : 'Kirim Laporan via WhatsApp'}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Laporan akan dikirim ke {reportType === 'gudang' ? 'Dinas Pertanian' : 'Dinas Perikanan'} NTB
          </p>
        </div>
      </main>

      <BottomNav />
    </>
  );
}
