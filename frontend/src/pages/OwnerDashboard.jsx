import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/equipment/my'), api.get('/bookings/owner')])
      .then(([eqRes, bkRes]) => {
        setEquipment(eqRes.data);
        setBookings(bkRes.data);
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to load owner dashboard data.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBookingAction = async (bookingId, action) => {
    setMessage({ type: '', text: '' });
    try {
      await api.put(`/bookings/${bookingId}/${action}`, {});
      setMessage({ type: 'success', text: `Booking updated (${action}).` });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed.' });
    }
  };

  const handleDeleteEquipment = async (id) => {
    if (!window.confirm('Delete this equipment listing?')) return;
    setMessage({ type: '', text: '' });
    try {
      await api.delete(`/equipment/${id}`);
      setMessage({ type: 'success', text: 'Equipment listing deleted.' });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete equipment.' });
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;
  const activeCount = bookings.filter((b) => b.status === 'ACTIVE').length;
  const totalRevenue = bookings
    .filter((b) => ['APPROVED', 'ACTIVE', 'COMPLETED'].includes(b.status))
    .reduce((sum, b) => sum + Number(b.rentalAmount), 0);

  return (
    <>
      <div className="dashboard-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="eyebrow">Owner Operations</span>
            <h1 className="page-title" style={{ fontSize: '2rem', marginTop: '4px' }}>
              {user?.fullName} — Inventory &amp; Requests
            </h1>
          </div>
          <Link to="/owner/equipment/new" className="btn btn-primary">
            + Add New Equipment
          </Link>
        </div>
      </div>

      <div className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Listed Equipment</div>
            <div className="stat-value">{String(equipment.length).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Requests</div>
            <div className="stat-value">{String(pendingCount).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Rentals</div>
            <div className="stat-value">{String(activeCount).padStart(3, '0')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Rental Earnings</div>
            <div className="stat-value">&#8377;{totalRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {message.text}
          </div>
        )}

        {/* Booking Requests Table */}
        <div className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>Booking Requests &amp; Active Rentals</h2>
          {loading ? (
            <p>Loading requests...</p>
          ) : bookings.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No booking requests received yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Equipment</th>
                    <th>Customer</th>
                    <th>Dates</th>
                    <th>Rental Fee</th>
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
                      <td style={{ fontWeight: 600 }}>{b.equipmentName}</td>
                      <td>
                        <div>{b.customerName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{b.customerEmail}</div>
                      </td>
                      <td className="font-mono" style={{ fontSize: '12.5px' }}>
                        {b.startDate} &rarr; {b.endDate} ({b.rentalDays}d)
                      </td>
                      <td className="font-mono" style={{ fontWeight: 600 }}>
                        &#8377;{Number(b.rentalAmount).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {b.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleBookingAction(b.id, 'approve')}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleBookingAction(b.id, 'reject')}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {b.status === 'APPROVED' && (
                            <button
                              type="button"
                              className="btn btn-accent btn-sm"
                              onClick={() => handleBookingAction(b.id, 'active')}
                            >
                              Mark Rented
                            </button>
                          )}
                          {b.status === 'ACTIVE' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleBookingAction(b.id, 'complete')}
                            >
                              Mark Returned
                            </button>
                          )}
                          {['REJECTED', 'COMPLETED', 'CANCELLED'].includes(b.status) && (
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Closed</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Owner Equipment Inventory */}
        <div className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>My Equipment Inventory</h2>
          {loading ? (
            <p>Loading inventory...</p>
          ) : equipment.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              You haven&apos;t listed any equipment yet.{' '}
              <Link to="/owner/equipment/new" style={{ color: '#183D32', fontWeight: 600 }}>
                Add your first listing
              </Link>
              .
            </p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Serial</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Daily Rate</th>
                    <th>Deposit</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {equipment.map((eq) => (
                    <tr key={eq.id}>
                      <td className="font-mono" style={{ fontSize: '12px' }}>
                        {eq.serialCode}
                      </td>
                      <td style={{ fontWeight: 600 }}>{eq.name}</td>
                      <td>{eq.categoryName}</td>
                      <td className="font-mono">&#8377;{Number(eq.dailyPrice).toLocaleString('en-IN')}</td>
                      <td className="font-mono">&#8377;{Number(eq.securityDeposit).toLocaleString('en-IN')}</td>
                      <td>
                        <StatusBadge status={eq.available ? 'AVAILABLE' : 'UNAVAILABLE'} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Link to={`/owner/equipment/edit/${eq.id}`} className="btn btn-outline btn-sm">
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteEquipment(eq.id)}
                          >
                            Delete
                          </button>
                        </div>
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
