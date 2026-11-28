// frontend/src/components/user/UserHeader.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import { 
  Search, Bell, MessageSquare, ChevronDown, Menu, 
  FileText, Sun, Moon 
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const socket = io(API_BASE_URL);

const stripHtml = (html) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "";
};

const headerStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .gf-user-header,
  .gf-user-header * {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    box-sizing: border-box;
  }

  .gf-user-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 22px;
    height: 72px;
    position: sticky;
    top: 0;
    z-index: 100;
    transition: background 0.25s ease, border-color 0.25s ease;
  }

  .gf-user-header.light {
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
  }

  .gf-user-header.dark {
    background: #0f172a;
    border-bottom: 1px solid #1e293b;
  }

  .gf-search-pill {
    display: flex;
    align-items: center;
    border-radius: 14px;
    padding: 9px 14px;
    transition: all 0.2s ease;
  }

  .gf-user-header.light .gf-search-pill {
    background: #f1f5f9;
    border: 1.5px solid transparent;
  }
  .gf-user-header.light .gf-search-pill:focus-within {
    background: #ffffff;
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  .gf-user-header.dark .gf-search-pill {
    background: #1e293b;
    border: 1.5px solid #334155;
  }
  .gf-user-header.dark .gf-search-pill:focus-within {
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.18);
  }

  .gf-icon-action-btn {
    border: none;
    cursor: pointer;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 11px;
    transition: all 0.2s ease;
  }

  .gf-user-header.light .gf-icon-action-btn {
    background: #f8fafc;
    color: #475569;
    border: 1px solid #e2e8f0;
  }
  .gf-user-header.light .gf-icon-action-btn:hover {
    background: #f5f3ff;
    color: #6d28d9;
    border-color: #ddd6fe;
  }

  .gf-user-header.dark .gf-icon-action-btn {
    background: #1e293b;
    color: #cbd5e1;
    border: 1px solid #334155;
  }
  .gf-user-header.dark .gf-icon-action-btn:hover {
    background: #283548;
    color: #c4b5fd;
    border-color: #7c3aed;
  }

  /* Theme Toggle Pill */
  .gf-theme-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .gf-user-header.light .gf-theme-toggle {
    background: #f1f5f9;
    color: #334155;
    border: 1px solid #e2e8f0;
  }
  .gf-user-header.light .gf-theme-toggle:hover {
    background: #ede9fe;
    color: #5b21b6;
    border-color: #ddd6fe;
  }

  .gf-user-header.dark .gf-theme-toggle {
    background: #1e293b;
    color: #fbbf24;
    border: 1px solid #334155;
  }
  .gf-user-header.dark .gf-theme-toggle:hover {
    background: #283548;
    border-color: #fbbf24;
  }

  @media (max-width: 768px) {
    .gf-user-header { padding: 10px 12px; gap: 6px; }
    .gf-header-search-wrap { margin: 0 6px !important; max-width: none !important; min-width: 0; }
    .gf-search-pill { padding: 7px 11px; border-radius: 11px; }
    .gf-search-dropdown { position: fixed !important; top: 68px !important; left: 12px !important; right: 12px !important; width: auto !important; z-index: 2000 !important; }
    .gf-icon-action-btn { width: 34px; height: 34px; border-radius: 10px; }
    .gf-theme-label { display: none; }
    .gf-theme-toggle { width: 34px; height: 34px; padding: 0; justify-content: center; border-radius: 10px; }
  }
`;

const UserHeader = ({ onMenuClick, userData, theme = "light", toggleTheme }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ users: [], posts: [] });
  const [counts, setCounts] = useState({ notifications: 0, messages: 0 });
  const [lastSeen, setLastSeen] = useState(() => localStorage.getItem("lastNotifSeen") || "0");

  const searchRef = useRef(null);

  useEffect(() => {
    setImageError(false);
  }, [userData?.profileImage]);
  const isDark = theme === "dark";

  const displayName = userData?.fullName || userData?.business?.fullName || "User Name";
  const displayBusiness = userData?.business?.businessName || "GenFounders Member";

  const getImageUrl = () => {
    if (!userData?.profileImage) return null;
    if (userData.profileImage.startsWith("http")) return userData.profileImage;
    return `${API_BASE_URL}${userData.profileImage.startsWith('/') ? '' : '/'}${userData.profileImage}`;
  };

  const imageUrl = getImageUrl();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) setShowSearch(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCounts = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/unread-counts?since=${lastSeen}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCounts(res.data);
    } catch (error) { console.log(error); }
  };

  useEffect(() => {
    fetchCounts();

    socket.on("newNotification", () => { fetchCounts(); });
    socket.on("newMessage", () => { fetchCounts(); });
    socket.on("newAnnouncement", () => { fetchCounts(); });

    return () => {
      socket.off("newNotification");
      socket.off("newMessage");
      socket.off("newAnnouncement");
    };
  }, [lastSeen]); 

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults({ users: [], posts: [] });
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/api/user/search?q=${searchQuery}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSearchResults(res.data);
      } catch (error) { console.log(error); }
    }, 500); 

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleNotificationClick = () => {
    const now = Date.now().toString();
    localStorage.setItem("lastNotifSeen", now);
    setLastSeen(now);
    setCounts(prev => ({ ...prev, notifications: 0 }));
    navigate('/user/notifications');
  };

  return (
    <>
      <style>{headerStyles}</style>
      <header className={`gf-user-header ${theme}`}>
        
        <button className="mobile-menu-btn d-md-none" onClick={onMenuClick} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}>
          <Menu size={24} color={isDark ? "#e2e8f0" : "#475569"} />
        </button>

        {/* SEARCH BAR */}
        <div ref={searchRef} className="gf-header-search-wrap" style={{ position: "relative", flex: 1, maxWidth: "400px", margin: "0 20px" }}>
          <div className="gf-search-pill">
            <Search size={16} color={isDark ? "#94a3b8" : "#64748b"} style={{ flexShrink: 0 }} />
            <input 
              type="text" 
              placeholder="Search members, posts..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              style={{ border: "none", background: "transparent", outline: "none", width: "100%", minWidth: 0, marginLeft: "8px", fontSize: "13.5px", color: isDark ? "#f8fafc" : "#0f172a" }}
            />
          </div>

          {showSearch && searchQuery.length >= 2 && (
            <div className="gf-search-dropdown" style={{ position: "absolute", top: "115%", left: 0, width: "100%", background: isDark ? "#1e293b" : "#ffffff", borderRadius: "14px", boxShadow: "0 14px 30px rgba(0,0,0,0.22)", border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`, maxHeight: "400px", overflowY: "auto", zIndex: 1000 }}>
              {searchResults.users.length > 0 && (
                <div style={{ padding: "10px" }}>
                  <p style={{ margin: "0 0 8px 8px", fontSize: "11.5px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase" }}>Members</p>
                  {searchResults.users.map(u => (
                    <div key={u.id} onClick={() => { navigate(`/user/profile/${u.id}`); setShowSearch(false); }} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", cursor: "pointer", borderRadius: "10px" }} onMouseEnter={(e) => e.currentTarget.style.background = isDark ? "#334155" : "#f8fafc"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#ede9fe", color: "#7c3aed", display: "flex", justifyContent: "center", alignItems: "center", fontWeight: "bold", fontSize: "14px" }}>
                        {u.business?.fullName?.charAt(0) || u.fullName?.charAt(0)}
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "600", color: isDark ? "#f8fafc" : "#0f172a" }}>{u.business?.fullName || u.fullName}</p>
                        <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>{u.business?.designation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {searchResults.posts.length > 0 && (
                <div style={{ padding: "10px", borderTop: searchResults.users.length > 0 ? `1px solid ${isDark ? "#334155" : "#e2e8f0"}` : "none" }}>
                  <p style={{ margin: "0 0 8px 8px", fontSize: "11.5px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase" }}>Posts</p>
                  {searchResults.posts.map(p => (
                    <div key={p.id} onClick={() => { navigate(`/user/community`); setShowSearch(false); }} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", cursor: "pointer", borderRadius: "10px" }} onMouseEnter={(e) => e.currentTarget.style.background = isDark ? "#334155" : "#f8fafc"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#e0f2fe", color: "#0284c7", display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
                        <FileText size={16} />
                      </div>
                      <div style={{ overflow: "hidden" }}>
                        <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "600", color: isDark ? "#f8fafc" : "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{stripHtml(p.content)}</p>
                        <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>By {p.author?.business?.fullName || p.author?.fullName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                <p style={{ padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "13.5px", margin: 0 }}>No results found</p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT CONTROLS: THEME TOGGLE + NOTIFICATIONS + MESSAGES + PROFILE */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          
          {/* Dark / Light Mode Toggle */}
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className="gf-theme-toggle"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
              <span className="gf-theme-label">{isDark ? "Light" : "Dark"}</span>
            </button>
          )}

          {/* NOTIFICATION BELL */}
          <button onClick={handleNotificationClick} className="gf-icon-action-btn" title="Notifications">
            <Bell size={18} />
            {counts.notifications > 0 && (
              <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "#ef4444", color: "#fff", fontSize: "10px", fontWeight: "800", width: "18px", height: "18px", borderRadius: "50%", display: "flex", justifyContent: "center", alignItems: "center", border: `2px solid ${isDark ? "#0f172a" : "#ffffff"}` }}>
                {counts.notifications > 9 ? "9+" : counts.notifications}
              </span>
            )}
          </button>
          
          {/* MESSAGE ICON */}
          <button onClick={() => navigate("/user/messages")} className="gf-icon-action-btn" title="Messages">
            <MessageSquare size={18} />
            {counts.messages > 0 && (
              <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "#ef4444", color: "#fff", fontSize: "10px", fontWeight: "800", width: "18px", height: "18px", borderRadius: "50%", display: "flex", justifyContent: "center", alignItems: "center", border: `2px solid ${isDark ? "#0f172a" : "#ffffff"}` }}>
                {counts.messages > 9 ? "9+" : counts.messages}
              </span>
            )}
          </button>

          {/* PROFILE */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", paddingLeft: "4px" }} onClick={() => navigate('/user/profile')}>
            {imageUrl && !imageError ? (
               <img src={imageUrl} alt="User" style={{ width: "38px", height: "38px", borderRadius: "50%", objectFit: "cover", border: `2px solid ${isDark ? "#334155" : "#e2e8f0"}` }} onError={() => setImageError(true)} />
            ) : (
              <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", fontWeight: "800", fontSize: "15px" }}>
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: "1.2" }} className="d-none d-md-flex">
              <span style={{ fontWeight: "700", fontSize: "13.5px", color: isDark ? "#f8fafc" : "#0f172a" }}>{displayName}</span>
              <span style={{ fontSize: "11.5px", color: isDark ? "#94a3b8" : "#64748b" }}>{displayBusiness}</span>
            </div>
            <ChevronDown size={15} color={isDark ? "#94a3b8" : "#64748b"} className="d-none d-md-block" />
          </div>
        </div>
      </header>
    </>
  );
};

export default UserHeader;