import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Users, Send, Download, Star, Search, 
  MessageSquare, X, Loader2, ArrowRight, Sparkles, CheckCircle2, Briefcase
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .connections-page { 
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%); 
    min-height: 100vh; 
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
    padding: 28px 24px 60px 24px; 
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .connections-container {
    max-width: 1220px;
    margin: 0 auto;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }
  
  /* Hero Banner */
  .banner { 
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
  .banner::before { 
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
  .banner-text { z-index: 2; display: flex; align-items: center; gap: 18px; }

  .banner-pills {
    z-index: 2;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .banner-pill-tag {
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 7px 15px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  
  /* Segmented Tabs */
  .tabs-container { 
    display: inline-flex; 
    gap: 6px; 
    margin-bottom: 24px; 
    background: #ffffff;
    padding: 6px;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    overflow-x: auto;
    max-width: 100%;
    scrollbar-width: none;
  }
  .tabs-container::-webkit-scrollbar { display: none; }

  .tab-btn { 
    display: inline-flex; 
    align-items: center; 
    gap: 8px; 
    padding: 9px 18px; 
    border-radius: 11px; 
    font-size: 13.5px; 
    font-weight: 600; 
    font-family: 'Inter', sans-serif;
    cursor: pointer; 
    border: none; 
    background: transparent; 
    color: #64748b; 
    white-space: nowrap;
    transition: all 0.2s ease; 
  }
  .tab-btn:hover { background: #f8fafc; color: #0f172a; }
  .tab-btn.active { 
    background: linear-gradient(135deg, #4c1d95, #7c3aed); 
    color: white; 
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25); 
  }

  .tab-badge-neutral {
    background: #f1f5f9;
    color: #475569;
    padding: 1px 7px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .tab-btn.active .tab-badge-neutral {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }

  .tab-badge-alert {
    background: #fee2e2;
    color: #dc2626;
    padding: 1px 7px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .tab-btn.active .tab-badge-alert {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }

  /* Stats Grid */
  .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 24px; }
  .stat-card { 
    background: #ffffff; 
    padding: 20px 22px; 
    border-radius: 20px; 
    border: 1px solid #e2e8f0; 
    display: flex; 
    align-items: center; 
    gap: 16px; 
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04); 
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .stat-card:hover { 
    transform: translateY(-3px); 
    box-shadow: 0 12px 26px -6px rgba(15, 23, 42, 0.08);
  }
  .stat-icon { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .stat-icon.pink { background: #fce7f3; color: #db2777; }
  .stat-icon.blue { background: #e0f2fe; color: #0284c7; }
  .stat-icon.green { background: #dcfce7; color: #16a34a; }

  /* Search Input */
  .conn-search-box {
    display: flex;
    align-items: center;
    background: #f8fafc;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    padding: 9px 14px;
    width: 100%;
    max-width: 320px;
    transition: all 0.2s ease;
  }
  .conn-search-box:focus-within {
    border-color: #7c3aed;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  /* ================= CLEAN DIRECTORY LIST VIEW FOR YOUR CONNECTIONS ================= */
  .connections-list-panel {
    background: #ffffff;
    border-radius: 22px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
    overflow: hidden;
  }

  .connections-list-header {
    padding: 20px 24px;
    border-bottom: 1px solid #f1f5f9;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
  }

  .conn-list-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 24px;
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.2s ease;
  }
  .conn-list-row:last-child {
    border-bottom: none;
  }
  .conn-list-row:hover {
    background: #faf5ff;
  }

  .conn-row-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex: 1;
  }

  .conn-row-avatar-wrap {
    position: relative;
    flex-shrink: 0;
  }

  .online-dot-sm {
    position: absolute;
    bottom: 1px;
    right: 1px;
    width: 12px;
    height: 12px;
    background: #10b981;
    border: 2px solid #ffffff;
    border-radius: 50%;
  }

  .conn-row-info {
    min-width: 0;
    flex: 1;
  }

  .conn-row-name {
    font-size: 15.5px;
    font-weight: 700;
    color: #0f172a;
    margin: 0 0 3px 0;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .conn-row-sub {
    font-size: 13px;
    color: #64748b;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .conn-category-pill {
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #ddd6fe;
    padding: 3px 11px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
    white-space: nowrap;
  }

  .conn-row-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .primary-action-btn {
    padding: 9px 16px;
    border-radius: 11px;
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    border: none;
    font-weight: 600;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.22);
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  .primary-action-btn:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  .secondary-action-btn {
    padding: 9px 15px;
    border-radius: 11px;
    background: #f8fafc;
    color: #334155;
    border: 1px solid #e2e8f0;
    font-weight: 600;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  .secondary-action-btn:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  .soft-connect-btn {
    padding: 8px 16px;
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #ddd6fe;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
    font-size: 12.5px;
    font-family: 'Inter', sans-serif;
    transition: all 0.2s ease;
  }
  .soft-connect-btn:hover {
    background: #7c3aed;
    color: #ffffff;
    border-color: #7c3aed;
  }

  .see-all-link-btn {
    background: none;
    border: none;
    color: #6d28d9;
    font-weight: 700;
    cursor: pointer;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  /* Bottom Layout */
  .bottom-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px; }
  .section-card { background: #ffffff; border-radius: 22px; padding: 24px; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04); }
  .list-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0; border-bottom: 1px solid #f1f5f9; }
  .list-item:last-child { border-bottom: none; padding-bottom: 0; }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.72); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 16px; }
  .modal-content { background: #ffffff; width: 100%; max-width: 480px; border-radius: 24px; overflow: hidden; animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 25px 50px -12px rgba(0,0,0,0.35); }
  @keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(16px); } to { opacity: 1; transform: scale(1) translateY(0); } }

  .modal-header-bar {
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8fafc;
  }

  .modal-footer-bar {
    padding: 16px 24px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    background: #f8fafc;
  }

  .modal-close-circle {
    background: #e2e8f0;
    border: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #475569;
  }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .connections-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .tabs-container,
  [data-user-theme="dark"] .stat-card,
  [data-user-theme="dark"] .connections-list-panel,
  [data-user-theme="dark"] .section-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .tab-btn {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .tab-btn:hover {
    background: #162032 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .tab-btn.active {
    color: #ffffff !important;
  }
  [data-user-theme="dark"] .tab-badge-neutral {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .tab-badge-alert {
    background: rgba(239, 68, 68, 0.2) !important;
    color: #fca5a5 !important;
  }

  /* Translucent Stat Icon Tints in Dark Mode */
  [data-user-theme="dark"] .stat-icon.pink {
    background: rgba(236, 72, 153, 0.16) !important;
    color: #f472b6 !important;
    border: 1px solid rgba(236, 72, 153, 0.28);
  }
  [data-user-theme="dark"] .stat-icon.blue {
    background: rgba(56, 189, 248, 0.16) !important;
    color: #7dd3fc !important;
    border: 1px solid rgba(56, 189, 248, 0.28);
  }
  [data-user-theme="dark"] .stat-icon.green {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border: 1px solid rgba(52, 211, 153, 0.28);
  }

  [data-user-theme="dark"] .conn-search-box {
    background: #162032 !important;
    border-color: #263349 !important;
  }
  [data-user-theme="dark"] .conn-search-box:focus-within {
    border-color: #8b5cf6 !important;
  }
  [data-user-theme="dark"] .conn-search-box input {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .connections-list-header,
  [data-user-theme="dark"] .conn-list-row,
  [data-user-theme="dark"] .list-item {
    border-color: #1e293b !important;
  }

  [data-user-theme="dark"] .conn-list-row:hover {
    background: #131c31 !important;
  }

  [data-user-theme="dark"] .online-dot-sm {
    border-color: #0f172a !important;
  }

  [data-user-theme="dark"] .conn-row-name,
  [data-user-theme="dark"] .connections-page h3,
  [data-user-theme="dark"] .connections-page h4 {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .conn-row-sub,
  [data-user-theme="dark"] .connections-page p {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .conn-category-pill,
  [data-user-theme="dark"] .soft-connect-btn {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }
  [data-user-theme="dark"] .soft-connect-btn:hover {
    background: #7c3aed !important;
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .secondary-action-btn {
    background: #162032 !important;
    color: #cbd5e1 !important;
    border-color: #263349 !important;
  }
  [data-user-theme="dark"] .secondary-action-btn:hover {
    background: #1e293b !important;
    color: #ffffff !important;
    border-color: #334155 !important;
  }

  [data-user-theme="dark"] .see-all-link-btn {
    color: #a78bfa !important;
  }

  /* Dark Mode Modal */
  [data-user-theme="dark"] .modal-content {
    background: #0f172a !important;
    border: 1px solid #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modal-header-bar,
  [data-user-theme="dark"] .modal-footer-bar {
    background: #162032 !important;
    border-color: #1e293b !important;
  }
  [data-user-theme="dark"] .modal-close-circle {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }

  /* Mobile Responsive */
  @media (max-width: 992px) { 
    .stats-grid { grid-template-columns: repeat(2, 1fr); } 
    .bottom-layout { grid-template-columns: 1fr; }
  }
  @media (max-width: 768px) { 
    .connections-page { padding: 16px 12px 44px 12px; }
    .stats-grid { grid-template-columns: 1fr; gap: 12px; margin-bottom: 20px; } 
    .stat-card { padding: 16px; }
    .banner { flex-direction: column; align-items: flex-start; padding: 22px 20px; gap: 16px; border-radius: 18px; }
    .banner-text { flex-direction: row; align-items: center; text-align: left; gap: 14px; }
    .banner h1 { font-size: 22px !important; }
    .banner p { font-size: 13.5px !important; }
    .banner-pills { justify-content: flex-start; }
    .tabs-container { width: 100%; display: flex; box-sizing: border-box; }
    .tab-btn { flex: 1; justify-content: center; padding: 9px 10px; font-size: 12.5px; gap: 6px; }
    .connections-list-header { padding: 16px; }
    .conn-search-box { max-width: 100%; }
    .conn-list-row { flex-direction: column; align-items: flex-start; padding: 16px; gap: 12px; }
    .conn-row-left { width: 100%; }
    .conn-row-actions { width: 100%; }
    .conn-row-actions button { flex: 1; }
    .list-item { flex-direction: column; align-items: flex-start; gap: 12px; }
    .list-item-actions { width: 100%; display: flex; gap: 8px; }
    .list-item-actions button { flex: 1; }
  }
`;

// Clean Avatar Component with Automatic Initials Fallback
const MemberAvatar = ({ src, name, size = 50, fontSize = 18 }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const initial = (name || "U").trim().charAt(0).toUpperCase();

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name || "Member"}
        onError={() => setImgFailed(true)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid rgba(139, 92, 246, 0.25)",
          display: "block",
          flexShrink: 0
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #4c1d95, #7c3aed)",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: `${fontSize}px`,
        fontWeight: "800",
        flexShrink: 0
      }}
    >
      {initial}
    </div>
  );
};

const UserConnections = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ connections: [], received: [], sent: [], suggestions: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const fetchNetworkData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/network-data`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setData(res.data);
    } catch (error) {
      console.error("Error fetching network:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNetworkData(); }, []);

  const handleAccept = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/user/connection-requests/${id}/accept`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchNetworkData();
    } catch (error) { alert("Failed to accept"); }
  };

  const handleReject = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/user/connection-requests/${id}/reject`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchNetworkData();
    } catch (error) { alert("Failed to reject"); }
  };

  const openConnectModal = (user) => {
    setSelectedUser(user);
    setMessage(`Hi ${user.business?.fullName || user.fullName || "there"}, I'd like to connect with you. Let's grow together!`);
    setIsModalOpen(true);
  };

  const handleSendRequest = async () => {
    if (!selectedUser) return;
    setSending(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/user/connect/${selectedUser.id}`, { message }, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setIsModalOpen(false);
      fetchNetworkData(); 
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send request");
    } finally {
      setSending(false);
    }
  };

  const handleMessageClick = (userId) => {
    navigate(`/user/messages?userId=${userId}`);
  };

  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("data:image")) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const filteredConnections = data.connections.filter(c => {
    const name = c.user.business?.fullName || c.user.fullName || c.user.username || "";
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}><Loader2 className="animate-spin" size={40} color="#7c3aed" /></div>;

  return (
    <>
      <style>{styles}</style>
      <div className="connections-page">
        <div className="connections-container">
          
          {/* Hero Banner */}
          <div className="banner fade-in-up">
            <div className="banner-text">
              <div style={{ background: "rgba(255,255,255,0.14)", padding: "14px", borderRadius: "16px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Users size={28} color="#c4b5fd" />
              </div>
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                  <Sparkles size={12} /> Founder Network
                </div>
                <h1 style={{ margin: "0 0 4px 0", fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>Connections</h1>
                <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", lineHeight: "1.5" }}>Grow your professional network and build lasting business relationships.</p>
              </div>
            </div>
            <div className="banner-pills">
              <span className="banner-pill-tag" style={{ color: "#f9a8d4" }}>Connect</span>
              <span className="banner-pill-tag" style={{ color: "#7dd3fc" }}>Grow</span>
              <span className="banner-pill-tag" style={{ color: "#c4b5fd" }}>Succeed</span>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div className="tabs-container fade-in-up delay-1">
            <button className={`tab-btn ${activeTab === "all" ? "active" : ""}`} onClick={() => setActiveTab("all")}>
              <Users size={16} /> 
              <span>All Connections</span>
              <span className="tab-badge-neutral">{data.connections.length}</span>
            </button>
            <button className={`tab-btn ${activeTab === "requests" ? "active" : ""}`} onClick={() => setActiveTab("requests")}>
              <Download size={16} /> 
              <span>Received Requests</span>
              {data.received.length > 0 && (
                <span className="tab-badge-alert">{data.received.length}</span>
              )}
            </button>
            <button className={`tab-btn ${activeTab === "suggestions" ? "active" : ""}`} onClick={() => setActiveTab("suggestions")}>
              <Star size={16} /> 
              <span>Suggestions</span>
            </button>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid fade-in-up delay-1">
            <div className="stat-card">
              <div className="stat-icon pink"><Users size={22} /></div>
              <div>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800" }}>{data.connections.length}</h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "13.5px", color: "#64748b", fontWeight: "500" }}>Total Connections</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><Send size={22} /></div>
              <div>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800" }}>{data.sent.length}</h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "13.5px", color: "#64748b", fontWeight: "500" }}>Sent Requests</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><Download size={22} /></div>
              <div>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800" }}>{data.received.length}</h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "13.5px", color: "#64748b", fontWeight: "500" }}>Received Requests</p>
              </div>
            </div>
          </div>

          {/* ALL CONNECTIONS TAB (CLEAN PROFESSIONAL LIST VIEW) */}
          {activeTab === "all" && (
            <div className="fade-in-up delay-2">
              <div className="connections-list-panel">
                <div className="connections-list-header">
                  <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>
                    Your Connections ({filteredConnections.length})
                  </h3>
                  <div className="conn-search-box">
                    <Search size={16} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search connections..." 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)} 
                      style={{ border: "none", outline: "none", marginLeft: "10px", width: "100%", fontSize: "13.5px", fontFamily: "'Inter', sans-serif", background: "transparent" }} 
                    />
                  </div>
                </div>

                {filteredConnections.length > 0 ? filteredConnections.map(conn => {
                  const memberName = conn.user.business?.fullName || conn.user.fullName || conn.user.username;
                  const memberImg = getSafeImageUrl(conn.user.business?.profileImage || conn.user.profileImage);
                  return (
                    <div key={conn.connectionId} className="conn-list-row">
                      <div className="conn-row-left">
                        <div className="conn-row-avatar-wrap">
                          <MemberAvatar src={memberImg} name={memberName} size={50} fontSize={18} />
                          <div className="online-dot-sm"></div>
                        </div>

                        <div className="conn-row-info">
                          <h4 className="conn-row-name">
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{memberName}</span>
                            <CheckCircle2 size={15} color="#3b82f6" style={{ flexShrink: 0 }} />
                          </h4>
                          <div className="conn-row-sub">
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                              <Briefcase size={13} color="#8b5cf6" />
                              {conn.user.business?.designation || "Member"} at {conn.user.business?.businessName || "GenFounders"}
                            </span>
                            <span className="conn-category-pill">
                              {conn.user.business?.categoryName || "Business Partner"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="conn-row-actions">
                        <button onClick={() => handleMessageClick(conn.user.id)} className="primary-action-btn">
                          <MessageSquare size={14} /> Message
                        </button>
                        <button onClick={() => navigate(`/user/profile/${conn.user.id}`)} className="secondary-action-btn">
                          View Profile
                        </button>
                      </div>
                    </div>
                  );
                }) : (
                  <div style={{ textAlign: "center", padding: "48px 20px", color: "#94a3b8", fontSize: "14px" }}>
                    No connections found.
                  </div>
                )}
              </div>
              
              {/* Bottom Preview: Requests & Recommended */}
              <div className="bottom-layout">
                
                {/* Connection Requests Preview */}
                <div className="section-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "14px", alignItems: "center" }}>
                    <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" }}>
                      Connection Requests 
                      <span className="tab-badge-alert" style={{ padding: "2px 10px", fontSize: "12px" }}>{data.received.length}</span>
                    </h3>
                    <button onClick={() => setActiveTab("requests")} className="see-all-link-btn">See All <ArrowRight size={15} /></button>
                  </div>
                  
                  {data.received.slice(0, 2).map(req => {
                    const senderName = req.sender.business?.fullName || req.sender.fullName;
                    return (
                      <div key={req.id} className="list-item">
                        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                          <MemberAvatar src={getSafeImageUrl(req.sender.profileImage)} name={senderName} size={46} fontSize={16} />
                          <div>
                            <h4 style={{ margin: "0 0 2px 0", fontSize: "14.5px", fontWeight: "700" }}>{senderName}</h4>
                            <p style={{ margin: 0, fontSize: "12.5px", color: "#94a3b8" }}>Wants to connect</p>
                          </div>
                        </div>
                        <div className="list-item-actions" style={{ display: "flex", gap: "8px" }}>
                          <button onClick={() => handleAccept(req.id)} className="primary-action-btn" style={{ padding: "8px 14px", fontSize: "12.5px" }}>Accept</button>
                          <button onClick={() => handleReject(req.id)} className="secondary-action-btn" style={{ padding: "8px 14px", fontSize: "12.5px" }}>Decline</button>
                        </div>
                      </div>
                    );
                  })}
                  {data.received.length === 0 && <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8", textAlign: "center", padding: "24px 0" }}>No pending requests.</p>}
                </div>

                {/* Recommended Preview */}
                <div className="section-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "14px", alignItems: "center" }}>
                    <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800" }}>Recommended People</h3>
                    <button onClick={() => setActiveTab("suggestions")} className="see-all-link-btn">See All <ArrowRight size={15} /></button>
                  </div>
                  
                  {data.suggestions.slice(0, 2).map(sugg => {
                    const suggName = sugg.business?.fullName || sugg.fullName;
                    return (
                      <div key={sugg.id} className="list-item">
                        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                          <MemberAvatar src={getSafeImageUrl(sugg.profileImage)} name={suggName} size={46} fontSize={16} />
                          <div>
                            <h4 style={{ margin: "0 0 2px 0", fontSize: "14.5px", fontWeight: "700" }}>{suggName}</h4>
                            <p style={{ margin: 0, fontSize: "12.5px", color: "#94a3b8" }}>{sugg.business?.designation || "Member"}</p>
                          </div>
                        </div>
                        <div className="list-item-actions">
                          <button onClick={() => openConnectModal(sugg)} className="soft-connect-btn">Connect</button>
                        </div>
                      </div>
                    );
                  })}
                  {data.suggestions.length === 0 && <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8", textAlign: "center", padding: "24px 0" }}>No suggestions found.</p>}
                </div>

              </div>
            </div>
          )}

          {/* RECEIVED REQUESTS TAB (FULL VIEW) */}
          {activeTab === "requests" && (
            <div className="section-card fade-in-up delay-2">
              <h3 style={{ margin: "0 0 20px 0", fontSize: "19px", fontWeight: "800" }}>All Received Requests ({data.received.length})</h3>
              {data.received.map(req => {
                const senderName = req.sender.business?.fullName || req.sender.fullName;
                return (
                  <div key={req.id} className="list-item">
                    <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                      <MemberAvatar src={getSafeImageUrl(req.sender.profileImage)} name={senderName} size={52} fontSize={18} />
                      <div>
                        <h4 style={{ margin: "0 0 3px 0", fontSize: "15.5px", fontWeight: "700" }}>{senderName}</h4>
                        <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8" }}>{req.sender.business?.designation || "Member"} at {req.sender.business?.businessName || "GenFounders"}</p>
                      </div>
                    </div>
                    <div className="list-item-actions" style={{ display: "flex", gap: "10px" }}>
                      <button onClick={() => handleAccept(req.id)} className="primary-action-btn" style={{ padding: "10px 22px", fontSize: "13.5px" }}>Accept</button>
                      <button onClick={() => handleReject(req.id)} className="secondary-action-btn" style={{ padding: "10px 22px", fontSize: "13.5px" }}>Decline</button>
                    </div>
                  </div>
                );
              })}
              {data.received.length === 0 && <p style={{ fontSize: "14.5px", color: "#94a3b8", textAlign: "center", padding: "28px 0" }}>No pending requests.</p>}
            </div>
          )}

          {/* SUGGESTIONS TAB (FULL VIEW) */}
          {activeTab === "suggestions" && (
            <div className="section-card fade-in-up delay-2">
              <h3 style={{ margin: "0 0 20px 0", fontSize: "19px", fontWeight: "800" }}>All Recommended People ({data.suggestions.length})</h3>
              {data.suggestions.map(sugg => {
                const suggName = sugg.business?.fullName || sugg.fullName;
                return (
                  <div key={sugg.id} className="list-item">
                    <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                      <MemberAvatar src={getSafeImageUrl(sugg.profileImage)} name={suggName} size={52} fontSize={18} />
                      <div>
                        <h4 style={{ margin: "0 0 3px 0", fontSize: "15.5px", fontWeight: "700" }}>{suggName}</h4>
                        <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8" }}>{sugg.business?.designation || "Member"} at {sugg.business?.businessName || "GenFounders"}</p>
                      </div>
                    </div>
                    <div className="list-item-actions">
                      <button onClick={() => openConnectModal(sugg)} className="primary-action-btn" style={{ padding: "10px 22px", fontSize: "13.5px" }}>Connect</button>
                    </div>
                  </div>
                );
              })}
              {data.suggestions.length === 0 && <p style={{ fontSize: "14.5px", color: "#94a3b8", textAlign: "center", padding: "28px 0" }}>No suggestions found in your batch.</p>}
            </div>
          )}

        </div>

        {/* SEND REQUEST MODAL */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-bar">
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>Send Connection Request</h3>
                <button onClick={() => setIsModalOpen(false)} className="modal-close-circle"><X size={18} /></button>
              </div>
              <div style={{ padding: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                  <MemberAvatar 
                    src={getSafeImageUrl(selectedUser?.profileImage)} 
                    name={selectedUser?.business?.fullName || selectedUser?.fullName} 
                    size={62} 
                    fontSize={22} 
                  />
                  <div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: "17px", fontWeight: "800", display: "flex", alignItems: "center", gap: "6px" }}>
                      {selectedUser?.business?.fullName || selectedUser?.fullName} 
                      <CheckCircle2 size={16} color="#3b82f6" />
                    </h4>
                    <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8" }}>{selectedUser?.business?.designation || "Member"} • {selectedUser?.business?.businessName || "GenFounders"}</p>
                  </div>
                </div>
                
                <p style={{ margin: "0 0 10px 0", fontSize: "13.5px", fontWeight: "600", color: "#94a3b8" }}>Add a personal message (Optional)</p>
                <textarea 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  maxLength={200}
                  style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1.5px solid #cbd5e1", outline: "none", fontSize: "14px", fontFamily: "'Inter', sans-serif", minHeight: "110px", resize: "none", boxSizing: "border-box" }}
                />
                <div style={{ textAlign: "right", fontSize: "12px", color: "#94a3b8", marginTop: "6px", fontWeight: "500" }}>{message.length}/200</div>
              </div>
              <div className="modal-footer-bar">
                <button onClick={() => setIsModalOpen(false)} className="secondary-action-btn" style={{ padding: "10px 20px", fontSize: "14px" }}>Cancel</button>
                <button onClick={handleSendRequest} disabled={sending} className="primary-action-btn" style={{ padding: "10px 22px", fontSize: "14px", cursor: sending ? "not-allowed" : "pointer" }}>
                  {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send Request
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UserConnections;