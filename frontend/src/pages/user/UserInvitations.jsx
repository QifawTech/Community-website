import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { 
  UserPlus, Copy, CheckCircle, Users, Loader2, Sparkles, Share2, Clock, Building2, Mail
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .invite-page {
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    width: 100%;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 24px 28px 60px 28px;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .invite-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .invite-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 28px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 24px -4px rgba(15, 23, 42, 0.04);
    margin-bottom: 24px;
    transition: background 0.25s ease, border-color 0.25s ease;
  }
  
  .invite-banner { 
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%); 
    border-radius: 22px;
    padding: 32px 36px;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25);
    margin-bottom: 24px;
    position: relative;
    overflow: hidden;
  }
  .invite-banner::before { 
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

  .invite-section-title {
    margin: 0 0 8px 0;
    font-size: 18px;
    font-weight: 800;
    color: #0f172a;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .invite-subtext {
    margin: 0 0 18px 0;
    font-size: 13.5px;
    color: #64748b;
  }

  .referral-link-row {
    display: flex;
    gap: 12px;
    align-items: center;
    flex-wrap: wrap;
  }

  .referral-link-box {
    flex: 1;
    min-width: 240px;
    padding: 13px 16px;
    border-radius: 12px;
    border: 1.5px solid #cbd5e1;
    background: #f8fafc;
    color: #0f172a;
    font-size: 13.5px;
    font-weight: 600;
    outline: none;
  }

  .btn-copy-main {
    padding: 13px 20px;
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    border: none;
    border-radius: 12px;
    font-weight: 600;
    font-size: 13.5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 6px 16px rgba(124, 58, 237, 0.25);
    transition: all 0.2s;
  }
  .btn-copy-main:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  .btn-whatsapp-share {
    padding: 13px 18px;
    background: #16a34a;
    color: #ffffff;
    border: none;
    border-radius: 12px;
    font-weight: 600;
    font-size: 13.5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: all 0.2s;
  }
  .btn-whatsapp-share:hover {
    background: #15803d;
    color: #ffffff;
  }

  .referral-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 20px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    margin-bottom: 14px;
    gap: 16px;
    transition: all 0.2s;
  }
  .referral-item:last-child { margin-bottom: 0; }
  .referral-item:hover {
    border-color: #cbd5e1;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
  }

  .ref-member-name {
    margin: 0 0 4px 0;
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }
  .ref-member-meta {
    margin: 0;
    font-size: 13px;
    color: #64748b;
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }

  .badge-joined {
    font-size: 12px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 20px;
    background: #dcfce7;
    color: #166534;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .badge-pending {
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 20px;
    background: #fef3c7;
    color: #b45309;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .badge-rejected {
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 20px;
    background: #fee2e2;
    color: #991b1b;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .invite-empty-text {
    text-align: center;
    color: #94a3b8;
    padding: 28px 16px;
    margin: 0;
    font-size: 14px;
  }

  [data-user-theme="dark"] .invite-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .invite-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .invite-section-title,
  [data-user-theme="dark"] .ref-member-name {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .invite-subtext,
  [data-user-theme="dark"] .ref-member-meta {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .referral-link-box {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .referral-item {
    background: #162032 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .badge-joined {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
  }

  [data-user-theme="dark"] .badge-pending {
    background: rgba(251, 191, 36, 0.16) !important;
    color: #fcd34d !important;
  }

  [data-user-theme="dark"] .badge-rejected {
    background: rgba(248, 113, 113, 0.16) !important;
    color: #fca5a5 !important;
  }
  
  @media (max-width: 768px) {
    .invite-page { padding: 16px 12px 44px 12px; }
    .invite-banner { flex-direction: column; text-align: left; padding: 22px 20px; gap: 16px; border-radius: 18px; }
    .invite-banner h1 { font-size: 24px !important; }
    .invite-card { padding: 20px 16px; border-radius: 16px; }
    .referral-item { flex-direction: column; align-items: flex-start; padding: 16px; }
    .btn-copy-main, .btn-whatsapp-share { width: 100%; justify-content: center; }
  }
`;

const UserInvitations = () => {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [currentUser, setCurrentUser] = useState({});

  const resolveUserFromStorageOrToken = useCallback(() => {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const parsed = JSON.parse(userStr);
        if (parsed && typeof parsed === "object" && parsed.id) return parsed;
      }
    } catch (e) {
      // ignore JSON parse issues
    }

    const token = localStorage.getItem("token");
    if (token && token.split(".").length === 3) {
      try {
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const decoded = JSON.parse(atob(base64));
        return {
          id: decoded.id ?? decoded.userId ?? decoded.sub ?? null,
          fullName: decoded.fullName || decoded.name || decoded.username || null
        };
      } catch (e) {
        // ignore token decode issues
      }
    }

    return {};
  }, []);

  const fetchReferralsAndProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [refRes, profileRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/user/referrals`, { headers }),
        axios.get(`${API_BASE_URL}/api/user/profile`, { headers }).catch(() => null)
      ]);

      setReferrals(Array.isArray(refRes.data) ? refRes.data : []);
      if (profileRes?.data?.user) {
        setCurrentUser(profileRes.data.user);
      } else if (profileRes?.data && (profileRes.data.id || profileRes.data.fullName)) {
        setCurrentUser(profileRes.data);
      } else {
        setCurrentUser(resolveUserFromStorageOrToken());
      }
    } catch (error) {
      console.error(error);
      setCurrentUser(resolveUserFromStorageOrToken());
    } finally {
      setLoading(false);
    }
  }, [resolveUserFromStorageOrToken]);

  useEffect(() => {
    fetchReferralsAndProfile();
  }, [fetchReferralsAndProfile]);

  const userId = currentUser?.id || "";
  const senderName = currentUser?.business?.fullName || currentUser?.fullName || currentUser?.username || "GenFounders Member";
  const referralLink = userId
    ? `${window.location.origin}/register?ref=${encodeURIComponent(String(userId))}&sender=${encodeURIComponent(senderName)}`
    : `${window.location.origin}/register`;

  const shareText = `Hi! I'm ${senderName}. Join our business community platform *GenFounders* using my referral link:\n${referralLink}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const approvedCount = referrals.filter((r) => r.status === "approved").length;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
        <Loader2 className="animate-spin" size={40} color="#7c3aed" />
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="invite-page">
        <div className="invite-container">
          
          {/* Banner */}
          <div className="invite-banner">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "10px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "14px", borderRadius: "16px", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)" }}>
                  <UserPlus size={30} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> Member Referrals
                  </div>
                  <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>Invite & Refer Members</h1>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", maxWidth: "600px", lineHeight: "1.6" }}>
                Share your referral link directly. Once your friend registers and Admin approves them, they will appear here as joined.
              </p>
            </div>
          </div>

          {/* Direct Referral Link Box */}
          <div className="invite-card">
            <h2 className="invite-section-title">
              <UserPlus size={20} color="#8b5cf6" /> Your Referral Link
            </h2>
            <p className="invite-subtext">
              Touch / share this link with your friend — no extra form needed to generate an invite.
            </p>

            <div className="referral-link-row">
              <input
                type="text"
                readOnly
                value={referralLink}
                className="referral-link-box"
                onClick={(e) => e.target.select()}
              />
              <button type="button" onClick={handleCopyLink} className="btn-copy-main">
                {copied ? <CheckCircle size={17} /> : <Copy size={17} />}
                {copied ? "Link Copied!" : "Copy Link"}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-share"
              >
                <Share2 size={17} /> Share WhatsApp
              </a>
            </div>
          </div>

          {/* Referred Members List */}
          <div className="invite-card">
            <h2 className="invite-section-title" style={{ marginBottom: "18px" }}>
              <Users size={20} color="#8b5cf6" /> Referred Members ({referrals.length}) · Joined: {approvedCount}
            </h2>

            {referrals.length > 0 ? (
              referrals.map((member) => {
                const isApproved = member.status === "approved";
                const isRejected = member.status === "rejected";

                return (
                  <div key={member.id} className="referral-item">
                    <div>
                      <h4 className="ref-member-name">
                        {member.displayName} {isApproved && <span style={{ fontSize: "13px", fontWeight: "600", color: "#16a34a" }}>— Joined Community</span>}
                      </h4>
                      <div className="ref-member-meta">
                        {member.business?.businessName && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                            <Building2 size={14} /> {member.business.businessName}
                          </span>
                        )}
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                          <Mail size={14} /> {member.email}
                        </span>
                      </div>
                    </div>

                    {isApproved ? (
                      <span className="badge-joined">
                        <CheckCircle size={15} /> Joined & Approved
                      </span>
                    ) : isRejected ? (
                      <span className="badge-rejected">
                        Rejected
                      </span>
                    ) : (
                      <span className="badge-pending">
                        <Clock size={15} /> Pending Admin Approval
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="invite-empty-text">
                No members have registered with your referral link yet.
              </p>
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default UserInvitations;