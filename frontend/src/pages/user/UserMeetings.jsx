import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Calendar, Clock, Video, Users, ChevronRight, Check, X, 
  Zap, TrendingUp, IndianRupee, MapPin, ChevronLeft, BadgeCheck, Sparkles 
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { API_BASE_URL } from '../../config/api'; 

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .meetings-page {
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    padding: 28px 24px 60px 24px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .meetings-container {
    max-width: 1200px;
    margin: 0 auto;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }
  .delay-3 { animation-delay: 0.24s; }

  /* Hero Banner */
  .meeting-banner {
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%);
    border-radius: 22px;
    padding: 32px 36px;
    color: #ffffff;
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    overflow: hidden;
    gap: 24px;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25);
  }
  .meeting-banner::before {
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

  .banner-pills {
    z-index: 2;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .banner-pill-tag {
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  /* Tabs */
  .meeting-tabs-wrapper {
    display: flex;
    gap: 8px;
    background: #ffffff;
    padding: 6px;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    margin-bottom: 22px;
  }

  .tab-btn {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    padding: 11px 18px;
    border-radius: 12px;
    border: none;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .tab-btn.active {
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
  }
  .tab-btn.inactive {
    background: transparent;
    color: #64748b;
  }
  .tab-btn.inactive:hover {
    background: #f8fafc;
    color: #0f172a;
  }

  /* Meeting Card */
  .meeting-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 22px 24px;
    display: flex;
    align-items: center;
    gap: 20px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
    transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .meeting-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px -6px rgba(15, 23, 42, 0.09);
    border-color: #cbd5e1;
  }

  .meeting-media-group {
    display: flex;
    gap: 14px;
    align-items: center;
    flex-shrink: 0;
  }

  .date-block {
    background: linear-gradient(180deg, #f5f3ff 0%, #ede9fe 100%);
    border: 1px solid #ddd6fe;
    padding: 12px 14px;
    border-radius: 16px;
    text-align: center;
    min-width: 72px;
  }
  .date-month {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    color: #7c3aed;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .date-day {
    margin: 2px 0;
    font-size: 22px;
    font-weight: 800;
    color: #4c1d95;
    line-height: 1.1;
  }
  .date-weekday {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
    color: #6d28d9;
  }

  .event-img-box {
    width: 92px;
    height: 92px;
    border-radius: 16px;
    overflow: hidden;
    background: #f8fafc;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid #e2e8f0;
    flex-shrink: 0;
  }
  .event-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .details-block {
    flex: 1;
    min-width: 0;
  }

  .meeting-status-pill {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .meeting-status-pill.upcoming {
    background: #ecfdf5;
    color: #059669;
    border: 1px solid #a7f3d0;
  }
  .meeting-status-pill.completed {
    background: #f1f5f9;
    color: #64748b;
    border: 1px solid #e2e8f0;
  }

  .meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 4px 10px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    color: #475569;
  }

  .meta-pill-amount {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: #fffbeb;
    border: 1px solid #fde68a;
    padding: 4px 10px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    color: #b45309;
  }

  .register-cta-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    border-radius: 12px;
    border: none;
    font-weight: 600;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
    transition: all 0.2s ease;
  }
  .register-cta-btn:hover {
    transform: translateY(-1px);
    filter: brightness(1.05);
  }
  .register-cta-btn:active {
    transform: scale(0.98);
  }

  .registered-badge-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 18px;
    background: #ecfdf5;
    color: #059669;
    border-radius: 10px;
    border: 1px solid #a7f3d0;
    font-weight: 700;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: not-allowed;
  }

  .expired-badge-btn {
    padding: 9px 18px;
    background: #f1f5f9;
    color: #94a3b8;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    font-weight: 600;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: not-allowed;
  }

  /* Pagination */
  .pagination-bar {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 14px;
    margin-bottom: 28px;
  }
  .page-nav-btn {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .page-nav-btn:hover:not(:disabled) {
    background: #f3e8ff;
    border-color: #d8b4fe;
  }

  /* Bottom Cards */
  .bottom-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
  }
  .bottom-card-box {
    background: #ffffff;
    border-radius: 20px;
    padding: 22px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
  }

  .quick-action-row-btn {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    transition: all 0.2s ease;
    width: 100%;
  }
  .quick-action-row-btn:hover {
    background: #f5f3ff;
    border-color: #ddd6fe;
  }

  .stats-highlight-box {
    flex: 1;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    padding: 16px;
    border-radius: 14px;
    border: 1px solid #bfdbfe;
    text-align: center;
  }
  .stats-highlight-num {
    margin: 0 0 2px 0;
    font-size: 26px;
    font-weight: 800;
    color: #1d4ed8;
  }
  .stats-highlight-label {
    margin: 0;
    font-size: 12.5px;
    color: #475569;
    font-weight: 600;
  }

  .tips-card-box {
    background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
    border-radius: 20px;
    padding: 22px;
    border: 1px solid #ddd6fe;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
  }
  .tips-card-title {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 0 8px 0;
    font-size: 16px;
    font-weight: 700;
    color: #4c1d95;
  }
  .tips-card-text {
    margin: 0;
    font-size: 13px;
    color: #5b21b6;
    line-height: 1.55;
  }

  .empty-meetings-box {
    text-align: center;
    padding: 52px 20px;
    background: #ffffff;
    border-radius: 20px;
    border: 1.5px dashed #cbd5e1;
    color: #64748b;
  }

  /* Modal */
  .qr-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(9, 13, 22, 0.75);
    backdrop-filter: blur(6px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    padding: 16px;
  }
  .qr-modal-card {
    background: #ffffff;
    padding: 28px 24px;
    border-radius: 24px;
    width: 100%;
    max-width: 380px;
    text-align: center;
    position: relative;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
    animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes modalPop { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .meetings-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .meeting-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .meeting-tabs-wrapper,
  [data-user-theme="dark"] .meeting-card,
  [data-user-theme="dark"] .bottom-card-box,
  [data-user-theme="dark"] .empty-meetings-box {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .meeting-card:hover {
    background: #131c31 !important;
    border-color: #4c1d95 !important;
  }

  [data-user-theme="dark"] .tab-btn.inactive {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .tab-btn.inactive:hover {
    background: #162032 !important;
    color: #f8fafc !important;
  }

  /* Translucent Date Block in Dark Mode */
  [data-user-theme="dark"] .date-block {
    background: rgba(139, 92, 246, 0.16) !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }
  [data-user-theme="dark"] .date-month,
  [data-user-theme="dark"] .date-weekday {
    color: #c4b5fd !important;
  }
  [data-user-theme="dark"] .date-day {
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .event-img-box {
    background: #162032 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .meeting-status-pill.upcoming {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border-color: rgba(52, 211, 153, 0.3) !important;
  }
  [data-user-theme="dark"] .meeting-status-pill.completed {
    background: #162032 !important;
    color: #94a3b8 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .meta-pill {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .meta-pill-amount {
    background: rgba(251, 191, 36, 0.16) !important;
    border-color: rgba(251, 191, 36, 0.3) !important;
    color: #fcd34d !important;
  }

  [data-user-theme="dark"] .registered-badge-btn {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border-color: rgba(52, 211, 153, 0.3) !important;
  }

  [data-user-theme="dark"] .expired-badge-btn,
  [data-user-theme="dark"] .page-nav-btn {
    background: #162032 !important;
    color: #94a3b8 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .quick-action-row-btn {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .quick-action-row-btn:hover {
    background: rgba(139, 92, 246, 0.16) !important;
    border-color: rgba(139, 92, 246, 0.32) !important;
  }

  [data-user-theme="dark"] .stats-highlight-box {
    background: rgba(56, 189, 248, 0.14) !important;
    border-color: rgba(56, 189, 248, 0.28) !important;
  }
  [data-user-theme="dark"] .stats-highlight-num {
    color: #7dd3fc !important;
  }
  [data-user-theme="dark"] .stats-highlight-label {
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .tips-card-box {
    background: linear-gradient(135deg, rgba(76, 29, 149, 0.28) 0%, rgba(124, 58, 237, 0.16) 100%) !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }
  [data-user-theme="dark"] .tips-card-title {
    color: #c4b5fd !important;
  }
  [data-user-theme="dark"] .tips-card-text {
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .meetings-page h3 {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .meetings-page p {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .qr-modal-card {
    background: #0f172a !important;
    border: 1px solid #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .qr-modal-card h2 {
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .qr-modal-card h3 {
    color: #c4b5fd !important;
  }

  @media (max-width: 768px) {
    .meetings-page { padding: 16px 12px 44px 12px; }
    .meeting-banner { flex-direction: column; align-items: flex-start; padding: 22px 20px; gap: 16px; border-radius: 18px; }
    .meeting-banner h1 { font-size: 22px !important; }
    .banner-pills { justify-content: flex-start; gap: 8px; }
    .banner-pill-tag { padding: 6px 12px; font-size: 12px; }
    .meeting-tabs-wrapper { flex-direction: row; padding: 5px; }
    .tab-btn { padding: 9px 10px; font-size: 12.5px; gap: 5px; }
    .meeting-card { flex-direction: column; align-items: stretch; padding: 18px; gap: 14px; }
    .meeting-media-group { width: 100%; justify-content: flex-start; }
    .date-block { padding: 10px 12px; min-width: 64px; }
    .event-img-box { width: 76px; height: 76px; }
    .details-block { width: 100%; }
    .register-cta-btn { width: 100%; }
  }
`;

const UserMeetings = () => {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("upcoming");
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3; 

  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const eventsRes = await axios.get(`${API_BASE_URL}/api/user/meetings`, { headers });
        setEvents(eventsRes.data);

        try {
          const regRes = await axios.get(`${API_BASE_URL}/api/user/my-registrations`, { headers });
          setRegistrations(regRes.data); 
        } catch (regErr) {
          console.log("No registrations found", regErr);
          setRegistrations([]); 
        }

      } catch (err) {
        console.error("Error fetching data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRegister = async (eventId) => {
    try {
      const token = localStorage.getItem("token");
      
      await axios.post(`${API_BASE_URL}/api/user/register-event`, { eventId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Payment Success! You are registered.");
      
      setRegistrations([...registrations, { eventId: eventId }]);
      setSelectedEvent(null);

    } catch (err) {
      alert(err.response?.data?.message || "Registration failed. Please try again.");
    }
  };

  const filteredEvents = events.filter((event) => {
    const isExpired = new Date(event.date) < new Date(); 
    if (activeTab === "upcoming") return !isExpired; 
    if (activeTab === "my_meetings") return true; 
    return true;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = filteredEvents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  if (loading) return <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8", fontFamily: "'Inter', sans-serif" }}>Loading Meetings...</div>;

  return (
    <>
      <style>{styles}</style>
      <div className="meetings-page">
        <div className="meetings-container">
          
          {/* Payment QR Modal */}
          {selectedEvent && (
            <div className="qr-modal-overlay" onClick={() => setSelectedEvent(null)}>
              <div className="qr-modal-card" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setSelectedEvent(null)} style={{ position: "absolute", top: "16px", right: "16px", background: "rgba(148, 163, 184, 0.2)", border: "none", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}>
                  <X size={18} />
                </button>
                
                <span style={{ display: "inline-block", background: "rgba(139, 92, 246, 0.18)", color: "#8b5cf6", fontSize: "11px", fontWeight: "700", padding: "4px 12px", borderRadius: "20px", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Event Registration
                </span>
                <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 6px 0" }}>Complete Payment</h2>
                <p style={{ fontSize: "13.5px", color: "#94a3b8", margin: "0 0 20px 0" }}>{selectedEvent.title}</p>
                
                <div style={{ background: "#ffffff", padding: "18px", borderRadius: "16px", display: "inline-block", marginBottom: "18px", border: "1.5px dashed #cbd5e1" }}>
                  <QRCodeSVG 
                    value={`upi://pay?pa=genfounders@upi&pn=GenFounders&am=${selectedEvent.amount}&cu=INR`} 
                    size={165} 
                  />
                </div>

                <h3 style={{ fontSize: "26px", fontWeight: "800", color: "#7c3aed", margin: "0 0 4px 0" }}>₹ {selectedEvent.amount}</h3>
                <p style={{ fontSize: "12.5px", color: "#94a3b8", margin: "0 0 22px 0" }}>Scan this QR code with any UPI app to pay</p>

                <button 
                  onClick={() => handleRegister(selectedEvent.id)} 
                  className="register-cta-btn"
                  style={{ width: "100%", padding: "12px", fontSize: "14px" }}
                >
                  I have paid
                </button>
              </div>
            </div>
          )}

          {/* Top Hero Banner */}
          <div className="meeting-banner fade-in-up">
            <div style={{ zIndex: 2, flex: 1, minWidth: "220px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "12px", borderRadius: "14px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Calendar size={26} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> Founder Networking
                  </div>
                  <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>Meetings & Calls</h1>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", lineHeight: "1.6", maxWidth: "520px" }}>
                Schedule, join and manage your community meetups, roundtables and business sessions.
              </p>
            </div>

            <div className="banner-pills">
              <span className="banner-pill-tag" style={{ color: "#f9a8d4" }}>Connect</span>
              <span className="banner-pill-tag" style={{ color: "#7dd3fc" }}>Collaborate</span>
              <span className="banner-pill-tag" style={{ color: "#c4b5fd" }}>Grow</span>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div className="meeting-tabs-wrapper fade-in-up delay-1">
            <button 
              onClick={() => { setActiveTab("upcoming"); setCurrentPage(1); }}
              className={`tab-btn ${activeTab === "upcoming" ? "active" : "inactive"}`}
            >
              <Calendar size={16} /> 
              <span>Upcoming ({events.filter(e => new Date(e.date) >= new Date()).length})</span>
            </button>
            <button 
              onClick={() => { setActiveTab("my_meetings"); setCurrentPage(1); }}
              className={`tab-btn ${activeTab === "my_meetings" ? "active" : "inactive"}`}
            >
              <Video size={16} /> 
              <span>My Meetings ({events.length})</span>
            </button>
          </div>

          {/* Meetings List */}
          <div className="fade-in-up delay-2" style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "26px" }}>
            {currentData.length > 0 ? currentData.map((event) => {
              const dateObj = new Date(event.date);
              const day = dateObj.getDate();
              const month = dateObj.toLocaleString('default', { month: 'short' });
              const weekday = dateObj.toLocaleString('default', { weekday: 'short' });
              const isExpired = dateObj < new Date();

              const isRegistered = registrations.some(r => r.eventId === event.id);

              let eventImage = null;
              if (event.imageUrl) {
                if (event.imageUrl.startsWith('data:image')) eventImage = event.imageUrl; 
                else if (event.imageUrl.startsWith('http')) eventImage = event.imageUrl;
                else eventImage = `${API_BASE_URL}${event.imageUrl}`;
              } else if (event.image) {
                 eventImage = event.image.startsWith('http') || event.image.startsWith('data:image') ? event.image : `${API_BASE_URL}${event.image}`;
              }

              return (
                <div key={event.id} className="meeting-card" style={{ opacity: isExpired ? 0.78 : 1 }}>
                  
                  {/* Date & Thumbnail Group */}
                  <div className="meeting-media-group">
                    <div className="date-block">
                      <p className="date-month">{month}</p>
                      <p className="date-day">{day}</p>
                      <p className="date-weekday">{weekday}</p>
                    </div>

                    <div className="event-img-box">
                      {eventImage ? (
                        <img 
                          src={eventImage} 
                          alt={event.title} 
                          className="event-img"
                          onError={(e) => {
                            e.target.style.display = 'none'; 
                            e.target.parentElement.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
                          }}
                        />
                      ) : (
                        <Calendar size={30} color="#8b5cf6" />
                      )}
                    </div>
                  </div>

                  {/* Details Block */}
                  <div className="details-block">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                      <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "700", lineHeight: "1.35" }}>{event.title}</h3>

                      <span className={`meeting-status-pill ${isExpired ? "completed" : "upcoming"}`}>
                        <span style={{ width: "6px", height: "6px", background: isExpired ? "#94a3b8" : "#10b981", borderRadius: "50%" }}></span> 
                        {isExpired ? "Completed" : "Upcoming"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                      <span className="meta-pill"><Clock size={13} color="#8b5cf6" /> {event.time || event.startTime || "Time TBA"}</span>
                      <span className="meta-pill"><MapPin size={13} color="#8b5cf6" /> {event.location || event.venue || "Location TBA"}</span>
                      <span className="meta-pill"><Users size={13} color="#8b5cf6" /> Target: {event.targetMembers || "All"} Members</span>
                      <span className="meta-pill-amount">
                        <IndianRupee size={13} /> {event.amount || "Free"}
                      </span>
                    </div>

                    <p style={{ margin: 0, fontSize: "13.5px", lineHeight: "1.55" }}>
                      {event.description || "No description provided."}
                    </p>
                    
                    <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
                      {isExpired ? (
                        <button disabled className="expired-badge-btn">
                          Event Completed
                        </button>
                      ) : isRegistered ? (
                        <button disabled className="registered-badge-btn">
                          <BadgeCheck size={16} /> Already Paid & Registered
                        </button>
                      ) : (
                        <button 
                          onClick={() => setSelectedEvent(event)}
                          className="register-cta-btn"
                        >
                          <Video size={15} /> Register Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="empty-meetings-box">
                <div style={{ width: "54px", height: "54px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px auto" }}>
                  <Calendar size={26} />
                </div>
                <h3 style={{ margin: "0 0 4px 0", fontSize: "17px", fontWeight: "700" }}>No meetings found</h3>
                <p style={{ margin: 0, fontSize: "13.5px" }}>Check back later for upcoming community calls and events.</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredEvents.length > 0 && (
            <div className="pagination-bar">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="page-nav-btn" style={{ cursor: currentPage === 1 ? "not-allowed" : "pointer", opacity: currentPage === 1 ? 0.45 : 1 }}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: "13.5px", fontWeight: "600", color: "#94a3b8" }}>Page {currentPage} of {totalPages}</span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="page-nav-btn" style={{ cursor: currentPage === totalPages ? "not-allowed" : "pointer", opacity: currentPage === totalPages ? 0.45 : 1 }}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Bottom Info Cards */}
          <div className="bottom-cards fade-in-up delay-3">
            <div className="bottom-card-box">
              <h3 style={{ display: "flex", alignItems: "center", gap: "8px", margin: "0 0 14px 0", fontSize: "16px", fontWeight: "700" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "9px", background: "rgba(250, 204, 21, 0.16)", color: "#eab308", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={17} />
                </div>
                Quick Actions
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <button 
                  onClick={() => { setActiveTab("my_meetings"); setCurrentPage(1); window.scrollTo(0, 0); }}
                  className="quick-action-row-btn"
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Calendar size={17} color="#8b5cf6" /> View My Meetings
                  </span> 
                  <ChevronRight size={16} color="#94a3b8" />
                </button>
              </div>
            </div>

            <div className="bottom-card-box">
              <h3 style={{ display: "flex", alignItems: "center", gap: "8px", margin: "0 0 14px 0", fontSize: "16px", fontWeight: "700" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "9px", background: "rgba(56, 189, 248, 0.16)", color: "#38bdf8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TrendingUp size={17} />
                </div>
                Meeting Stats
              </h3>
              <div style={{ display: "flex", gap: "12px" }}>
                <div className="stats-highlight-box">
                  <h2 className="stats-highlight-num">{events.length}</h2>
                  <p className="stats-highlight-label">Total Meetings</p>
                </div>
              </div>
            </div>

            <div className="tips-card-box">
              <div>
                <h3 className="tips-card-title">
                  <Check size={18} /> Meeting Tips
                </h3>
                <p className="tips-card-text">
                  Keep your meeting agenda clear and invite relevant members for better results.
                </p>
              </div>
              <div style={{ fontSize: "32px", flexShrink: 0 }}>📢</div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default UserMeetings;