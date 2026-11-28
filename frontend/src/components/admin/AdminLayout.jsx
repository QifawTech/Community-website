import React, { useState, useEffect } from 'react';
import AdminSidebar from './AdminSidebar';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

const AdminLayout = ({ children }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null); 

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = String(localStorage.getItem('role') || '').trim().toLowerCase();
    if (!token || role !== 'admin') {
      window.location.href = '/';
      return;
    }
    const fetchAdmin = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/profile`);
        const data = await res.json();
        setAdminData(data);
      } catch (error) { console.error(error); }
    };
    fetchAdmin();
  }, []);

  const toggleMinimize = () => setIsMinimized(!isMinimized);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa', width: '100%' }}>
      
      {/* === DESKTOP SIDEBAR === */}
      <div 
        className="d-none d-md-block"
        style={{
          width: isMinimized ? '85px' : '260px',
          transition: 'width 0.3s ease',
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          backgroundColor: '#12161a',
          zIndex: 1050,
          overflow: 'visible'
        }}
      >
        <AdminSidebar 
          adminData={adminData} 
          isMinimized={isMinimized} 
          toggleMinimize={toggleMinimize} 
        />
      </div>

      {/* === MOBILE HEADER & SIDEBAR === */}
      <div className="d-md-none" style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1050 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#12161a', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => setIsMobileMenuOpen(true)} style={{ background: 'none', border: 'none', color: '#fff' }} aria-label="Open menu">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/', { replace: true }); }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(220, 53, 69, 0.14)', color: '#f87171', border: '1px solid rgba(220, 53, 69, 0.35)', borderRadius: '8px', padding: '6px 10px', fontSize: '12.5px', fontWeight: 600 }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>

      <div 
        className={`d-md-none ${isMobileMenuOpen ? 'mobile-open' : ''}`} 
        style={{ position: 'fixed', top: 0, left: 0, zIndex: 1060, transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.3s', width: '260px', height: '100dvh', maxHeight: '100dvh', backgroundColor: '#12161a', overflow: 'hidden' }}
      >
         <AdminSidebar adminData={adminData} isMinimized={false} toggleMinimize={() => setIsMobileMenuOpen(false)} />
      </div>

      {isMobileMenuOpen && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} 
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* === MAIN CONTENT === */}
      <div 
        style={{ 
          flexGrow: 1, 
          padding: '30px', 
          transition: 'margin-left 0.3s ease', 
          marginLeft: isMinimized ? '85px' : '260px',
          width: isMinimized ? 'calc(100% - 85px)' : 'calc(100% - 260px)',
          minWidth: 0,
          overflowX: 'hidden',
          minHeight: '100vh',
          paddingTop: '30px' 
        }}
        className="main-content-responsive"
      >
        {children}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .main-content-responsive { 
            margin-left: 0 !important; 
            width: 100% !important;
            padding: 76px 14px 24px 14px !important; 
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;