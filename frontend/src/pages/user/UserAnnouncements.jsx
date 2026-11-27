import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { 
  Megaphone, Bell, CheckCircle2, Clock, Loader2, Pin, X, 
  Eye, ChevronLeft, ChevronRight, Inbox, FileText, Download, Sparkles
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const socket = io(API_BASE_URL);

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .announcements-page { 
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%); 
    min-height: 100vh; 
    width: 100%;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
    padding: 24px 28px 60px 28px;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .ann-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }
  
  /* Toast Notification */
  .toast-notification {
    position: fixed;
    top: 82px;
    right: 28px;
    background: #ffffff;
    border-left: 5px solid #7c3aed;
    padding: 16px 20px;
    border-radius: 14px;
    box-shadow: 0 15px 35px rgba(15, 23, 42, 0.15);
    border-top: 1px solid #f1f5f9;
    border-right: 1px solid #f1f5f9;
    border-bottom: 1px solid #f1f5f9;
    display: flex;
    align-items: center;
    gap: 14px;
    z-index: 2000;
    cursor: pointer;
    animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes slideInRight { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }

  /* Hero Banner */
  .ann-banner { 
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%); 
    border-radius: 22px; 
    padding: 32px 36px; 
    color: white; 
    display: flex; 
    align-items: center; 
    justify-content: space-between; 
    gap: 24px;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25); 
    margin-bottom: 24px; 
    position: relative; 
    overflow: hidden; 
  }
  .ann-banner::before { 
    content: ""; 
    position: absolute; 
    top: -60px; 
    right: 8%; 
    width: 280px; 
    height: 280px; 
    background: radial-gradient(circle, rgba(167, 139, 250, 0.22) 0%, transparent 70%); 
    border-radius: 50%; 
    pointer-events: none;
  }

  .unread-stat-box {
    z-index: 2;
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    padding: 18px 30px;
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 1px solid rgba(255, 255, 255, 0.2);
    flex-shrink: 0;
  }

  /* Filter Toolbar */
  .filter-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .filter-pill-group {
    display: inline-flex;
    gap: 6px;
    background: #ffffff;
    padding: 6px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
  }

  .filter-btn { 
    padding: 8px 18px; 
    border-radius: 10px; 
    font-size: 13.5px; 
    font-weight: 600; 
    font-family: 'Inter', sans-serif;
    cursor: pointer; 
    border: none; 
    background: transparent; 
    color: #64748b; 
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .filter-btn:hover { background: #f8fafc; color: #0f172a; }
  .filter-btn.active { 
    background: linear-gradient(135deg, #4c1d95, #7c3aed); 
    color: #fff; 
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
  }

  .filter-count-pill {
    background: #f1f5f9;
    color: #475569;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
  }
  .filter-btn.active .filter-count-pill {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }

  /* Desktop Table */
  .table-wrapper { 
    background: #ffffff; 
    border-radius: 20px; 
    box-shadow: 0 4px 24px -4px rgba(15, 23, 42, 0.04); 
    border: 1px solid #e2e8f0; 
    overflow: hidden; 
    width: 100%;
  }
  .pro-table { width: 100%; border-collapse: collapse; text-align: left; }
  .pro-table th { 
    background: #f8fafc; 
    color: #64748b; 
    font-size: 11.5px; 
    font-weight: 700; 
    text-transform: uppercase; 
    letter-spacing: 0.06em; 
    padding: 16px 22px; 
    border-bottom: 1px solid #e2e8f0; 
  }
  .pro-table td { 
    padding: 18px 22px; 
    background: #ffffff; 
    border-bottom: 1px solid #f1f5f9; 
    vertical-align: middle; 
    transition: background 0.2s; 
  }
  .pro-table tr:hover td { background: #faf5ff; cursor: pointer; }
  .pro-table tr:last-child td { border-bottom: none; }

  .ann-row-title {
    font-weight: 700;
    color: #0f172a;
    font-size: 15px;
  }
  .ann-row-excerpt {
    font-size: 13px;
    color: #64748b;
    margin-top: 4px;
    max-width: 560px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ann-file-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #eff6ff;
    color: #2563eb;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    border: 1px solid #dbeafe;
  }

  .ann-status-read {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 600;
    color: #059669;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    padding: 4px 10px;
    border-radius: 20px;
  }

  .ann-status-new {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 700;
    color: #7c3aed;
    background: #f3e8ff;
    border: 1px solid #ddd6fe;
    padding: 4px 10px;
    border-radius: 20px;
  }

  .view-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: #334155;
    cursor: pointer;
    transition: all 0.2s;
  }
  .pro-table tr:hover .view-action-btn {
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    border-color: transparent;
  }

  /* Mobile Card List */
  .mobile-list-wrapper {
    display: none;
    flex-direction: column;
    gap: 14px;
  }

  .mobile-card { 
    background: #ffffff; 
    border-radius: 16px; 
    padding: 18px; 
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04); 
    border: 1px solid #e2e8f0; 
    display: flex; 
    flex-direction: column; 
    gap: 10px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: pointer;
  }
  .mobile-card.unread {
    border-left: 4px solid #7c3aed;
    background: linear-gradient(180deg, #faf5ff 0%, #ffffff 100%);
  }
  .mobile-card:active {
    transform: scale(0.99);
  }
  .mobile-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .mobile-card-title { font-size: 15.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; line-height: 1.35; }
  .mobile-card-date { font-size: 11.5px; color: #64748b; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; flex-shrink: 0; font-weight: 500; }
  .mobile-card-msg { font-size: 13.5px; color: #475569; line-height: 1.5; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .mobile-card-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 12px; margin-top: 2px; }

  /* Modal */
  .ann-modal-overlay { 
    position: fixed; inset: 0; background: rgba(9, 13, 22, 0.75); backdrop-filter: blur(6px); 
    display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; 
    animation: fadeIn 0.25s ease-out;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .ann-modal { 
    background: #ffffff; width: 100%; max-width: 720px; border-radius: 24px; 
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4); position: relative; 
    max-height: 88vh; display: flex; flex-direction: column; 
    animation: slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1); overflow: hidden;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(30px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
  
  .modal-header { padding: 28px 34px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; position: relative; }
  .modal-body { padding: 32px 34px; overflow-y: auto; flex: 1; font-size: 15.5px; color: #334155; line-height: 1.75; white-space: pre-wrap; word-break: break-word; }
  .modal-footer { padding: 18px 34px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; background: #ffffff; }

  .modal-attachment-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 12px 16px;
    border-radius: 12px;
    text-decoration: none;
    color: #2563eb;
    font-weight: 600;
    transition: all 0.2s;
  }

  /* Pagination */
  .pagination-container { display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 26px; }
  .page-btn { width: 38px; height: 38px; display: flex; justify-content: center; align-items: center; border-radius: 10px; border: 1px solid #e2e8f0; background: #ffffff; cursor: pointer; color: #334155; transition: all 0.2s; }
  .page-btn:hover:not(:disabled) { background: #f3e8ff; border-color: #d8b4fe; color: #6b21a8; }
  .page-btn:disabled { opacity: 0.45; cursor: not-allowed; }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .announcements-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .ann-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .filter-pill-group,
  [data-user-theme="dark"] .table-wrapper,
  [data-user-theme="dark"] .mobile-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .mobile-card.unread {
    background: linear-gradient(180deg, rgba(124, 58, 237, 0.14) 0%, #0f172a 100%) !important;
    border-left: 4px solid #8b5cf6 !important;
  }

  [data-user-theme="dark"] .filter-btn {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .filter-btn:hover {
    background: #162032 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .filter-btn.active {
    color: #ffffff !important;
  }
  [data-user-theme="dark"] .filter-count-pill {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .pro-table th {
    background: #162032 !important;
    color: #94a3b8 !important;
    border-bottom-color: #1e293b !important;
  }
  [data-user-theme="dark"] .pro-table td {
    background: #0f172a !important;
    border-bottom-color: #1e293b !important;
    color: #e2e8f0 !important;
  }
  [data-user-theme="dark"] .pro-table tr:hover td {
    background: #131c31 !important;
  }

  [data-user-theme="dark"] .ann-row-title,
  [data-user-theme="dark"] .mobile-card-title,
  [data-user-theme="dark"] .announcements-page h3 {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .ann-row-excerpt,
  [data-user-theme="dark"] .mobile-card-msg {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .ann-file-chip {
    background: rgba(56, 189, 248, 0.16) !important;
    color: #7dd3fc !important;
    border-color: rgba(56, 189, 248, 0.3) !important;
  }

  [data-user-theme="dark"] .ann-status-read {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border-color: rgba(52, 211, 153, 0.3) !important;
  }

  [data-user-theme="dark"] .ann-status-new {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.32) !important;
  }

  [data-user-theme="dark"] .view-action-btn,
  [data-user-theme="dark"] .page-btn {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .mobile-card-footer {
    border-top-color: #1e293b !important;
  }

  /* Dark Mode Modal & Toast */
  [data-user-theme="dark"] .ann-modal,
  [data-user-theme="dark"] .toast-notification {
    background: #0f172a !important;
    border-color: #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modal-header,
  [data-user-theme="dark"] .modal-footer,
  [data-user-theme="dark"] .modal-attachment-card {
    background: #162032 !important;
    border-color: #1e293b !important;
  }
  [data-user-theme="dark"] .modal-header h2,
  [data-user-theme="dark"] .modal-attachment-card p:first-child,
  [data-user-theme="dark"] .toast-notification h4 {
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modal-body {
    color: #cbd5e1 !important;
  }

  @media (max-width: 768px) {
    .announcements-page { padding: 16px 12px 40px 12px; }
    .ann-banner { flex-direction: column; align-items: flex-start; padding: 22px 20px; gap: 18px; border-radius: 18px; }
    .ann-banner h1 { font-size: 22px !important; }
    .unread-stat-box { width: 100%; flex-direction: row; justify-content: space-between; padding: 14px 20px; box-sizing: border-box; }
    .unread-stat-box span:first-child { font-size: 26px !important; }
    .unread-stat-box span:last-child { margin-top: 0 !important; }
    .filter-pill-group { width: 100%; display: flex; }
    .filter-btn { flex: 1; justify-content: center; padding: 9px 12px; font-size: 13px; }
    .table-wrapper { display: none; }
    .mobile-list-wrapper { display: flex; }
    .pagination-container { margin-top: 20px; }
    .modal-header { padding: 20px; }
    .modal-header h2 { font-size: 19px !important; }
    .modal-body { padding: 20px; font-size: 14.5px; }
    .modal-footer { padding: 14px 20px; }
    .toast-notification { top: 72px; right: 12px; left: 12px; width: auto; }
  }
`;

const ITEMS_PER_PAGE = 5;

const UserAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [selectedAnn, setSelectedAnn] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [toastData, setToastData] = useState(null);

  const getSafeImageUrl = (url) => {
    if (!url || typeof url !== 'string' || url === '[object Object]' || url === 'undefined') return "#";
    let cleanUrl = url.trim();
    if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
      return cleanUrl;
    }
    if (cleanUrl.startsWith("/")) cleanUrl = cleanUrl.slice(1);
    return `${API_BASE_URL}/${cleanUrl}`;
  };

  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/announcements`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnnouncements(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();

    socket.on("newAnnouncement", (data) => {
      fetchAnnouncements();
      setToastData(data);
      setTimeout(() => setToastData(null), 5000);
    });

    return () => socket.off("newAnnouncement");
  }, []);

  const handleAnnouncementClick = async (ann) => {
    setSelectedAnn(ann);
    if (!ann.isRead) {
      try {
        const token = localStorage.getItem("token");
        await axios.put(`${API_BASE_URL}/api/user/announcements/${ann.id}/read`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAnnouncements(prev => prev.map(a => a.id === ann.id ? { ...a, isRead: true } : a));
      } catch (error) {
        console.log("Failed to mark read", error);
      }
    }
  };

  const filteredData = announcements.filter(ann => {
    if (filter === "Unread") return !ann.isRead;
    return true;
  });

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentAnnouncements = filteredData.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [filter]);

  const unreadCount = announcements.filter(a => !a.isRead).length;

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}><Loader2 className="animate-spin" size={40} color="#7c3aed" /></div>;

  return (
    <>
      <style>{styles}</style>
      
      {toastData && (
        <div className="toast-notification" onClick={() => { setToastData(null); fetchAnnouncements(); }}>
          <div style={{ background: "rgba(139, 92, 246, 0.16)", padding: "10px", borderRadius: "12px", flexShrink: 0 }}>
            <Bell size={20} color="#8b5cf6" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{ margin: "0 0 3px 0", fontSize: "14px", fontWeight: "700" }}>New Announcement!</h4>
            <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{toastData.title || "A new announcement has been posted."}</p>
          </div>
          <X size={16} color="#94a3b8" style={{ cursor: "pointer", flexShrink: 0 }} onClick={(e) => { e.stopPropagation(); setToastData(null); }} />
        </div>
      )}

      <div className="announcements-page">
        <div className="ann-container">
          
          {/* Hero Banner */}
          <div className="ann-banner fade-in-up">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "12px", borderRadius: "14px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Megaphone size={26} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> GenFounders Updates
                  </div>
                  <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>Announcements</h1>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", maxWidth: "620px", lineHeight: "1.6" }}>
                Stay informed with the latest community news, feature releases, and important alerts from the leadership team.
              </p>
            </div>

            <div className="unread-stat-box">
              <span style={{ fontSize: "36px", fontWeight: "800", color: "#fff", lineHeight: "1" }}>{unreadCount}</span>
              <span style={{ fontSize: "11.5px", fontWeight: "700", color: "#ddd6fe", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "6px" }}>Unread Updates</span>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="filter-toolbar fade-in-up delay-1">
            <div className="filter-pill-group">
              <button className={`filter-btn ${filter === "All" ? "active" : ""}`} onClick={() => setFilter("All")}>
                All Updates
                <span className="filter-count-pill">
                  {announcements.length}
                </span>
              </button>
              <button className={`filter-btn ${filter === "Unread" ? "active" : ""}`} onClick={() => setFilter("Unread")}>
                Unread
                {unreadCount > 0 && (
                  <span className="filter-count-pill">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* DESKTOP Table View */}
          <div className="table-wrapper fade-in-up delay-2">
            <table className="pro-table">
              <thead>
                <tr>
                  <th style={{ width: "54px" }}>#</th>
                  <th>Announcement</th>
                  <th style={{ width: "160px" }}>Date</th>
                  <th style={{ width: "180px" }}>Attachment</th>
                  <th style={{ width: "130px" }}>Status</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentAnnouncements.length > 0 ? currentAnnouncements.map((ann, index) => (
                  <tr key={ann.id} onClick={() => handleAnnouncementClick(ann)}>
                    <td style={{ color: "#94a3b8", fontWeight: "700", fontSize: "13.5px" }}>{startIndex + index + 1}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {!ann.isRead && <span style={{ width: "8px", height: "8px", background: "#8b5cf6", borderRadius: "50%", display: "inline-block", flexShrink: 0, boxShadow: "0 0 0 3px rgba(139, 92, 246, 0.25)" }}></span>}
                        <span className="ann-row-title">{ann.title}</span>
                      </div>
                      <div className="ann-row-excerpt" dangerouslySetInnerHTML={{ __html: (ann.message || "").replace(/<[^>]+>/g, '') }} />
                    </td>
                    <td style={{ color: "#94a3b8", fontSize: "13.5px", fontWeight: "500" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><Clock size={14} /> {new Date(ann.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td>
                      {ann.attachmentUrl ? (
                        <a 
                          href={getSafeImageUrl(ann.attachmentUrl)} 
                          target="_blank" 
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="ann-file-chip"
                        >
                          <FileText size={14} /> {ann.fileName || "View File"}
                        </a>
                      ) : (
                        <span style={{ color: "#64748b", fontSize: "12.5px" }}>—</span>
                      )}
                    </td>
                    <td>
                      {ann.isRead ? (
                        <span className="ann-status-read">
                          <CheckCircle2 size={13} /> Read
                        </span>
                      ) : (
                        <span className="ann-status-new">
                          New
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button className="view-action-btn">
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "64px 20px" }}>
                      <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px auto" }}>
                        <Inbox size={28} color="#8b5cf6" />
                      </div>
                      <h3 style={{ margin: "0 0 6px 0", fontSize: "17px", fontWeight: "700" }}>No Announcements Found</h3>
                      <p style={{ margin: 0, color: "#94a3b8", fontSize: "13.5px" }}>You are all caught up with community updates!</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* MOBILE Card View */}
          <div className="mobile-list-wrapper fade-in-up delay-2">
            {currentAnnouncements.length > 0 ? currentAnnouncements.map((ann) => (
              <div key={ann.id} className={`mobile-card ${!ann.isRead ? "unread" : ""}`} onClick={() => handleAnnouncementClick(ann)}>
                <div className="mobile-card-header">
                  <h3 className="mobile-card-title">
                    {!ann.isRead && <span style={{ width: "8px", height: "8px", background: "#8b5cf6", borderRadius: "50%", display: "inline-block", flexShrink: 0 }}></span>}
                    <span>{ann.title}</span>
                  </h3>
                  <span className="mobile-card-date"><Clock size={12} /> {new Date(ann.createdAt).toLocaleDateString()}</span>
                </div>
                
                <div className="mobile-card-msg" dangerouslySetInnerHTML={{ __html: (ann.message || "").replace(/<[^>]+>/g, '') }} />
                
                <div className="mobile-card-footer">
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    {ann.attachmentUrl ? (
                      <a 
                        href={getSafeImageUrl(ann.attachmentUrl)} 
                        target="_blank" 
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()} 
                        className="ann-file-chip"
                        style={{ padding: "5px 10px" }}
                      >
                        <FileText size={13} /> {ann.fileName || "Attachment"}
                      </a>
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>No attachment</span>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {ann.isRead ? (
                      <span className="ann-status-read" style={{ fontSize: "11.5px", padding: "3px 9px" }}>
                        <CheckCircle2 size={12} /> Read
                      </span>
                    ) : (
                      <span className="ann-status-new" style={{ fontSize: "11.5px", padding: "3px 9px" }}>
                        New
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )) : (
              <div style={{ textAlign: "center", padding: "50px 20px", borderRadius: "18px", border: "1.5px dashed #334155" }}>
                <Inbox size={40} color="#8b5cf6" style={{ margin: "0 auto 12px auto" }} />
                <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "700" }}>No Announcements Found</h3>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "13px" }}>You are all caught up!</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: "13.5px", fontWeight: "600", color: "#94a3b8" }}>
                Page {currentPage} of {totalPages}
              </span>
              <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Full Details Modal */}
      {selectedAnn && (
        <div className="ann-modal-overlay" onClick={() => setSelectedAnn(null)}>
          <div className="ann-modal" onClick={(e) => e.stopPropagation()}>
            
            <div className="modal-header">
              <button 
                onClick={() => setSelectedAnn(null)} 
                style={{ position: "absolute", top: "20px", right: "20px", background: "rgba(148, 163, 184, 0.2)", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", justifyContent: "center", alignItems: "center", cursor: "pointer", transition: "all 0.2s", color: "#94a3b8" }}
              >
                <X size={18} />
              </button>

              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div style={{ background: "rgba(139, 92, 246, 0.16)", padding: "14px", borderRadius: "16px", flexShrink: 0 }}>
                  <Pin size={24} color="#8b5cf6" />
                </div>
                <div style={{ flex: 1, minWidth: 0, paddingRight: "36px" }}>
                  <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800", lineHeight: "1.35" }}>
                    {selectedAnn.title}
                  </h2>
                  <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#94a3b8", display: "flex", alignItems: "center", gap: "6px", fontWeight: "500" }}>
                    <Clock size={14} /> Published on {new Date(selectedAnn.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div 
              className="modal-body"
              dangerouslySetInnerHTML={{ __html: selectedAnn.message || "<em>No content available.</em>" }} 
            />

            {selectedAnn.attachmentUrl && (
              <div style={{ padding: "0 34px 20px 34px" }}>
                <h4 style={{ fontSize: "12.5px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 8px 0" }}>Attachment</h4>
                <a 
                  href={getSafeImageUrl(selectedAnn.attachmentUrl)} 
                  target="_blank" 
                  rel="noreferrer"
                  className="modal-attachment-card"
                >
                  <div style={{ background: "rgba(56, 189, 248, 0.16)", padding: "8px", borderRadius: "10px", color: "#38bdf8", flexShrink: 0 }}>
                    {selectedAnn.attachmentUrl.match(/\.(jpeg|jpg|gif|png)$/) != null ? <Eye size={18} /> : <FileText size={18} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: "13.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selectedAnn.fileName || "Click to view attachment"}</p>
                    <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#94a3b8" }}>Opens in new tab</p>
                  </div>
                  <Download size={18} color="#94a3b8" style={{ flexShrink: 0 }} />
                </a>
              </div>
            )}
            
            <div className="modal-footer">
              <button 
                onClick={() => setSelectedAnn(null)} 
                style={{ padding: "10px 26px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "600", fontSize: "14px", fontFamily: "'Inter', sans-serif", cursor: "pointer", transition: "all 0.2s" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserAnnouncements;