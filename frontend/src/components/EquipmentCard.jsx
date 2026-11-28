import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80';

export default function EquipmentCard({ item, variant = 'standard' }) {
  const cardClass =
    variant === 'featured'
      ? 'eq-card eq-card--featured'
      : variant === 'recent'
      ? 'eq-card eq-card--recent'
      : 'eq-card';

  return (
    <article className={cardClass}>
      <div className="eq-card-media">
        <img
          src={item.imageUrl || FALLBACK_IMAGE}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        {variant === 'featured' && <span className="eq-card-badge">Featured</span>}
        {variant === 'recent' && <span className="eq-card-badge eq-card-badge--recent">New Listing</span>}
      </div>

      <div className="eq-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span className="eq-card-cat">{item.categoryName}</span>
          <StatusBadge status={item.available ? 'AVAILABLE' : 'UNAVAILABLE'} />
        </div>

        <h3 className="eq-card-title">{item.name}</h3>
        <p className="eq-card-desc">{item.description}</p>

        <div className="eq-card-meta">
          <div>
            <div className="eq-price">
              &#8377;{Number(item.dailyPrice).toLocaleString('en-IN')}
              <span className="eq-price-unit"> / day</span>
            </div>
            <div className="eq-location">{item.location}</div>
          </div>

          <Link to={`/equipment/${item.id}`} className="btn btn-outline btn-sm">
            View &amp; Rent
          </Link>
        </div>
      </div>
    </article>
  );
}
