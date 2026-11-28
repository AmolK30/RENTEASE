import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadBookings = () => {
    setLoading(true);
    api
      .get('/bookings/my')
      .then((res) => setBookings(res.data))
      .catch(() => setMessage({ type: 'error', text: 'Failed to load your bookings.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    setMessage({ type: '', text: '' });
    try {
      await api.put(`/bookings/${id}/cancel`);
      setMessage({ type: 'success', text: 'Booking cancelled successfully.' });
      loadBookings();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not cancel booking.' });
    }
  };

  const activeCount = bookings.filter((b) => b.status === 'ACTIVE').length;
  const upcomingCount = bookings.filter((b) => ['PENDING', 'APPROVED'].includes(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;

  return (
    <>
      <div className="dashboard-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="eyebrow">Customer Workspace</span>
            <h1 className="page-title" style={{ fontSize: '2rem', marginTop: '4px' }}>
              Welcome back, {user?.fullName}
            </h1>
          </div>
          <Link to="/marketplace" className="btn btn-primary">
            Browse Equipment
          </Link>
        </div>
      </div>

      <div className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{String(bookings.length).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Rentals</div>
            <div className="stat-value">{String(activeCount).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending / Approved</div>
            <div className="stat-value">{String(upcomingCount).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{String(completedCount).padStart(3, '0')}</div>
          </div>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {message.text}
          </div>
        )}

        <div className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>My Booking History</h2>
          {loading ? (
            <p>Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              You have not placed any equipment bookings yet.{' '}
              <Link to="/marketplace" style={{ color: '#183D32', fontWeight: 600 }}>
                Explore the marketplace
              </Link>
              .
            </p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Equipment</th>
                    <th>Rental Period</th>
                    <th>Days</th>
                    <th>Total Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="font-mono" style={{ fontWeight: 600 }}>
                        {b.bookingReference}
                      </td>
                      <td>
                        <Link to={`/equipment/${b.equipmentId}`} style={{ fontWeight: 600, color: '#183D32' }}>
                          {b.equipmentName}
                        </Link>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Owner: {b.ownerName}
                        </div>
                      </td>
                      <td className="font-mono" style={{ fontSize: '12.5px' }}>
                        {b.startDate} &rarr; {b.endDate}
                      </td>
                      <td className="font-mono">{b.rentalDays}</td>
                      <td className="font-mono" style={{ fontWeight: 600 }}>
                        &#8377;{Number(b.totalAmount).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                      <td>
                        {['PENDING', 'APPROVED'].includes(b.status) ? (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleCancel(b.id)}
                          >
                            Cancel
                          </button>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
