import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Briefcase, CheckCircle, PauseCircle, Building2, Search, Filter, 
  MoreVertical, Eye, Edit, Play, Pause, X, ChevronLeft, ChevronRight,
  Mail, Phone, MapPin, Globe, Calendar, User
} from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';

const BusinessManagement = () => {
  const [businesses, setBusinesses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  
  // Modals & Actions
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [message, setMessage] = useState('');
  const [actionMenuOpen, setActionMenuOpen] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const actionMenuRef = useRef(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchBusinesses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/memberships`);
      const data = await response.json();
      const approvedBusinesses = data.filter(user => user.status === 'approved' || user.status === 'suspended'); 
      setBusinesses(approvedBusinesses);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  useEffect(() => {
    if (!actionMenuOpen) return;

    const handleOutsideClick = (event) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target) &&
        !event.target.closest('.biz-three-dot-btn')
      ) {
        setActionMenuOpen(null);
      }
    };

    const handleScrollOrResize = () => {
      setActionMenuOpen(null);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [actionMenuOpen]);

  const handleToggleActionMenu = (e, businessId) => {
    if (actionMenuOpen === businessId) {
      setActionMenuOpen(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 192;
    const menuHeight = 132;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow < menuHeight
      ? Math.max(12, rect.top - menuHeight - 6)
      : rect.bottom + 6;
    const left = Math.min(
      Math.max(12, rect.right - menuWidth),
      window.innerWidth - menuWidth - 12
    );

    setMenuPosition({ top, left });
    setActionMenuOpen(businessId);
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      await fetch(`${API_BASE_URL}/api/admin/update-status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: newStatus })
      });
      setMessage(`Business ${newStatus === 'approved' ? 'Activated' : 'Suspended'} Successfully!`);
      fetchBusinesses();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
    }
    setActionMenuOpen(null);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE_URL}/api/admin/update-business`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      setMessage('Business Details Updated!');
      setEditModalOpen(false);
      fetchBusinesses();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
    }
  };

  // Dynamic unique cities & categories from loaded businesses (case/whitespace safe)
  const uniqueCities = Array.from(
    new Map(
      businesses
        .map((b) => b.business?.city?.trim())
        .filter(Boolean)
        .map((city) => [city.toLowerCase(), city])
    ).values()
  ).sort((a, b) => a.localeCompare(b));

  const uniqueCategories = Array.from(
    new Map(
      businesses
        .map((b) => b.business?.categoryName?.trim())
        .filter(Boolean)
        .map((cat) => [cat.toLowerCase(), cat])
    ).values()
  ).sort((a, b) => a.localeCompare(b));

  // Filter Logic (searches all visible user & business fields in this section)
  const filteredBusinesses = businesses.filter(b => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (b.business?.businessName || '').toLowerCase().includes(query) ||
      (b.business?.fullName || b.fullName || b.username || '').toLowerCase().includes(query) ||
      (b.email || '').toLowerCase().includes(query) ||
      (b.business?.phone || b.phone || '').toLowerCase().includes(query) ||
      (b.business?.city || '').toLowerCase().includes(query) ||
      (b.business?.categoryName || '').toLowerCase().includes(query);

    const bizCategory = (b.business?.categoryName || '').trim().toLowerCase();
    const matchesCategory =
      selectedCategory === 'All' || bizCategory === selectedCategory.trim().toLowerCase();

    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Active' && b.status === 'approved') ||
      (selectedStatus === 'Suspended' && b.status === 'suspended');

    const bizCity = (b.business?.city || '').trim().toLowerCase();
    const matchesCity =
      selectedCity === 'All' || bizCity === selectedCity.trim().toLowerCase();

    return matchesSearch && matchesCategory && matchesStatus && matchesCity;
  });

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBusinesses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBusinesses.length / itemsPerPage);

  // Stats
  const total = businesses.length;
  const active = businesses.filter(b => b.status === 'approved').length;
  const suspended = businesses.filter(b => b.status === 'suspended').length;
  const approvalRate = total > 0 ? Math.round((active / total) * 100) : 0;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const activeMenuBusiness = currentItems.find(item => item.id === actionMenuOpen) || null;

  return (
    <div className="animate-fade-in biz-mgmt-wrapper">
      {message && <div className="alert alert-success border-0 shadow-sm rounded-3 mb-4 animate-slide-down">{message}</div>}

      {/* Header */}
      <div className="biz-header-card d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 animate-slide-up">
        <div className="biz-header-brand" style={{ minWidth: 0 }}>
          <span className="biz-header-icon"><Briefcase size={20} /></span>
          <div className="biz-header-text">
            <h2 className="biz-page-title fw-bold mb-1 text-dark">Business Management</h2>
            <p className="biz-subtitle text-muted mb-0">View and manage all registered businesses</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-icon-box bg-danger bg-opacity-10 text-danger rounded-3 flex-shrink-0"><Briefcase size={19} /></div>
            <div className="stat-text-wrap">
              <h4 className="stat-val fw-bold mb-0">{total}</h4>
              <span className="stat-lbl text-muted d-block">Total Businesses</span>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-icon-box bg-success bg-opacity-10 text-success rounded-3 flex-shrink-0"><CheckCircle size={19} /></div>
            <div className="stat-text-wrap">
              <h4 className="stat-val fw-bold mb-0">{active}</h4>
              <span className="stat-lbl text-muted d-block">Active</span>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-icon-box bg-warning bg-opacity-10 text-warning rounded-3 flex-shrink-0"><PauseCircle size={19} /></div>
            <div className="stat-text-wrap">
              <h4 className="stat-val fw-bold mb-0">{suspended}</h4>
              <span className="stat-lbl text-muted d-block">Suspended</span>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-icon-box bg-info bg-opacity-10 text-info rounded-3 flex-shrink-0"><Building2 size={19} /></div>
            <div className="stat-text-wrap">
              <h4 className="stat-val fw-bold mb-0">{approvalRate}%</h4>
              <span className="stat-lbl text-muted d-block">Approval Rate</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="biz-filter-card bg-white rounded-4 shadow-sm border p-3 p-md-4 mb-4 animate-slide-up" style={{ animationDelay: '0.5s' }}>
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-4">
            <div className="input-group-custom bg-light rounded-3 border">
              <Search size={16} className="text-muted ms-3 flex-shrink-0" />
              <input
                type="text"
                className="form-control border-0 bg-transparent shadow-none ps-2"
                placeholder="Search business, owner, city..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => { setSearchTerm(''); setCurrentPage(1); }}
                  className="btn btn-sm border-0 bg-transparent text-muted d-inline-flex align-items-center justify-content-center me-2 p-1"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select border rounded-3 custom-input biz-filter-select"
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Categories</option>
              {uniqueCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select border rounded-3 custom-input biz-filter-select"
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select border rounded-3 custom-input biz-filter-select"
              value={selectedCity}
              onChange={(e) => { setSelectedCity(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Cities</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-sm-12 col-lg-2">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="btn btn-dark w-100 fw-semibold rounded-3 d-flex align-items-center justify-content-center gap-2 btn-animate biz-filter-btn"
            >
              <Filter size={14} /> <span>Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* --- DESKTOP TABLE VIEW --- */}
      <div className="card border-0 shadow-sm rounded-4 bg-white d-none d-md-block animate-slide-up biz-table-card" style={{ animationDelay: '0.6s' }}>
        <div className="table-responsive custom-scrollbar biz-table-scroll">
          <table className="table table-hover align-middle mb-0 custom-table">
            <thead>
              <tr>
                <th className="py-3 px-4 fw-semibold">#</th>
                <th className="py-3 fw-semibold">Business Details</th>
                <th className="py-3 fw-semibold">Category</th>
                <th className="py-3 fw-semibold">Owner</th>
                <th className="py-3 fw-semibold">Mobile</th>
                <th className="py-3 fw-semibold">City</th>
                <th className="py-3 fw-semibold">Join Date</th>
                <th className="py-3 fw-semibold">Status</th>
                <th className="py-3 fw-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="9" className="text-center py-5 text-muted">No businesses found.</td></tr>
              ) : (
                currentItems.map((b, index) => (
                  <tr key={b.id} className="animate-row">
                    <td className="py-3 px-4 text-muted fw-medium">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar-circle bg-primary bg-opacity-10 text-primary hover-scale overflow-hidden">{getMediaUrl(b.profileImage) ? <img src={getMediaUrl(b.profileImage)} alt={b.business?.businessName || 'Member'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : b.business?.businessName?.charAt(0)}</div>
                        <div style={{ minWidth: 0 }}>
                          <div className="fw-bold text-dark" style={{ fontSize: '14px' }}>{b.business?.businessName}</div>
                          <div className="text-muted text-truncate" style={{maxWidth:'170px', fontSize:'12.5px'}}>{b.business?.website}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3"><span className="badge bg-light text-dark border px-2.5 py-1.5" style={{ fontSize: '12px' }}>{b.business?.categoryName || 'N/A'}</span></td>
                    <td className="py-3 fw-medium text-dark" style={{ fontSize: '13.5px' }}>{b.business?.fullName || b.fullName || b.username}</td>
                    <td className="py-3 text-secondary" style={{ fontSize: '13.5px' }}>{b.business?.phone || b.phone || 'N/A'}</td>
                    <td className="py-3 text-secondary" style={{ fontSize: '13.5px' }}>{b.business?.city || 'N/A'}</td>
                    <td className="py-3 text-secondary" style={{ fontSize: '13.5px' }}>{formatDate(b.createdAt)}</td>
                    <td className="py-3">
                      <span className={`status-badge ${b.status === 'approved' ? 'status-approved' : 'status-rejected'}`}>
                        <span className={`dot ${b.status === 'approved' ? 'bg-success' : 'bg-danger'}`}></span>
                        {b.status === 'approved' ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-light border rounded-circle action-btn biz-three-dot-btn"
                        onClick={(e) => handleToggleActionMenu(e, b.id)}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating 3-Dot Menu (Fixed viewport coordinates so no parent clips or hides it) */}
      {activeMenuBusiness && (
        <div
          ref={actionMenuRef}
          className="action-menu shadow-lg bg-white border rounded-3 text-start animate-scale-up"
          style={{
            position: 'fixed',
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            zIndex: 2500
          }}
        >
          <button
            type="button"
            onClick={() => {
              setSelectedBusiness(activeMenuBusiness);
              setViewModalOpen(true);
              setActionMenuOpen(null);
            }}
            className="action-item"
          >
            <Eye size={14} /> View Details
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedBusiness(activeMenuBusiness);
              setEditFormData({
                businessId: activeMenuBusiness.business?.id,
                businessName: activeMenuBusiness.business?.businessName,
                category: activeMenuBusiness.business?.categoryName,
                fullName: activeMenuBusiness.business?.fullName,
                phone: activeMenuBusiness.business?.phone,
                city: activeMenuBusiness.business?.city,
                status: activeMenuBusiness.status
              });
              setEditModalOpen(true);
              setActionMenuOpen(null);
            }}
            className="action-item"
          >
            <Edit size={14} /> Edit Business
          </button>
          {activeMenuBusiness.status === 'approved' ? (
            <button
              type="button"
              onClick={() => handleUpdateStatus(activeMenuBusiness.id, 'suspended')}
              className="action-item text-danger"
            >
              <Pause size={14} /> Suspend
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleUpdateStatus(activeMenuBusiness.id, 'approved')}
              className="action-item text-success"
            >
              <Play size={14} /> Activate
            </button>
          )}
        </div>
      )}

      {/* --- MOBILE CARD VIEW --- */}
      <div className="d-md-none d-flex flex-column gap-4 animate-slide-up" style={{ animationDelay: '0.6s' }}>
        {currentItems.length === 0 ? (
          <div className="bg-white rounded-4 shadow-sm border p-4 text-center text-muted" style={{ fontSize: '13.5px' }}>
            No businesses found.
          </div>
        ) : (
          currentItems.map(b => (
            <div key={b.id} className="biz-mobile-card bg-white rounded-4 border hover-lift animate-row">
              <div className="d-flex justify-content-between align-items-start gap-2.5 mb-3">
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                  <div className="avatar-circle bg-primary bg-opacity-10 text-primary overflow-hidden" style={{ fontSize: '15px' }}>{getMediaUrl(b.profileImage) ? <img src={getMediaUrl(b.profileImage)} alt={b.business?.businessName || 'Member'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : b.business?.businessName?.charAt(0)}</div>
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-bold text-dark text-truncate" style={{ fontSize: '15.5px', lineHeight: 1.3 }}>{b.business?.businessName}</div>
                    <span className="badge bg-light text-secondary border mt-1.5" style={{ fontSize: '11px', fontWeight: 600 }}>
                      {b.business?.categoryName || 'N/A'}
                    </span>
                  </div>
                </div>
                <span className={`status-badge ${b.status === 'approved' ? 'status-approved' : 'status-rejected'} flex-shrink-0`}>
                  <span className={`dot ${b.status === 'approved' ? 'bg-success' : 'bg-danger'}`}></span>
                  {b.status === 'approved' ? 'Active' : 'Suspended'}
                </span>
              </div>
              
              <div className="biz-meta-grid">
                <div className="biz-meta-item">
                  <span className="biz-meta-label">Owner</span>
                  <span className="biz-meta-val">{b.business?.fullName || b.fullName || b.username || 'N/A'}</span>
                </div>
                <div className="biz-meta-item">
                  <span className="biz-meta-label">City</span>
                  <span className="biz-meta-val">{b.business?.city || 'N/A'}</span>
                </div>
                <div className="biz-meta-item">
                  <span className="biz-meta-label">Mobile</span>
                  <span className="biz-meta-val">{b.business?.phone || b.phone || 'N/A'}</span>
                </div>
                <div className="biz-meta-item">
                  <span className="biz-meta-label">Join Date</span>
                  <span className="biz-meta-val">{formatDate(b.createdAt)}</span>
                </div>
              </div>

              <div className="biz-mobile-actions">
                <button
                  type="button"
                  className="btn biz-mob-btn biz-mob-btn-neutral"
                  onClick={() => { setSelectedBusiness(b); setViewModalOpen(true); }}
                >
                  <Eye size={14} />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  className="btn biz-mob-btn biz-mob-btn-neutral"
                  onClick={() => { setSelectedBusiness(b); setEditFormData({ businessId: b.business?.id, businessName: b.business?.businessName, category: b.business?.categoryName, fullName: b.business?.fullName, phone: b.business?.phone, city: b.business?.city, status: b.status }); setEditModalOpen(true); }}
                >
                  <Edit size={14} />
                  <span>Edit</span>
                </button>
                {b.status === 'approved' ? (
                  <button
                    type="button"
                    className="btn biz-mob-btn biz-mob-btn-danger"
                    onClick={() => handleUpdateStatus(b.id, 'suspended')}
                  >
                    <Pause size={14} />
                    <span>Suspend</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn biz-mob-btn biz-mob-btn-success"
                    onClick={() => handleUpdateStatus(b.id, 'approved')}
                  >
                    <Play size={14} />
                    <span>Activate</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {filteredBusinesses.length > 0 && (
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mt-4 gap-3 animate-slide-up" style={{ animationDelay: '0.7s' }}>
          <span className="text-muted" style={{ fontSize: '12.5px' }}>
            Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredBusinesses.length)} of {filteredBusinesses.length} businesses
          </span>
          <div className="d-flex gap-1.5 flex-wrap justify-content-center">
            <button type="button" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="btn btn-light border rounded-circle p-1.5 page-btn d-flex align-items-center justify-content-center" style={{ width: '34px', height: '34px' }}>
              <ChevronLeft size={16} />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button type="button" key={i} onClick={() => setCurrentPage(i + 1)} className={`btn rounded-circle p-0 fw-semibold page-btn d-flex align-items-center justify-content-center ${currentPage === i + 1 ? 'btn-danger' : 'btn-light border text-dark'}`} style={{ width: '34px', height: '34px', fontSize: '13px' }}>
                {i + 1}
              </button>
            ))}
            <button type="button" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="btn btn-light border rounded-circle p-1.5 page-btn d-flex align-items-center justify-content-center" style={{ width: '34px', height: '34px' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ================= VIEW MODAL ================= */}
      {viewModalOpen && selectedBusiness && createPortal(
        <div className="modal-backdrop-custom">
          <div className="modal-unique animate-modal" style={{ maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            
            <div className="modal-cover">
              <button type="button" onClick={() => setViewModalOpen(false)} className="btn-close-circle">
                <X size={18} />
              </button>
              <div className="avatar-hero overflow-hidden">
                {getMediaUrl(selectedBusiness.profileImage) ? <img src={getMediaUrl(selectedBusiness.profileImage)} alt={selectedBusiness.business?.businessName || 'Member'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : selectedBusiness.business?.businessName?.charAt(0)}
              </div>
            </div>

            <div className="modal-body-custom px-3 px-sm-4 pb-4 text-center">
              <h4 className="fw-bold text-dark mt-3 mb-1" style={{ fontSize: '20px', wordBreak: 'break-word' }}>{selectedBusiness.business?.businessName}</h4>
              <span className="badge bg-danger bg-opacity-10 text-danger px-3 py-1.5 rounded-pill mb-3" style={{ fontSize: '12px' }}>
                {selectedBusiness.business?.categoryName}
              </span>

              <div className="row g-2.5 text-start mb-3">
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift">
                    <User size={15} className="text-danger mb-1.5" />
                    <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>Owner</small>
                    <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>{selectedBusiness.business?.fullName || 'N/A'}</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift">
                    <Phone size={15} className="text-danger mb-1.5" />
                    <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>Mobile</small>
                    <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>{selectedBusiness.business?.phone || 'N/A'}</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift">
                    <Mail size={15} className="text-danger mb-1.5" />
                    <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>Email</small>
                    <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>{selectedBusiness.email}</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift">
                    <Globe size={15} className="text-danger mb-1.5" />
                    <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>Website</small>
                    <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>
                      {selectedBusiness.business?.website ? (
                        <a href={selectedBusiness.business.website} target="_blank" rel="noopener noreferrer" className="text-danger text-decoration-none">Visit Link</a>
                      ) : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift">
                    <MapPin size={15} className="text-danger mb-1.5" />
                    <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>City / Address</small>
                    <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>{selectedBusiness.business?.city || 'N/A'}</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="detail-box hover-lift d-flex align-items-center gap-2.5">
                    <Calendar size={17} className="text-danger flex-shrink-0" />
                    <div style={{ minWidth: 0 }}>
                      <small className="text-muted d-block" style={{ fontSize: '11.5px' }}>Joined On</small>
                      <span className="fw-semibold text-dark text-truncate d-block" style={{ fontSize: '13.5px' }}>{formatDate(selectedBusiness.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 mt-2">
                 <button 
                   type="button"
                   onClick={() => { setViewModalOpen(false); setSelectedBusiness(selectedBusiness); setEditFormData({ businessId: selectedBusiness.business?.id, businessName: selectedBusiness.business?.businessName, category: selectedBusiness.business?.categoryName, fullName: selectedBusiness.business?.fullName, phone: selectedBusiness.business?.phone, city: selectedBusiness.business?.city, status: selectedBusiness.status }); setEditModalOpen(true); }}
                   className="btn btn-outline-secondary w-50 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2 btn-animate" style={{ fontSize: '13.5px' }}>
                   <Edit size={15} /> Edit
                 </button>
                 {selectedBusiness.status === 'approved' ? (
                    <button type="button" onClick={() => { handleUpdateStatus(selectedBusiness.id, 'suspended'); setViewModalOpen(false); }} className="btn btn-danger w-50 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2 btn-animate" style={{ fontSize: '13.5px' }}>
                      <Pause size={15} /> Suspend
                    </button>
                 ) : (
                    <button type="button" onClick={() => { handleUpdateStatus(selectedBusiness.id, 'approved'); setViewModalOpen(false); }} className="btn btn-success w-50 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2 btn-animate" style={{ fontSize: '13.5px' }}>
                      <Play size={15} /> Activate
                    </button>
                 )}
              </div>

            </div>
          </div>
        </div>,
        document.body
      )}

      {/* --- EDIT MODAL --- */}
      {editModalOpen && createPortal(
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
             <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-3">
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ fontSize: '17px' }}><Edit size={18} className="text-danger"/> Edit Business Details</h5>
              <button type="button" onClick={() => setEditModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleEditSubmit}>
              <div className="row g-3">
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Business Name</label>
                    <input type="text" className="form-control custom-input" value={editFormData.businessName || ''} onChange={(e) => setEditFormData({...editFormData, businessName: e.target.value})} required />
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Category</label>
                    <select className="form-select custom-input" value={editFormData.category || ''} onChange={(e) => setEditFormData({...editFormData, category: e.target.value})}>
                       <option value="Tech">Technology</option>
                       <option value="Retail">Retail</option>
                       <option value="Food">Food</option>
                    </select>
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Owner Name</label>
                    <input type="text" className="form-control custom-input" value={editFormData.fullName || ''} onChange={(e) => setEditFormData({...editFormData, fullName: e.target.value})} required />
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Mobile Number</label>
                    <input type="text" className="form-control custom-input" value={editFormData.phone || ''} onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})} required />
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>City</label>
                    <input type="text" className="form-control custom-input" value={editFormData.city || ''} onChange={(e) => setEditFormData({...editFormData, city: e.target.value})} required />
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Status</label>
                    <select className="form-select custom-input" value={editFormData.status === 'approved' ? 'Active' : 'Suspended'} onChange={(e) => setEditFormData({...editFormData, status: e.target.value === 'Active' ? 'approved' : 'suspended'})}>
                       <option value="Active">Active</option>
                       <option value="Suspended">Suspended</option>
                    </select>
                 </div>
              </div>
              
              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                 <button type="button" className="btn btn-light border px-4 py-2 rounded-3 fw-semibold" style={{ fontSize: '13.5px' }} onClick={() => setEditModalOpen(false)}>Cancel</button>
                 <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold d-flex align-items-center gap-2 btn-animate" style={{ fontSize: '13.5px' }}><Edit size={15}/> Update Business</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .biz-mgmt-wrapper {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 14px;
          color: #0f172a;
          padding-bottom: 36px;
        }

        .biz-header-card {
          background: #ffffff;
          padding: 20px 24px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }

        .biz-header-brand {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .biz-header-text {
          min-width: 0;
          flex: 1;
        }

        .biz-page-title {
          font-size: 21px;
          line-height: 1.25;
          letter-spacing: -0.015em;
        }

        .biz-header-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: rgba(220, 53, 69, 0.1);
          color: #dc3545;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .biz-subtitle {
          font-size: 13.5px;
          line-height: 1.45;
        }

        .biz-filter-card {
          border-color: #e2e8f0 !important;
        }

        .stat-card-mini {
          padding: 16px 18px;
          border-color: #e2e8f0 !important;
        }

        .stat-text-wrap {
          min-width: 0;
          flex: 1;
        }

        .stat-icon-box {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-val {
          font-size: 19px;
          line-height: 1.2;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }

        .stat-lbl {
          font-size: 12px;
          line-height: 1.3;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .biz-filter-btn {
          padding: 10px 14px;
          font-size: 13px;
        }

        .biz-table-card {
          overflow: visible !important;
        }

        .biz-table-scroll {
          overflow-x: auto;
          overflow-y: visible !important;
        }

        .biz-mobile-card {
          padding: 18px 16px;
          border-color: #e2e8f0 !important;
          box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.05) !important;
        }

        .biz-meta-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px 14px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 14px;
        }

        .biz-meta-item {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .biz-meta-label {
          font-size: 11px;
          font-weight: 500;
          color: #64748b;
          line-height: 1.25;
        }

        .biz-meta-val {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.4;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .biz-mobile-actions {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px dashed #e2e8f0;
        }

        .biz-mob-btn {
          width: 100%;
          height: 38px;
          padding: 0 10px;
          border-radius: 10px !important;
          font-size: 12.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          white-space: nowrap;
          transition: all 0.18s ease;
        }

        .biz-mob-btn svg {
          flex-shrink: 0;
        }

        .biz-mob-btn-neutral {
          background-color: #ffffff !important;
          color: #0f172a !important;
          border: 1px solid #cbd5e1 !important;
        }

        .biz-mob-btn-neutral:hover,
        .biz-mob-btn-neutral:active {
          background-color: #f8fafc !important;
          border-color: #94a3b8 !important;
        }

        .biz-mob-btn-danger {
          background-color: #fff5f5 !important;
          color: #dc3545 !important;
          border: 1px solid #fecdd3 !important;
        }

        .biz-mob-btn-danger:hover,
        .biz-mob-btn-danger:active {
          background-color: #dc3545 !important;
          color: #ffffff !important;
          border-color: #dc3545 !important;
        }

        .biz-mob-btn-success {
          background-color: #f0fdf4 !important;
          color: #16a34a !important;
          border: 1px solid #bbf7d0 !important;
        }

        .biz-mob-btn-success:hover,
        .biz-mob-btn-success:active {
          background-color: #16a34a !important;
          color: #ffffff !important;
          border-color: #16a34a !important;
        }

        /* Table Styles */
        .custom-table th { background-color: #12161a; color: #fff; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
        .custom-table tbody tr { transition: all 0.25s ease; border-bottom: 1px solid #f1f5f9; }
        .custom-table tbody tr:hover { background-color: #f8fafc; }
        
        .avatar-circle { width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14.5px; flex-shrink: 0; transition: transform 0.25s; }
        .hover-scale:hover { transform: scale(1.08); }
        
        .status-badge { padding: 5px 11px; border-radius: 50px; font-weight: 600; font-size: 11.5px; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .dot { width: 6.5px; height: 6.5px; border-radius: 50%; display: inline-block; }

        .input-group-custom { display: flex; align-items: center; padding: 2px; min-width: 0; }
        .input-group-custom input { font-size: 13.5px; font-family: 'Inter', sans-serif; min-width: 0; padding-top: 9px; padding-bottom: 9px; }
        
        .action-menu {
          width: 192px;
          padding: 6px;
          border-radius: 12px !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 14px 32px -6px rgba(15, 23, 42, 0.2) !important;
        }
        .action-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px; border: none; background: transparent; text-align: left; border-radius: 8px; font-size: 13px; font-weight: 500; color: #334155; transition: 0.18s; }
        .action-item:hover { background: #f8fafc; color: #0f172a; }
        
        /* Modals */
        .modal-backdrop-custom {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100dvh;
          background-color: rgba(15, 23, 42, 0.58);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 1rem;
          overflow-y: auto;
        }
        .modal-content-custom {
          background: #ffffff;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.24);
          width: 100%;
          max-height: 90dvh;
          overflow-y: auto;
          margin: auto;
          outline: none;
        }
        .animate-modal { animation: scaleUp 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }

        .custom-input { background-color: #f8fafc !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important; padding: 9px 32px 9px 12px !important; border-radius: 10px !important; font-size: 13px !important; font-family: 'Inter', sans-serif !important; transition: all 0.2s; }
        .custom-input:focus { background-color: #fff !important; border-color: #dc3545 !important; box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1) !important; }

        /* --- CLEAN VIEW MODAL CSS (NO OUTER WHITE RING) --- */
        .modal-unique {
          background: #ffffff;
          width: 100%;
          border-radius: 22px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.24);
          overflow: hidden;
          position: relative;
          max-height: 90dvh;
          overflow-y: auto;
          margin: auto;
          outline: none;
        }
        .modal-cover { height: 112px; background: linear-gradient(135deg, #12161a 0%, #2a343f 100%); position: relative; display: flex; justify-content: center; }
        .btn-close-circle { position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.14); color: #fff; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.2s; }
        .btn-close-circle:hover { background: rgba(255,255,255,0.24); transform: rotate(90deg); }
        .avatar-hero { width: 76px; height: 76px; border-radius: 50%; background: #fff; color: #dc3545; font-size: 30px; font-weight: 800; display: flex; align-items: center; justify-content: center; position: absolute; bottom: -38px; border: 4px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
        .modal-body-custom { padding-top: 46px; }
        .detail-box { background: #f8fafc; border-radius: 12px; padding: 11px 14px; border: 1px solid #e2e8f0; height: 100%; transition: all 0.2s; }
        .detail-box:hover { background: #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.05); transform: translateY(-2px); }

        /* Animations */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
        
        @keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-down { animation: slideDown 0.4s ease-out forwards; }

        @keyframes rowFadeIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .animate-row { animation: rowFadeIn 0.4s ease-out forwards; }

        @keyframes scaleUpSmall { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-up { animation: scaleUpSmall 0.2s ease-out forwards; }

        /* Hover & Click Effects */
        .hover-lift { transition: transform 0.25s, box-shadow 0.25s; }
        .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.08) !important; }

        .action-btn { transition: all 0.2s; }
        .action-btn:hover { background-color: #dc3545 !important; color: #fff !important; }

        .page-btn { transition: all 0.2s; }
        .page-btn:hover:not(:disabled) { background-color: #dc3545; color: #fff; border-color: #dc3545; }
        
        .btn-animate { transition: all 0.2s; }
        .btn-animate:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(220,53,69,0.28); }
        .close-btn:hover { background-color: #dc3545 !important; color: #fff !important; transform: rotate(90deg); }

        @media (max-width: 768px) {
          .biz-mgmt-wrapper {
            padding-top: 4px;
            padding-bottom: 28px;
            font-size: 13.5px;
          }
          .biz-header-card {
            padding: 16px;
            border-radius: 16px;
          }
          .biz-header-brand {
            gap: 12px;
          }
          .biz-page-title {
            font-size: 19px;
          }
          .biz-subtitle {
            font-size: 12.5px;
          }
          .biz-filter-card {
            padding: 14px !important;
            border-radius: 16px !important;
          }
          .biz-filter-select {
            padding: 8.5px 30px 8.5px 11px !important;
            font-size: 12.5px !important;
          }
          .biz-filter-btn {
            padding: 9.5px 12px;
            font-size: 13px;
          }
          .stat-card-mini {
            flex-direction: row !important;
            align-items: center;
            padding: 13px 14px;
            border-radius: 15px !important;
            gap: 11px !important;
          }
          .stat-icon-box {
            width: 36px;
            height: 36px;
          }
          .stat-val {
            font-size: 16.5px;
          }
          .stat-lbl {
            font-size: 11.5px;
          }
          .biz-mobile-card {
            padding: 18px 16px;
            border-radius: 16px !important;
          }
          .biz-mobile-card .avatar-circle {
            width: 38px;
            height: 38px;
            border-radius: 11px;
          }
        }
      `}</style>
    </div>
  );
};

export default BusinessManagement;