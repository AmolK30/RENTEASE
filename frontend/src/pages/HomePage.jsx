import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import EquipmentCard from '../components/EquipmentCard';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/equipment/featured'),
      api.get('/equipment/recent'),
    ])
      .then(([catRes, featRes, recRes]) => {
        setCategories(catRes.data);
        setFeatured(featRes.data.slice(0, 3));
        setRecent(recRes.data.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (selectedCategory) params.set('categoryId', selectedCategory);
    navigate(`/marketplace?${params.toString()}`);
  };

  return (
    <>
      {/* Editorial Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Verified Equipment Marketplace</span>
            <h1 className="hero-headline">
              Get the right equipment.
              <br />
              For the work that matters.
            </h1>
            <p className="hero-subcopy">
              Rent cinema cameras, construction power tools, workstations, and field gear directly from verified owners—with transparent daily rates and protected booking schedules.
            </p>

            <form className="hero-search-bar" onSubmit={handleHeroSearch}>
              <input
                type="text"
                placeholder="Search cameras, drills, laptops, speakers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary">
                Search Gear
              </button>
            </form>

            <div className="hero-meta-strip">
              <div className="hero-meta-item">
                <span className="hero-meta-num">016+</span>
                <span className="hero-meta-label">Verified Listings</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-num">07</span>
                <span className="hero-meta-label">Equipment Categories</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-num">0%</span>
                <span className="hero-meta-label">Double-Booking Risk</span>
              </div>
            </div>
          </div>

          <div className="hero-image-frame">
            <img
              src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80"
              alt="Professional camera and production equipment ready for rent"
            />
            <div className="hero-image-caption">
              <span style={{ fontWeight: 600 }}>Sony Alpha A7 IV &amp; Cinema Kits</span>
              <span className="font-mono" style={{ color: '#183D32', fontWeight: 600 }}>
                From &#8377;950 / day
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Browse by Discipline</span>
              <h2 className="section-title">Popular Equipment Categories</h2>
            </div>
            <Link to="/marketplace" className="btn btn-outline btn-sm">
              Explore Full Catalog
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className="category-tile"
                onClick={() => navigate(`/marketplace?categoryId=${cat.id}`)}
              >
                <span className="font-mono" style={{ fontSize: '12px', color: '#D96C3F', fontWeight: 600 }}>
                  0{idx + 1}
                </span>
                <h3 className="category-tile-title">{cat.name}</h3>
                <p className="category-tile-desc">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Equipment */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Selection</span>
              <h2 className="section-title">Featured Equipment</h2>
            </div>
            <Link to="/marketplace" className="btn btn-outline btn-sm">
              View All Listings
            </Link>
          </div>

          {loading ? (
            <p>Loading featured equipment...</p>
          ) : (
            <div className="equipment-grid">
              {featured.map((item) => (
                <EquipmentCard key={item.id} item={item} variant="featured" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How Renting Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Clear Workflow</span>
              <h2 className="section-title">How Renting Works</h2>
            </div>
          </div>

          <div className="equipment-grid">
            <div className="panel-card" style={{ marginBottom: 0 }}>
              <div className="font-mono" style={{ fontSize: '24px', color: '#D96C3F', fontWeight: 600 }}>
                01
              </div>
              <h3 style={{ margin: '10px 0 8px' }}>Search &amp; Compare Gear</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                Filter by category, city, and daily rental rate. Inspect condition grades and refundable security deposits upfront.
              </p>
            </div>
            <div className="panel-card" style={{ marginBottom: 0 }}>
              <div className="font-mono" style={{ fontSize: '24px', color: '#D96C3F', fontWeight: 600 }}>
                02
              </div>
              <h3 style={{ margin: '10px 0 8px' }}>Select Dates &amp; Request</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                Pick your start and end dates. Our backend automatically validates availability and prevents overlapping bookings.
              </p>
            </div>
            <div className="panel-card" style={{ marginBottom: 0 }}>
              <div className="font-mono" style={{ fontSize: '24px', color: '#D96C3F', fontWeight: 600 }}>
                03
              </div>
              <h3 style={{ margin: '10px 0 8px' }}>Owner Approval &amp; Pickup</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                The equipment owner reviews and approves your request. Track status transitions from Approved to Active and Completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Added */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Fresh Inventory</span>
              <h2 className="section-title">Recently Added Equipment</h2>
            </div>
          </div>
          <div className="equipment-grid">
            {recent.map((item) => (
              <EquipmentCard key={item.id} item={item} variant="recent" />
            ))}
          </div>
        </div>
      </section>

      {/* Become an Equipment Owner CTA */}
      <section className="section section-sage">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow">For Equipment Owners</span>
            <h2 className="section-title" style={{ marginTop: '6px' }}>
              Turn idle studio, field, or lab equipment into steady rental income.
            </h2>
            <p style={{ color: 'var(--text-dark)', margin: '10px 0 0' }}>
              List your gear in minutes, set your own daily rate and security deposit, and approve every booking request before pickup.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/register" className="btn btn-primary">
              Start Listing Equipment
            </Link>
            <Link to="/marketplace" className="btn btn-outline" style={{ backgroundColor: '#FFFFFF' }}>
              Browse Catalog
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
