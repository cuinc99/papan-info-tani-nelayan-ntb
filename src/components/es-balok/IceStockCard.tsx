import type { IceVendor, IceStatus } from '../../types';
import { generateWhatsAppLink } from '../../utils';

interface IceStockCardProps {
  vendor: IceVendor;
}

const statusConfig: Record<IceStatus, { label: string; className: string; emoji: string }> = {
  available: { label: 'TERSEDIA', className: 'ice-card__status--available', emoji: '✅' },
  low: { label: 'SISA SEDIKIT', className: 'ice-card__status--available', emoji: '⚠️' },
  unavailable: { label: 'HABIS', className: 'ice-card__status--unavailable', emoji: '❌' },
};

export function IceStockCard({ vendor }: IceStockCardProps) {
  const status = statusConfig[vendor.status];

  const handleCall = () => {
    window.open(
      generateWhatsAppLink(
        vendor.phone, 
        `Halo, saya ingin memesan es balok dari ${vendor.name}. Apakah stok masih tersedia?`
      )
    );
  };

  return (
    <div className="card ice-card">
      <div className="ice-card__header">
        <h3 className="ice-card__name">{vendor.name}</h3>
        <span className={`ice-card__status ${status.className}`}>
          {status.emoji} {status.label}
        </span>
      </div>
      
      <p className="ice-card__hours">
        <strong>Jam Buka:</strong> {vendor.openHours}
      </p>
      
      {vendor.restockTime && vendor.status === 'unavailable' && (
        <p className="ice-card__hours">
          <strong>Estimasi Restock:</strong> {vendor.restockTime}
        </p>
      )}

      {vendor.status !== 'unavailable' && (
        <button 
          className="btn btn--whatsapp btn--full"
          onClick={handleCall}
        >
          📞 Hubungi via WA
        </button>
      )}
    </div>
  );
}
