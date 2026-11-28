// frontend/src/pages/user/UserDashboard.jsx
import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import UserSidebar from "../../components/user/UserSidebar";
import UserHeader from "../../components/user/UserHeader";
import axios from "axios";
import { API_BASE_URL } from '../../config/api';

const themeEngineStyles = `
  /* Global Dark Mode Engine for User Dashboard */
  .user-layout-wrapper[data-user-theme="dark"] {
    background-color: #090d16;
    color: #f1f5f9;
  }

  .user-layout-wrapper[data-user-theme="dark"] .user-main,
  .user-layout-wrapper[data-user-theme="dark"] .user-content {
    background-color: #090d16 !important;
    color: #f1f5f9;
  }

  /* Page Wrappers across all User pages */
  .user-layout-wrapper[data-user-theme="dark"] .home-dashboard,
  .user-layout-wrapper[data-user-theme="dark"] .community-page,
  .user-layout-wrapper[data-user-theme="dark"] .connections-page,
  .user-layout-wrapper[data-user-theme="dark"] .meetings-page,
  .user-layout-wrapper[data-user-theme="dark"] .portfolio-page {
    background: linear-gradient(180deg, #090d16 0%, #0f172a 100%) !important;
    color: #f1f5f9 !important;
  }

  /* Cards, Panels, Modals, Tables & Surfaces */
  .user-layout-wrapper[data-user-theme="dark"] .kpi-box,
  .user-layout-wrapper[data-user-theme="dark"] .quick-pill-card,
  .user-layout-wrapper[data-user-theme="dark"] .panel-card,
  .user-layout-wrapper[data-user-theme="dark"] .dashboard-card,
  .user-layout-wrapper[data-user-theme="dark"] .feed-post-card,
  .user-layout-wrapper[data-user-theme="dark"] .quick-composer-card,
  .user-layout-wrapper[data-user-theme="dark"] .sidebar-widget,
  .user-layout-wrapper[data-user-theme="dark"] .my-posts-table-wrap,
  .user-layout-wrapper[data-user-theme="dark"] .my-post-mobile-card,
  .user-layout-wrapper[data-user-theme="dark"] .view-tabs-group,
  .user-layout-wrapper[data-user-theme="dark"] .date-filter-box,
  .user-layout-wrapper[data-user-theme="dark"] .tabs-container,
  .user-layout-wrapper[data-user-theme="dark"] .stat-card,
  .user-layout-wrapper[data-user-theme="dark"] .conn-card,
  .user-layout-wrapper[data-user-theme="dark"] .section-card,
  .user-layout-wrapper[data-user-theme="dark"] .conn-search-box,
  .user-layout-wrapper[data-user-theme="dark"] .meeting-tabs-wrapper,
  .user-layout-wrapper[data-user-theme="dark"] .meeting-card,
  .user-layout-wrapper[data-user-theme="dark"] .bottom-card-box,
  .user-layout-wrapper[data-user-theme="dark"] .item-card,
  .user-layout-wrapper[data-user-theme="dark"] .modal-content-custom,
  .user-layout-wrapper[data-user-theme="dark"] .modal-content,
  .user-layout-wrapper[data-user-theme="dark"] .view-modal-content,
  .user-layout-wrapper[data-user-theme="dark"] .form-modal-content,
  .user-layout-wrapper[data-user-theme="dark"] .qr-modal-card {
    background: #111827 !important;
    border-color: #1e293b !important;
    color: #f1f5f9 !important;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.45) !important;
  }

  /* Inner Rows & Subtle Surfaces */
  .user-layout-wrapper[data-user-theme="dark"] .feed-row-item,
  .user-layout-wrapper[data-user-theme="dark"] .meeting-row-card,
  .user-layout-wrapper[data-user-theme="dark"] .overview-item,
  .user-layout-wrapper[data-user-theme="dark"] .feed-action-btn,
  .user-layout-wrapper[data-user-theme="dark"] .secondary-action-btn,
  .user-layout-wrapper[data-user-theme="dark"] .meta-tag,
  .user-layout-wrapper[data-user-theme="dark"] .meta-pill,
  .user-layout-wrapper[data-user-theme="dark"] .meta-chip,
  .user-layout-wrapper[data-user-theme="dark"] .view-desc-card,
  .user-layout-wrapper[data-user-theme="dark"] .upload-box,
  .user-layout-wrapper[data-user-theme="dark"] .post-img-upload-box,
  .user-layout-wrapper[data-user-theme="dark"] .page-nav-btn {
    background: #1e293b !important;
    border-color: #334155 !important;
    color: #e2e8f0 !important;
  }

  .user-layout-wrapper[data-user-theme="dark"] .feed-row-item:hover,
  .user-layout-wrapper[data-user-theme="dark"] .meeting-row-card:hover,
  .user-layout-wrapper[data-user-theme="dark"] .quick-pill-card:hover {
    background: #253349 !important;
    border-color: #7c3aed !important;
  }

  /* Tables in Dark Mode */
  .user-layout-wrapper[data-user-theme="dark"] .community-table th {
    background: #1e293b !important;
    border-color: #334155 !important;
    color: #94a3b8 !important;
  }
  .user-layout-wrapper[data-user-theme="dark"] .community-table td {
    border-color: #1e293b !important;
    color: #e2e8f0 !important;
  }
  .user-layout-wrapper[data-user-theme="dark"] .community-table tr:hover td {
    background: #1a2234 !important;
  }

  /* Headings & Body Text Contrast */
  .user-layout-wrapper[data-user-theme="dark"] h1,
  .user-layout-wrapper[data-user-theme="dark"] h2,
  .user-layout-wrapper[data-user-theme="dark"] h3,
  .user-layout-wrapper[data-user-theme="dark"] h4,
  .user-layout-wrapper[data-user-theme="dark"] .panel-title,
  .user-layout-wrapper[data-user-theme="dark"] .conn-name {
    color: #f8fafc !important;
  }

  .user-layout-wrapper[data-user-theme="dark"] p,
  .user-layout-wrapper[data-user-theme="dark"] .post-body-text,
  .user-layout-wrapper[data-user-theme="dark"] .conn-role {
    color: #cbd5e1 !important;
  }

  /* Inputs & Form Controls */
  .user-layout-wrapper[data-user-theme="dark"] input,
  .user-layout-wrapper[data-user-theme="dark"] textarea,
  .user-layout-wrapper[data-user-theme="dark"] select,
  .user-layout-wrapper[data-user-theme="dark"] .input-field,
  .user-layout-wrapper[data-user-theme="dark"] .date-input-modern {
    background: #1e293b !important;
    border-color: #334155 !important;
    color: #f8fafc !important;
  }

  /* Borders & Dividers */
  .user-layout-wrapper[data-user-theme="dark"] .panel-header,
  .user-layout-wrapper[data-user-theme="dark"] .list-item,
  .user-layout-wrapper[data-user-theme="dark"] .card-view-footer,
  .user-layout-wrapper[data-user-theme="dark"] .view-header-row {
    border-color: #1e293b !important;
  }
`;

const UserDashboard = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("gf_user_theme") || "light");

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("gf_user_theme", next);
      return next;
    });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/user/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserData(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchUser();
    const handleProfileUpdate = () => fetchUser();
    window.addEventListener('userProfileUpdated', handleProfileUpdate);
    return () => window.removeEventListener('userProfileUpdated', handleProfileUpdate);
  }, []);

  return (
    <>
      <style>{themeEngineStyles}</style>
      <div className="user-layout-wrapper" data-user-theme={theme}>
        <UserSidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />
        <div className="user-main">
          <UserHeader
            onMenuClick={() => setIsMobileOpen(true)}
            userData={userData}
            theme={theme}
            toggleTheme={toggleTheme}
          />
          <div className="user-content">
            <Outlet />
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDashboard;