import type { Warehouse, TrafficStatus } from '../../types';
import { generateWhatsAppLink } from '../../utils';

interface TrafficLightCardProps {
  warehouse: Warehouse;
}

const statusLabels: Record<TrafficStatus, string> = {
  green: 'Lancar',
  yellow: 'Padat',
  red: 'Penuh',
};

const statusEmojis: Record<TrafficStatus, string> = {
  green: '🟢',
  yellow: '🟡',
  red: '🔴',
};

export function TrafficLightCard({ warehouse }: TrafficLightCardProps) {
  const handleCall = () => {
    if (warehouse.phone) {
      window.open(generateWhatsAppLink(warehouse.phone, `Halo, saya ingin menanyakan antrean di ${warehouse.name}`));
    }
  };

  return (
    <div className={`card traffic-card traffic-card--${warehouse.status}`}>
      <div className="traffic-card__header">
        <div className="traffic-card__indicator" title={statusLabels[warehouse.status]} />
        <h3 className="traffic-card__name">
          {statusEmojis[warehouse.status]} {warehouse.name}
        </h3>
      </div>
      
      <p className="traffic-card__info">
        <strong>Waktu Bongkar:</strong> {warehouse.waitTime}
      </p>
      <p className="traffic-card__info">
        <strong>Kapasitas:</strong> {warehouse.capacity}
      </p>
      
      <div className="traffic-card__location">
        <span>📍</span>
        <span>{warehouse.address}</span>
      </div>

      {warehouse.phone && (
        <button 
          className="btn btn--whatsapp btn--full mt-md"
          onClick={handleCall}
        >
          📞 Hubungi
        </button>
      )}
    </div>
  );
}
