import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  User, Mail, Phone, MapPin, Briefcase, Globe, Edit, Save, X, 
  Camera, CheckCircle2, ShieldCheck, ArrowRight, Eye, Plus, Sparkles, ExternalLink
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .profile-page {
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    width: 100%;
    padding: 24px 28px 60px 28px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .profile-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .fade-in-up { animation: fadeInUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(18px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }
  .delay-3 { animation-delay: 0.24s; }
  .delay-4 { animation-delay: 0.32s; }

  .glass-card {
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid rgba(226, 232, 240, 0.9);
    box-shadow: 0 4px 24px -4px rgba(15, 23, 42, 0.04);
    transition: transform 0.28s ease, box-shadow 0.28s ease, background 0.25s ease, border-color 0.25s ease;
  }
  .glass-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px -6px rgba(15, 23, 42, 0.08);
  }

  .strength-card-surface {
    background: linear-gradient(180deg, #ffffff 0%, #faf5ff 100%);
  }

  .btn-modern {
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    font-family: 'Inter', sans-serif;
  }
  .btn-modern:hover {
    transform: translateY(-1px);
    filter: brightness(1.04);
  }
  .btn-modern:active {
    transform: translateY(0) scale(0.98);
  }

  .modern-input {
    width: 100%;
    padding: 9px 12px;
    border: 1.5px solid #cbd5e1;
    border-radius: 10px;
    outline: none;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    color: #0f172a;
    background: #f8fafc;
    transition: all 0.2s;
    box-sizing: border-box;
  }
  .modern-input:focus {
    border-color: #7c3aed;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  .profile-main-grid {
    display: grid;
    grid-template-columns: minmax(0, 2.35fr) minmax(300px, 1fr);
    gap: 24px;
    align-items: start;
    width: 100%;
  }

  .info-split-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  .about-social-grid {
    display: grid;
    grid-template-columns: 1.6fr 1fr;
    gap: 20px;
  }

  .section-title-heading {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }

  .info-field-box {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 14px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #f1f5f9;
  }

  .info-field-label {
    margin: 0;
    font-size: 11.5px;
    color: #64748b;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .info-field-val {
    margin: 2px 0 0 0;
    font-size: 14px;
    color: #0f172a;
    font-weight: 600;
  }

  .info-icon-pill {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .hero-avatar-frame {
    width: 126px;
    height: 126px;
    border-radius: 24px;
    background: #ffffff;
    padding: 5px;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
  }

  .hero-company-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f3e8ff;
    color: #6b21a8;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 700;
  }

  .hero-city-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #f1f5f9;
    color: #475569;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 600;
  }

  .hero-cat-pill {
    display: inline-flex;
    align-items: center;
    background: #ecfdf5;
    color: #047857;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 600;
  }

  .about-bio-box {
    margin: 0;
    font-size: 14px;
    color: #475569;
    line-height: 1.65;
    background: #f8fafc;
    padding: 14px;
    border-radius: 12px;
    border: 1px solid #f1f5f9;
  }

  .skill-badge-item {
    font-size: 12.5px;
    background: #ede9fe;
    color: #5b21b6;
    padding: 6px 12px;
    border-radius: 20px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .social-row {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 10px 14px;
    border-radius: 12px;
    transition: all 0.2s;
  }
  .social-row:hover {
    background: #ffffff;
    border-color: #cbd5e1;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  }

  .social-link-text {
    color: #0f172a;
    font-weight: 600;
    text-decoration: none;
    font-size: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .quick-action-secondary {
    width: 100%;
    padding: 11px;
    background: #f8fafc;
    color: #0f172a;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .quick-action-purple {
    width: 100%;
    padding: 11px;
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #e9d5ff;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .empty-projects-box {
    text-align: center;
    padding: 48px 20px;
    background: #f8fafc;
    border-radius: 16px;
    border: 1.5px dashed #cbd5e1;
  }

  /* Portfolio Grid */
  .portfolio-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
    gap: 22px;
  }
  .portfolio-card {
    position: relative;
    height: 250px;
    border-radius: 18px;
    overflow: hidden;
    background: linear-gradient(135deg, #1e1b4b, #312e81);
    cursor: pointer;
    transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    border: 1px solid #e2e8f0;
  }
  .portfolio-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 20px 35px -8px rgba(15, 23, 42, 0.2);
  }
  .portfolio-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }
  .portfolio-card:hover .portfolio-image { transform: scale(1.08); }
  .portfolio-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(15, 23, 42, 0.96) 0%, rgba(15, 23, 42, 0.5) 55%, transparent 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 20px;
  }
  .portfolio-card:hover .portfolio-overlay { opacity: 1; }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .profile-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .glass-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .strength-card-surface {
    background: linear-gradient(180deg, #0f172a 0%, #161830 100%) !important;
  }

  [data-user-theme="dark"] .modern-input {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modern-input:focus {
    background: #162032 !important;
    border-color: #8b5cf6 !important;
  }

  [data-user-theme="dark"] .hero-avatar-frame {
    background: #0f172a !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
  }

  [data-user-theme="dark"] .hero-company-pill,
  [data-user-theme="dark"] .skill-badge-item,
  [data-user-theme="dark"] .quick-action-purple {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }

  [data-user-theme="dark"] .hero-city-pill {
    background: #162032 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .hero-cat-pill {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
  }

  [data-user-theme="dark"] .info-field-box,
  [data-user-theme="dark"] .about-bio-box,
  [data-user-theme="dark"] .social-row,
  [data-user-theme="dark"] .quick-action-secondary,
  [data-user-theme="dark"] .empty-projects-box {
    background: #162032 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .social-row:hover {
    background: #1c283e !important;
    border-color: #334155 !important;
  }

  [data-user-theme="dark"] .section-title-heading,
  [data-user-theme="dark"] .info-field-val,
  [data-user-theme="dark"] .social-link-text,
  [data-user-theme="dark"] .quick-action-secondary,
  [data-user-theme="dark"] .profile-page h1,
  [data-user-theme="dark"] .profile-page h2,
  [data-user-theme="dark"] .profile-page h3,
  [data-user-theme="dark"] .profile-page h4 {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .info-field-label,
  [data-user-theme="dark"] .about-bio-box,
  [data-user-theme="dark"] .profile-page p {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .portfolio-card {
    border-color: #1e293b !important;
  }

  [data-user-theme="dark"] .modal-content-custom {
    background: #0f172a !important;
    border: 1px solid #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modal-content-custom > div:first-child {
    background: #162032 !important;
    border-bottom-color: #1e293b !important;
  }

  @media (max-width: 992px) {
    .profile-main-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 768px) {
    .profile-page { padding: 16px 12px 40px 12px; }
    .info-split-grid { grid-template-columns: 1fr; }
    .about-social-grid { grid-template-columns: 1fr; }
    .hero-cover { height: 150px !important; }
    .hero-avatar-box { margin-top: -48px !important; }
    .hero-avatar { width: 96px !important; height: 96px !important; }
    .hero-tagline { display: none; }
    .hero-actions { width: 100%; justify-content: flex-start; margin-top: 8px; }
    .portfolio-overlay { opacity: 1; background: linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.35) 65%, transparent 100%); }
  }

  @keyframes zoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  .animate-modal { animation: zoomIn 0.2s ease-out forwards; }
`;

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const coverInputRef = useRef(null);

  const [imgError, setImgError] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  
  const [socialLinks, setSocialLinks] = useState({ linkedin: "", instagram: "", facebook: "", twitter: "" });
  
  const [privacy, setPrivacy] = useState({ 
    profileVisibility: "Public", 
    showMobile: true, 
    showEmail: true 
  });

  const [projects, setProjects] = useState([]);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ title: "", description: "", projectLink: "", clientName: "" });
  const [projectImage, setProjectImage] = useState(null);
  const projectImageRef = useRef(null);

  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("blob")) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(res.data);
      setImgError(false);
      setCoverError(false);
      
      setSkills(res.data.skills ? res.data.skills.split(',').map(s => s.trim()).filter(Boolean) : []);
      
      if (res.data.socialLinks) {
        try { setSocialLinks(typeof res.data.socialLinks === 'string' ? JSON.parse(res.data.socialLinks) : res.data.socialLinks); } catch {}
      }
      if (res.data.privacySettings) {
        try { setPrivacy(typeof res.data.privacySettings === 'string' ? JSON.parse(res.data.privacySettings) : res.data.privacySettings); } catch {}
      }

      setFormData({
        fullName: res.data.fullName || "",
        phone: res.data.phone || "",
        businessName: res.data.business?.businessName || "",
        categoryName: res.data.business?.categoryName || "",
        description: res.data.business?.description || "",
        website: res.data.business?.website || "",
        address: res.data.business?.address || "",
        city: res.data.business?.city || "",
        designation: res.data.business?.designation || "",
      });

      const projRes = await axios.get(`${API_BASE_URL}/api/user/projects`, { headers: { Authorization: `Bearer ${token}` } });
      setProjects(projRes.data);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); setImgError(false); }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) { setCoverFile(file); setCoverPreview(URL.createObjectURL(file)); setCoverError(false); }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };
  const removeSkill = (skill) => setSkills(skills.filter(s => s !== skill));

  const calculateProfileCompletion = () => {
    if (!profile) return 0;
    const totalFields = 10; 
    let filledFields = 0;
    if (profile.fullName) filledFields++;
    if (profile.email) filledFields++;
    if (profile.phone) filledFields++;
    if (profile.profileImage) filledFields++;
    if (profile.coverImage) filledFields++;
    if (profile.business?.businessName) filledFields++;
    if (profile.business?.description) filledFields++;
    if (skills.length > 0) filledFields++;
    if (socialLinks.linkedin || socialLinks.instagram || socialLinks.facebook || socialLinks.twitter) filledFields++;
    filledFields++; 
    return Math.round((filledFields / totalFields) * 100);
  };
  const completionPercentage = calculateProfileCompletion();

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      data.append("skills", skills.join(", "));
      data.append("socialLinks", JSON.stringify(socialLinks));
      data.append("privacySettings", JSON.stringify(privacy));

      if (imageFile) data.append("image", imageFile);
      if (coverFile) data.append("cover", coverFile);

      await axios.put(`${API_BASE_URL}/api/user/profile`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsEditing(false);
      setImageFile(null); setImagePreview(null);
      setCoverFile(null); setCoverPreview(null);
      window.dispatchEvent(new Event('userProfileUpdated'));
      fetchProfile(); 
    } catch (error) {
      console.error(error);
      alert("Failed to update profile.");
    }
  };

  const handleAddProject = async () => {
    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      Object.keys(newProject).forEach(key => data.append(key, newProject[key]));
      if (projectImage) data.append("image", projectImage);

      await axios.post(`${API_BASE_URL}/api/user/projects`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsProjectModalOpen(false);
      setNewProject({ title: "", description: "", projectLink: "", clientName: "" });
      setProjectImage(null);
      fetchProfile(); 
    } catch (error) {
      console.error(error);
      alert("Failed to add project.");
    }
  };

  if (loading) return <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Inter', sans-serif", color: "#94a3b8" }}>Loading Profile...</div>;
  if (!profile) return <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Inter', sans-serif", color: "#94a3b8" }}>No profile found.</div>;

  const user = profile;
  const business = profile.business || {};

  const finalCoverUrl = coverPreview 
    ? coverPreview 
    : (user.coverImage && !coverError) 
      ? getSafeImageUrl(user.coverImage) 
      : "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop";

  return (
    <>
      <style>{styles}</style>
      <div className="profile-page">
        <div className="profile-container">
          
          {/* TOP PAGE HEADER */}
          <div className="fade-in-up" style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "46px", height: "46px", borderRadius: "14px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 8px 18px rgba(124, 58, 237, 0.25)" }}>
                <User size={22} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800", letterSpacing: "-0.02em" }}>Founder Profile</h1>
                <p style={{ margin: "2px 0 0 0", fontSize: "13.5px", color: "#64748b" }}>Build your credibility, showcase ventures & manage your presence</p>
              </div>
            </div>

            {isEditing && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(251, 191, 36, 0.16)", color: "#d97706", padding: "6px 14px", borderRadius: "20px", fontSize: "12.5px", fontWeight: "600", border: "1px solid rgba(251, 191, 36, 0.35)" }}>
                <Sparkles size={14} /> Editing Mode Active
              </span>
            )}
          </div>

          <div className="profile-main-grid">
            
            {/* LEFT COLUMN */}
            <div style={{ display: "flex", flexDirection: "column", gap: "22px", minWidth: 0 }}>
              
              {/* 1. HERO PROFILE CARD */}
              <div className="glass-card fade-in-up delay-1" style={{ overflow: "hidden" }}>
                
                {/* Cover Banner */}
                <div className="hero-cover" style={{ height: "200px", background: `url(${finalCoverUrl}) center/cover no-repeat`, position: "relative" }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, rgba(30, 27, 75, 0.82) 0%, rgba(76, 29, 149, 0.45) 55%, rgba(15, 23, 42, 0.25) 100%)" }}></div>
                  
                  {isEditing && (
                    <button 
                      type="button"
                      className="btn-modern" 
                      onClick={() => coverInputRef.current.click()}
                      style={{ position: "absolute", top: "16px", right: "16px", background: "rgba(255,255,255,0.95)", border: "none", padding: "8px 14px", borderRadius: "20px", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.2)", zIndex: 20, display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#4c1d95" }}
                    >
                      <Camera size={15} /> Change Cover
                      <input type="file" ref={coverInputRef} onChange={handleCoverChange} style={{ display: "none" }} accept="image/*" />
                    </button>
                  )}

                  <div className="hero-tagline" style={{ color: "#fff", textAlign: "right", position: "absolute", bottom: "16px", right: "24px", zIndex: 2 }}>
                    <span style={{ display: "inline-block", background: "rgba(255,255,255,0.14)", backdropFilter: "blur(8px)", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", border: "1px solid rgba(255,255,255,0.22)", letterSpacing: "0.02em" }}>
                      ✨ Innovating Today · Building Tomorrow
                    </span>
                  </div>
                </div>

                {/* Avatar & Identity Row */}
                <div style={{ padding: "0 28px 28px 28px", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "22px", flexWrap: "wrap" }}>
                    
                    {/* Avatar */}
                    <div className="hero-avatar-box" style={{ position: "relative", zIndex: 10, flexShrink: 0, marginTop: "-64px" }}>
                      <div className="hero-avatar hero-avatar-frame">
                        <div style={{ width: "100%", height: "100%", borderRadius: "19px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px", fontWeight: "800", overflow: "hidden" }}>
                          {imagePreview ? (
                            <img src={imagePreview} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (user.profileImage && !imgError) ? (
                            <img src={getSafeImageUrl(user.profileImage)} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setImgError(true)} />
                          ) : (
                            user.fullName?.charAt(0).toUpperCase() || "U"
                          )}
                        </div>
                      </div>
                      {isEditing && (
                        <div className="btn-modern" style={{ position: "absolute", bottom: "-4px", right: "-4px", background: "#7c3aed", color: "#fff", borderRadius: "12px", padding: "8px", cursor: "pointer", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.45)", border: "2px solid #0f172a" }} onClick={() => fileInputRef.current.click()}>
                          <Camera size={16} />
                          <input type="file" ref={fileInputRef} onChange={handleImageChange} style={{ display: "none" }} accept="image/*" />
                        </div>
                      )}
                    </div>

                    {/* Name, Role & Badges */}
                    <div style={{ flex: 1, paddingBottom: "4px", marginTop: "14px", minWidth: "220px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        {isEditing ? (
                          <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="modern-input" style={{ fontSize: "18px", fontWeight: "700", maxWidth: "300px" }} />
                        ) : (
                          <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "800", letterSpacing: "-0.02em" }}>
                            {user.fullName || user.username}
                          </h2>
                        )}
                        <CheckCircle2 size={20} color="#3b82f6" />
                      </div>

                      <div style={{ marginTop: "6px" }}>
                        {isEditing ? (
                          <input type="text" name="designation" value={formData.designation} onChange={handleChange} placeholder="Designation (e.g. Founder & CEO)" className="modern-input" style={{ maxWidth: "300px" }} />
                        ) : (
                          <p style={{ margin: 0, fontSize: "14.5px", color: "#64748b", fontWeight: "600" }}>
                            {business.designation || "GenFounders Member"}
                          </p>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap", alignItems: "center" }}>
                        <span className="hero-company-pill">
                          <Briefcase size={13} /> {business.businessName || "GenFounders"}
                        </span>
                        <span className="hero-city-pill">
                          <MapPin size={13} /> {business.city || "India"}
                        </span>
                        {business.categoryName && (
                          <span className="hero-cat-pill">
                            {business.categoryName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="hero-actions" style={{ paddingBottom: "4px", flexShrink: 0, display: "flex", gap: "10px" }}>
                      {isEditing ? (
                        <>
                          <button onClick={() => setIsEditing(false)} className="btn-modern quick-action-secondary" style={{ width: "auto", padding: "10px 16px" }}>
                            <X size={16} /> Cancel
                          </button>
                          <button onClick={handleSave} className="btn-modern" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 18px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.3)" }}>
                            <Save size={16} /> Save Changes
                          </button>
                        </>
                      ) : (
                        <button onClick={() => setIsEditing(true)} className="btn-modern" style={{ display: "flex", alignItems: "center", gap: "7px", padding: "10px 18px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.25)" }}>
                          <Edit size={15} /> Edit Profile
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. PERSONAL & BUSINESS DETAILS GRID */}
              <div className="info-split-grid fade-in-up delay-2">
                
                {/* Personal Info Card */}
                <div className="glass-card" style={{ padding: "22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                    <div className="info-icon-pill" style={{ background: "rgba(59, 130, 246, 0.16)", color: "#3b82f6" }}>
                      <User size={18} />
                    </div>
                    <h3 className="section-title-heading">Personal Information</h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(99, 102, 241, 0.16)", color: "#818cf8" }}><User size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label">Full Name</p>
                        <p className="info-field-val">{user.fullName || user.username}</p>
                      </div>
                    </div>

                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(56, 189, 248, 0.16)", color: "#38bdf8" }}><Mail size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label">Email Address</p>
                        <p className="info-field-val" style={{ wordBreak: "break-all" }}>{user.email}</p>
                      </div>
                    </div>

                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(52, 211, 153, 0.16)", color: "#34d399" }}><Phone size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label" style={{ marginBottom: "2px" }}>Mobile Number</p>
                        {isEditing ? (
                          <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter mobile number" className="modern-input" />
                        ) : (
                          <p className="info-field-val" style={{ color: user.phone ? "inherit" : "#94a3b8" }}>{user.phone || "Not provided"}</p>
                        )}
                      </div>
                    </div>

                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(217, 70, 239, 0.16)", color: "#e879f9" }}><MapPin size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label" style={{ marginBottom: "2px" }}>City</p>
                        {isEditing ? (
                          <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Enter city" className="modern-input" />
                        ) : (
                          <p className="info-field-val">{business.city || "Not provided"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Business Info Card */}
                <div className="glass-card" style={{ padding: "22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                    <div className="info-icon-pill" style={{ background: "rgba(251, 191, 36, 0.16)", color: "#fbbf24" }}>
                      <Briefcase size={18} />
                    </div>
                    <h3 className="section-title-heading">Business Information</h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(251, 191, 36, 0.16)", color: "#fbbf24" }}><Briefcase size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label" style={{ marginBottom: "2px" }}>Company Name</p>
                        {isEditing ? (
                          <input type="text" name="businessName" value={formData.businessName} onChange={handleChange} placeholder="Company Name" className="modern-input" />
                        ) : (
                          <p className="info-field-val">{business.businessName || "Not provided"}</p>
                        )}
                      </div>
                    </div>

                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(251, 146, 60, 0.16)", color: "#fb923c" }}><Sparkles size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label" style={{ marginBottom: "2px" }}>Category</p>
                        {isEditing ? (
                          <input type="text" name="categoryName" value={formData.categoryName} onChange={handleChange} placeholder="Industry / Category" className="modern-input" />
                        ) : (
                          <p className="info-field-val">{business.categoryName || "Not provided"}</p>
                        )}
                      </div>
                    </div>

                    <div className="info-field-box">
                      <div className="info-icon-pill" style={{ background: "rgba(56, 189, 248, 0.16)", color: "#38bdf8" }}><Globe size={16} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="info-field-label" style={{ marginBottom: "2px" }}>Website</p>
                        {isEditing ? (
                          <input type="text" name="website" value={formData.website} onChange={handleChange} placeholder="https://example.com" className="modern-input" />
                        ) : business.website ? (
                          <a href={business.website.startsWith("http") ? business.website : `https://${business.website}`} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "14px", color: "#38bdf8", fontWeight: "600", textDecoration: "none", wordBreak: "break-all" }}>
                            {business.website} <ExternalLink size={13} />
                          </a>
                        ) : (
                          <p className="info-field-val" style={{ color: "#94a3b8" }}>Not provided</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* 3. ABOUT ME, SKILLS & SOCIAL LINKS */}
              <div className="about-social-grid fade-in-up delay-3">
                
                {/* About Me & Skills */}
                <div className="glass-card" style={{ padding: "22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                    <div className="info-icon-pill" style={{ background: "rgba(52, 211, 153, 0.16)", color: "#34d399" }}>
                      <User size={18} />
                    </div>
                    <h3 className="section-title-heading">About & Expertise</h3>
                  </div>

                  {isEditing ? (
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Tell the community about your business and experience..." className="modern-input" style={{ minHeight: "90px", resize: "vertical" }} />
                  ) : (
                    <p className="about-bio-box">
                      {business.description || "No description provided yet. Click Edit Profile to share your story."}
                    </p>
                  )}

                  <div style={{ marginTop: "20px" }}>
                    <h4 className="info-field-label" style={{ marginBottom: "10px" }}>Skills & Expertise</h4>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: isEditing ? "12px" : "0" }}>
                      {skills.length > 0 ? skills.map((skill, idx) => (
                        <span key={idx} className="skill-badge-item">
                          {skill}
                          {isEditing && (
                            <button onClick={() => removeSkill(skill)} style={{ background: "rgba(139,92,246,0.22)", border: "none", color: "inherit", cursor: "pointer", width: "16px", height: "16px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, fontSize: "11px", fontWeight: "bold" }}>×</button>
                          )}
                        </span>
                      )) : (
                        <span style={{ fontSize: "13px", color: "#94a3b8" }}>No skills added yet</span>
                      )}
                    </div>
                    {isEditing && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input type="text" placeholder="Add a skill (e.g. React, Marketing)..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} className="modern-input" style={{ flex: 1 }} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                        <button type="button" onClick={addSkill} className="btn-modern" style={{ padding: "0 14px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Plus size={18} /></button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Social Links */}
                <div className="glass-card" style={{ padding: "22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                    <div className="info-icon-pill" style={{ background: "rgba(139, 92, 246, 0.16)", color: "#a78bfa" }}>
                      <Globe size={18} />
                    </div>
                    <h3 className="section-title-heading">Social Presence</h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="social-row">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#0ea5e9" style={{ flexShrink: 0 }}><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                      {isEditing ? (
                        <input type="text" placeholder="LinkedIn URL" value={socialLinks.linkedin} onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})} style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "13px", color: "inherit" }} />
                      ) : (
                        <a href={socialLinks.linkedin || "#"} target="_blank" rel="noreferrer" className="social-link-text" style={{ color: socialLinks.linkedin ? undefined : "#94a3b8" }}>{socialLinks.linkedin || "Connect LinkedIn"}</a>
                      )}
                    </div>

                    <div className="social-row">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#ec4899" style={{ flexShrink: 0 }}><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                      {isEditing ? (
                        <input type="text" placeholder="Instagram URL" value={socialLinks.instagram} onChange={(e) => setSocialLinks({...socialLinks, instagram: e.target.value})} style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "13px", color: "inherit" }} />
                      ) : (
                        <a href={socialLinks.instagram || "#"} target="_blank" rel="noreferrer" className="social-link-text" style={{ color: socialLinks.instagram ? undefined : "#94a3b8" }}>{socialLinks.instagram || "Connect Instagram"}</a>
                      )}
                    </div>

                    <div className="social-row">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#3b82f6" style={{ flexShrink: 0 }}><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                      {isEditing ? (
                        <input type="text" placeholder="Facebook URL" value={socialLinks.facebook} onChange={(e) => setSocialLinks({...socialLinks, facebook: e.target.value})} style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "13px", color: "inherit" }} />
                      ) : (
                        <a href={socialLinks.facebook || "#"} target="_blank" rel="noreferrer" className="social-link-text" style={{ color: socialLinks.facebook ? undefined : "#94a3b8" }}>{socialLinks.facebook || "Connect Facebook"}</a>
                      )}
                    </div>

                    <div className="social-row">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#94a3b8" style={{ flexShrink: 0 }}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                      {isEditing ? (
                        <input type="text" placeholder="Twitter (X) URL" value={socialLinks.twitter || ""} onChange={(e) => setSocialLinks({...socialLinks, twitter: e.target.value})} style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "13px", color: "inherit" }} />
                      ) : (
                        <a href={socialLinks.twitter || "#"} target="_blank" rel="noreferrer" className="social-link-text" style={{ color: socialLinks.twitter ? undefined : "#94a3b8" }}>{socialLinks.twitter || "Connect X (Twitter)"}</a>
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* RIGHT SIDEBAR COLUMN */}
            <div style={{ display: "flex", flexDirection: "column", gap: "22px", minWidth: 0 }}>
              
              {/* Profile Completion Card */}
              <div className="glass-card strength-card-surface fade-in-up delay-2" style={{ padding: "24px", textAlign: "center" }}>
                <span className="hero-company-pill" style={{ marginBottom: "14px", fontSize: "11.5px", letterSpacing: "0.04em" }}>
                  Profile Strength
                </span>
                
                <div style={{ position: "relative", width: "112px", height: "112px", margin: "0 auto 16px auto" }}>
                  <svg width="112" height="112" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="9" />
                    <circle 
                      cx="50" cy="50" r="40" fill="none" 
                      stroke={completionPercentage === 100 ? "#10b981" : "#8b5cf6"} 
                      strokeWidth="9" 
                      strokeDasharray={`${2 * Math.PI * 40}`} 
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - completionPercentage / 100)}`} 
                      strokeLinecap="round" 
                      transform="rotate(-90 50 50)" 
                      style={{ transition: "stroke-dashoffset 1s ease-in-out" }} 
                    />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "24px", fontWeight: "800", color: completionPercentage === 100 ? "#10b981" : "#8b5cf6" }}>{completionPercentage}%</span>
                  </div>
                </div>

                <p style={{ margin: "0 0 18px 0", fontSize: "13px", color: "#64748b", fontWeight: "500", lineHeight: "1.5" }}>
                  {completionPercentage === 100 ? "All set! Your founder profile is 100% complete." : "Complete remaining details to stand out in the community."}
                </p>
                <button onClick={() => setIsEditing(true)} className="btn-modern" style={{ width: "100%", padding: "11px 16px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.25)" }}>
                  Complete Your Profile <ArrowRight size={16} />
                </button>
              </div>

              {/* Privacy Settings Card */}
              <div className="glass-card fade-in-up delay-3" style={{ padding: "22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                  <div className="info-icon-pill" style={{ background: "rgba(52, 211, 153, 0.16)", color: "#34d399" }}>
                    <ShieldCheck size={18} />
                  </div>
                  <h3 className="section-title-heading">Privacy & Visibility</h3>
                </div>

                <div className="info-field-box" style={{ justifyContent: "space-between", alignItems: "center", fontSize: "13.5px", fontWeight: "500" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "8px", color: "#64748b" }}><Eye size={16} /> Profile Visibility</span>
                  {isEditing ? (
                    <select value={privacy.profileVisibility} onChange={(e) => setPrivacy({...privacy, profileVisibility: e.target.value})} className="modern-input" style={{ width: "auto", padding: "5px 10px", fontSize: "12.5px", fontWeight: "600" }}>
                      <option value="Public">Public</option>
                      <option value="Private">Private</option>
                    </select>
                  ) : (
                    <span className={privacy.profileVisibility === "Public" ? "hero-cat-pill" : "info-field-val"} style={{ background: privacy.profileVisibility === "Public" ? undefined : "rgba(239, 68, 68, 0.16)", color: privacy.profileVisibility === "Public" ? undefined : "#f87171", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>{privacy.profileVisibility}</span>
                  )}
                </div>
              </div>

              {/* Quick Actions Card */}
              <div className="glass-card fade-in-up delay-4" style={{ padding: "22px" }}>
                <h3 className="section-title-heading" style={{ marginBottom: "14px" }}>Quick Actions</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {isEditing ? (
                    <>
                      <button onClick={handleSave} className="btn-modern" style={{ width: "100%", padding: "11px", background: "#10b981", color: "#fff", border: "none", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}><Save size={16} /> Save Changes</button>
                      <button onClick={() => setIsEditing(false)} className="btn-modern" style={{ width: "100%", padding: "11px", background: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}><X size={16} /> Cancel Editing</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setIsEditing(true)} className="btn-modern quick-action-secondary"><Edit size={15} /> Edit Profile Details</button>
                      <button onClick={() => setIsProjectModalOpen(true)} className="btn-modern quick-action-purple"><Plus size={16} /> Add Portfolio Project</button>
                    </>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* 4. FULL-WIDTH PORTFOLIO SHOWCASE */}
          <div className="glass-card fade-in-up delay-4" style={{ padding: "26px", marginTop: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "22px", flexWrap: "wrap", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="info-icon-pill" style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6" }}>
                  <Briefcase size={20} />
                </div>
                <div>
                  <h3 className="section-title-heading" style={{ fontSize: "18px", fontWeight: "800" }}>My Portfolio</h3>
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>Featured projects, products & client case studies ({projects.length})</p>
                </div>
              </div>
              <button onClick={() => setIsProjectModalOpen(true)} className="btn-modern" style={{ display: "flex", alignItems: "center", gap: "7px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", border: "none", padding: "10px 18px", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", color: "#fff", cursor: "pointer", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.28)" }}>
                <Plus size={16} /> Add Project
              </button>
            </div>

            {projects.length > 0 ? (
              <div className="portfolio-grid">
                {projects.map((project) => (
                  <div key={project.id} className="portfolio-card">
                    {project.imageUrl ? (
                      <img 
                        src={getSafeImageUrl(project.imageUrl)} 
                        alt={project.title} 
                        className="portfolio-image" 
                        onError={(e) => { 
                          e.target.style.display = 'none'; 
                          e.target.parentElement.style.background = 'linear-gradient(135deg, #4c1d95, #7c3aed)'; 
                        }} 
                      />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #4c1d95, #7c3aed)" }}>
                        <Briefcase size={42} color="rgba(255,255,255,0.45)" />
                      </div>
                    )}
                    
                    <div className="portfolio-overlay">
                      {project.clientName && (
                        <span style={{ fontSize: "11px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                          Client: {project.clientName}
                        </span>
                      )}
                      <h4 style={{ margin: "0 0 6px 0", fontSize: "17px", fontWeight: "700", color: "#fff" }}>{project.title}</h4>
                      <p style={{ margin: "0 0 14px 0", fontSize: "13px", color: "#e2e8f0", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: "1.5" }}>{project.description}</p>
                      
                      {project.projectLink && (
                        <a href={project.projectLink} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.18)", backdropFilter: "blur(6px)", color: "#fff", padding: "8px 14px", borderRadius: "10px", fontSize: "12.5px", fontWeight: "600", textDecoration: "none", width: "fit-content", border: "1px solid rgba(255,255,255,0.28)" }} className="btn-modern">
                          View Project <ArrowRight size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-projects-box">
                <div className="info-icon-pill" style={{ width: "52px", height: "52px", borderRadius: "14px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", margin: "0 auto 12px auto" }}>
                  <Briefcase size={24} />
                </div>
                <h4 className="section-title-heading" style={{ marginBottom: "4px", fontSize: "15px" }}>No projects showcased yet</h4>
                <p style={{ fontSize: "13.5px", color: "#64748b", margin: 0 }}>Click "Add Project" to display your best work to fellow founders.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ADD PROJECT MODAL */}
      {isProjectModalOpen && (
        <div className="modal-backdrop-custom" onClick={() => setIsProjectModalOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(9, 13, 22, 0.75)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div className="modal-content-custom animate-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px", width: "100%", background: "#ffffff", borderRadius: "20px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.35)", overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc" }}>
              <h3 className="section-title-heading" style={{ fontSize: "18px", fontWeight: "800" }}>Add New Project</h3>
              <button onClick={() => setIsProjectModalOpen(false)} className="btn-modern" style={{ background: "rgba(148, 163, 184, 0.2)", border: "none", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}><X size={18} /></button>
            </div>
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <input type="text" placeholder="Project Title" value={newProject.title} onChange={(e) => setNewProject({...newProject, title: e.target.value})} className="modern-input" />
              <textarea placeholder="Project Description" value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} className="modern-input" style={{ minHeight: "90px", resize: "vertical" }} />
              <input type="text" placeholder="Client Name (Optional)" value={newProject.clientName} onChange={(e) => setNewProject({...newProject, clientName: e.target.value})} className="modern-input" />
              <input type="text" placeholder="Project Link (Optional)" value={newProject.projectLink} onChange={(e) => setNewProject({...newProject, projectLink: e.target.value})} className="modern-input" />
              
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <input type="file" ref={projectImageRef} onChange={(e) => setProjectImage(e.target.files[0])} style={{ display: "none" }} accept="image/*" />
                <button type="button" onClick={() => projectImageRef.current.click()} className="btn-modern quick-action-secondary" style={{ width: "auto", padding: "9px 14px", fontSize: "13px" }}>
                  <Camera size={16} color="#8b5cf6" /> Upload Cover Image
                </button>
                {projectImage && <span style={{ fontSize: "12.5px", color: "#10b981", fontWeight: "600" }}>✓ {projectImage.name}</span>}
              </div>

              <button onClick={handleAddProject} className="btn-modern" style={{ padding: "12px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "14.5px", fontWeight: "700", cursor: "pointer", marginTop: "6px", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.3)" }}>Save Project</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserProfile;