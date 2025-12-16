import type { Warehouse, IceVendor, TrafficStatus, IceStatus } from '../../types';

interface StatusToggleProps {
  type: 'warehouse' | 'ice';
  item: Warehouse | IceVendor;
  onUpdate: (id: string, status: TrafficStatus | IceStatus) => void;
}

const warehouseStatuses: { value: TrafficStatus; label: string; color: string }[] = [
  { value: 'green', label: 'Lancar', color: '#2E7D32' },
  { value: 'yellow', label: 'Padat', color: '#F9A825' },
  { value: 'red', label: 'Penuh', color: '#C62828' },
];

const iceStatuses: { value: IceStatus; label: string; color: string }[] = [
  { value: 'available', label: 'Tersedia', color: '#2E7D32' },
  { value: 'low', label: 'Sedikit', color: '#F9A825' },
  { value: 'unavailable', label: 'Habis', color: '#C62828' },
];

export function StatusToggle({ type, item, onUpdate }: StatusToggleProps) {
  const statuses = type === 'warehouse' ? warehouseStatuses : iceStatuses;
  const currentStatus = item.status;

  return (
    <div className="status-toggle-card">
      <h3 className="status-toggle-name">{item.name}</h3>
      <div className="status-toggle-buttons">
        {statuses.map(status => (
          <button
            key={status.value}
            className={`status-toggle-btn ${currentStatus === status.value ? 'status-toggle-btn--active' : ''}`}
            style={{
              '--status-color': status.color,
              backgroundColor: currentStatus === status.value ? status.color : 'transparent',
              color: currentStatus === status.value ? 'white' : status.color,
              borderColor: status.color,
            } as React.CSSProperties}
            onClick={() => onUpdate(item.id, status.value)}
          >
            {status.label}
          </button>
        ))}
      </div>
    </div>
  );
}
