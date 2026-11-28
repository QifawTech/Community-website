import React from 'react';
import { 
  LayoutDashboard, Users, Briefcase, UserCheck, Layers, 
  Share2, Calendar, Megaphone, BarChart2, Settings, LogOut, UserCircle,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';

const AdminSidebar = ({ adminData, isMinimized, toggleMinimize }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  // 🌟 Safe Image URL Helper
  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("blob")) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={22} />, path: '/admin', end: true },
    { name: 'Membership Requests', icon: <Users size={22} />, path: '/admin/requests' },
    { name: 'Batch Management', icon: <Layers size={22} />, path: '/admin/batches' },
    { name: 'Business Management', icon: <Briefcase size={22} />, path: '/admin/businesses' },
    { name: 'Business Categories', icon: <Layers size={22} />, path: '/admin/categories' },
    { name: 'Meetings & Events', icon: <Calendar size={22} />, path: '/admin/meetings' },
    { name: 'Announcements', icon: <Megaphone size={22} />, path: '/admin/announcements' },
    { name: 'Settings', icon: <Settings size={22} />, path: '/admin/settings' },
  ];

  const getLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: isMinimized ? '0px' : '14px',
    padding: '12px 14px',
    color: isActive ? '#ffffff' : '#a0aab2',
    backgroundColor: isActive ? '#dc3545' : 'transparent',
    textDecoration: 'none',
    borderRadius: '10px',
    fontWeight: 500,
    fontSize: '14px',
    transition: 'all 0.2s',
    justifyContent: isMinimized ? 'center' : 'flex-start',
    width: '100%',
    marginBottom: '4px',
    whiteSpace: 'nowrap'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '20px 15px', position: 'relative' }}>
      
      <style>{`
        .sidebar-nav-scroll::-webkit-scrollbar { display: none; }
        .sidebar-nav-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Minimize Button - Neat-a Right Side la */}
      <button 
        onClick={toggleMinimize}
        style={{
          position: 'absolute', top: '24px', right: '-13px', zIndex: 1060,
          width: '26px', height: '26px', borderRadius: '50%',
          background: '#fff', border: '1px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
        }}
        className="d-none d-md-flex"
      >
        {isMinimized ? <ChevronRight size={16} color="#dc3545" /> : <ChevronLeft size={16} color="#dc3545" />}
      </button>

      {/* Profile Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMinimized ? '0' : '12px', paddingBottom: '20px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', justifyContent: isMinimized ? 'center' : 'flex-start' }}>
        <div style={{ width: '45px', height: '45px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'rgba(220, 53, 69, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {adminData?.profileImage ? (
            <img 
              src={getSafeImageUrl(adminData.profileImage)} 
              alt="Admin" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              onError={(e) => { 
                e.target.style.display = 'none'; 
                e.target.nextSibling.style.display = 'flex'; 
              }} 
            />
          ) : null}
          <div style={{ display: adminData?.profileImage ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <UserCircle size={40} color="#dc3545" />
          </div>
        </div>
        {!isMinimized && (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: '15px' }}>{adminData?.fullName || adminData?.username || 'Admin GF'}</span>
            <span style={{ color: '#a0aab2', fontSize: '12px' }}>Super Admin</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {menuItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path}
            end={item.end}
            style={({ isActive }) => getLinkStyle(isActive)}
            title={item.name}
          >
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</span> 
            {!isMinimized && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ marginTop: '12px', paddingTop: '12px', paddingBottom: 'env(safe-area-inset-bottom, 4px)', borderTop: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }}>
        <button 
          onClick={handleLogout} 
          style={{ ...getLinkStyle(false), color: '#dc3545', width: '100%', border: 'none', background: 'transparent', cursor: 'pointer' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><LogOut size={22} /></span> 
          {!isMinimized && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;