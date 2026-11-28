import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

export default function EquipmentFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    categoryId: '',
    dailyPrice: '',
    securityDeposit: '',
    location: '',
    condition: 'EXCELLENT',
    available: true,
    featured: false,
    imageUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then((res) => {
      setCategories(res.data);
      if (!isEdit && res.data.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: res.data[0].id }));
      }
    });

    if (isEdit) {
      api
        .get(`/equipment/${id}`)
        .then((res) => {
          const d = res.data;
          setForm({
            name: d.name,
            description: d.description,
            categoryId: d.categoryId,
            dailyPrice: d.dailyPrice,
            securityDeposit: d.securityDeposit,
            location: d.location,
            condition: d.condition,
            available: d.available,
            featured: d.featured,
            imageUrl: d.imageUrl || '',
          });
        })
        .catch(() => setError('Unable to load equipment details.'));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        dailyPrice: Number(form.dailyPrice),
        securityDeposit: Number(form.securityDeposit),
      };
      if (isEdit) {
        await api.put(`/equipment/${id}`, payload);
      } else {
        await api.post('/equipment', payload);
      }
      navigate('/owner');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save equipment listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '720px', padding: '40px 24px 72px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Link to="/owner" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          &larr; Back to Owner Dashboard
        </Link>
        <h1 className="page-title" style={{ marginTop: '8px' }}>
          {isEdit ? 'Edit Equipment Listing' : 'Add New Equipment'}
        </h1>
      </div>

      <div className="panel-card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Equipment Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Canon EOS R5 Mirrorless Kit"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="categoryId"
                className="form-control"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Condition</label>
              <select
                name="condition"
                className="form-control"
                value={form.condition}
                onChange={handleChange}
              >
                <option value="EXCELLENT">EXCELLENT</option>
                <option value="GOOD">GOOD</option>
                <option value="FAIR">FAIR</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Daily Rental Price (&#8377;)</label>
              <input
                type="number"
                name="dailyPrice"
                className="form-control font-mono"
                min="1"
                value={form.dailyPrice}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Security Deposit (&#8377;)</label>
              <input
                type="number"
                name="securityDeposit"
                className="form-control font-mono"
                min="0"
                value={form.securityDeposit}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">City / Pickup Location</label>
            <input
              type="text"
              name="location"
              className="form-control"
              value={form.location}
              onChange={handleChange}
              placeholder="Pune, Maharashtra"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Equipment Image URL (Optional)</label>
            <input
              type="url"
              name="imageUrl"
              className="form-control"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description &amp; Included Accessories</label>
            <textarea
              name="description"
              className="form-control"
              rows="4"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe specifications, included cables/cases, and rental guidelines..."
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '24px', marginBottom: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
              />
              Available for Rent
            </label>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Equipment' : 'Publish Listing'}
            </button>
            <Link to="/owner" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
