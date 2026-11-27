import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  Search, MapPin, UserPlus, ChevronLeft, ChevronRight, 
  Briefcase, Clock, Users, Sparkles, CheckCircle2, ArrowUpRight 
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .discover-page {
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    padding: 28px 24px 60px 24px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .discover-container {
    max-width: 1220px;
    margin: 0 auto;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }

  /* Hero Banner */
  .discover-banner {
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%);
    border-radius: 22px;
    padding: 28px 34px;
    color: #ffffff;
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25);
  }
  .discover-banner::before {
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

  .discover-count-pill {
    z-index: 2;
    background: rgba(255, 255, 255, 0.13);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 12px 20px;
    border-radius: 16px;
    text-align: right;
    flex-shrink: 0;
  }

  /* Filter Toolbar */
  .discover-filter-bar {
    background: #ffffff;
    border-radius: 18px;
    padding: 14px 18px;
    margin-bottom: 24px;
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    align-items: center;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
    border: 1px solid #e2e8f0;
  }

  .discover-search-wrap {
    flex: 1;
    position: relative;
    min-width: 240px;
  }

  .discover-search-input {
    width: 100%;
    padding: 10px 14px 10px 38px;
    border-radius: 12px;
    border: 1.5px solid #cbd5e1;
    outline: none;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    color: #0f172a;
    background: #f8fafc;
    box-sizing: border-box;
    transition: all 0.2s ease;
  }
  .discover-search-input:focus {
    border-color: #7c3aed;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  .discover-select-group {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .discover-select {
    padding: 10px 14px;
    border-radius: 12px;
    border: 1.5px solid #cbd5e1;
    outline: none;
    font-size: 13.5px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    background: #f8fafc;
    cursor: pointer;
    color: #0f172a;
    transition: border-color 0.2s;
  }
  .discover-select:focus {
    border-color: #7c3aed;
  }

  /* Members Grid */
  .discover-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
    gap: 20px;
  }

  .member-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 20px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .member-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 16px 32px -8px rgba(15, 23, 42, 0.1);
    border-color: #c4b5fd;
  }

  /* Status & Connect Pills */
  .status-pill-connected {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    background: #dcfce7;
    color: #166534;
    border: 1px solid #bbf7d0;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: not-allowed;
  }

  .status-pill-pending {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: not-allowed;
  }

  .btn-connect-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 12px;
    background: #f3e8ff;
    color: #6d28d9;
    border: 1px solid #ddd6fe;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .btn-connect-pill:hover {
    background: #7c3aed;
    color: #ffffff;
    border-color: #7c3aed;
  }

  .member-name {
    margin: 0 0 4px 0;
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .member-meta-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    color: #64748b;
    font-weight: 500;
    margin-bottom: 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .member-desc {
    margin: 6px 0 14px 0;
    font-size: 13px;
    color: #475569;
    line-height: 1.55;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 40px;
  }

  .skill-chip {
    font-size: 11px;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    padding: 3px 9px;
    border-radius: 12px;
    font-weight: 600;
  }

  .view-profile-btn {
    width: 100%;
    padding: 10px 14px;
    background: #f8fafc;
    color: #4c1d95;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: all 0.2s ease;
  }
  .view-profile-btn:hover {
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    border-color: transparent;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
  }

  .empty-members-box {
    grid-column: 1 / -1;
    text-align: center;
    padding: 60px 20px;
    color: #64748b;
    background: #ffffff;
    border-radius: 20px;
    border: 1.5px dashed #cbd5e1;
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
  }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .discover-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .discover-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .discover-filter-bar,
  [data-user-theme="dark"] .member-card,
  [data-user-theme="dark"] .empty-members-box {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .member-card:hover {
    background: #131c31 !important;
    border-color: #4c1d95 !important;
  }

  [data-user-theme="dark"] .discover-search-input,
  [data-user-theme="dark"] .discover-select {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .discover-search-input:focus,
  [data-user-theme="dark"] .discover-select:focus {
    border-color: #8b5cf6 !important;
  }

  [data-user-theme="dark"] .member-name {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .member-meta-row {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .member-desc {
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .skill-chip {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .status-pill-connected {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border-color: rgba(52, 211, 153, 0.3) !important;
  }

  [data-user-theme="dark"] .status-pill-pending {
    background: rgba(251, 191, 36, 0.16) !important;
    color: #fcd34d !important;
    border-color: rgba(251, 191, 36, 0.3) !important;
  }

  [data-user-theme="dark"] .btn-connect-pill {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.32) !important;
  }
  [data-user-theme="dark"] .btn-connect-pill:hover {
    background: #7c3aed !important;
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .view-profile-btn {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #c4b5fd !important;
  }
  [data-user-theme="dark"] .view-profile-btn:hover {
    background: linear-gradient(135deg, #4c1d95, #7c3aed) !important;
    color: #ffffff !important;
    border-color: transparent !important;
  }

  [data-user-theme="dark"] .page-nav-btn {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }

  /* Mobile Responsive */
  @media (max-width: 768px) {
    .discover-page { padding: 16px 12px 44px 12px; }
    .discover-banner { flex-direction: column; align-items: flex-start; padding: 22px 18px; border-radius: 18px; gap: 14px; }
    .discover-banner h1 { font-size: 22px !important; }
    .discover-count-pill { width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: center; }
    .discover-filter-bar { flex-direction: column; align-items: stretch; padding: 14px; }
    .discover-search-wrap { min-width: 100%; }
    .discover-select-group { width: 100%; }
    .discover-select { flex: 1; min-width: 0; }
    .discover-grid { grid-template-columns: 1fr; gap: 14px; }
  }
`;

// Safe Avatar with Initials Fallback (Prevents broken image icons)
const MemberAvatar = ({ src, name }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initial = (name || "U").trim().charAt(0).toUpperCase();

  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      {src && !failed ? (
        <img
          src={src}
          alt={name || "Member"}
          onError={() => setFailed(true)}
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid rgba(139, 92, 246, 0.25)",
            display: "block"
          }}
        />
      ) : (
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #4c1d95, #7c3aed)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "19px",
            fontWeight: "800"
          }}
        >
          {initial}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: "1px",
          right: "1px",
          width: "11px",
          height: "11px",
          background: "#10b981",
          borderRadius: "50%",
          border: "2px solid #0f172a"
        }}
      />
    </div>
  );
};

const UserDiscoverMembers = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const membersPerPage = 8;

  const getSafeImageUrl = (url) => {
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (trimmed.startsWith("http") || trimmed.startsWith("blob:") || trimmed.startsWith("data:image")) {
      return trimmed;
    }
    return `${API_BASE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const userRes = await axios.get(`${API_BASE_URL}/api/user/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCurrentUser(userRes.data);

        const res = await axios.get(`${API_BASE_URL}/api/user/members`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        const otherMembers = res.data.filter(m => m.id !== userRes.data.id);
        setMembers(otherMembers);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleConnect = async (memberId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/user/connect/${memberId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Connection Request Sent Successfully!");
      
      setMembers(prevMembers => 
        prevMembers.map(m => m.id === memberId ? { ...m, connectionStatus: 'Pending' } : m)
      );

    } catch (err) {
      alert(err.response?.data?.message || "Error sending request");
    }
  };

  // Filter Logic
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.business?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.business?.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.business?.categoryName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === "All" || member.business?.categoryName === selectedCategory;
    const matchesLocation = selectedLocation === "All" || member.business?.city === selectedLocation;

    return matchesSearch && matchesCategory && matchesLocation;
  });

  // Pagination Logic
  const indexOfLastMember = currentPage * membersPerPage;
  const indexOfFirstMember = indexOfLastMember - membersPerPage;
  const currentMembers = filteredMembers.slice(indexOfFirstMember, indexOfLastMember);
  const totalPages = Math.ceil(filteredMembers.length / membersPerPage);

  if (loading) return <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Inter', sans-serif", color: "#94a3b8" }}>Loading Members...</div>;

  const categories = ["All", ...new Set(members.map(m => m.business?.categoryName).filter(Boolean))];
  const locations = ["All", ...new Set(members.map(m => m.business?.city).filter(Boolean))];

  return (
    <>
      <style>{styles}</style>
      <div className="discover-page">
        <div className="discover-container">
          
          {/* Header Banner */}
          <div className="discover-banner fade-in-up">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "8px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "12px", borderRadius: "14px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Users size={25} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> Verified Directory
                  </div>
                  <h1 style={{ margin: 0, fontSize: "26px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>Discover Members</h1>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "14px", color: "#cbd5e1", lineHeight: "1.5" }}>
                Find and connect with verified founders, professionals, and businesses across the network.
              </p>
            </div>

            <div className="discover-count-pill">
              <div style={{ fontSize: "22px", fontWeight: "800", color: "#ffffff", lineHeight: 1.1 }}>{filteredMembers.length}</div>
              <div style={{ fontSize: "11.5px", color: "#c4b5fd", fontWeight: "600" }}>Active Founders</div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="discover-filter-bar fade-in-up delay-1">
            <div className="discover-search-wrap">
              <Search size={16} style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
              <input
                type="text"
                placeholder="Search by name, company or category..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="discover-search-input"
              />
            </div>

            <div className="discover-select-group">
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                className="discover-select"
              >
                {categories.map((cat, idx) => <option key={idx} value={cat}>{cat === "All" ? "All Categories" : cat}</option>)}
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => { setSelectedLocation(e.target.value); setCurrentPage(1); }}
                className="discover-select"
              >
                {locations.map((loc, idx) => <option key={idx} value={loc}>{loc === "All" ? "All Locations" : loc}</option>)}
              </select>
            </div>
          </div>

          {/* Members Grid */}
          <div className="discover-grid fade-in-up delay-2">
            {currentMembers.length > 0 ? currentMembers.map((member) => {
              const isPending = member.connectionStatus === 'Pending' || member.connectionStatus === 'Requested';
              const isConnected = member.connectionStatus === 'Connected' || member.connectionStatus === 'Accepted';
              const memberName = member.business?.fullName || member.username || "Member";
              const memberImg = getSafeImageUrl(member.business?.profileImage || member.profileImage);

              return (
                <div key={member.id} className="member-card">
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px", gap: "10px" }}>
                      <MemberAvatar src={memberImg} name={memberName} />
                      
                      {isConnected ? (
                        <button disabled className="status-pill-connected">
                          <CheckCircle2 size={12} /> Connected
                        </button>
                      ) : isPending ? (
                        <button disabled className="status-pill-pending">
                          <Clock size={12} /> Pending
                        </button>
                      ) : (
                        <button onClick={() => handleConnect(member.id)} className="btn-connect-pill">
                          <UserPlus size={12} /> Connect
                        </button>
                      )}
                    </div>

                    <h3 className="member-name">{memberName}</h3>
                    <div className="member-meta-row">
                      <Briefcase size={13} color="#8b5cf6" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {member.business?.designation || "Member"} • {member.business?.businessName || "GenFounders"}
                      </span>
                    </div>
                    
                    <div className="member-meta-row" style={{ marginBottom: "8px" }}>
                      <MapPin size={13} color="#8b5cf6" style={{ flexShrink: 0 }} />
                      <span>{member.business?.city || "India"}</span>
                    </div>

                    <p className="member-desc">
                      {member.business?.description || "No description provided."}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px", minHeight: "24px" }}>
                      {member.skills ? member.skills.split(',').slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="skill-chip">{skill.trim()}</span>
                      )) : <span style={{ fontSize: "11.5px", color: "#94a3b8" }}>No skills added</span>}
                    </div>

                    <button 
                      onClick={() => navigate(`/user/profile/${member.id}`)}
                      className="view-profile-btn"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              );
            }) : (
              <div className="empty-members-box">
                No members found for this filter.
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredMembers.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", marginTop: "28px" }}>
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="page-nav-btn" style={{ cursor: currentPage === 1 ? "not-allowed" : "pointer", opacity: currentPage === 1 ? 0.45 : 1 }}>
                <ChevronLeft size={16} />
              </button>
              <span style={{ fontSize: "13.5px", fontWeight: "600", color: "#94a3b8" }}>Page {currentPage} of {totalPages}</span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)} className="page-nav-btn" style={{ cursor: currentPage === totalPages ? "not-allowed" : "pointer", opacity: currentPage === totalPages ? 0.45 : 1 }}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default UserDiscoverMembers;