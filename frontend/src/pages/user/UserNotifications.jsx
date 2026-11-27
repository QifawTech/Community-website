import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, CheckCircle, MessageSquare, UserPlus, Sparkles } from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .notif-page {
    padding: 24px 28px 60px 28px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    width: 100%;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .notif-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .notif-banner {
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%);
    border-radius: 22px;
    padding: 28px 34px;
    color: #ffffff;
    margin-bottom: 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25);
  }
  .notif-banner::before {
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

  .notif-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
    flex-wrap: wrap;
  }

  .notif-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .notif-title {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: #0f172a;
  }

  .notif-mark-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 16px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #4c1d95;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    transition: all 0.2s ease;
  }
  .notif-mark-btn:hover {
    background: #f5f3ff;
    border-color: #c4b5fd;
  }

  .notif-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .notif-card {
    border-radius: 16px;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 14px;
    transition: all 0.2s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .notif-card.read {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: default;
  }
  .notif-card.unread {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    cursor: pointer;
    box-shadow: 0 4px 14px -4px rgba(59, 130, 246, 0.14);
  }
  .notif-card.unread:hover {
    transform: translateY(-2px);
  }

  .notif-icon-wrap {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .notif-icon-wrap.read {
    background: #f1f5f9;
  }
  .notif-icon-wrap.unread {
    background: #dbeafe;
  }

  .notif-content {
    flex: 1;
    min-width: 0;
  }

  .notif-message {
    margin: 0 0 4px 0;
    font-size: 15px;
    font-weight: 600;
    color: #0f172a;
    word-break: break-word;
    line-height: 1.45;
  }

  .notif-time {
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
  }

  .notif-empty-box {
    text-align: center;
    padding: 60px 20px;
    background: #ffffff;
    border-radius: 20px;
    border: 1.5px dashed #cbd5e1;
    color: #94a3b8;
  }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .notif-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .notif-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .notif-title {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .notif-mark-btn {
    background: #0f172a !important;
    border-color: #334155 !important;
    color: #c4b5fd !important;
  }
  [data-user-theme="dark"] .notif-mark-btn:hover {
    background: #162032 !important;
    border-color: #7c3aed !important;
  }

  [data-user-theme="dark"] .notif-card.read {
    background: #0f172a !important;
    border-color: #1e293b !important;
  }

  [data-user-theme="dark"] .notif-card.unread {
    background: rgba(124, 58, 237, 0.14) !important;
    border-color: rgba(139, 92, 246, 0.34) !important;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .notif-icon-wrap.read {
    background: #162032 !important;
  }

  [data-user-theme="dark"] .notif-icon-wrap.unread {
    background: rgba(139, 92, 246, 0.22) !important;
  }

  [data-user-theme="dark"] .notif-message {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .notif-time {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .notif-empty-box {
    background: #0f172a !important;
    border-color: #1e293b !important;
  }
  [data-user-theme="dark"] .notif-empty-box h3 {
    color: #f8fafc !important;
  }

  @media (max-width: 768px) {
    .notif-page {
      padding: 16px 12px 44px 12px;
    }
    .notif-banner {
      flex-direction: column;
      align-items: flex-start;
      padding: 22px 18px;
      border-radius: 18px;
      gap: 14px;
    }
    .notif-banner h1 {
      font-size: 22px !important;
    }
    .notif-header {
      margin-bottom: 14px;
    }
    .notif-title {
      font-size: 18px;
    }
    .notif-mark-btn {
      padding: 7px 12px;
      font-size: 12.5px;
    }
    .notif-card {
      padding: 14px;
      gap: 12px;
      align-items: flex-start;
    }
    .notif-icon-wrap {
      width: 38px;
      height: 38px;
      border-radius: 10px;
    }
    .notif-message {
      font-size: 14px;
    }
    .notif-time {
      font-size: 11px;
    }
  }
`;

const UserNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("Fetching notifications with token:", token);

        const res = await axios.get(`${API_BASE_URL}/api/user/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log("Notifications Data:", res.data);
        setNotifications(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/user/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/user/notifications/read-all`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{ padding: "40px", textAlign: "center", fontFamily: "'Inter', sans-serif", color: "#94a3b8" }}>Loading...</div>;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <>
      <style>{styles}</style>
      <div className="notif-page">
        <div className="notif-container">
          
          {/* Hero Banner */}
          <div className="notif-banner">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>
                <Sparkles size={12} /> Activity Center
              </div>
              <h1 style={{ margin: "0 0 4px 0", fontSize: "26px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>
                Notifications
              </h1>
              <p style={{ margin: 0, fontSize: "14px", color: "#cbd5e1" }}>
                Stay updated on messages, connection requests, and community announcements.
              </p>
            </div>

            <div style={{ zIndex: 2, background: "rgba(255, 255, 255, 0.12)", backdropFilter: "blur(10px)", border: "1px solid rgba(255, 255, 255, 0.2)", padding: "12px 20px", borderRadius: "16px", textAlign: "center", flexShrink: 0 }}>
              <div style={{ fontSize: "24px", fontWeight: "800", color: "#ffffff", lineHeight: 1.1 }}>{unreadCount}</div>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#ddd6fe", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: "2px" }}>Unread</div>
            </div>
          </div>

          {/* Header */}
          <div className="notif-header">
            <div className="notif-title-wrap">
              <Bell size={20} color="#8b5cf6" />
              <h2 className="notif-title">Recent Alerts ({notifications.length})</h2>
            </div>
            <button onClick={handleMarkAllAsRead} className="notif-mark-btn">
              <CheckCircle size={15} /> Mark all as read
            </button>
          </div>

          {/* Notifications List */}
          <div className="notif-list">
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <div 
                  key={notif.id}
                  onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
                  className={`notif-card ${notif.isRead ? "read" : "unread"}`}
                >
                  {/* Icon based on type */}
                  <div className={`notif-icon-wrap ${notif.isRead ? "read" : "unread"}`}>
                    {notif.type === "message" ? <MessageSquare size={20} color="#8b5cf6" /> : 
                     notif.type === "connection" ? <UserPlus size={20} color="#10b981" /> : 
                     <Bell size={20} color="#f59e0b" />}
                  </div>

                  {/* Content */}
                  <div className="notif-content">
                    <p className="notif-message">{notif.message}</p>
                    <span className="notif-time">
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="notif-empty-box">
                <Bell size={40} style={{ margin: "0 auto 16px auto", color: "#8b5cf6" }} />
                <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", color: "#334155", fontWeight: "700" }}>No notifications yet</h3>
                <p style={{ margin: 0, fontSize: "14px" }}>When you receive messages or connection requests, they will appear here.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default UserNotifications;