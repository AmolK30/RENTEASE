import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import EquipmentCard from '../components/EquipmentCard';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const fetchEquipment = async (filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.location) params.location = filters.location;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.sortBy) params.sortBy = filters.sortBy;

      const res = await api.get('/equipment', { params });
      setEquipment(res.data);
    } catch (err) {
      setError('Unable to load equipment catalog. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment({ search, categoryId, location, maxPrice, sortBy });
  }, [categoryId, sortBy]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    if (categoryId) next.set('categoryId', categoryId);
    if (location) next.set('location', location);
    if (maxPrice) next.set('maxPrice', maxPrice);
    if (sortBy) next.set('sortBy', sortBy);
    setSearchParams(next);
    fetchEquipment({ search, categoryId, location, maxPrice, sortBy });
  };

  const handleReset = () => {
    setSearch('');
    setCategoryId('');
    setLocation('');
    setMaxPrice('');
    setSortBy('newest');
    setSearchParams({});
    fetchEquipment({ search: '', categoryId: '', location: '', maxPrice: '', sortBy: 'newest' });
  };

  return (
    <div className="container">
      <div style={{ paddingTop: '36px', borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
        <span className="eyebrow">Equipment Catalog</span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <h1 className="page-title" style={{ marginTop: '6px' }}>
            Browse Rental Equipment
          </h1>
          <div className="font-mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            {String(equipment.length).padStart(3, '0')} ITEMS FOUND
          </div>
        </div>
      </div>

      <div className="marketplace-layout">
        <aside className="filter-sidebar">
          <form onSubmit={handleApplyFilters}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '16px' }}>Filters</h2>
              <button
                type="button"
                onClick={handleReset}
                style={{ background: 'none', border: 'none', color: '#D96C3F', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Reset All
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Keyword</label>
              <input
                type="text"
                className="form-control"
                placeholder="Camera, drill, MacBook..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City / Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Pune, Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Max Daily Rate (&#8377;)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 1500"
                min="1"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Sort By</label>
              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest Listings</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Apply Filters
            </button>
          </form>
        </aside>

        <div>
          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="panel-card">Loading equipment listings...</div>
          ) : equipment.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <h3 style={{ marginTop: 0 }}>No matching equipment found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Try clearing your filters or searching for a broader category.
              </p>
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                Show All Equipment
              </button>
            </div>
          ) : (
            <div className="equipment-grid">
              {equipment.map((item) => (
                <EquipmentCard
                  key={item.id}
                  item={item}
                  variant={item.featured ? 'featured' : 'standard'}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
