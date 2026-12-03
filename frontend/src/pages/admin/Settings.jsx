import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  Camera,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Edit3,
  Link2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [profileData, setProfileData] = useState({ email: '', profileImage: '' });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [copiedLink, setCopiedLink] = useState(false);

  const registerLink = `${window.location.origin}/register`;

  const handleCopyRegisterLink = () => {
    navigator.clipboard.writeText(registerLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Banner State
  const [bannerData, setBannerData] = useState({
    imageUrl: '',
    membersCount: '',
    startupsCount: '',
    collabsCount: '',
    eventsCount: '',
  });
  const [currentBanner, setCurrentBanner] = useState(null);
  const [isEditingBanner, setIsEditingBanner] = useState(false);

  // File States
  const [profileFile, setProfileFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  const getSafeImageUrl = (url) => {
    if (!url) return 'https://via.placeholder.com/150';
    if (url.startsWith('http') || url.startsWith('blob')) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/profile`);
        const data = await res.json();
        if (data) setProfileData({ email: data.email, profileImage: data.profileImage });
      } catch (error) {
        console.error(error);
      }
    };

    const fetchBanner = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/banner`);
        const data = await res.json();
        if (data) setCurrentBanner(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
    fetchBanner();
  }, []);

  const handleProfileChange = (e) =>
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) =>
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  const handleBannerChange = (e) =>
    setBannerData({ ...bannerData, [e.target.name]: e.target.value });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileFile(file);
      setProfileData({ ...profileData, profileImage: URL.createObjectURL(file) });
    }
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerData((prev) => ({ ...prev, imageUrl: URL.createObjectURL(file) }));
    }
  };

  const startEditing = () => {
    setBannerData({
      imageUrl: currentBanner.imageUrl,
      membersCount: currentBanner.membersCount,
      startupsCount: currentBanner.startupsCount,
      collabsCount: currentBanner.collabsCount,
      eventsCount: currentBanner.eventsCount,
    });
    setIsEditingBanner(true);
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('email', profileData.email);
      if (profileFile) formData.append('profileImage', profileFile);

      const res = await fetch(`${API_BASE_URL}/api/admin/profile`, {
        method: 'PUT',
        body: formData,
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully' });
        setProfileFile(null);
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'danger', text: 'New passwords do not match' });
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: 'Password updated successfully' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'danger', text: data.error || 'Failed to change password' });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const submitBanner = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('membersCount', bannerData.membersCount);
      formData.append('startupsCount', bannerData.startupsCount);
      formData.append('collabsCount', bannerData.collabsCount);
      formData.append('eventsCount', bannerData.eventsCount);

      if (bannerFile) {
        formData.append('image', bannerFile);
      } else if (bannerData.imageUrl && bannerData.imageUrl.startsWith('http')) {
        formData.append('imageUrl', bannerData.imageUrl);
      }

      const res = await fetch(`${API_BASE_URL}/api/admin/banner`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Banner updated successfully' });
        setIsEditingBanner(false);
        setBannerFile(null);
        setBannerData({
          imageUrl: '',
          membersCount: '',
          startupsCount: '',
          collabsCount: '',
          eventsCount: '',
        });

        const newRes = await fetch(`${API_BASE_URL}/api/admin/banner`);
        const newData = await newRes.json();
        setCurrentBanner(newData);

        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="gf-settings-root">
      {/* Toast Notification */}
      {message.text && (
        <div className={`gf-toast gf-toast-${message.type}`}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Compact Top Bar + Tabs */}
      <div className="gf-topbar">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3">
          <div>
            <h1 className="gf-title">Settings</h1>
            <p className="gf-subtitle">Manage admin credentials, registration link, and homepage banner</p>
          </div>
          <span className="gf-status-pill">
            <span className="gf-dot"></span> Admin Active
          </span>
        </div>

        {/* Clean Underline Tabs */}
        <div className="gf-tabs" role="tablist">
          <button
            type="button"
            className={`gf-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={15} />
            <span>Profile & Link</span>
          </button>
          <button
            type="button"
            className={`gf-tab ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            <Lock size={15} />
            <span>Security</span>
          </button>
          <button
            type="button"
            className={`gf-tab ${activeTab === 'banner' ? 'active' : ''}`}
            onClick={() => setActiveTab('banner')}
          >
            <ImageIcon size={15} />
            <span>Homepage Banner</span>
          </button>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="gf-body">
        {/* ================= PROFILE & REGISTRATION LINK ================= */}
        {activeTab === 'profile' && (
          <form onSubmit={submitProfile} className="gf-fade">
            {/* Row 1: Avatar */}
            <div className="gf-row">
              <div className="gf-row-label">
                <div className="gf-label-title">Profile Photo</div>
                <div className="gf-label-desc">Displayed in the admin header</div>
              </div>
              <div className="gf-row-control">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="gf-avatar"
                    style={{ backgroundImage: `url(${getSafeImageUrl(profileData.profileImage)})` }}
                  />
                  <div>
                    <label htmlFor="profile-pic" className="gf-btn-outline">
                      <Camera size={14} />
                      <span>Change Photo</span>
                      <input
                        type="file"
                        id="profile-pic"
                        accept="image/*"
                        onChange={handleImageUpload}
                        hidden
                      />
                    </label>
                    <div className="gf-hint mt-1">JPG, PNG or WebP (max 2MB)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Admin Email */}
            <div className="gf-row">
              <div className="gf-row-label">
                <label htmlFor="admin-email" className="gf-label-title">
                  Admin Email
                </label>
                <div className="gf-label-desc">Used for login and system alerts</div>
              </div>
              <div className="gf-row-control">
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  className="gf-input"
                  value={profileData.email || ''}
                  onChange={handleProfileChange}
                  required
                />
              </div>
            </div>

            {/* Row 3: Direct Public Registration Link */}
            <div className="gf-row">
              <div className="gf-row-label">
                <div className="gf-label-title d-flex align-items-center gap-1">
                  <Link2 size={14} className="text-danger" />
                  <span>Direct Registration Link</span>
                </div>
                <div className="gf-label-desc">Share on WhatsApp or social media for direct signups</div>
              </div>
              <div className="gf-row-control">
                <div className="gf-link-bar">
                  <input
                    type="text"
                    className="gf-link-input"
                    value={registerLink}
                    readOnly
                    onClick={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    onClick={handleCopyRegisterLink}
                    className={`gf-btn-copy ${copiedLink ? 'copied' : ''}`}
                  >
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={registerLink}
                    target="_blank"
                    rel="noreferrer"
                    className="gf-btn-icon"
                    title="Open registration page"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="gf-footer">
              <button type="submit" className="gf-btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* ================= SECURITY / PASSWORD ================= */}
        {activeTab === 'password' && (
          <form onSubmit={submitPassword} className="gf-fade">
            <div className="gf-row">
              <div className="gf-row-label">
                <label htmlFor="curr-pass" className="gf-label-title">
                  Current Password
                </label>
                <div className="gf-label-desc">Enter your existing password</div>
              </div>
              <div className="gf-row-control">
                <div className="gf-input-wrap">
                  <input
                    id="curr-pass"
                    type={showPassword.current ? 'text' : 'password'}
                    name="currentPassword"
                    className="gf-input pe-5"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                  <button
                    type="button"
                    className="gf-eye"
                    onClick={() =>
                      setShowPassword({ ...showPassword, current: !showPassword.current })
                    }
                  >
                    {showPassword.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="gf-row">
              <div className="gf-row-label">
                <label htmlFor="new-pass" className="gf-label-title">
                  New Password
                </label>
                <div className="gf-label-desc">Min 8 chars with uppercase, number & symbol</div>
              </div>
              <div className="gf-row-control">
                <div className="gf-input-wrap">
                  <input
                    id="new-pass"
                    type={showPassword.new ? 'text' : 'password'}
                    name="newPassword"
                    className="gf-input pe-5"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                  <button
                    type="button"
                    className="gf-eye"
                    onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                  >
                    {showPassword.new ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="gf-row">
              <div className="gf-row-label">
                <label htmlFor="conf-pass" className="gf-label-title">
                  Confirm Password
                </label>
                <div className="gf-label-desc">Re-enter new password to verify</div>
              </div>
              <div className="gf-row-control">
                <div className="gf-input-wrap">
                  <input
                    id="conf-pass"
                    type={showPassword.confirm ? 'text' : 'password'}
                    name="confirmPassword"
                    className="gf-input pe-5"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                  <button
                    type="button"
                    className="gf-eye"
                    onClick={() =>
                      setShowPassword({ ...showPassword, confirm: !showPassword.confirm })
                    }
                  >
                    {showPassword.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="gf-security-note mt-2">
                  <ShieldCheck size={14} className="text-danger flex-shrink-0" />
                  <span>Use 8+ characters mixing uppercase, lowercase, numbers & symbols.</span>
                </div>
              </div>
            </div>

            <div className="gf-footer">
              <button type="submit" className="gf-btn-primary">
                Update Password
              </button>
            </div>
          </form>
        )}

        {/* ================= HOMEPAGE BANNER ================= */}
        {activeTab === 'banner' && (
          <div className="gf-fade">
            {!isEditingBanner && currentBanner ? (
              <>
                <div className="gf-row">
                  <div className="gf-row-label">
                    <div className="gf-label-title">Active Banner</div>
                    <div className="gf-label-desc">Live hero banner shown on landing page</div>
                  </div>
                  <div className="gf-row-control">
                    <div
                      className="gf-banner-box"
                      style={{
                        backgroundImage: `url(${getSafeImageUrl(currentBanner.imageUrl)})`,
                      }}
                    />
                  </div>
                </div>

                <div className="gf-row">
                  <div className="gf-row-label">
                    <div className="gf-label-title">Community Metrics</div>
                    <div className="gf-label-desc">Highlighted counters below banner</div>
                  </div>
                  <div className="gf-row-control">
                    <div className="gf-stats-strip">
                      <div className="gf-stat-item">
                        <span className="gf-stat-val">{currentBanner.membersCount || '0'}</span>
                        <span className="gf-stat-key">Members</span>
                      </div>
                      <div className="gf-stat-item">
                        <span className="gf-stat-val">{currentBanner.startupsCount || '0'}</span>
                        <span className="gf-stat-key">Startups</span>
                      </div>
                      <div className="gf-stat-item">
                        <span className="gf-stat-val">{currentBanner.collabsCount || '0'}</span>
                        <span className="gf-stat-key">Collabs</span>
                      </div>
                      <div className="gf-stat-item">
                        <span className="gf-stat-val">{currentBanner.eventsCount || '0'}</span>
                        <span className="gf-stat-key">Events</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="gf-footer">
                  <button type="button" onClick={startEditing} className="gf-btn-primary">
                    <Edit3 size={14} />
                    <span>Edit Banner & Stats</span>
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={submitBanner}>
                <div className="gf-row">
                  <div className="gf-row-label">
                    <div className="gf-label-title">Banner Artwork</div>
                    <div className="gf-label-desc">Recommended 1600×500px landscape</div>
                  </div>
                  <div className="gf-row-control">
                    <div
                      className="gf-banner-box mb-2"
                      style={{
                        backgroundImage: `url(${getSafeImageUrl(bannerData.imageUrl)})`,
                      }}
                    />
                    <label htmlFor="banner-file" className="gf-btn-outline">
                      <Camera size={14} />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        id="banner-file"
                        accept="image/*"
                        onChange={handleBannerUpload}
                        hidden
                      />
                    </label>
                  </div>
                </div>

                {/* <div className="gf-row">
                  <div className="gf-row-label">
                    <div className="gf-label-title">Stats Counters</div>
                    <div className="gf-label-desc">Numbers displayed on public banner</div>
                  </div>
                  <div className="gf-row-control">
                    <div className="row g-2">
                      <div className="col-6 col-sm-3">
                        <label className="gf-mini-label">Members</label>
                        <input
                          type="text"
                          name="membersCount"
                          className="gf-input"
                          value={bannerData.membersCount}
                          onChange={handleBannerChange}
                          placeholder="2,480+"
                        />
                      </div>
                      <div className="col-6 col-sm-3">
                        <label className="gf-mini-label">Startups</label>
                        <input
                          type="text"
                          name="startupsCount"
                          className="gf-input"
                          value={bannerData.startupsCount}
                          onChange={handleBannerChange}
                          placeholder="420+"
                        />
                      </div>
                      <div className="col-6 col-sm-3">
                        <label className="gf-mini-label">Collabs</label>
                        <input
                          type="text"
                          name="collabsCount"
                          className="gf-input"
                          value={bannerData.collabsCount}
                          onChange={handleBannerChange}
                          placeholder="870+"
                        />
                      </div>
                      <div className="col-6 col-sm-3">
                        <label className="gf-mini-label">Events</label>
                        <input
                          type="text"
                          name="eventsCount"
                          className="gf-input"
                          value={bannerData.eventsCount}
                          onChange={handleBannerChange}
                          placeholder="120+"
                        />
                      </div>
                    </div>
                  </div>
                </div> */}

                <div className="gf-footer">
                  {currentBanner && (
                    <button
                      type="button"
                      className="gf-btn-outline"
                      onClick={() => setIsEditingBanner(false)}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="gf-btn-primary">
                    Save Banner
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .gf-settings-root {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #0f172a;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        }

        /* Toast */
        .gf-toast {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          font-size: 13px;
          font-weight: 500;
          border-bottom: 1px solid #e2e8f0;
        }
        .gf-toast-success {
          background: #f0fdf4;
          color: #166534;
        }
        .gf-toast-danger {
          background: #fef2f2;
          color: #991b1b;
        }

        /* Top Bar & Underline Tabs */
        .gf-topbar {
          padding: 18px 22px 0 22px;
          border-bottom: 1px solid #e2e8f0;
          background: #ffffff;
        }
        .gf-title {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.01em;
          margin: 0 0 2px 0;
          color: #0f172a;
        }
        .gf-subtitle {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }
        .gf-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #15803d;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          padding: 4px 10px;
          border-radius: 999px;
        }
        .gf-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #16a34a;
        }

        .gf-tabs {
          display: flex;
          gap: 20px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .gf-tabs::-webkit-scrollbar {
          display: none;
        }
        .gf-tab {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 2px;
          font-size: 13.5px;
          font-weight: 500;
          color: #64748b;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.15s ease, border-color 0.15s ease;
        }
        .gf-tab:hover {
          color: #0f172a;
        }
        .gf-tab.active {
          color: #dc2626;
          font-weight: 600;
          border-bottom-color: #dc2626;
        }

        /* Clean Flat Rows (No Boxed Cards) */
        .gf-body {
          padding: 4px 22px 20px 22px;
        }
        .gf-row {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 20px;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .gf-label-title {
          font-size: 13.5px;
          font-weight: 600;
          color: #0f172a;
        }
        .gf-label-desc {
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
        }
        .gf-row-control {
          max-width: 520px;
          width: 100%;
        }

        /* Avatar */
        .gf-avatar {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background-size: cover;
          background-position: center;
          border: 1px solid #cbd5e1;
          flex-shrink: 0;
        }
        .gf-hint {
          font-size: 11.5px;
          color: #94a3b8;
        }

        /* Inputs */
        .gf-input-wrap {
          position: relative;
        }
        .gf-input {
          width: 100%;
          height: 38px;
          padding: 0 12px;
          font-size: 13.5px;
          font-family: 'Inter', sans-serif;
          color: #0f172a;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          outline: none;
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }
        .gf-input:focus {
          background: #ffffff;
          border-color: #dc2626;
        }
        .gf-mini-label {
          display: block;
          font-size: 11.5px;
          font-weight: 600;
          color: #475569;
          margin-bottom: 4px;
        }
        .gf-eye {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          padding: 2px;
        }

        /* Link Bar */
        .gf-link-bar {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .gf-link-input {
          flex: 1;
          min-width: 0;
          height: 38px;
          padding: 0 12px;
          font-size: 13px;
          font-family: 'Inter', sans-serif;
          color: #334155;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          outline: none;
        }
        .gf-btn-copy {
          height: 38px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          font-weight: 600;
          color: #dc2626;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .gf-btn-copy:hover {
          background: #fee2e2;
        }
        .gf-btn-copy.copied {
          color: #15803d;
          background: #f0fdf4;
          border-color: #bbf7d0;
        }
        .gf-btn-icon {
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #475569;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          text-decoration: none;
          flex-shrink: 0;
        }
        .gf-btn-icon:hover {
          color: #0f172a;
          background: #f1f5f9;
        }

        /* Security Note */
        .gf-security-note {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }

        /* Banner & Stats Strip */
        .gf-banner-box {
          width: 100%;
          height: 135px;
          border-radius: 8px;
          background-size: cover;
          background-position: center;
          border: 1px solid #cbd5e1;
          background-color: #f8fafc;
        }
        .gf-stats-strip {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
          background: #f8fafc;
        }
        .gf-stat-item {
          padding: 10px 12px;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
        }
        .gf-stat-item:last-child {
          border-right: none;
        }
        .gf-stat-val {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
        }
        .gf-stat-key {
          font-size: 11.5px;
          color: #64748b;
        }

        /* Buttons & Footer */
        .gf-footer {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          padding-top: 16px;
        }
        .gf-btn-primary {
          height: 38px;
          padding: 0 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 13.5px;
          font-weight: 600;
          color: #ffffff;
          background: #dc2626;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .gf-btn-primary:hover {
          background: #b91c1c;
        }
        .gf-btn-outline {
          height: 36px;
          padding: 0 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #334155;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          cursor: pointer;
        }
        .gf-btn-outline:hover {
          background: #f8fafc;
        }

        .gf-fade {
          animation: gfFadeIn 0.2s ease-out;
        }
        @keyframes gfFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .gf-topbar {
            padding: 14px 14px 0 14px;
          }
          .gf-body {
            padding: 0 14px 16px 14px;
          }
          .gf-row {
            grid-template-columns: 1fr;
            gap: 8px;
            padding: 14px 0;
          }
          .gf-row-control {
            max-width: 100%;
          }
          .gf-stats-strip {
            grid-template-columns: repeat(2, 1fr);
          }
          .gf-stat-item:nth-child(2) {
            border-right: none;
          }
          .gf-stat-item:nth-child(1),
          .gf-stat-item:nth-child(2) {
            border-bottom: 1px solid #e2e8f0;
          }
          .gf-footer {
            flex-direction: column-reverse;
          }
          .gf-footer button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default Settings;