import { useState, useEffect } from 'react';
import type { Warehouse, Location } from '../../api/client';

interface WarehouseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: WarehouseFormData) => Promise<void>;
  warehouse?: Warehouse | null;
  locations: Location[];
  loading?: boolean;
}

export interface WarehouseFormData {
  name: string;
  address: string;
  locationId: string;
  status: string;
  waitTime: string;
  capacity: string;
  phone: string;
}

export function WarehouseFormModal({
  isOpen,
  onClose,
  onSubmit,
  warehouse,
  locations,
  loading,
}: WarehouseFormModalProps) {
  const [formData, setFormData] = useState<WarehouseFormData>({
    name: '',
    address: '',
    locationId: locations[0]?.id || '',
    status: 'green',
    waitTime: '',
    capacity: '',
    phone: '',
  });

  const isEdit = !!warehouse;

  // Reset form when modal opens/closes or warehouse changes
  useEffect(() => {
    if (isOpen && warehouse) {
      setFormData({
        name: warehouse.name,
        address: warehouse.address,
        locationId: warehouse.locationId,
        status: warehouse.status,
        waitTime: warehouse.waitTime || '',
        capacity: warehouse.capacity || '',
        phone: warehouse.phone || '',
      });
    } else if (isOpen) {
      setFormData({
        name: '',
        address: '',
        locationId: locations[0]?.id || '',
        status: 'green',
        waitTime: '',
        capacity: '',
        phone: '',
      });
    }
  }, [isOpen, warehouse, locations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.address || !formData.locationId) {
      alert('Nama, alamat, dan lokasi wajib diisi');
      return;
    }
    await onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {isEdit ? '✏️ Edit Gudang' : '➕ Tambah Gudang'}
          </h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Gudang *</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Gudang Bulog"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Alamat *</label>
            <input
              type="text"
              className="form-input"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Contoh: Jl. Raya Dompu KM 5"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Lokasi *</label>
            <select
              className="form-select"
              value={formData.locationId}
              onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
              required
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}, {loc.district}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="green">🟢 Lancar</option>
              <option value="yellow">🟡 Ramai</option>
              <option value="red">🔴 Penuh</option>
            </select>
          </div>

          <div className="grid grid-2 gap-md">
            <div className="form-group">
              <label className="form-label">Waktu Tunggu</label>
              <input
                type="text"
                className="form-input"
                value={formData.waitTime}
                onChange={(e) => setFormData({ ...formData, waitTime: e.target.value })}
                placeholder="~2 jam"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Kapasitas</label>
              <input
                type="text"
                className="form-input"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="Tersedia"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">No. Telepon</label>
            <input
              type="tel"
              className="form-input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="6281234567890"
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={onClose}
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading}
            >
              {loading ? '⏳ Menyimpan...' : isEdit ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
