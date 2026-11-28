// frontend/src/components/user/UserSidebar.jsx
import React, { useState, useEffect } from "react";
import { 
  Home, 
  Menu, 
  X, 
  Calendar, 
  Megaphone,
  User, 
  Users, 
  Search, 
  UserPlus,
  MessageSquare,
  Briefcase,
  LogOut,
  Mail,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import logoImage from "../../assets/Logo.png";

const sidebarStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .user-sidebar,
  .user-sidebar * {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
    box-sizing: border-box;
  }

  .user-sidebar {
    background: linear-gradient(180deg, #0f172a 0%, #111827 100%) !important;
    border-right: 1px solid rgba(255, 255, 255, 0.07) !important;
    position: relative;
    z-index: 200;
    transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    overflow: visible;
  }

  @media (max-width: 768px) {
    .user-sidebar {
      position: fixed !important;
      top: 0;
      left: 0;
      height: 100dvh !important;
      max-height: 100dvh !important;
      overflow: hidden !important;
      z-index: 1050 !important;
    }
  }

  /* Header & Brand */
  .user-sidebar .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 76px;
    padding: 0 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    white-space: nowrap;
  }

  .user-sidebar.collapsed .sidebar-header {
    justify-content: center;
    padding: 0 10px;
  }

  .user-sidebar .sidebar-brand-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    overflow: hidden;
  }

  .user-sidebar .sidebar-logo-ring {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    padding: 2px;
    background: linear-gradient(135deg, #7c3aed, #ec4899);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
  }

  .user-sidebar .sidebar-brand-logo {
    width: 100%;
    height: 100%;
    border-radius: 10px;
    object-fit: cover;
    background: #0f172a;
    display: block;
  }

  .user-sidebar .sidebar-brand-fallback {
    width: 100%;
    height: 100%;
    border-radius: 10px;
    background: #0f172a;
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .user-sidebar .sidebar-brand-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .user-sidebar .sidebar-brand-title {
    color: #f8fafc;
    font-size: 17.5px;
    font-weight: 800;
    margin: 0;
    letter-spacing: -0.02em;
    white-space: nowrap;
    line-height: 1.2;
  }

  .user-sidebar .sidebar-brand-sub {
    color: #94a3b8;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-top: 2px;
  }

  .user-sidebar .sidebar-toggle-btn {
    background: rgba(255, 255, 255, 0.05) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    color: #94a3b8 !important;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  .user-sidebar .sidebar-toggle-btn:hover {
    background: rgba(255, 255, 255, 0.12) !important;
    color: #ffffff !important;
  }

  /* Navigation Items */
  .user-sidebar .sidebar-nav {
    padding: 16px 12px !important;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .user-sidebar.collapsed .sidebar-nav {
    padding: 16px 10px !important;
  }

  .user-sidebar .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 14px !important;
    border-radius: 12px !important;
    color: #94a3b8 !important;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-decoration: none;
    transition: all 0.2s ease;
    position: relative;
  }

  .user-sidebar.collapsed .nav-item {
    padding: 11px !important;
    justify-content: center !important;
  }

  .user-sidebar .nav-item:hover {
    background: rgba(255, 255, 255, 0.06) !important;
    color: #f8fafc !important;
  }

  .user-sidebar .nav-item.active {
    background: linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%) !important;
    color: #ffffff !important;
    font-weight: 600;
    box-shadow: 0 6px 16px -4px rgba(124, 58, 237, 0.45);
  }

  .user-sidebar .nav-item svg,
  .user-sidebar .sidebar-logout-btn svg {
    flex-shrink: 0;
  }

  .user-sidebar .nav-item span,
  .user-sidebar .sidebar-logout-btn span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Custom Thin Scrollbar */
  .user-sidebar .sidebar-nav::-webkit-scrollbar {
    width: 4px;
  }
  .user-sidebar .sidebar-nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.12);
    border-radius: 10px;
  }

  /* Footer Logout */
  .user-sidebar .sidebar-footer {
    margin-top: auto;
    flex-shrink: 0;
    padding: 14px 12px calc(14px + env(safe-area-inset-bottom, 0px)) 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
  }

  .user-sidebar .sidebar-logout-btn {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 11px 14px;
    background: rgba(239, 68, 68, 0.08);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.16);
    border-radius: 12px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    gap: 12px;
    transition: all 0.2s ease;
  }
  .user-sidebar .sidebar-logout-btn:hover {
    background: rgba(239, 68, 68, 0.16);
    color: #fca5a5;
    border-color: rgba(239, 68, 68, 0.3);
  }
`;

const UserSidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/"); 
  };

  const menuItems = [
    { name: "Home", path: "/user", icon: Home },
    { name: "Community", path: "/user/community", icon: Users },
    { name: "Discover Members", path: "/user/discover", icon: Search },
    { name: "Connections", path: "/user/connections", icon: UserPlus },
    { name: "Meetings", path: "/user/meetings", icon: Calendar },
    { name: "My Portfolio", path: "/user/portfolio", icon: Briefcase },
    { name: "Messages", path: "/user/messages", icon: MessageSquare },
    { name: "Announcements", path: "/user/announcements", icon: Megaphone },
    { name: "My Profile", path: "/user/profile", icon: User },
    { name: "Invitations", path: "/user/invitations", icon: Mail },
  ];

  return (
    <>
      <style>{sidebarStyles}</style>

      {isMobileOpen && (
        <div className="sidebar-backdrop" onClick={() => setIsMobileOpen(false)} />
      )}
      
      <aside 
        className={`user-sidebar ${isCollapsed ? "collapsed" : ""} ${isMobileOpen ? "mobile-open" : ""}`}
        style={{ display: "flex", flexDirection: "column" }}
      >
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="d-none d-md-flex"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            position: "absolute",
            top: "25px",
            right: "-13px",
            zIndex: 40,
            width: "26px",
            height: "26px",
            borderRadius: "50%",
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(15, 23, 42, 0.18)",
            color: "#7c3aed"
          }}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        <div className="sidebar-header">
          <div className="sidebar-brand-wrap">
            <div className="sidebar-logo-ring">
              {!logoError ? (
                <img
                  src={logoImage}
                  alt="GenFounders"
                  className="sidebar-brand-logo"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="sidebar-brand-fallback">GF</div>
              )}
            </div>
            {!isCollapsed && (
              <div className="sidebar-brand-text">
                <h1 className="sidebar-brand-title">GenFounders</h1>
                <span className="sidebar-brand-sub">Founder Portal</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="sidebar-toggle-btn d-md-none"
            title="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/user"}
              onClick={() => setIsMobileOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              style={{ justifyContent: isCollapsed ? "center" : "flex-start" }}
              title={isCollapsed ? item.name : ""}
            >
              <item.icon size={19} />
              {!isCollapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            onClick={handleLogout}
            className="sidebar-logout-btn"
            style={{ justifyContent: isCollapsed ? "center" : "flex-start" }}
            title={isCollapsed ? "Logout" : ""}
          >
            <LogOut size={19} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default UserSidebar;