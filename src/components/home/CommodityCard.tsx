import { useNavigate } from 'react-router-dom';

interface CommodityCardProps {
  icon: string;
  title: string;
  description: string;
  path: string;
}

export function CommodityCard({ icon, title, description, path }: CommodityCardProps) {
  const navigate = useNavigate();

  return (
    <button 
      className="card card--clickable commodity-card"
      onClick={() => navigate(path)}
    >
      <div className="commodity-card__icon">{icon}</div>
      <div className="commodity-card__content">
        <h3 className="commodity-card__title">{title}</h3>
        <p className="commodity-card__desc">{description}</p>
      </div>
      <span className="commodity-card__arrow">→</span>
    </button>
  );
}
