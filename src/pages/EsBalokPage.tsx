import { useState, useMemo } from 'react';
import { Header, BottomNav } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { usePorts, useIceVendors } from '../hooks';
import { MapPin, Phone, Clock, Search } from 'lucide-react';

const statusConfig = {
  available: { label: 'Tersedia', variant: 'success' as const },
  low: { label: 'Stok Tipis', variant: 'warning' as const },
  unavailable: { label: 'Habis', variant: 'danger' as const },
};

export function EsBalokPage() {
  const { ports, loading: portsLoading } = usePorts();
  const [selectedPort, setSelectedPort] = useState<string>('');
  const [search, setSearch] = useState('');

  const effectivePort = selectedPort || (ports.length > 0 ? ports[0].id : '');

  const { vendors, loading: vendorsLoading } = useIceVendors({ 
    portId: effectivePort,
    autoFetch: !!effectivePort 
  });

  const currentPort = useMemo(() => ports.find(p => p.id === effectivePort), [ports, effectivePort]);

  const filteredVendors = useMemo(() =>
    vendors.filter(v => v.name.toLowerCase().includes(search.toLowerCase())),
    [vendors, search]
  );

  if (portsLoading) {
    return (
      <>
        <Header title="Stok Es Balok" showBack />
        <main className="app-main"><div className="app-container space-y-4"><Skeleton className="h-11 w-full" /><Skeleton className="h-32 w-full" /></div></main>
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <Header title="Stok Es Balok" showBack />
      
      <main className="app-main">
        <div className="app-container space-y-4">
          {/* Port Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-1"><MapPin className="h-4 w-4" /> Pilih Pelabuhan</label>
            <Select value={effectivePort} onValueChange={setSelectedPort}>
              <SelectTrigger><SelectValue placeholder="Pilih pelabuhan..." /></SelectTrigger>
              <SelectContent>{ports.map(port => <SelectItem key={port.id} value={port.id}>{port.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Cari vendor es..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>

          {/* Ice Vendors */}
          {vendorsLoading ? (
            <div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>
          ) : filteredVendors.length > 0 ? (
            <div className="space-y-3">
              {filteredVendors.map(vendor => {
                const status = statusConfig[vendor.status as keyof typeof statusConfig] || statusConfig.available;
                return (
                  <Card key={vendor.id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{vendor.name}</h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        {vendor.openHours && <div className="flex items-center gap-2"><Clock className="h-4 w-4" /><span>Jam buka: {vendor.openHours}</span></div>}
                        {vendor.restockTime && <div className="flex items-center gap-2"><span>🔄</span><span>Restock: {vendor.restockTime}</span></div>}
                        {vendor.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" /><span>{vendor.phone}</span></div>}
                      </div>
                      <p className="text-xs text-muted-foreground">Update: {vendor.updatedAt}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card><CardContent className="p-6 text-center text-muted-foreground">{search ? 'Tidak ditemukan' : `Tidak ada pabrik es di ${currentPort?.name}`}</CardContent></Card>
          )}

          {/* Tip Box */}
          <Card className="border-l-4 border-l-warning bg-warning-bg/50">
            <CardContent className="flex gap-3 p-4">
              <span className="text-xl">💡</span>
              <p className="text-sm text-muted-foreground"><strong className="text-foreground">Tips:</strong> Hubungi agen es lebih awal untuk memastikan ketersediaan!</p>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNav />
    </>
  );
}
