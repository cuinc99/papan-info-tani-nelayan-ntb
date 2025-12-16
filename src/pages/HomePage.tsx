import { Link } from 'react-router-dom';
import { Header, BottomNav } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight, Wheat, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommodityCardProps {
  to: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color?: 'green' | 'blue';
}

function CommodityCard({ to, icon, title, description, color = 'green' }: CommodityCardProps) {
  return (
    <Link to={to}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="flex items-center gap-4 p-4">
          <div className={cn(
            "w-14 h-14 rounded-xl flex items-center justify-center text-2xl",
            color === 'green' ? "bg-success-bg text-success" : "bg-secondary/10 text-secondary"
          )}>
            {icon}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}

export function HomePage() {
  return (
    <>
      <Header title="Papan Info Tani-Nelayan NTB" />
      
      <main className="app-main">
        <div className="app-container">
          {/* Hero */}
          <div className="text-center py-6">
            <h2 className="text-xl font-semibold mb-1">Selamat Datang! 👋</h2>
            <p className="text-muted-foreground">Pilih layanan yang Anda butuhkan</p>
          </div>

          {/* Commodity Cards */}
          <div className="space-y-4">
            <CommodityCard
              to="/jagung"
              icon={<Wheat className="h-7 w-7" />}
              title="Status Antrean Jagung"
              description="Cek keramaian gudang secara real-time"
              color="green"
            />
            <CommodityCard
              to="/es-balok"
              icon={<Snowflake className="h-7 w-7" />}
              title="Stok Es Balok"
              description="Pantau ketersediaan es di pelabuhan"
              color="blue"
            />
          </div>

          {/* Tip Box */}
          <Card className="mt-6 border-l-4 border-l-warning bg-warning-bg/50">
            <CardContent className="flex gap-3 p-4">
              <span className="text-xl">💡</span>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Tips:</strong> Gunakan kalkulator untuk menghitung harga wajar jagung Anda berdasarkan HPP!
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNav />
    </>
  );
}
