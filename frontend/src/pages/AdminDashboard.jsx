import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('equipment');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadAdminData = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/equipment'),
      api.get('/admin/bookings'),
    ])
      .then(([stRes, uRes, eqRes, bkRes]) => {
        setStats(stRes.data);
        setUsers(uRes.data);
        setEquipment(eqRes.data);
        setBookings(bkRes.data);
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to load administrator data.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleVerify = async (id) => {
    try {
      await api.put(`/admin/equipment/${id}/verify`);
      setMessage({ type: 'success', text: 'Equipment verification status updated.' });
      loadAdminData();
    } catch {
      setMessage({ type: 'error', text: 'Failed to update verification.' });
    }
  };

  const handleToggleUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/toggle-active`);
      setMessage({ type: 'success', text: 'User account status updated.' });
      loadAdminData();
    } catch {
      setMessage({ type: 'error', text: 'Failed to update user status.' });
    }
  };

  return (
    <>
      <div className="dashboard-header">
        <div className="container">
          <span className="eyebrow">Platform Administration</span>
          <h1 className="page-title" style={{ fontSize: '2rem', marginTop: '4px' }}>
            Admin Control Center
          </h1>
        </div>
      </div>

      <div className="container">
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Registered Users</div>
              <div className="stat-value">{String(stats.totalUsers).padStart(3, '0')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Equipment</div>
              <div className="stat-value">{String(stats.totalEquipment).padStart(3, '0')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Bookings</div>
              <div className="stat-value">{String(stats.totalBookings).padStart(3, '0')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending Bookings</div>
              <div className="stat-value">{String(stats.pendingBookings).padStart(3, '0')}</div>
            </div>
          </div>
        )}

        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'equipment' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('equipment')}
          >
            Manage Equipment ({equipment.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'bookings' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('bookings')}
          >
            All Bookings ({bookings.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('users')}
          >
            Manage Users ({users.length})
          </button>
        </div>

        {loading ? (
          <div className="panel-card">Loading platform records...</div>
        ) : activeTab === 'equipment' ? (
          <div className="panel-card">
            <h2 style={{ marginTop: 0, fontSize: '18px' }}>All Equipment Listings</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Serial</th>
                    <th>Equipment</th>
                    <th>Owner</th>
                    <th>Daily Rate</th>
                    <th>Verified</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {equipment.map((eq) => (
                    <tr key={eq.id}>
                      <td className="font-mono" style={{ fontSize: '12px' }}>{eq.serialCode}</td>
                      <td style={{ fontWeight: 600 }}>{eq.name}</td>
                      <td>{eq.ownerName}</td>
                      <td className="font-mono">&#8377;{Number(eq.dailyPrice).toLocaleString('en-IN')}</td>
                      <td>
                        <StatusBadge status={eq.verified ? 'APPROVED' : 'PENDING'} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleVerify(eq.id)}
                        >
                          {eq.verified ? 'Unverify' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'bookings' ? (
          <div className="panel-card">
            <h2 style={{ marginTop: 0, fontSize: '18px' }}>Platform Bookings</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Equipment</th>
                    <th>Customer</th>
                    <th>Owner</th>
                    <th>Dates</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="font-mono" style={{ fontWeight: 600 }}>{b.bookingReference}</td>
                      <td style={{ fontWeight: 600 }}>{b.equipmentName}</td>
                      <td>{b.customerName}</td>
                      <td>{b.ownerName}</td>
                      <td className="font-mono" style={{ fontSize: '12px' }}>{b.startDate} &rarr; {b.endDate}</td>
                      <td className="font-mono">&#8377;{Number(b.totalAmount).toLocaleString('en-IN')}</td>
                      <td><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="panel-card">
            <h2 style={{ marginTop: 0, fontSize: '18px' }}>Registered Users</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>City</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="font-mono">{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                      <td>{u.email}</td>
                      <td>{u.city || '—'}</td>
                      <td><span className="role-tag">{u.role}</span></td>
                      <td><StatusBadge status={u.active ? 'AVAILABLE' : 'REJECTED'} /></td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleUser(u.id)}
                        >
                          {u.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
