import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Users, Rocket, Handshake, Calendar, Briefcase, X, MapPin, Clock, Video, 
  MessageSquare, Megaphone, UserPlus, FileText, ChevronRight, Loader2, CheckCircle2, Sparkles, ArrowUpRight 
} from "lucide-react"; 
import { QRCodeSVG } from "qrcode.react";
import { API_BASE_URL } from '../../config/api'; 

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  
  .home-dashboard { 
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
    background: #f8fafc;
    min-height: 100vh;
    padding: 24px 28px 60px 28px; 
    color: #0f172a;
    box-sizing: border-box;
    overflow-x: clip;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .home-container {
    max-width: 1260px;
    margin: 0 auto;
    width: 100%;
    min-width: 0;
  }
  
  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(14px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.06s; }
  .delay-2 { animation-delay: 0.12s; }
  .delay-3 { animation-delay: 0.18s; }
  .delay-4 { animation-delay: 0.24s; }

  /* 1. Sleek Hero Banner */
  .exec-hero-banner {
    position: relative;
    border-radius: 22px;
    overflow: hidden;
    background: #1e1b4b;
    color: #ffffff;
    padding: 32px 36px;
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    box-shadow: 0 12px 28px -6px rgba(30, 27, 75, 0.22);
  }

  .hero-cta-group {
    position: relative;
    z-index: 2;
    display: flex;
    gap: 10px;
    flex-shrink: 0;
  }

  .hero-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 11px 18px;
    background: #ffffff;
    color: #4c1d95;
    border: none;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
    transition: all 0.2s ease;
  }
  .hero-btn-primary:hover {
    transform: translateY(-2px);
    background: #f5f3ff;
  }

  .hero-btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 11px 18px;
    background: rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(8px);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .hero-btn-secondary:hover {
    background: rgba(255, 255, 255, 0.22);
  }

  /* 2. Individual 4-Card KPI Strip */
  .kpi-strip-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  .kpi-box {
    background: #ffffff;
    border-radius: 18px;
    padding: 18px 20px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.02);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-width: 0;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.25s ease, border-color 0.25s ease;
  }
  .kpi-box:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.08);
  }

  .kpi-icon-circle {
    width: 46px;
    height: 46px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* Tinted Semantic Icon Badges (Light + Dark Ready) */
  .badge-tint-purple { background: #f3e8ff; color: #7c3aed; }
  .badge-tint-blue   { background: #e0f2fe; color: #0284c7; }
  .badge-tint-green  { background: #dcfce7; color: #16a34a; }
  .badge-tint-amber  { background: #fef3c7; color: #d97706; }

  /* 3. Asymmetric 2-Column Workspace (Left Main + Right Activity Rail) */
  .workspace-split-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(320px, 1fr);
    gap: 22px;
    align-items: start;
  }

  .workspace-left-col,
  .workspace-right-col {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }

  /* Quick Action Pill Bar */
  .quick-bar-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  .quick-pill-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.02);
    transition: all 0.2s ease;
  }
  .quick-pill-card:hover {
    border-color: #c4b5fd;
    background: #faf5ff;
    transform: translateY(-2px);
  }

  /* Shared Card Panel */
  .panel-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 20px 22px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 18px -4px rgba(15, 23, 42, 0.03);
    min-width: 0;
    transition: background 0.25s ease, border-color 0.25s ease;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f1f5f9;
  }

  .panel-title {
    margin: 0;
    font-size: 15.5px;
    font-weight: 800;
    color: #0f172a;
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .panel-icon-sm {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .panel-link {
    font-size: 12px;
    font-weight: 700;
    color: #6d28d9;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 5px 11px;
    border-radius: 20px;
    background: #f5f3ff;
    border: 1px solid transparent;
    flex-shrink: 0;
    white-space: nowrap;
    transition: all 0.2s;
  }
  .panel-link:hover {
    background: #ede9fe;
    color: #4c1d95;
  }

  /* Compact Feed Rows */
  .feed-row-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .feed-row-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 14px;
    border-radius: 14px;
    background: #f8fafc;
    border: 1px solid #f1f5f9;
    min-width: 0;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .feed-row-item:hover {
    background: #ffffff;
    border-color: #cbd5e1;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
  }

  .post-type-chip {
    font-size: 10.5px;
    font-weight: 700;
    background: #f3e8ff;
    color: #6d28d9;
    padding: 2px 8px;
    border-radius: 10px;
    flex-shrink: 0;
  }

  .row-action-chip {
    padding: 4px 10px;
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #ddd6fe;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
  }

  .row-reply-chip {
    font-size: 11px;
    font-weight: 700;
    color: #0284c7;
    background: #e0f2fe;
    padding: 3px 9px;
    border-radius: 12px;
    flex-shrink: 0;
  }

  /* Meeting Row Card */
  .meeting-row-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 16px;
    border-radius: 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    min-width: 0;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .meeting-row-card:hover {
    background: #ffffff;
    border-color: #c4b5fd;
    box-shadow: 0 8px 20px -6px rgba(124, 58, 237, 0.12);
  }

  .meeting-card-body {
    flex: 1;
    min-width: 0;
    width: 100%;
  }

  .meeting-desc {
    margin: 0 0 8px 0;
    font-size: 13px;
    color: #64748b;
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-word;
  }

  .meeting-meta-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
  }

  .meeting-thumb {
    width: 72px;
    height: 72px;
    border-radius: 14px;
    overflow: hidden;
    flex-shrink: 0;
    background: #ede9fe;
    border: 1px solid #ddd6fe;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .meeting-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .img-fallback {
    width: 100%;
    height: 100%;
    display: none;
    align-items: center;
    justify-content: center;
    color: #7c3aed;
  }

  .meta-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    font-weight: 500;
    color: #475569;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    padding: 3px 8px;
    border-radius: 7px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ================= DARK THEME REFINEMENTS FOR HOME ================= */
  [data-user-theme="dark"] .home-dashboard {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .exec-hero-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .hero-btn-primary {
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    color: #ffffff;
    border: 1px solid rgba(196, 181, 253, 0.3);
    box-shadow: 0 6px 18px rgba(124, 58, 237, 0.35);
  }
  [data-user-theme="dark"] .hero-btn-primary:hover {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  }

  [data-user-theme="dark"] .hero-btn-secondary {
    background: rgba(15, 23, 42, 0.65);
    border-color: rgba(255, 255, 255, 0.16);
    color: #e2e8f0;
  }
  [data-user-theme="dark"] .hero-btn-secondary:hover {
    background: rgba(30, 41, 59, 0.85);
  }

  [data-user-theme="dark"] .kpi-box,
  [data-user-theme="dark"] .quick-pill-card,
  [data-user-theme="dark"] .panel-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .kpi-box:hover,
  [data-user-theme="dark"] .quick-pill-card:hover {
    background: #131c31 !important;
    border-color: #334155 !important;
  }

  /* Soft Translucent Tints in Dark Mode (No harsh white squares) */
  [data-user-theme="dark"] .badge-tint-purple {
    background: rgba(139, 92, 246, 0.16) !important;
    color: #c4b5fd !important;
    border: 1px solid rgba(139, 92, 246, 0.25);
  }
  [data-user-theme="dark"] .badge-tint-blue {
    background: rgba(56, 189, 248, 0.15) !important;
    color: #7dd3fc !important;
    border: 1px solid rgba(56, 189, 248, 0.25);
  }
  [data-user-theme="dark"] .badge-tint-green {
    background: rgba(52, 211, 153, 0.15) !important;
    color: #6ee7b7 !important;
    border: 1px solid rgba(52, 211, 153, 0.25);
  }
  [data-user-theme="dark"] .badge-tint-amber {
    background: rgba(251, 191, 36, 0.15) !important;
    color: #fcd34d !important;
    border: 1px solid rgba(251, 191, 36, 0.25);
  }

  [data-user-theme="dark"] .panel-header {
    border-bottom-color: #1e293b !important;
  }

  [data-user-theme="dark"] .panel-link {
    background: rgba(139, 92, 246, 0.15) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.25) !important;
  }
  [data-user-theme="dark"] .panel-link:hover {
    background: rgba(139, 92, 246, 0.28) !important;
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .feed-row-item,
  [data-user-theme="dark"] .meeting-row-card {
    background: #162032 !important;
    border-color: #1e293b !important;
  }
  [data-user-theme="dark"] .feed-row-item:hover,
  [data-user-theme="dark"] .meeting-row-card:hover {
    background: #1c283e !important;
    border-color: #4c1d95 !important;
  }

  [data-user-theme="dark"] .post-type-chip,
  [data-user-theme="dark"] .row-action-chip {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }

  [data-user-theme="dark"] .row-reply-chip {
    background: rgba(56, 189, 248, 0.18) !important;
    color: #7dd3fc !important;
  }

  [data-user-theme="dark"] .meeting-thumb {
    background: #1e293b !important;
    border-color: #334155 !important;
  }

  [data-user-theme="dark"] .meta-tag {
    background: #0f172a !important;
    border-color: #334155 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .home-dashboard h1,
  [data-user-theme="dark"] .home-dashboard h3,
  [data-user-theme="dark"] .home-dashboard h4,
  [data-user-theme="dark"] .panel-title {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .home-dashboard p {
    color: #94a3b8 !important;
  }

  @media (max-width: 1024px) {
    .kpi-strip-grid { grid-template-columns: repeat(2, 1fr); }
    .workspace-split-grid { grid-template-columns: 1fr; }
  }

  @media (max-width: 768px) {
    .home-dashboard { padding: 14px 12px 36px 12px; }
    .exec-hero-banner { flex-direction: column; align-items: flex-start; padding: 20px 16px; border-radius: 16px; margin-bottom: 14px; gap: 16px; }
    .exec-hero-banner h1 { font-size: 21px !important; }
    .exec-hero-banner p { font-size: 13.5px !important; }
    .hero-cta-group { width: 100%; gap: 8px; }
    .hero-btn-primary, .hero-btn-secondary { flex: 1; justify-content: center; padding: 10px 10px; font-size: 12.5px; }
    .kpi-strip-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi-box { padding: 12px 13px; border-radius: 14px; }
    .kpi-box h3 { font-size: 20px !important; }
    .kpi-icon-circle { width: 36px; height: 36px; border-radius: 10px; }
    .workspace-left-col, .workspace-right-col { gap: 14px; }
    .quick-bar-grid { grid-template-columns: 1fr; gap: 8px; }
    .quick-pill-card { padding: 11px 13px; border-radius: 14px; }
    .panel-card { padding: 14px 13px; border-radius: 16px; }
    .panel-header { margin-bottom: 12px; padding-bottom: 10px; }
    .panel-title { font-size: 14.5px; gap: 7px; }
    .panel-link { padding: 4px 9px; font-size: 11.5px; }
    .feed-row-item { padding: 10px 11px; gap: 10px; border-radius: 12px; }
    .meeting-row-card { flex-direction: row; align-items: flex-start; padding: 12px; gap: 12px; border-radius: 14px; }
    .meeting-thumb { width: 54px; height: 54px; border-radius: 11px; }
    .meeting-row-card h4 { font-size: 14px !important; }
    .meeting-desc { font-size: 12px; margin-bottom: 6px; -webkit-line-clamp: 2; }
    .meta-tag { font-size: 10.5px; padding: 2px 7px; }
  }

  @media (max-width: 420px) {
    .home-dashboard { padding: 12px 10px 32px 10px; }
    .hero-cta-group { flex-direction: column; }
    .kpi-box { padding: 11px; }
    .kpi-box h3 { font-size: 18px !important; }
    .meeting-row-card { flex-direction: column; align-items: stretch; gap: 10px; }
    .meeting-thumb { width: 100%; height: 112px; border-radius: 12px; }
  }
`;

// Safe Avatar Component with Initials Fallback
const UserAvatar = ({ src, name, size = 40, bg = "#ede9fe", color = "#6d28d9" }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initial = (name || "U").trim().charAt(0).toUpperCase();

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name || "User"}
        onError={() => setFailed(true)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0,
          border: "2px solid rgba(255, 255, 255, 0.18)",
          boxShadow: "0 2px 6px rgba(15, 23, 42, 0.12)"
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
        background: bg,
        color: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: `${Math.round(size * 0.38)}px`,
        fontWeight: "800",
        flexShrink: 0
      }}
    >
      {initial}
    </div>
  );
};

const UserHome = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [bannerUrl, setBannerUrl] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    stats: { members: 0, startups: 0, collabs: 0, events: 0 },
    userStats: { connections: 0, portfolio: 0, meetings: 0 },
    recentPosts: [],
    newMembers: [],
    pendingConnections: [],
    upcomingMeetings: [],
    announcements: [],
    messages: []
  });
  
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const getSafeImageUrl = (url) => {
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("blob:") ||
      trimmed.startsWith("data:image/")
    ) {
      return trimmed;
    }
    const cleanUrl = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;
    return `${API_BASE_URL}/${cleanUrl}`;
  };

  const getMeetingImage = (meeting) => {
    if (!meeting) return null;
    const rawImg = meeting.imageUrl || meeting.image || meeting.bannerImage || meeting.coverImage || meeting.thumbnail;
    return getSafeImageUrl(rawImg);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const userRes = await axios.get(`${API_BASE_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } });
        setUserData(userRes.data);

        const bannerRes = await axios.get(`${API_BASE_URL}/api/user/banner`, { headers: { Authorization: `Bearer ${token}` } });
        if (bannerRes.data && bannerRes.data.imageUrl) {
          setBannerUrl(getSafeImageUrl(bannerRes.data.imageUrl));
        }

        const overviewRes = await axios.get(`${API_BASE_URL}/api/user/home-overview`, { headers: { Authorization: `Bearer ${token}` } });
        let overview = overviewRes.data;

        if (overview?.upcomingMeetings?.length > 0 && !getMeetingImage(overview.upcomingMeetings[0])) {
          try {
            const meetingsRes = await axios.get(`${API_BASE_URL}/api/user/meetings`, { headers: { Authorization: `Bearer ${token}` } });
            const allMeetings = Array.isArray(meetingsRes.data) ? meetingsRes.data : (meetingsRes.data?.meetings || []);
            overview = {
              ...overview,
              upcomingMeetings: overview.upcomingMeetings.map(m => {
                const fullMatch = allMeetings.find(fm => String(fm.id) === String(m.id));
                return fullMatch ? { ...m, ...fullMatch } : m;
              })
            };
          } catch (e) {}
        }

        setDashboardData(overview);

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleMeetingClick = (meeting) => {
    setSelectedMeeting(meeting);
    setIsModalOpen(true);
    setShowPayment(false); 
  };

  const isMeetingCompleted = (dateStr) => {
    const meetingDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return meetingDate < today;
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}><Loader2 className="animate-spin" size={40} color="#7c3aed" /></div>;

  const userName = userData?.fullName || userData?.business?.fullName || "Member";

  return (
    <>
      <style>{styles}</style>
      <div className="home-dashboard">
        <div className="home-container">
          
          {/* 1. EXECUTIVE WELCOME BANNER */}
          <div className="exec-hero-banner fade-in-up delay-1">
            <div style={{ 
              position: "absolute", inset: 0, 
              backgroundImage: bannerUrl ? `url(${bannerUrl})` : 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)', 
              backgroundSize: "cover", backgroundPosition: "center"
            }}></div>
            <div style={{ 
              position: "absolute", inset: 0, 
              background: "linear-gradient(95deg, rgba(15, 23, 42, 0.94) 0%, rgba(30, 27, 75, 0.84) 60%, rgba(76, 29, 149, 0.55) 100%)" 
            }}></div>
            
            <div style={{ position: "relative", zIndex: 2, maxWidth: "600px", minWidth: 0 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: "20px", fontSize: "11.5px", fontWeight: "700", color: "#ddd6fe", marginBottom: "10px", border: "1px solid rgba(255,255,255,0.18)" }}>
                <Sparkles size={13} /> GenFounders Network
              </div>
              <h1 style={{ margin: "0 0 6px 0", fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff", wordBreak: "break-word" }}>
                Welcome back, {userName}! 👋
              </h1>
              <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", lineHeight: "1.55" }}>
                A founder community to build, collaborate, invest and grow together.
              </p>
            </div>

            <div className="hero-cta-group">
              <button onClick={() => navigate('/user/community')} className="hero-btn-primary">
                <Rocket size={16} /> Post Update
              </button>
              <button onClick={() => navigate('/user/discover')} className="hero-btn-secondary">
                <Users size={16} /> Explore Members
              </button>
            </div>
          </div>

          {/* 2. CLEAN 4-CARD KPI STRIP */}
          <div className="kpi-strip-grid fade-in-up delay-2">
            <div className="kpi-box">
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", fontWeight: "600", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Total Members</p>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{dashboardData.stats.members}</h3>
              </div>
              <div className="kpi-icon-circle badge-tint-purple">
                <Users size={22} />
              </div>
            </div>

            <div className="kpi-box">
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", fontWeight: "600", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Active Startups</p>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{dashboardData.stats.startups}</h3>
              </div>
              <div className="kpi-icon-circle badge-tint-blue">
                <Rocket size={22} />
              </div>
            </div>

            <div className="kpi-box">
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", fontWeight: "600", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Connections</p>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{dashboardData.stats.collabs}</h3>
              </div>
              <div className="kpi-icon-circle badge-tint-green">
                <Handshake size={22} />
              </div>
            </div>

            <div className="kpi-box">
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", fontWeight: "600", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Community Events</p>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{dashboardData.stats.events}</h3>
              </div>
              <div className="kpi-icon-circle badge-tint-amber">
                <Calendar size={22} />
              </div>
            </div>
          </div>

          {/* 3. ASYMMETRIC 2-COLUMN WORKSPACE */}
          <div className="workspace-split-grid fade-in-up delay-3">
            
            {/* LEFT PRIMARY COLUMN (Quick Actions + Recent Posts + Upcoming Meetings) */}
            <div className="workspace-left-col">
              
              {/* Quick Actions Bar */}
              <div className="quick-bar-grid">
                <div className="quick-pill-card" onClick={() => navigate('/user/portfolio')}>
                  <div className="badge-tint-purple" style={{ width: "38px", height: "38px", borderRadius: "11px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Briefcase size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>My Portfolio</h4>
                    <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{dashboardData.userStats.portfolio} Showcases</p>
                  </div>
                </div>

                <div className="quick-pill-card" onClick={() => navigate('/user/community')}>
                  <div className="badge-tint-blue" style={{ width: "38px", height: "38px", borderRadius: "11px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Rocket size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Post Requirement</h4>
                    <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Find partners</p>
                  </div>
                </div>

                <div className="quick-pill-card" onClick={() => navigate('/user/profile')}>
                  <div className="badge-tint-green" style={{ width: "38px", height: "38px", borderRadius: "11px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <UserPlus size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>My Profile</h4>
                    <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Edit details</p>
                  </div>
                </div>
              </div>

              {/* Recent Posts Panel */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-blue">
                      <FileText size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Recent Community Posts</span>
                  </h3>
                  <a href="/user/community" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>

                <div className="feed-row-list">
                  {dashboardData.recentPosts.length > 0 ? dashboardData.recentPosts.map(post => {
                    const authorName = post.author?.business?.fullName || post.author?.fullName || "Member";
                    const authorImg = post.author?.business?.profileImage || post.author?.profileImage;
                    const cleanSnippet = (post.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
                    return (
                      <div key={post.id} className="feed-row-item" onClick={() => navigate('/user/community')}>
                        <UserAvatar src={getSafeImageUrl(authorImg)} name={authorName} size={40} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px", minWidth: 0 }}>
                            <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {authorName}
                            </h4>
                            <span className="post-type-chip">
                              {post.postType || "General"}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: "13px", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {cleanSnippet || "Shared a post"}
                          </p>
                        </div>
                        <ArrowUpRight size={16} color="#94a3b8" style={{ flexShrink: 0 }} />
                      </div>
                    );
                  }) : <p style={{ fontSize: "13.5px", color: "#94a3b8", textAlign: "center", padding: "24px 0", margin: 0 }}>No recent posts</p>}
                </div>
              </div>

              {/* Upcoming Meetings Panel */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-purple">
                      <Calendar size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Upcoming Meetings</span>
                  </h3>
                  <a href="/user/meetings" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: 0 }}>
                  {dashboardData.upcomingMeetings.length > 0 ? dashboardData.upcomingMeetings.map((meeting) => {
                    const isCompleted = isMeetingCompleted(meeting.date);
                    const meetingImgSrc = getMeetingImage(meeting);
                    return (
                      <div key={meeting.id} className="meeting-row-card" onClick={() => handleMeetingClick(meeting)}>
                        <div className="meeting-thumb">
                          {meetingImgSrc ? (
                            <>
                              <img 
                                src={meetingImgSrc} 
                                alt={meeting.title} 
                                onError={(e) => { 
                                  e.target.style.display = 'none'; 
                                  e.target.nextSibling.style.display = 'flex'; 
                                }} 
                              />
                              <div className="img-fallback">
                                <Calendar size={24} />
                              </div>
                            </>
                          ) : (
                            <div className="img-fallback" style={{ display: "flex" }}>
                              <Calendar size={24} />
                            </div>
                          )}
                        </div>

                        <div className="meeting-card-body">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                            <h4 style={{ margin: 0, fontSize: "15.5px", fontWeight: "700", color: "#0f172a", wordBreak: "break-word", flex: "1 1 160px" }}>{meeting.title}</h4>
                            {isCompleted ? (
                              <span className="badge-tint-green" style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", flexShrink: 0 }}>
                                <CheckCircle2 size={12} /> Completed
                              </span>
                            ) : (
                              <span className="badge-tint-blue" style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", flexShrink: 0 }}>
                                Upcoming
                              </span>
                            )}
                          </div>

                          <p className="meeting-desc">
                            {meeting.description || "Meeting details to be discussed."}
                          </p>

                          <div className="meeting-meta-row">
                            <span className="meta-tag"><Clock size={12} color="#8b5cf6" style={{ flexShrink: 0 }} /> {meeting.startTime} - {meeting.endTime}</span>
                            <span className="meta-tag"><MapPin size={12} color="#8b5cf6" style={{ flexShrink: 0 }} /> {meeting.location || meeting.mode}</span>
                            <span className="meta-tag"><Calendar size={12} color="#8b5cf6" style={{ flexShrink: 0 }} /> {new Date(meeting.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div style={{ padding: "28px", textAlign: "center", color: "#64748b", borderRadius: "14px", border: "1px dashed #334155", fontSize: "13.5px" }}>
                      No upcoming meetings found.
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* RIGHT SIDEBAR COLUMN (Requests + Unread Messages + New Members + Announcements) */}
            <div className="workspace-right-col">
              
              {/* Connection Requests */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-purple">
                      <Handshake size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Requests</span>
                  </h3>
                  <a href="/user/connections" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>
                <div className="feed-row-list">
                  {dashboardData.pendingConnections.length > 0 ? dashboardData.pendingConnections.map(req => {
                    const senderName = req.sender?.business?.fullName || req.sender?.fullName || "Member";
                    const senderImg = req.sender?.business?.profileImage || req.sender?.profileImage;
                    return (
                      <div key={req.id} className="feed-row-item" onClick={() => navigate('/user/connections')}>
                        <UserAvatar src={getSafeImageUrl(senderImg)} name={senderName} size={38} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ margin: 0, fontSize: "13.5px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{senderName}</h4>
                          <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b" }}>Wants to connect</p>
                        </div>
                        <button className="row-action-chip">View</button>
                      </div>
                    );
                  }) : <p style={{ fontSize: "13px", color: "#94a3b8", textAlign: "center", padding: "14px 0", margin: 0 }}>No pending requests</p>}
                </div>
              </div>

              {/* Unread Messages */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-blue">
                      <MessageSquare size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Unread Messages</span>
                  </h3>
                  <a href="/user/messages" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>
                <div className="feed-row-list">
                  {dashboardData.messages.length > 0 ? dashboardData.messages.map((msg, idx) => {
                    const senderName = msg.user?.business?.fullName || msg.user?.fullName || "Member";
                    const senderImg = msg.user?.business?.profileImage || msg.user?.profileImage;
                    return (
                      <div key={idx} className="feed-row-item" onClick={() => navigate(`/user/messages?userId=${msg.user.id}`)}>
                        <UserAvatar src={getSafeImageUrl(senderImg)} name={senderName} size={38} bg="#e0f2fe" color="#0369a1" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ margin: 0, fontSize: "13.5px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{senderName}</h4>
                          <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{msg.message}</p>
                        </div>
                        <span className="row-reply-chip">Reply</span>
                      </div>
                    );
                  }) : <p style={{ fontSize: "13px", color: "#94a3b8", textAlign: "center", padding: "14px 0", margin: 0 }}>No unread messages</p>}
                </div>
              </div>

              {/* New Members */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-green">
                      <Users size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>New Members</span>
                  </h3>
                  <a href="/user/discover" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>
                <div className="feed-row-list">
                  {dashboardData.newMembers.length > 0 ? dashboardData.newMembers.map(member => {
                    const memberName = member.business?.fullName || member.fullName || "Member";
                    const memberImg = member.business?.profileImage || member.profileImage;
                    return (
                      <div key={member.id} className="feed-row-item" onClick={() => navigate(`/user/profile/${member.id}`)}>
                        <UserAvatar src={getSafeImageUrl(memberImg)} name={memberName} size={38} bg="#dcfce7" color="#15803d" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ margin: 0, fontSize: "13.5px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{memberName}</h4>
                          <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{member.business?.businessName || "GenFounders Member"}</p>
                        </div>
                        <ChevronRight size={15} color="#94a3b8" style={{ flexShrink: 0 }} />
                      </div>
                    );
                  }) : <p style={{ fontSize: "13px", color: "#94a3b8", textAlign: "center", padding: "14px 0", margin: 0 }}>No new members</p>}
                </div>
              </div>

              {/* Announcements */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <span className="panel-icon-sm badge-tint-amber">
                      <Megaphone size={16} />
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Announcements</span>
                  </h3>
                  <a href="/user/announcements" className="panel-link">View All <ChevronRight size={14} /></a>
                </div>
                <div className="feed-row-list">
                  {dashboardData.announcements.length > 0 ? dashboardData.announcements.map(ann => (
                    <div key={ann.id} className="feed-row-item" onClick={() => navigate('/user/announcements')}>
                      <div className="badge-tint-amber" style={{ width: "38px", height: "38px", borderRadius: "11px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Megaphone size={17} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ margin: 0, fontSize: "13.5px", fontWeight: "700", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ann.title}</h4>
                        <p style={{ margin: "1px 0 0 0", fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {(ann.message || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}
                        </p>
                      </div>
                      <ChevronRight size={15} color="#94a3b8" style={{ flexShrink: 0 }} />
                    </div>
                  )) : <p style={{ fontSize: "13px", color: "#94a3b8", textAlign: "center", padding: "14px 0", margin: 0 }}>No new announcements</p>}
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* MEETING DETAILS & PAYMENT MODAL */}
      {isModalOpen && selectedMeeting && (
        <div className="modal-backdrop-custom" onClick={() => setIsModalOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(9,13,22,0.75)", backdropFilter: "blur(6px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div className="modal-content-custom animate-modal" onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: "22px", width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.4)" }}>
            
            <div className="modal-header-custom" style={{ padding: "18px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800", wordBreak: "break-word" }}>{selectedMeeting.title}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "rgba(148, 163, 184, 0.2)", border: "none", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8", flexShrink: 0 }}><X size={18} /></button>
            </div>

            <div className="modal-body-custom" style={{ padding: "24px" }}>
              {!showPayment ? (
                <>
                  <div className="meeting-info-block">
                    {getMeetingImage(selectedMeeting) && (
                      <div style={{ width: "100%", height: "180px", borderRadius: "14px", overflow: "hidden", marginBottom: "16px", background: "#1e293b", border: "1px solid #334155" }}>
                        <img 
                          src={getMeetingImage(selectedMeeting)} 
                          alt={selectedMeeting.title} 
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                          onError={(e) => { 
                            e.target.style.display = 'none'; 
                            e.target.nextSibling.style.display = 'flex'; 
                          }} 
                        />
                        <div style={{ display: "none", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", color: "#94a3b8", flexDirection: "column", gap: "8px" }}>
                          <Calendar size={30} />
                          <span style={{ fontSize: "13px", fontWeight: "500" }}>Image not available</span>
                        </div>
                      </div>
                    )}

                    {selectedMeeting.type && <span className="badge-tint-purple" style={{ fontSize: "12px", padding: "4px 12px", borderRadius: "20px", fontWeight: "700", display: "inline-block", marginBottom: "10px" }}>{selectedMeeting.type}</span>}
                    <p style={{ fontSize: "14px", marginBottom: "16px", lineHeight: "1.6", wordBreak: "break-word" }}>{selectedMeeting.description || "No description available."}</p>
                    
                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
                      <span className="meta-tag"><Calendar size={14} color="#8b5cf6" /> {new Date(selectedMeeting.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span className="meta-tag"><Clock size={14} color="#8b5cf6" /> {selectedMeeting.startTime} - {selectedMeeting.endTime}</span>
                      <span className="meta-tag"><Video size={14} color="#8b5cf6" /> {selectedMeeting.mode || "Offline"}</span>
                      <span className="meta-tag"><MapPin size={14} color="#8b5cf6" /> {selectedMeeting.location || "N/A"}</span>
                    </div>
                    {selectedMeeting.link && <div style={{ fontSize: "13.5px", marginTop: "12px", wordBreak: "break-all" }}><a href={selectedMeeting.link} target="_blank" rel="noopener noreferrer" style={{ color: "#38bdf8", fontWeight: "600" }}>🔗 Join Meeting Link</a></div>}
                  </div>

                  <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", background: "rgba(148, 163, 184, 0.08)", borderRadius: "14px", border: "1px solid rgba(148, 163, 184, 0.2)" }}>
                    <span style={{ fontWeight: "600", fontSize: "14px" }}>Registration Fee</span>
                    <span style={{ fontSize: "20px", fontWeight: "800" }}>₹{selectedMeeting.amount || "0"}</span>
                  </div>

                  <button onClick={() => setShowPayment(true)} style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "700", fontSize: "15px", fontFamily: "'Inter', sans-serif", cursor: "pointer", marginTop: "18px", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.3)" }}>Proceed to Register & Pay</button>
                </>
              ) : (
                <>
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "18px", fontWeight: "800", textAlign: "center" }}>Complete Your Payment</h4>
                  <p style={{ fontSize: "13.5px", marginBottom: "18px", textAlign: "center" }}>Scan the QR code to pay <strong>₹{selectedMeeting.amount || "0"}</strong></p>
                  
                  <div style={{ background: "#ffffff", padding: "18px", borderRadius: "16px", display: "flex", flexDirection: "column", alignItems: "center", margin: "0 auto 18px auto", border: "1.5px dashed #cbd5e1", width: "fit-content" }}>
                    <QRCodeSVG value={`upi://pay?pa=genfounders@upi&pn=GenFounders&am=${selectedMeeting.amount || 0}&cu=INR`} size={190} bgColor={"#ffffff"} fgColor={"#000000"} level={"H"} />
                    <p style={{ textAlign: "center", fontSize: "12px", color: "#475569", fontWeight: "600", margin: "10px 0 0 0" }}>UPI ID: genfounders@upi</p>
                  </div>

                  <button onClick={() => { alert("Payment simulation complete. Registration done!"); setIsModalOpen(false); }} style={{ width: "100%", padding: "13px", background: "#10b981", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "700", fontSize: "15px", fontFamily: "'Inter', sans-serif", cursor: "pointer", marginTop: "8px" }}>I have Paid (Confirm)</button>
                  <button onClick={() => setShowPayment(false)} style={{ width: "100%", padding: "12px", background: "rgba(148, 163, 184, 0.16)", color: "inherit", border: "none", borderRadius: "12px", fontWeight: "600", fontSize: "14px", fontFamily: "'Inter', sans-serif", cursor: "pointer", marginTop: "8px" }}>Back</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserHome;