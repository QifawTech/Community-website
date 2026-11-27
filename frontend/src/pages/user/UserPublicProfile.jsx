import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { 
  User, MapPin, Briefcase, CheckCircle2, ArrowLeft, Users, Link as LinkIcon, 
  Grid, LayoutGrid, Calendar, Heart, Share2, Globe, Lock 
} from "lucide-react";

const UserPublicProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("About");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const res = await axios.get(`http://localhost:5000/api/user/profile/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        setUserData(res.data);

        if (!res.data.isPrivateProfile) {
          const projRes = await axios.get(`http://localhost:5000/api/user/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
          setProjects(projRes.data);

          const connRes = await axios.get(`http://localhost:5000/api/user/connections/${id}`, { headers: { Authorization: `Bearer ${token}` } });
          setConnections(connRes.data);
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Loading Profile...</div>;
  if (!userData) return <div style={{ padding: "40px", textAlign: "center" }}>User not found.</div>;

  const user = userData;
  const business = user.business || {};
  const skills = user.skills ? user.skills.split(',').map(s => s.trim()) : [];

  // Safe JSON Parse for Social Links
  let socialLinks = {};
  try {
    socialLinks = user.socialLinks ? JSON.parse(user.socialLinks) : {};
  } catch (e) {
    console.error("Error parsing social links", e);
  }

  // 🌟 PRIVATE PROFILE RENDER
  if (user.isPrivateProfile) {
    return (
      <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "20px 15px", fontFamily: "'Inter', sans-serif" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: "5px", background: "none", border: "none", color: "#3b82f6", fontWeight: "600", cursor: "pointer", marginBottom: "20px" }}>
            <ArrowLeft size={16} /> Back
          </button>

          <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", textAlign: "center" }}>
            <div style={{ height: "180px", background: user.coverImage ? `url(http://localhost:5000${user.coverImage}) center/cover` : "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)" }}></div>
            <div style={{ padding: "0 25px 40px 25px", position: "relative" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: "120px", height: "120px", borderRadius: "50%", background: "#fff", padding: "4px", marginTop: "-60px", zIndex: 10 }}>
                  <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px", fontWeight: "bold", color: "#7c3aed", overflow: "hidden" }}>
                    {user.profileImage ? <img src={`http://localhost:5000${user.profileImage}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="Profile" /> : business.fullName?.charAt(0)}
                  </div>
                </div>
                
                <h1 style={{ margin: "15px 0 5px 0", fontSize: "24px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" }}>
                  {business.fullName || user.fullName}
                </h1>
                <p style={{ margin: 0, fontSize: "15px", color: "#475569", fontWeight: "500" }}>{business.businessName}</p>
                {business.website && (
                  <a href={business.website} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "5px", color: "#3b82f6", textDecoration: "none", marginTop: "8px", fontSize: "14px" }}>
                    <LinkIcon size={14} /> {business.website}
                  </a>
                )}

                <div style={{ marginTop: "32px", padding: "30px", background: "#f8fafc", borderRadius: "16px", border: "1px dashed #cbd5e1", maxWidth: "400px", width: "100%" }}>
                  <Lock size={36} color="#94a3b8" style={{ marginBottom: "16px" }} />
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", color: "#334155" }}>This Profile is Private</h3>
                  <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#64748b", lineHeight: "1.5" }}>Connect with this user to view their full details, portfolio, and contact information.</p>
                  
                  <button 
                    onClick={() => navigate(`/user/connections`)} 
                    style={{ padding: "12px 24px", background: "#4c1d95", color: "#fff", borderRadius: "8px", border: "none", fontWeight: "600", cursor: "pointer", fontSize: "14px", width: "100%" }}
                  >
                    Connect to View Full Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 🌟 PUBLIC PROFILE RENDER
  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "20px 15px", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        
        <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: "5px", background: "none", border: "none", color: "#3b82f6", fontWeight: "600", cursor: "pointer", marginBottom: "20px" }}>
          <ArrowLeft size={16} /> Back to Discover
        </button>

        {/* Profile Header */}
        <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", marginBottom: "20px" }}>
          <div style={{ 
            height: "180px", 
            background: user.coverImage 
              ? `url(http://localhost:5000${user.coverImage}) center/cover no-repeat` 
              : "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)", 
            position: "relative" 
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "linear-gradient(90deg, rgba(30,58,138,0.4) 0%, transparent 100%)" }}></div>
          </div>
          <div style={{ padding: "0 25px 25px 25px", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "20px", flexWrap: "wrap" }}>
              <div style={{ position: "relative", zIndex: 10, marginTop: "-60px" }}>
                <div style={{ width: "120px", height: "120px", borderRadius: "50%", background: "#fff", padding: "4px" }}>
                  <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px", fontWeight: "bold", color: "#7c3aed", overflow: "hidden" }}>
                    {user.profileImage ? (
                      <img src={user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5000${user.profileImage}`} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : business.fullName?.charAt(0)}
                  </div>
                </div>
              </div>
              <div style={{ flex: 1, paddingBottom: "10px" }}>
                <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" }}>
                  {business.fullName || user.username} <CheckCircle2 size={18} color="#3b82f6" fill="#dbeafe" />
                </h1>
                <p style={{ margin: "5px 0 0 0", fontSize: "15px", color: "#475569" }}>{business.designation || "Member"} • {business.businessName}</p>
                <div style={{ display: "flex", gap: "15px", marginTop: "10px", fontSize: "13px" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "5px", color: "#64748b" }}>
                    <MapPin size={14} /> {business.city || "India"}
                  </span>
                  {business.website && (
                    <a href={business.website} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "5px", color: "#3b82f6", textDecoration: "none" }}>
                      <LinkIcon size={14} /> {business.website}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ background: "#fff", borderRadius: "12px", padding: "5px", display: "flex", gap: "5px", marginBottom: "20px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
          {["About", "Portfolio", "Connections"].map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              style={{ 
                padding: "10px 20px", borderRadius: "8px", border: "none", 
                background: activeTab === tab ? "#f3e8ff" : "transparent", 
                color: activeTab === tab ? "#7c3aed" : "#64748b", 
                fontWeight: "600", fontSize: "14px", cursor: "pointer",
                display: "flex", alignItems: "center", gap: "8px"
              }}
            >
              {tab === "About" && <User size={16} />}
              {tab === "Portfolio" && <Grid size={16} />}
              {tab === "Connections" && <Users size={16} />}
              {tab}
            </button>
          ))}
        </div>

        {/* Content Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }} className="profile-grid">
          
          {/* LEFT COLUMN (Tabs Content) */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {activeTab === "About" && (
              <>
                <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 15px 0", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
                    <User size={18} color="#3b82f6" /> About Me
                  </h3>
                  <p style={{ margin: 0, fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>{business.description || "No description provided."}</p>
                  
                  <h4 style={{ margin: "20px 0 10px 0", fontSize: "14px", fontWeight: "600" }}>Skills & Expertise</h4>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {skills.length > 0 ? skills.map((skill, idx) => (
                      <span key={idx} style={{ fontSize: "12px", background: "#f1f5f9", color: "#475569", padding: "4px 10px", borderRadius: "15px", fontWeight: "600" }}>{skill}</span>
                    )) : <p style={{ fontSize: "12px", color: "#94a3b8" }}>No skills added</p>}
                  </div>
                </div>

                <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 15px 0", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Briefcase size={18} color="#f59e0b" /> Business Information
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Company Name:</span> <span style={{ fontWeight: "500" }}>{business.businessName}</span></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Category:</span> <span style={{ fontWeight: "500" }}>{business.categoryName}</span></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Location:</span> <span style={{ fontWeight: "500" }}>{business.city}</span></div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "Portfolio" && (
              <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ margin: "0 0 15px 0", fontSize: "16px", fontWeight: "700" }}>My Portfolio</h3>
                {projects.length > 0 ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                    {projects.map((project) => (
                      <div key={project.id} style={{ border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden", background: "#f8fafc" }}>
                        {project.imageUrl && (
                          <img src={project.imageUrl.startsWith('http') ? project.imageUrl : `http://localhost:5000${project.imageUrl}`} alt={project.title} style={{ width: "100%", height: "120px", objectFit: "cover" }} />
                        )}
                        <div style={{ padding: "12px" }}>
                          <h4 style={{ margin: "0 0 5px 0", fontSize: "14px", fontWeight: "600" }}>{project.title}</h4>
                          <p style={{ margin: 0, fontSize: "12px", color: "#64748b", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{project.description}</p>
                          {project.projectLink && <a href={project.projectLink} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: "8px", fontSize: "12px", color: "#3b82f6", fontWeight: "600" }}>View Project →</a>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p style={{ fontSize: "13px", color: "#94a3b8" }}>No projects added yet.</p>}
              </div>
            )}

            {activeTab === "Connections" && (
              <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ margin: "0 0 15px 0", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Users size={18} color="#3b82f6" /> Connections ({connections.length})
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                  {connections.length > 0 ? connections.map((conn) => (
                    <div key={conn.id} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", fontWeight: "bold", color: "#7c3aed" }}>
                        {conn.user.profileImage ? <img src={conn.user.profileImage.startsWith('http') ? conn.user.profileImage : `http://localhost:5000${conn.user.profileImage}`} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} /> : conn.user.business?.fullName?.charAt(0)}
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: "14px", fontWeight: "600" }}>{conn.user.business?.fullName || conn.user.username}</p>
                        <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{conn.user.business?.businessName}</p>
                      </div>
                    </div>
                  )) : <p style={{ fontSize: "13px", color: "#94a3b8", gridColumn: "1 / -1" }}>No connections yet.</p>}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN (Social Links) */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {/* 🌟 Profile Completion Card REMOVED for public view */}
            
            {/* Social Links Card */}
            <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #e2e8f0" }}>
              <h3 style={{ margin: "0 0 15px 0", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
                <Globe size={18} color="#8b5cf6" /> Social Links
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                
                {socialLinks.linkedin && (
                  <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "10px", color: "#0077b5", fontWeight: "500", textDecoration: "none", fontSize: "13px" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                    LinkedIn
                  </a>
                )}
                
                {socialLinks.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "10px", color: "#E1306C", fontWeight: "500", textDecoration: "none", fontSize: "13px" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    Instagram
                  </a>
                )}

                {socialLinks.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "10px", color: "#1877F2", fontWeight: "500", textDecoration: "none", fontSize: "13px" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                    Facebook
                  </a>
                )}

                {!socialLinks.linkedin && !socialLinks.instagram && !socialLinks.facebook && (
                  <p style={{ fontSize: "12px", color: "#94a3b8" }}>No social links added.</p>
                )}

              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default UserPublicProfile;