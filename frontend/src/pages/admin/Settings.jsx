import React, { useState, useEffect } from 'react';
import { User, Lock, Camera, CheckCircle, AlertCircle, Eye, EyeOff, Settings as SettingsIcon, Image as ImageIcon, Edit } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [profileData, setProfileData] = useState({ email: '', profileImage: '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });
  
  // 🚨 Banner State
  const [bannerData, setBannerData] = useState({ 
    imageUrl: '', membersCount: '', startupsCount: '', collabsCount: '', eventsCount: '' 
  });
  const [currentBanner, setCurrentBanner] = useState(null);
  const [isEditingBanner, setIsEditingBanner] = useState(false);

  // 🌟 File States (Actual File objects)
  const [profileFile, setProfileFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  // 🌟 Safe Image URL Helper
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
      } catch (error) { console.error(error); }
    };

    const fetchBanner = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/banner`);
        const data = await res.json();
        if (data) setCurrentBanner(data);
      } catch (error) { console.error(error); }
    };

    fetchProfile();
    fetchBanner();
  }, []);

  const handleProfileChange = (e) => setProfileData({ ...profileData, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  const handleBannerChange = (e) => setBannerData({ ...bannerData, [e.target.name]: e.target.value });

  // 🌟 Profile Image Upload (File ready pannrom)
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileFile(file);
      setProfileData({ ...profileData, profileImage: URL.createObjectURL(file) }); // Preview
    }
  };

  // 🌟 Banner Image Upload (File ready pannrom)
  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerData(prev => ({ ...prev, imageUrl: URL.createObjectURL(file) })); // Preview
    }
  };

  const startEditing = () => {
    setBannerData({
      imageUrl: currentBanner.imageUrl,
      membersCount: currentBanner.membersCount,
      startupsCount: currentBanner.startupsCount,
      collabsCount: currentBanner.collabsCount,
      eventsCount: currentBanner.eventsCount
    });
    setIsEditingBanner(true);
  };

  // 🌟 Submit Profile with FormData
  const submitProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('email', profileData.email);
      if (profileFile) formData.append('profileImage', profileFile);

      const res = await fetch(`${API_BASE_URL}/api/admin/profile`, {
        method: 'PUT',
        body: formData 
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setProfileFile(null);
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) { console.error(error); }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'danger', text: 'New passwords do not match!' });
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'danger', text: data.error || 'Failed to change password' });
      }
    } catch (error) { console.error(error); }
  };

  // 🌟 Submit Banner with FormData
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
        body: formData 
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Banner saved successfully!' });
        setIsEditingBanner(false);
        setBannerFile(null);
        setBannerData({ imageUrl: '', membersCount: '', startupsCount: '', collabsCount: '', eventsCount: '' });
        
        const newRes = await fetch(`${API_BASE_URL}/api/admin/banner`);
        const newData = await newRes.json();
        setCurrentBanner(newData);

        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) { console.error(error); }
  };

  return (
    <div className="animate-fade-in settings-mgmt-wrapper">
      {message.text && (
        <div className={`alert alert-${message.type} border-0 shadow-sm rounded-3 mb-3 d-flex align-items-center gap-2`}>
          {message.type === 'success' ? <CheckCircle size={18}/> : <AlertCircle size={18}/>} {message.text}
        </div>
      )}

      {/* Header */}
      <div className="settings-header-card d-flex align-items-center gap-3 mb-3 mb-md-4">
        <span className="settings-header-icon">
          <SettingsIcon size={20} />
        </span>
        <div>
          <h2 className="settings-page-title fw-bold mb-1 text-dark">Settings</h2>
          <p className="settings-subtitle text-muted mb-0">Manage your admin profile and account security.</p>
        </div>
      </div>

      <div className="row g-3 g-md-4">
        {/* Sidebar Tabs */}
        <div className="col-12 col-lg-3">
          <div className="settings-nav-card bg-white rounded-4 shadow-sm border d-flex flex-row flex-lg-column gap-2 overflow-auto">
            <button
              type="button"
              className={`btn text-start rounded-3 fw-semibold d-flex align-items-center gap-2.5 settings-nav-btn ${activeTab === 'profile' ? 'btn-danger text-white settings-nav-active' : 'btn-light text-muted'}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={17} className="flex-shrink-0" /> <span>Admin Profile</span>
            </button>
            <button
              type="button"
              className={`btn text-start rounded-3 fw-semibold d-flex align-items-center gap-2.5 settings-nav-btn ${activeTab === 'password' ? 'btn-danger text-white settings-nav-active' : 'btn-light text-muted'}`}
              onClick={() => setActiveTab('password')}
            >
              <Lock size={17} className="flex-shrink-0" /> <span>Change Password</span>
            </button>
            <button
              type="button"
              className={`btn text-start rounded-3 fw-semibold d-flex align-items-center gap-2.5 settings-nav-btn ${activeTab === 'banner' ? 'btn-danger text-white settings-nav-active' : 'btn-light text-muted'}`}
              onClick={() => setActiveTab('banner')}
            >
              <ImageIcon size={17} className="flex-shrink-0" /> <span>Upload Banner</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="col-12 col-lg-9">
          
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-4 shadow-sm border settings-content-card animate-fade-in">
              <div className="d-flex justify-content-between align-items-center mb-3 mb-md-4 pb-2.5 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <User size={19} className="text-danger" />
                  <h5 className="settings-section-title fw-bold mb-0">Admin Profile</h5>
                </div>
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5" style={{ fontSize: '12px' }}>
                  <span className="bg-success rounded-circle" style={{width:'7px', height:'7px'}}></span> Active
                </span>
              </div>

              <form onSubmit={submitProfile}>
                <div className="row g-3 g-md-4 align-items-center">
                  <div className="col-12 col-md-4 text-center border-end-md">
                    <div className="position-relative d-inline-block profile-avatar-wrap">
                      <div className="profile-img-preview rounded-circle mx-auto" style={{ backgroundImage: `url(${getSafeImageUrl(profileData.profileImage)})` }}></div>
                      <label htmlFor="profile-pic" className="camera-btn position-absolute bottom-0 end-0 bg-white rounded-circle shadow-sm border p-2 cursor-pointer">
                        <Camera size={16} className="text-dark" />
                        <input type="file" id="profile-pic" accept="image/*" onChange={handleImageUpload} hidden />
                      </label>
                    </div>
                    <div className="mt-2.5">
                      <button type="button" className="btn btn-outline-secondary rounded-3 fw-semibold px-3.5 py-1.5 btn-animate" style={{ fontSize: '13px' }} onClick={() => document.getElementById('profile-pic').click()}>
                        <Camera size={14} className="me-1.5"/> Change Photo
                      </button>
                    </div>
                  </div>

                  <div className="col-12 col-md-8">
                    <div className="mb-3 mb-md-4">
                      <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Email Address *</label>
                      <input type="email" name="email" className="form-control custom-input" value={profileData.email || ''} onChange={handleProfileChange} required />
                    </div>
                    <div className="text-end">
                      <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 btn-animate settings-submit-btn">
                        <User size={16}/> Update Profile
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* PASSWORD TAB */}
          {activeTab === 'password' && (
            <div className="bg-white rounded-4 shadow-sm border settings-content-card animate-fade-in">
              <div className="d-flex align-items-center gap-2 mb-3 mb-md-4 pb-2.5 border-bottom">
                <Lock size={19} className="text-danger" />
                <h5 className="settings-section-title fw-bold mb-0">Change Password</h5>
              </div>

              <form onSubmit={submitPassword}>
                <div className="row g-3 g-md-4">
                  <div className="col-12 col-md-4 d-flex justify-content-center align-items-center">
                    <div className="password-shield-bg p-3 p-md-4 rounded-4 text-center w-100 hover-lift">
                      <Lock size={44} className="text-danger mb-2" />
                      <h6 className="fw-bold text-danger mb-0" style={{ fontSize: '14px' }}>Keep your account secure</h6>
                    </div>
                  </div>

                  <div className="col-12 col-md-8">
                    <div className="mb-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Current Password *</label>
                      <div className="position-relative">
                        <input type={showPassword.current ? 'text' : 'password'} name="currentPassword" className="form-control custom-input pe-5" value={passwordData.currentPassword} onChange={handlePasswordChange} required />
                        <button type="button" className="eye-btn" onClick={() => setShowPassword({...showPassword, current: !showPassword.current})}>
                          {showPassword.current ? <EyeOff size={17}/> : <Eye size={17}/>}
                        </button>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>New Password *</label>
                      <div className="position-relative">
                        <input type={showPassword.new ? 'text' : 'password'} name="newPassword" className="form-control custom-input pe-5" value={passwordData.newPassword} onChange={handlePasswordChange} required />
                        <button type="button" className="eye-btn" onClick={() => setShowPassword({...showPassword, new: !showPassword.new})}>
                          {showPassword.new ? <EyeOff size={17}/> : <Eye size={17}/>}
                        </button>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Confirm New Password *</label>
                      <div className="position-relative">
                        <input type={showPassword.confirm ? 'text' : 'password'} name="confirmPassword" className="form-control custom-input pe-5" value={passwordData.confirmPassword} onChange={handlePasswordChange} required />
                        <button type="button" className="eye-btn" onClick={() => setShowPassword({...showPassword, confirm: !showPassword.confirm})}>
                          {showPassword.confirm ? <EyeOff size={17}/> : <Eye size={17}/>}
                        </button>
                      </div>
                    </div>

                    <div className="bg-danger bg-opacity-10 p-3 rounded-4 mb-3 border border-danger border-opacity-25">
                      <h6 className="fw-bold text-danger mb-2 d-flex align-items-center gap-2" style={{ fontSize: '13px' }}><CheckCircle size={15}/> Password Requirements</h6>
                      <ul className="list-unstyled mb-0 text-muted" style={{lineHeight: '1.75', fontSize: '12.5px'}}>
                        <li><CheckCircle size={12} className="text-danger me-1.5"/> Minimum 8 characters</li>
                        <li><CheckCircle size={12} className="text-danger me-1.5"/> One uppercase letter</li>
                        <li><CheckCircle size={12} className="text-danger me-1.5"/> One lowercase letter</li>
                        <li><CheckCircle size={12} className="text-danger me-1.5"/> One number</li>
                        <li><CheckCircle size={12} className="text-danger me-1.5"/> One special character</li>
                      </ul>
                    </div>

                    <div className="text-end">
                      <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 btn-animate settings-submit-btn">
                        <Lock size={16}/> Update Password
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* BANNER TAB */}
          {activeTab === 'banner' && (
            <div className="bg-white rounded-4 shadow-sm border settings-content-card animate-fade-in">
              <div className="d-flex justify-content-between align-items-center mb-3 mb-md-4 pb-2.5 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <ImageIcon size={19} className="text-danger" />
                  <h5 className="settings-section-title fw-bold mb-0">Dashboard Banner</h5>
                </div>
                {currentBanner && !isEditingBanner && (
                  <button type="button" onClick={startEditing} className="btn btn-sm btn-outline-dark rounded-pill px-3 py-1.5 fw-semibold btn-animate" style={{ fontSize: '12.5px' }}>
                    <Edit size={13} className="me-1"/> Edit Banner
                  </button>
                )}
              </div>

              {!isEditingBanner && currentBanner ? (
                <div className="p-3 bg-light rounded-4 border">
                  <div className="banner-preview mx-auto mb-3 hover-lift" style={{ backgroundImage: `url(${getSafeImageUrl(currentBanner.imageUrl)})` }}></div>
                  <div className="row g-2 justify-content-center text-center">
                    <div className="col-6 col-sm-3">
                      <div className="bg-white px-2.5 py-2 rounded-3 shadow-sm border hover-lift">
                        <h6 className="fw-bold mb-0" style={{ fontSize: '15px' }}>{currentBanner.membersCount || '0'}</h6>
                        <small className="text-muted" style={{fontSize:'11px'}}>Members</small>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="bg-white px-2.5 py-2 rounded-3 shadow-sm border hover-lift">
                        <h6 className="fw-bold mb-0" style={{ fontSize: '15px' }}>{currentBanner.startupsCount || '0'}</h6>
                        <small className="text-muted" style={{fontSize:'11px'}}>Startups</small>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="bg-white px-2.5 py-2 rounded-3 shadow-sm border hover-lift">
                        <h6 className="fw-bold mb-0" style={{ fontSize: '15px' }}>{currentBanner.collabsCount || '0'}</h6>
                        <small className="text-muted" style={{fontSize:'11px'}}>Collabs</small>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="bg-white px-2.5 py-2 rounded-3 shadow-sm border hover-lift">
                        <h6 className="fw-bold mb-0" style={{ fontSize: '15px' }}>{currentBanner.eventsCount || '0'}</h6>
                        <small className="text-muted" style={{fontSize:'11px'}}>Events</small>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitBanner}>
                  <div className="text-center mb-3 mb-md-4">
                    <div className="banner-preview mx-auto mb-3" style={{ backgroundImage: `url(${getSafeImageUrl(bannerData.imageUrl)})` }}></div>
                    <label htmlFor="banner-file" className="btn btn-outline-secondary rounded-3 fw-semibold px-4 py-1.5 btn-animate" style={{ fontSize: '13px', cursor: 'pointer' }}>
                      <Camera size={14} className="me-1.5"/> Change Image
                      <input type="file" id="banner-file" accept="image/*" onChange={handleBannerUpload} hidden />
                    </label>
                  </div>

                  <div className="row g-2.5 g-md-3 mb-3 mb-md-4">
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '12.5px' }}>Members Count</label>
                      <input type="text" name="membersCount" className="form-control custom-input" value={bannerData.membersCount} onChange={handleBannerChange} placeholder="e.g. 2,480+" />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '12.5px' }}>Startups Count</label>
                      <input type="text" name="startupsCount" className="form-control custom-input" value={bannerData.startupsCount} onChange={handleBannerChange} placeholder="e.g. 420+" />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '12.5px' }}>Collaborations</label>
                      <input type="text" name="collabsCount" className="form-control custom-input" value={bannerData.collabsCount} onChange={handleBannerChange} placeholder="e.g. 870+" />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold" style={{ fontSize: '12.5px' }}>Events Count</label>
                      <input type="text" name="eventsCount" className="form-control custom-input" value={bannerData.eventsCount} onChange={handleBannerChange} placeholder="e.g. 120+" />
                    </div>
                  </div>

                  <div className="d-flex flex-wrap justify-content-end gap-2">
                    <button type="button" className="btn btn-light border px-4 py-2 rounded-3 fw-semibold" style={{ fontSize: '13.5px' }} onClick={() => setIsEditingBanner(false)}>Cancel</button>
                    <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 btn-animate">
                      <ImageIcon size={16}/> Save Banner
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

        </div>
      </div>

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .settings-mgmt-wrapper {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 14px;
          color: #0f172a;
          padding-bottom: 32px;
        }

        .settings-header-card {
          background: #ffffff;
          padding: 18px 22px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }

        .settings-header-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: rgba(220, 53, 69, 0.1);
          color: #dc3545;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .settings-page-title {
          font-size: 21px;
          letter-spacing: -0.015em;
        }

        .settings-subtitle {
          font-size: 13.5px;
        }

        .settings-nav-card {
          padding: 12px;
          border-color: #e2e8f0 !important;
        }

        .settings-nav-btn {
          padding: 11px 14px;
          font-size: 13.5px;
          white-space: nowrap;
          transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, color 0.2s ease, box-shadow 0.22s ease;
        }
        .settings-nav-btn:hover {
          transform: translateX(3px);
        }
        .settings-nav-active {
          box-shadow: 0 6px 14px rgba(220, 53, 69, 0.22);
        }

        .settings-content-card {
          padding: 22px 24px;
          border-color: #e2e8f0 !important;
        }

        .settings-section-title {
          font-size: 16.5px;
        }

        .settings-submit-btn {
          font-size: 13.5px;
        }
        
        .profile-img-preview {
          width: 136px;
          height: 136px;
          background-size: cover;
          background-position: center;
          border: 4px solid #f8fafc;
          box-shadow: 0 10px 22px rgba(15, 23, 42, 0.08);
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .profile-avatar-wrap:hover .profile-img-preview {
          transform: scale(1.04);
        }

        .banner-preview {
          width: 100%;
          max-width: 600px;
          height: 155px;
          background-size: cover;
          background-position: center;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
        }

        .camera-btn {
          cursor: pointer;
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease;
        }
        .camera-btn:hover {
          transform: scale(1.12);
          background-color: #fff1f2 !important;
        }
        
        .password-shield-bg {
          background: linear-gradient(135deg, #fff5f5 0%, #ffeaea 100%);
          border: 1px dashed #fecdd3;
        }

        .custom-input {
          background-color: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          color: #0f172a !important;
          padding: 10px 14px !important;
          border-radius: 10px !important;
          font-size: 13.5px !important;
          font-family: 'Inter', sans-serif !important;
          transition: all 0.2s ease;
        }
        .custom-input:focus {
          background-color: #fff !important;
          border-color: #dc3545 !important;
          box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1) !important;
        }
        
        .eye-btn {
          position: absolute;
          top: 50%;
          right: 14px;
          transform: translateY(-50%);
          color: #94a3b8;
          border: none;
          background: transparent;
          transition: color 0.18s ease;
        }
        .eye-btn:hover {
          color: #0f172a;
        }

        .hover-lift {
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
        }
        .hover-lift:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 22px -6px rgba(15, 23, 42, 0.1) !important;
        }

        .btn-animate {
          transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease;
        }
        .btn-animate:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(220,53,69,0.28);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.35s ease-out forwards;
        }

        @media (max-width: 768px) {
          .settings-mgmt-wrapper {
            font-size: 13.5px;
            padding-bottom: 20px;
          }
          .settings-header-card {
            padding: 14px;
            border-radius: 14px;
          }
          .settings-header-icon {
            width: 34px;
            height: 34px;
          }
          .settings-page-title {
            font-size: 18px;
          }
          .settings-subtitle {
            font-size: 12.5px;
          }
          .settings-nav-card {
            padding: 10px;
            border-radius: 14px !important;
          }
          .settings-nav-btn {
            padding: 9px 12px;
            font-size: 12.5px;
            flex: 1 0 auto;
            justify-content: center;
          }
          .settings-nav-btn:hover {
            transform: translateY(-2px);
          }
          .settings-content-card {
            padding: 15px 14px;
            border-radius: 14px !important;
          }
          .settings-section-title {
            font-size: 15.5px;
          }
          .profile-img-preview {
            width: 112px;
            height: 112px;
          }
          .banner-preview {
            height: 125px;
          }
          .settings-submit-btn {
            width: 100%;
          }
          .border-end-md {
            border-end: none !important;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 16px;
            margin-bottom: 6px;
          }
        }
      `}</style>
    </div>
  );
};

export default Settings;