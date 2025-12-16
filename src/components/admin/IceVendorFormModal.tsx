import { useState, useEffect } from 'react';
import type { IceVendor, Port } from '../../api/client';

interface IceVendorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: IceVendorFormData) => Promise<void>;
  vendor?: IceVendor | null;
  ports: Port[];
  loading?: boolean;
}

export interface IceVendorFormData {
  name: string;
  portId: string;
  status: string;
  openHours: string;
  phone: string;
  restockTime: string;
}

export function IceVendorFormModal({
  isOpen,
  onClose,
  onSubmit,
  vendor,
  ports,
  loading,
}: IceVendorFormModalProps) {
  const [formData, setFormData] = useState<IceVendorFormData>({
    name: '',
    portId: ports[0]?.id || '',
    status: 'available',
    openHours: '',
    phone: '',
    restockTime: '',
  });

  const isEdit = !!vendor;

  // Reset form when modal opens/closes or vendor changes
  useEffect(() => {
    if (isOpen && vendor) {
      setFormData({
        name: vendor.name,
        portId: vendor.portId,
        status: vendor.status,
        openHours: vendor.openHours || '',
        phone: vendor.phone || '',
        restockTime: vendor.restockTime || '',
      });
    } else if (isOpen) {
      setFormData({
        name: '',
        portId: ports[0]?.id || '',
        status: 'available',
        openHours: '',
        phone: '',
        restockTime: '',
      });
    }
  }, [isOpen, vendor, ports]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.portId) {
      alert('Nama dan pelabuhan wajib diisi');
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
            {isEdit ? '✏️ Edit Vendor Es' : '➕ Tambah Vendor Es'}
          </h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Vendor *</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Pabrik Es Makmur"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Pelabuhan *</label>
            <select
              className="form-select"
              value={formData.portId}
              onChange={(e) => setFormData({ ...formData, portId: e.target.value })}
              required
            >
              {ports.map((port) => (
                <option key={port.id} value={port.id}>
                  {port.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status Stok</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="available">✅ Tersedia</option>
              <option value="low">⚠️ Stok Tipis</option>
              <option value="unavailable">❌ Habis</option>
            </select>
          </div>

          <div className="grid grid-2 gap-md">
            <div className="form-group">
              <label className="form-label">Jam Buka</label>
              <input
                type="text"
                className="form-input"
                value={formData.openHours}
                onChange={(e) => setFormData({ ...formData, openHours: e.target.value })}
                placeholder="04.00 - 18.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Waktu Restock</label>
              <input
                type="text"
                className="form-input"
                value={formData.restockTime}
                onChange={(e) => setFormData({ ...formData, restockTime: e.target.value })}
                placeholder="14.00"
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
