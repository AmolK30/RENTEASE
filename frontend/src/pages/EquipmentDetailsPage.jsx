import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80';

export default function EquipmentDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [blockedBookings, setBlockedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingMsg, setBookingMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/equipment/${id}`),
      api.get(`/bookings/equipment/${id}/blocked`),
    ])
      .then(([eqRes, blkRes]) => {
        setItem(eqRes.data);
        setBlockedBookings(blkRes.data);
      })
      .catch(() => setError('Equipment listing not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const calculation = useMemo(() => {
    if (!item || !startDate || !endDate) return null;
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diffMs = e.getTime() - s.getTime();
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    if (days <= 0) return { error: 'End date must be at least 1 day after start date.' };
    const rentalAmount = days * Number(item.dailyPrice);
    const deposit = Number(item.securityDeposit);
    return {
      days,
      rentalAmount,
      deposit,
      totalAmount: rentalAmount + deposit,
    };
  }, [item, startDate, endDate]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingMsg({ type: '', text: '' });

    if (!user) {
      navigate('/login');
      return;
    }

    if (!startDate || !endDate || calculation?.error) {
      setBookingMsg({
        type: 'error',
        text: calculation?.error || 'Please select valid rental start and end dates.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        equipmentId: Number(id),
        startDate,
        endDate,
        customerNotes,
      });
      setBookingMsg({
        type: 'success',
        text: `Booking request ${res.data.bookingReference} submitted! Status: PENDING owner approval.`,
      });
      setStartDate('');
      setEndDate('');
      setCustomerNotes('');
    } catch (err) {
      setBookingMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit booking request.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '48px 24px' }}>Loading equipment details...</div>;
  }

  if (error || !item) {
    return (
      <div className="container" style={{ padding: '48px 24px' }}>
        <div className="alert alert-error">{error || 'Equipment not found'}</div>
        <Link to="/marketplace" className="btn btn-outline">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ paddingTop: '24px', fontSize: '13px', color: 'var(--text-secondary)' }}>
        <Link to="/marketplace">Marketplace</Link> / <span>{item.categoryName}</span> /{' '}
        <span style={{ color: 'var(--text-dark)' }}>{item.name}</span>
      </div>

      <div className="detail-layout">
        <div>
          <div className="detail-gallery">
            <img
              src={item.imageUrl || FALLBACK_IMAGE}
              alt={item.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          <div className="panel-card" style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <span className="eyebrow">{item.categoryName}</span>
              <span className="font-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                SERIAL: {item.serialCode}
              </span>
            </div>

            <h1 className="page-title" style={{ marginTop: '8px', marginBottom: '12px' }}>
              {item.name}
            </h1>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <StatusBadge status={item.available ? 'AVAILABLE' : 'UNAVAILABLE'} />
              <span className="status-badge status-available">CONDITION: {item.condition}</span>
              <span className="status-badge" style={{ backgroundColor: '#F7F5EF', border: '1px solid #E5E5DC' }}>
                {item.location}
              </span>
            </div>

            <h3 style={{ fontSize: '15px', marginBottom: '8px' }}>Equipment Specifications &amp; Overview</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{item.description}</p>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Verified Owner</div>
                <div style={{ fontWeight: 600 }}>{item.ownerName}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pickup Location</div>
                <div style={{ fontWeight: 600 }}>{item.location}</div>
              </div>
            </div>
          </div>

          {blockedBookings.length > 0 && (
            <div className="panel-card">
              <h3 style={{ marginTop: 0, fontSize: '15px' }}>Reserved Dates (Unavailable)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {blockedBookings.map((b) => (
                  <div
                    key={b.id}
                    className="font-mono"
                    style={{ fontSize: '13px', padding: '8px 12px', backgroundColor: '#F7F5EF', borderRadius: '4px' }}
                  >
                    {b.startDate} &rarr; {b.endDate} ({b.status})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Booking Panel */}
        <aside className="booking-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <div>
              <span className="font-mono" style={{ fontSize: '26px', fontWeight: 600, color: '#183D32' }}>
                &#8377;{Number(item.dailyPrice).toLocaleString('en-IN')}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}> / day</span>
            </div>
            <div className="font-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Deposit: &#8377;{Number(item.securityDeposit).toLocaleString('en-IN')}
            </div>
          </div>

          <form onSubmit={handleBookingSubmit} style={{ marginTop: '20px' }}>
            {bookingMsg.text && (
              <div className={`alert ${bookingMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                {bookingMsg.text}
                {bookingMsg.type === 'success' && (
                  <div style={{ marginTop: '8px' }}>
                    <Link to="/dashboard" style={{ fontWeight: 600, textDecoration: 'underline' }}>
                      View My Bookings &rarr;
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Rental Start Date</label>
              <input
                type="date"
                className="form-control font-mono"
                min={todayStr}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Rental End Date</label>
              <input
                type="date"
                className="form-control font-mono"
                min={startDate || todayStr}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Project / Pickup Notes (Optional)</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="Share intended use or preferred pickup time..."
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
              />
            </div>

            {calculation && !calculation.error && (
              <div className="price-breakdown">
                <div className="price-row">
                  <span>
                    &#8377;{Number(item.dailyPrice).toLocaleString('en-IN')} &times;{' '}
                    <span className="font-mono">{calculation.days}</span> day(s)
                  </span>
                  <span className="font-mono">&#8377;{calculation.rentalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="price-row">
                  <span>Refundable Security Deposit</span>
                  <span className="font-mono">&#8377;{calculation.deposit.toLocaleString('en-IN')}</span>
                </div>
                <div className="price-row total">
                  <span>Total Payable</span>
                  <span className="font-mono">&#8377;{calculation.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {calculation?.error && <div className="alert alert-error">{calculation.error}</div>}

            <button
              type="submit"
              className="btn btn-accent"
              style={{ width: '100%' }}
              disabled={submitting || !item.available}
            >
              {!item.available
                ? 'Currently Unavailable'
                : submitting
                ? 'Submitting Request...'
                : user
                ? 'Submit Booking Request'
                : 'Sign In to Book'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
