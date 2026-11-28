import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="font-serif" style={{ fontSize: '26px', color: '#FFFFFF', marginBottom: '10px' }}>
              RentEase
            </div>
            <p style={{ margin: 0, fontSize: '14px', maxWidth: '340px', lineHeight: 1.6 }}>
              Verified peer-to-peer and commercial equipment rental marketplace connecting project teams with specialized tools across India.
            </p>
          </div>
          <div>
            <div className="eyebrow" style={{ color: '#DCE7DD', marginBottom: '12px' }}>Marketplace</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <Link to="/marketplace">Browse All Equipment</Link>
              <Link to="/register">Register as Equipment Owner</Link>
              <Link to="/login">Customer &amp; Owner Sign In</Link>
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ color: '#DCE7DD', marginBottom: '12px' }}>Architecture</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
              <span>Java 17 &bull; Spring Boot 3</span>
              <span>PostgreSQL &bull; Hibernate JPA</span>
              <span>React 18 &bull; REST API</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 RentEase Marketplace. Final-Year Engineering Project.</span>
          <span className="font-mono">REST API &bull; SPRING BOOT &bull; POSTGRESQL</span>
        </div>
      </div>
    </footer>
  );
}
