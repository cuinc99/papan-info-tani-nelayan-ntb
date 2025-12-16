import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription 
} from '@/components/ui/dialog';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { useAdmin } from '../context/AdminContext';
import { useWarehouses, useIceVendors, useLocations, usePorts, usePrices } from '../hooks';
import { 
  createWarehouse, updateWarehouse, deleteWarehouse, updateWarehouseStatus,
  createIceVendor, updateIceVendor, deleteIceVendor, updateIceVendorStatus,
  getReports, updatePrices,
  type Warehouse, type IceVendor, type Report
} from '../api/client';
import { LogOut, Plus, Pencil, Trash2, Wheat, Snowflake, FileText, DollarSign, Search, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRupiah } from '../utils';

type TabType = 'gudang' | 'es' | 'laporan' | 'harga';

const warehouseStatusConfig = {
  green: { label: 'Lancar', variant: 'success' as const, color: 'bg-success' },
  yellow: { label: 'Ramai', variant: 'warning' as const, color: 'bg-warning' },
  red: { label: 'Penuh', variant: 'danger' as const, color: 'bg-danger' },
};

const iceStatusConfig = {
  available: { label: 'Tersedia', variant: 'success' as const, color: 'bg-success' },
  low: { label: 'Stok Tipis', variant: 'warning' as const, color: 'bg-warning' },
  unavailable: { label: 'Habis', variant: 'danger' as const, color: 'bg-danger' },
};

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, admin, logout, checkAuth } = useAdmin();
  const [activeTab, setActiveTab] = useState<TabType>('gudang');
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  
  // Data fetching
  const { locations } = useLocations();
  const { ports } = usePorts();
  const { prices, loading: pricesLoading, refetch: refetchPrices } = usePrices();
  const { warehouses, loading: warehousesLoading, refetch: refetchWarehouses } = useWarehouses();
  const { vendors: iceVendors, loading: vendorsLoading, refetch: refetchVendors } = useIceVendors();
  
  // Reports
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // Modal states
  const [warehouseDialog, setWarehouseDialog] = useState<{ open: boolean; warehouse: Warehouse | null }>({ open: false, warehouse: null });
  const [iceVendorDialog, setIceVendorDialog] = useState<{ open: boolean; vendor: IceVendor | null }>({ open: false, vendor: null });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: 'warehouse' | 'ice'; id: string; name: string }>({ open: false, type: 'warehouse', id: '', name: '' });
  const [priceDialog, setPriceDialog] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '', address: '', locationId: '', portId: '', status: 'green',
    waitTime: '', capacity: '', phone: '', openHours: '', restockTime: ''
  });
  const [priceForm, setPriceForm] = useState({ hpp: 0, tengkulak: 0 });

  // Check auth on mount
  useEffect(() => { checkAuth(); }, [checkAuth]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) { navigate('/admin', { replace: true }); }
  }, [isAuthenticated, navigate]);

  // Fetch reports when tab changes
  useEffect(() => {
    if (activeTab === 'laporan') {
      setReportsLoading(true);
      getReports().then(res => setReports(res.data)).finally(() => setReportsLoading(false));
    }
  }, [activeTab]);

  // Set price form when prices load
  useEffect(() => {
    if (prices) { setPriceForm({ hpp: prices.hpp, tengkulak: prices.tengkulak }); }
  }, [prices]);

  // Filtered data
  const filteredWarehouses = useMemo(() => 
    warehouses.filter(w => w.name.toLowerCase().includes(search.toLowerCase()) || w.address.toLowerCase().includes(search.toLowerCase())),
    [warehouses, search]
  );

  const filteredVendors = useMemo(() =>
    iceVendors.filter(v => v.name.toLowerCase().includes(search.toLowerCase())),
    [iceVendors, search]
  );

  const filteredReports = useMemo(() =>
    reports.filter(r => r.message.toLowerCase().includes(search.toLowerCase())),
    [reports, search]
  );

  if (!isAuthenticated) return null;

  const showToast = (message: string) => { setToast(message); setTimeout(() => setToast(null), 3000); };
  const resetForm = () => { setFormData({ name: '', address: '', locationId: locations[0]?.id || '', portId: ports[0]?.id || '', status: 'green', waitTime: '', capacity: '', phone: '', openHours: '', restockTime: '' }); };

  // Quick status update
  const handleQuickStatus = async (type: 'warehouse' | 'ice', id: string, status: string) => {
    try {
      if (type === 'warehouse') {
        await updateWarehouseStatus(id, { status });
        refetchWarehouses();
      } else {
        await updateIceVendorStatus(id, { status });
        refetchVendors();
      }
      showToast('Status berhasil diperbarui!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Gagal update status');
    }
  };

  // Warehouse handlers
  const openWarehouseDialog = (warehouse: Warehouse | null) => {
    if (warehouse) {
      setFormData({ name: warehouse.name, address: warehouse.address, locationId: warehouse.locationId, portId: '', status: warehouse.status, waitTime: warehouse.waitTime || '', capacity: warehouse.capacity || '', phone: warehouse.phone || '', openHours: '', restockTime: '' });
    } else { resetForm(); }
    setWarehouseDialog({ open: true, warehouse });
  };

  const handleWarehouseSubmit = async () => {
    if (!formData.name || !formData.address || !formData.locationId) { alert('Nama, alamat, dan lokasi wajib diisi'); return; }
    setModalLoading(true);
    try {
      if (warehouseDialog.warehouse) { await updateWarehouse(warehouseDialog.warehouse.id, formData); showToast('Gudang berhasil diperbarui!'); }
      else { await createWarehouse(formData); showToast('Gudang berhasil ditambahkan!'); }
      setWarehouseDialog({ open: false, warehouse: null });
      refetchWarehouses();
    } catch (error) { alert(error instanceof Error ? error.message : 'Gagal menyimpan gudang'); }
    finally { setModalLoading(false); }
  };

  // Ice Vendor handlers  
  const openIceVendorDialog = (vendor: IceVendor | null) => {
    if (vendor) {
      setFormData({ name: vendor.name, address: '', locationId: '', portId: vendor.portId, status: vendor.status, waitTime: '', capacity: '', phone: vendor.phone || '', openHours: vendor.openHours || '', restockTime: vendor.restockTime || '' });
    } else { resetForm(); setFormData(prev => ({ ...prev, status: 'available' })); }
    setIceVendorDialog({ open: true, vendor });
  };

  const handleIceVendorSubmit = async () => {
    if (!formData.name || !formData.portId) { alert('Nama dan pelabuhan wajib diisi'); return; }
    setModalLoading(true);
    try {
      if (iceVendorDialog.vendor) { await updateIceVendor(iceVendorDialog.vendor.id, formData); showToast('Vendor es berhasil diperbarui!'); }
      else { await createIceVendor(formData); showToast('Vendor es berhasil ditambahkan!'); }
      setIceVendorDialog({ open: false, vendor: null });
      refetchVendors();
    } catch (error) { alert(error instanceof Error ? error.message : 'Gagal menyimpan vendor'); }
    finally { setModalLoading(false); }
  };

  // Delete handler
  const handleDelete = async () => {
    setModalLoading(true);
    try {
      if (deleteDialog.type === 'warehouse') { await deleteWarehouse(deleteDialog.id); showToast('Gudang berhasil dihapus!'); refetchWarehouses(); }
      else { await deleteIceVendor(deleteDialog.id); showToast('Vendor es berhasil dihapus!'); refetchVendors(); }
      setDeleteDialog({ open: false, type: 'warehouse', id: '', name: '' });
    } catch (error) { alert(error instanceof Error ? error.message : 'Gagal menghapus'); }
    finally { setModalLoading(false); }
  };

  // Price update handler
  const handlePriceSubmit = async () => {
    if (priceForm.hpp <= 0 || priceForm.tengkulak <= 0) { alert('Harga harus lebih dari 0'); return; }
    setModalLoading(true);
    try {
      await updatePrices(priceForm);
      showToast('Harga berhasil diperbarui!');
      setPriceDialog(false);
      refetchPrices();
    } catch (error) { alert(error instanceof Error ? error.message : 'Gagal update harga'); }
    finally { setModalLoading(false); }
  };

  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <>
      <Header title="Dashboard Admin" showBack />
      
      <main className="app-main">
        <div className="app-container space-y-4">
          {toast && <div className="app-toast">✅ {toast}</div>}

          {/* Admin Header */}
          <div className="flex items-center justify-between py-2 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white">👤</div>
              <div>
                <p className="font-semibold">{admin?.username || 'Admin'}</p>
                <p className="text-xs text-muted-foreground">Duta Digital NTB</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4" /></Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-muted rounded-lg overflow-x-auto">
            {[
              { id: 'gudang', icon: Wheat, label: 'Gudang' },
              { id: 'es', icon: Snowflake, label: 'Es' },
              { id: 'laporan', icon: FileText, label: 'Laporan' },
              { id: 'harga', icon: DollarSign, label: 'Harga' },
            ].map(tab => (
              <button key={tab.id} className={cn("flex-1 py-2 px-2 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1 whitespace-nowrap", activeTab === tab.id ? "bg-background shadow-sm text-primary" : "text-muted-foreground")} onClick={() => { setActiveTab(tab.id as TabType); setSearch(''); }}>
                <tab.icon className="h-3 w-3" /> {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          {(activeTab === 'gudang' || activeTab === 'es' || activeTab === 'laporan') && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Cari..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          )}

          {/* Add Button */}
          {(activeTab === 'gudang' || activeTab === 'es') && (
            <Button size="sm" onClick={() => activeTab === 'gudang' ? openWarehouseDialog(null) : openIceVendorDialog(null)}>
              <Plus className="h-4 w-4 mr-1" /> Tambah
            </Button>
          )}

          {/* Content */}
          {activeTab === 'gudang' && (
            warehousesLoading ? <Skeleton className="h-24 w-full" /> : (
              <div className="space-y-3">
                {filteredWarehouses.map(warehouse => {
                  const status = warehouseStatusConfig[warehouse.status as keyof typeof warehouseStatusConfig] || warehouseStatusConfig.green;
                  return (
                    <Card key={warehouse.id}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">{warehouse.name}</h3>
                            <p className="text-xs text-muted-foreground truncate">{warehouse.address}</p>
                          </div>
                          <Badge variant={status.variant} className="ml-2 shrink-0">{status.label}</Badge>
                        </div>
                        {/* Quick Status */}
                        <div className="flex gap-1">
                          {Object.entries(warehouseStatusConfig).map(([key, cfg]) => (
                            <button key={key} onClick={() => handleQuickStatus('warehouse', warehouse.id, key)} className={cn("flex-1 py-1 rounded text-xs font-medium transition-all border", warehouse.status === key ? `${cfg.color} text-white border-transparent` : "bg-background border-border hover:border-muted-foreground")}>
                              {cfg.label}
                            </button>
                          ))}
                        </div>
                        {/* Actions */}
                        <div className="flex gap-1 pt-2 border-t">
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => openWarehouseDialog(warehouse)}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive border-destructive hover:bg-destructive hover:text-white" onClick={() => setDeleteDialog({ open: true, type: 'warehouse', id: warehouse.id, name: warehouse.name })}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'es' && (
            vendorsLoading ? <Skeleton className="h-24 w-full" /> : (
              <div className="space-y-3">
                {filteredVendors.map(vendor => {
                  const status = iceStatusConfig[vendor.status as keyof typeof iceStatusConfig] || iceStatusConfig.available;
                  return (
                    <Card key={vendor.id}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start justify-between">
                          <h3 className="font-semibold text-sm">{vendor.name}</h3>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        {/* Quick Status */}
                        <div className="flex gap-1">
                          {Object.entries(iceStatusConfig).map(([key, cfg]) => (
                            <button key={key} onClick={() => handleQuickStatus('ice', vendor.id, key)} className={cn("flex-1 py-1 rounded text-xs font-medium transition-all border", vendor.status === key ? `${cfg.color} text-white border-transparent` : "bg-background border-border hover:border-muted-foreground")}>
                              {cfg.label}
                            </button>
                          ))}
                        </div>
                        {/* Actions */}
                        <div className="flex gap-1 pt-2 border-t">
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => openIceVendorDialog(vendor)}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive border-destructive hover:bg-destructive hover:text-white" onClick={() => setDeleteDialog({ open: true, type: 'ice', id: vendor.id, name: vendor.name })}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'laporan' && (
            reportsLoading ? <Skeleton className="h-24 w-full" /> : (
              <div className="space-y-3">
                {filteredReports.length === 0 ? (
                  <Card><CardContent className="p-4 text-center text-muted-foreground">Belum ada laporan</CardContent></Card>
                ) : filteredReports.map(report => (
                  <Card key={report.id}>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant={report.type === 'pertanian' ? 'success' : 'secondary'}>{report.type === 'pertanian' ? '🌽 Pertanian' : '🧊 Perikanan'}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(report.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                      <p className="text-sm">{report.message}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Circle className={cn("h-2 w-2", report.whatsappSent ? "fill-success text-success" : "fill-warning text-warning")} />
                        {report.whatsappSent ? 'Terkirim via WA' : 'Belum terkirim'}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          )}

          {activeTab === 'harga' && (
            pricesLoading ? <Skeleton className="h-40 w-full" /> : (
              <div className="space-y-4">
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold">Harga Jagung Hari Ini</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">HPP Pemerintah</span>
                        <span className="font-semibold text-success">{formatRupiah(prices?.hpp || 0)}/kg</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-muted-foreground">Harga Tengkulak</span>
                        <span className="font-semibold">{formatRupiah(prices?.tengkulak || 0)}/kg</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">Update: {prices?.updatedAt || '-'}</p>
                    <Button size="full" onClick={() => setPriceDialog(true)}><Pencil className="h-4 w-4 mr-1" /> Update Harga</Button>
                  </CardContent>
                </Card>
              </div>
            )
          )}
        </div>
      </main>

      {/* Warehouse Dialog */}
      <Dialog open={warehouseDialog.open} onOpenChange={(open) => !open && setWarehouseDialog({ open: false, warehouse: null })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{warehouseDialog.warehouse ? '✏️ Edit Gudang' : '➕ Tambah Gudang'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><label className="text-sm font-medium">Nama *</label><Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} /></div>
            <div className="space-y-1"><label className="text-sm font-medium">Alamat *</label><Input value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} /></div>
            <div className="space-y-1"><label className="text-sm font-medium">Lokasi *</label><Select value={formData.locationId} onValueChange={(v) => setFormData({...formData, locationId: v})}><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger><SelectContent>{locations.map(loc => <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1"><label className="text-sm font-medium">Waktu Tunggu</label><Input value={formData.waitTime} onChange={(e) => setFormData({...formData, waitTime: e.target.value})} placeholder="~2 jam" /></div>
              <div className="space-y-1"><label className="text-sm font-medium">Telepon</label><Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setWarehouseDialog({ open: false, warehouse: null })} disabled={modalLoading}>Batal</Button><Button onClick={handleWarehouseSubmit} disabled={modalLoading}>{modalLoading ? '...' : 'Simpan'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ice Vendor Dialog */}
      <Dialog open={iceVendorDialog.open} onOpenChange={(open) => !open && setIceVendorDialog({ open: false, vendor: null })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{iceVendorDialog.vendor ? '✏️ Edit Vendor' : '➕ Tambah Vendor'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><label className="text-sm font-medium">Nama *</label><Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} /></div>
            <div className="space-y-1"><label className="text-sm font-medium">Pelabuhan *</label><Select value={formData.portId} onValueChange={(v) => setFormData({...formData, portId: v})}><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger><SelectContent>{ports.map(port => <SelectItem key={port.id} value={port.id}>{port.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1"><label className="text-sm font-medium">Jam Buka</label><Input value={formData.openHours} onChange={(e) => setFormData({...formData, openHours: e.target.value})} /></div>
              <div className="space-y-1"><label className="text-sm font-medium">Telepon</label><Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setIceVendorDialog({ open: false, vendor: null })} disabled={modalLoading}>Batal</Button><Button onClick={handleIceVendorSubmit} disabled={modalLoading}>{modalLoading ? '...' : 'Simpan'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, type: 'warehouse', id: '', name: '' })}>
        <DialogContent className="max-w-[320px]">
          <DialogHeader><DialogTitle>⚠️ Hapus?</DialogTitle><DialogDescription>Hapus "{deleteDialog.name}"?</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setDeleteDialog({ open: false, type: 'warehouse', id: '', name: '' })} disabled={modalLoading}>Batal</Button><Button variant="destructive" onClick={handleDelete} disabled={modalLoading}>{modalLoading ? '...' : 'Hapus'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Price Dialog */}
      <Dialog open={priceDialog} onOpenChange={setPriceDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>💰 Update Harga</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><label className="text-sm font-medium">HPP Pemerintah (Rp/kg)</label><Input type="number" value={priceForm.hpp} onChange={(e) => setPriceForm({...priceForm, hpp: parseInt(e.target.value) || 0})} /></div>
            <div className="space-y-1"><label className="text-sm font-medium">Harga Tengkulak (Rp/kg)</label><Input type="number" value={priceForm.tengkulak} onChange={(e) => setPriceForm({...priceForm, tengkulak: parseInt(e.target.value) || 0})} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setPriceDialog(false)} disabled={modalLoading}>Batal</Button><Button onClick={handlePriceSubmit} disabled={modalLoading}>{modalLoading ? '...' : 'Simpan'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
