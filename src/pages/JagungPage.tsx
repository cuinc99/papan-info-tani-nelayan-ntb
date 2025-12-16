import { useState, useMemo } from 'react';
import { Header, BottomNav } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocations, useWarehouses, usePrices } from '../hooks';
import { formatRupiah } from '../utils';
import { MapPin, Phone, Clock, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const statusConfig = {
  green: { label: 'Lancar', variant: 'success' as const, className: 'status-green' },
  yellow: { label: 'Ramai', variant: 'warning' as const, className: 'status-yellow' },
  red: { label: 'Penuh', variant: 'danger' as const, className: 'status-red' },
};

export function JagungPage() {
  const { locations, loading: locationsLoading } = useLocations();
  const { prices, loading: pricesLoading } = usePrices();
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [search, setSearch] = useState('');

  const effectiveLocation = selectedLocation || (locations.length > 0 ? locations[0].id : '');

  const { warehouses, loading: warehousesLoading } = useWarehouses({ 
    locationId: effectiveLocation,
    autoFetch: !!effectiveLocation 
  });

  const currentLocation = useMemo(() => locations.find(l => l.id === effectiveLocation), [locations, effectiveLocation]);

  const filteredWarehouses = useMemo(() => 
    warehouses.filter(w => 
      w.name.toLowerCase().includes(search.toLowerCase()) || 
      w.address.toLowerCase().includes(search.toLowerCase())
    ), [warehouses, search]
  );

  const loading = locationsLoading || pricesLoading;

  if (loading) {
    return (
      <>
        <Header title="Status Antrean Jagung" showBack />
        <main className="app-main"><div className="app-container space-y-4"><Skeleton className="h-11 w-full" /><Skeleton className="h-32 w-full" /></div></main>
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <Header title="Status Antrean Jagung" showBack />
      
      <main className="app-main">
        <div className="app-container space-y-4">
          {/* Location Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-1"><MapPin className="h-4 w-4" /> Pilih Lokasi</label>
            <Select value={effectiveLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger><SelectValue placeholder="Pilih lokasi..." /></SelectTrigger>
              <SelectContent>{locations.map(loc => <SelectItem key={loc.id} value={loc.id}>{loc.name}, {loc.district}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Cari gudang..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>

          {/* Warehouses */}
          {warehousesLoading ? (
            <div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>
          ) : filteredWarehouses.length > 0 ? (
            <div className="space-y-3">
              {filteredWarehouses.map(warehouse => {
                const status = statusConfig[warehouse.status as keyof typeof statusConfig] || statusConfig.green;
                return (
                  <Card key={warehouse.id} className={cn("overflow-hidden", status.className)}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{warehouse.name}</h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        {warehouse.waitTime && <div className="flex items-center gap-2"><Clock className="h-4 w-4" /><span>Waktu tunggu: {warehouse.waitTime}</span></div>}
                        {warehouse.capacity && <div className="flex items-center gap-2"><span>📦</span><span>Kapasitas: {warehouse.capacity}</span></div>}
                        {warehouse.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" /><span>{warehouse.phone}</span></div>}
                      </div>
                      <p className="text-xs text-muted-foreground">Update: {warehouse.updatedAt}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card><CardContent className="p-6 text-center text-muted-foreground">{search ? 'Tidak ditemukan' : `Tidak ada gudang di ${currentLocation?.name}`}</CardContent></Card>
          )}

          {/* Price Info */}
          {prices && (
            <Card className="bg-muted/50">
              <CardContent className="p-4 space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground">📊 Harga Hari Ini</h3>
                <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">HPP Pemerintah</span><span className="font-semibold text-success">{formatRupiah(prices.hpp)}/kg</span></div>
                <div className="flex justify-between py-2"><span className="text-muted-foreground">Harga Tengkulak</span><span className="font-semibold">{formatRupiah(prices.tengkulak)}/kg</span></div>
                <p className="text-xs text-muted-foreground text-center">Update: {prices.updatedAt}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <BottomNav />
    </>
  );
}
