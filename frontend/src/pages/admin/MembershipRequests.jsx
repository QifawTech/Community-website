import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Search, X, Mail, Phone, CheckCircle, Clock, XCircle, 
  MapPin, Briefcase, User, ChevronLeft, ChevronRight, Download, Send, Globe, UserCheck
} from 'lucide-react';
import jsPDF from 'jspdf';
import { API_BASE_URL, getMediaUrl } from '../../config/api';

const MembershipRequests = () => {
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedUser, setExpandedUser] = useState(null);
  const [message, setMessage] = useState('');
  
  // Message Modal State
  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [msgTargetUser, setMsgTargetUser] = useState(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/memberships`);
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const getReferrerDisplayName = (referrer) => {
    if (!referrer) return null;
    return (
      referrer.fullName ||
      referrer.business?.fullName ||
      referrer.business?.businessName ||
      referrer.username ||
      referrer.email ||
      `User #${referrer.id}`
    );
  };

  const handleAction = async (userId, status) => {
    try {
      const endpoint = status === 'approved' ? 'approve' : 'reject';
      
      const response = await fetch(`${API_BASE_URL}/api/admin/${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        setMessage(`Business ${status === 'approved' ? 'Approved' : 'Rejected'} Successfully!`);
        setExpandedUser(null);
        fetchUsers();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Action failed. Please try again.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Something went wrong.');
    }
  };

  // 📄 PDF Download Logic
  const handleDownloadPDF = (user) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Business Application Form", 20, 20);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Business Name: ${user.business?.businessName || 'N/A'}`, 20, 40);
    doc.text(`Category: ${user.business?.categoryName || user.business?.category || 'N/A'}`, 20, 50);
    doc.text(`Full Name: ${user.business?.fullName || user.fullName || 'N/A'}`, 20, 60);
    doc.text(`Designation: ${user.business?.designation || 'N/A'}`, 20, 70);
    doc.text(`Email: ${user.email}`, 20, 80);
    doc.text(`Phone: ${user.business?.phone || user.phone || 'N/A'}`, 20, 90);
    doc.text(`City: ${user.business?.city || 'N/A'}`, 20, 100);
    doc.text(`Address: ${user.business?.address || 'N/A'}`, 20, 110);
    doc.text(`Website: ${user.business?.website || 'N/A'}`, 20, 120);
    if (user.referredBy) {
      doc.text(`Referred By: ${getReferrerDisplayName(user.referredBy)} (${user.referredBy.email || 'N/A'})`, 20, 130);
    }
    
    doc.save(`${user.business?.businessName || 'Application'}_Details.pdf`);
  };

  // ✉️ Send Message Logic
  const handleSendMessage = (user) => {
    setMsgTargetUser(user);
    setMsgModalOpen(true);
  };

  const submitMessage = async () => {
    try {
      console.log(`Sending message to ${msgTargetUser.email}: ${msgText}`);
      setMessage(`Message sent to ${msgTargetUser.business?.fullName || 'User'} successfully! (Demo)`);
      setMsgModalOpen(false);
      setMsgText('');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const filteredUsers = users.filter(user => {
    const matchesTab = activeTab === 'all' || user.status === activeTab;
    const searchString = searchTerm.toLowerCase();
    const referrerLabel = (getReferrerDisplayName(user.referredBy) || '').toLowerCase();
    const matchesSearch = 
      (user.business?.businessName || '').toLowerCase().includes(searchString) ||
      (user.business?.fullName || user.fullName || user.username || '').toLowerCase().includes(searchString) ||
      user.email.toLowerCase().includes(searchString) ||
      referrerLabel.includes(searchString);
    return matchesTab && matchesSearch;
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const pendingCount = users.filter(u => u.status === 'pending').length;
  const approvedCount = users.filter(u => u.status === 'approved').length;
  const rejectedCount = users.filter(u => u.status === 'rejected').length;

  const tabs = [
    { id: 'all', label: 'All', count: users.length },
    { id: 'pending', label: 'Pending', count: pendingCount },
    { id: 'approved', label: 'Approved', count: approvedCount },
    { id: 'rejected', label: 'Rejected', count: rejectedCount }
  ];

  return (
    <div className="animate-fade-in pb-5 membership-container">
      
      {/* Header Section */}
      <div className="membership-hero-header d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark">Membership Requests</h2>
          <p className="text-muted small mb-0">Review and manage business membership applications & referrals</p>
        </div>
        
        <div className="d-flex gap-2 flex-wrap membership-stats-group">
          <div className="stat-pill bg-danger bg-opacity-10 text-danger">
            <Clock size={14} /> Pending <strong>{pendingCount}</strong>
          </div>
          <div className="stat-pill bg-success bg-opacity-10 text-success">
            <CheckCircle size={14} /> Approved <strong>{approvedCount}</strong>
          </div>
          <div className="stat-pill bg-secondary bg-opacity-10 text-secondary">
            <XCircle size={14} /> Rejected <strong>{rejectedCount}</strong>
          </div>
        </div>
      </div>

      {message && <div className="alert alert-success border-0 shadow-sm mb-4 rounded-3 fw-medium">{message}</div>}

      {/* Tabs & Search */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-stretch align-items-md-center mb-4 gap-3">
        <div className="d-flex gap-2 overflow-auto pb-1 custom-scrollbar membership-tabs-bar">
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setCurrentPage(1); }}
              className={`tab-pill ${activeTab === tab.id ? 'tab-pill-active' : 'tab-pill-inactive'}`}
            >
              {tab.label}
              <span className={`badge ms-2 ${activeTab === tab.id ? 'bg-white text-danger' : 'bg-light text-muted'}`}>{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="search-box membership-search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" placeholder="Search by name or referrer..." className="form-control" 
            value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} 
          />
        </div>
      </div>

      {/* Table List */}
      <div className="d-flex flex-column gap-3">
        {currentUsers.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
            <Search size={40} className="text-muted mb-3 mx-auto" />
            <h5 className="text-muted mb-0">No requests found</h5>
          </div>
        ) : (
          currentUsers.map(user => {
            const referrerName = getReferrerDisplayName(user.referredBy);
            const displayName = user.business?.fullName || user.fullName || user.username;

            return (
              <div key={user.id} className={`request-card bg-white rounded-4 ${expandedUser === user.id ? 'expanded' : ''}`}>
                
                {/* List View (Collapsed) */}
                <div className="request-row-main">
                  <div className="request-row-left">
                    <div className="avatar-lg overflow-hidden">{getMediaUrl(user.profileImage) ? <img src={getMediaUrl(user.profileImage)} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (user.business?.businessName?.charAt(0) || displayName?.charAt(0) || 'B')}</div>
                    <div className="request-identity">
                      <div className="request-name-line">
                        <span className="applicant-name">{displayName}</span>
                        {referrerName && (
                          <span className="referral-pill">
                            <UserCheck size={12} /> Referred by: <strong>{referrerName}</strong>
                          </span>
                        )}
                      </div>
                      <div className="applicant-business">{user.business?.businessName || 'Independent Business'}</div>
                    </div>
                  </div>
                  
                  <div className="request-row-right">
                    <span className="d-none d-md-block text-end applied-date-col">
                      Applied<br/><strong className="text-dark">{formatDate(user.createdAt)}</strong>
                    </span>
                    <span className={`status-badge status-${user.status}`}>
                      {user.status === 'pending' && <Clock size={13} className="me-1"/>}
                      {user.status === 'approved' && <CheckCircle size={13} className="me-1"/>}
                      {user.status === 'rejected' && <XCircle size={13} className="me-1"/>}
                      <span className="text-capitalize">{user.status}</span>
                    </span>
                    <button 
                      onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)} 
                      className="btn btn-sm rounded-pill px-3 py-1.5 fw-semibold view-details-btn"
                    >
                      {expandedUser === user.id ? 'Close' : 'View Details'}
                    </button>
                  </div>
                </div>

                {/* Expanded View (Details Section) - Animation Class */}
                <div className={`expandable-section ${expandedUser === user.id ? 'show' : ''}`}>
                  <div className="border-top p-3 p-md-4 expanded-panel-bg rounded-bottom-4">
                    <div className="row g-4 align-items-stretch">
                      
                      {/* Profile Info */}
                      <div className="col-12 col-lg-3 text-center border-end-lg d-flex flex-column align-items-center justify-content-center py-2">
                        <div className="avatar-xl mx-auto mb-3 overflow-hidden">
                          {getMediaUrl(user.profileImage) ? <img src={getMediaUrl(user.profileImage)} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (user.business?.businessName?.charAt(0) || displayName?.charAt(0) || 'B')}
                        </div>
                        <h5 className="fw-bold text-dark mb-1">{displayName}</h5>
                        <p className="text-muted small mb-2">{user.business?.designation || 'Founder'}</p>
                        <span className="badge bg-danger bg-opacity-10 text-danger px-3 py-2 rounded-pill fw-semibold">
                          {user.business?.businessName}
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="col-12 col-lg-6">
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <div className="detail-card h-100">
                              <h6 className="detail-section-title mb-3"><User size={15} className="text-danger"/> Personal Details</h6>
                              <div className="details-list">
                                <div className="detail-item"><Mail size={14}/> <span className="text-break">{user.email}</span></div>
                                <div className="detail-item"><Phone size={14}/> <span>{user.business?.phone || user.phone || 'N/A'}</span></div>
                                <div className="detail-item"><Briefcase size={14}/> <span>{user.business?.designation || 'N/A'}</span></div>
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-md-6">
                            <div className="detail-card h-100">
                              <h6 className="detail-section-title mb-3"><Briefcase size={15} className="text-danger"/> Business Details</h6>
                              <div className="details-list">
                                <div className="detail-item justify-content-between gap-2"><span className="text-muted">Name</span> <strong className="text-dark text-end">{user.business?.businessName || 'N/A'}</strong></div>
                                <div className="detail-item justify-content-between gap-2"><span className="text-muted">Category</span> <strong className="text-dark text-end">{user.business?.categoryName || user.business?.category || 'N/A'}</strong></div>
                                <div className="detail-item justify-content-between gap-2">
                                  <span className="text-muted">Website</span>
                                  {user.business?.website ? (
                                    <a href={user.business.website} target="_blank" rel="noopener noreferrer" className="text-danger text-decoration-none fw-semibold d-inline-flex align-items-center gap-1">
                                      <Globe size={14} /> Visit
                                    </a>
                                  ) : (
                                    <strong className="text-muted">N/A</strong>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-12">
                            <div className="detail-card">
                              <h6 className="detail-section-title mb-3"><MapPin size={15} className="text-danger"/> Location & Referral</h6>
                              <div className="row g-2">
                                <div className="col-12 col-sm-6">
                                  <div className="detail-item"><span className="text-muted">City:</span> <strong className="text-dark">{user.business?.city || 'N/A'}</strong></div>
                                </div>
                                <div className="col-12 col-sm-6">
                                  <div className="detail-item"><span className="text-muted">Address:</span> <strong className="text-dark text-break">{user.business?.address || 'N/A'}</strong></div>
                                </div>
                                <div className="col-12">
                                  <div className="detail-item flex-wrap pt-1 border-top">
                                    <UserCheck size={14} className="text-danger" />
                                    <span className="text-muted">Referred By:</span>
                                    {referrerName ? (
                                      <strong className="text-dark text-break">
                                        {referrerName}
                                        {user.referredBy?.business?.businessName ? ` (${user.referredBy.business.businessName})` : ''}
                                        {user.referredBy?.email ? ` · ${user.referredBy.email}` : ''}
                                      </strong>
                                    ) : (
                                      <span className="text-muted">Direct / Organic</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="col-12 col-lg-3 border-start-lg ps-lg-4 mt-3 mt-lg-0 d-flex flex-column justify-content-center">
                        <h6 className="detail-section-title mb-3 d-none d-lg-flex">Quick Actions</h6>
                        <div className="d-flex flex-column gap-2 quick-actions-col">
                          {user.status === 'pending' && (
                            <>
                              <button onClick={() => handleAction(user.id, 'approved')} className="btn btn-danger action-btn-primary w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2">
                                <CheckCircle size={18} /> Approve
                              </button>
                              <button onClick={() => handleAction(user.id, 'rejected')} className="btn btn-outline-danger action-btn-reject w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2">
                                <XCircle size={18} /> Reject
                              </button>
                            </>
                          )}
                          <button onClick={() => handleSendMessage(user)} className="btn btn-white action-btn-secondary w-100 py-2 rounded-3 text-dark border fw-medium d-flex align-items-center justify-content-center gap-2">
                            <Send size={16} /> Send Message
                          </button>
                          <button onClick={() => handleDownloadPDF(user)} className="btn btn-white action-btn-secondary w-100 py-2 rounded-3 text-dark border fw-medium d-flex align-items-center justify-content-center gap-2">
                            <Download size={16} /> Download Form
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Pagination Section */}
      {filteredUsers.length > 0 && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 gap-3 pagination-bar">
          <span className="text-muted small">
            Showing {indexOfFirstUser + 1} - {Math.min(indexOfLastUser, filteredUsers.length)} of {filteredUsers.length} requests
          </span>
          <div className="d-flex gap-2 flex-wrap justify-content-center">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
              disabled={currentPage === 1}
              className="btn btn-light border rounded-circle p-2 d-flex align-items-center justify-content-center page-btn"
              style={{ width: '36px', height: '36px' }}
            >
              <ChevronLeft size={18} />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentPage(i + 1)}
                className={`btn rounded-circle p-0 fw-semibold d-flex align-items-center justify-content-center page-btn ${currentPage === i + 1 ? 'btn-danger active-page' : 'btn-light border text-dark'}`}
                style={{ width: '36px', height: '36px', fontSize: '13px' }}
              >
                {i + 1}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
              disabled={currentPage === totalPages}
              className="btn btn-light border rounded-circle p-2 d-flex align-items-center justify-content-center page-btn"
              style={{ width: '36px', height: '36px' }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ✉️ Send Message Modal */}
      {msgModalOpen && msgTargetUser && createPortal(
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-4 animate-modal" style={{ maxWidth: '420px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Send Message</h5>
              <button onClick={() => setMsgModalOpen(false)} className="btn btn-light rounded-circle p-2"><X size={18} /></button>
            </div>
            <p className="text-muted small mb-3">To: <strong className="text-dark">{msgTargetUser.business?.fullName || msgTargetUser.email}</strong></p>
            <textarea 
              className="form-control custom-input mb-3" 
              rows="4" 
              placeholder="Type your message here..."
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
            ></textarea>
            <button onClick={submitMessage} disabled={!msgText} className="btn btn-danger w-100 py-2.5 rounded-3 fw-semibold">
              Send Email
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .membership-container,
        .membership-container * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }

        .membership-container {
          color: #0f172a;
          letter-spacing: -0.01em;
          width: 100%;
          max-width: 100%;
          overflow-x: clip;
        }

        .membership-hero-header {
          background: linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%);
          padding: 20px 24px;
          border-radius: 18px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 16px -4px rgba(15, 23, 42, 0.04);
        }

        .membership-hero-header h2 {
          font-size: 23px;
          letter-spacing: -0.025em;
        }

        .membership-search-box {
          width: 100%;
          max-width: 320px;
          flex-shrink: 0;
        }

        .request-row-main {
          padding: 18px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .request-row-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1 1 auto;
          min-width: 0;
        }

        .request-identity {
          flex: 1 1 auto;
          min-width: 0;
        }

        .request-name-line {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .applicant-name {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.4;
          letter-spacing: -0.015em;
          white-space: nowrap;
        }

        .applicant-business {
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          line-height: 1.4;
          margin-top: 2px;
        }

        .request-row-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .applied-date-col {
          line-height: 1.35;
          font-size: 12px;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }

        .detail-section-title {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .expanded-panel-bg {
          background-color: #f8fafc !important;
        }

        /* Tabs */
        .tab-pill {
          padding: 8px 16px;
          border-radius: 50px;
          font-weight: 600;
          font-size: 13px;
          border: 1px solid #e2e8f0;
          background: #fff;
          color: #64748b;
          transition: all 0.18s ease;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .tab-pill-active {
          background: #dc3545;
          color: #fff;
          border-color: #dc3545;
          box-shadow: 0 4px 12px rgba(220, 53, 69, 0.22);
        }
        .tab-pill-inactive:hover {
          background: #f8fafc;
          color: #0f172a;
          border-color: #cbd5e1;
        }

        /* Stats Pills */
        .stat-pill {
          padding: 7px 14px;
          border-radius: 50px;
          font-weight: 600;
          font-size: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid rgba(15, 23, 42, 0.06);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }

        /* Referral Pill */
        .referral-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 50px;
          font-size: 11.5px;
          background: #f5f3ff;
          color: #5b21b6;
          border: 1px solid #ddd6fe;
          max-width: 100%;
        }

        /* Request Card */
        .request-card {
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
          transition: all 0.2s ease;
          overflow: hidden;
        }
        .request-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.07);
        }
        .request-card.expanded {
          border-color: #fca5a5;
          box-shadow: 0 12px 26px -8px rgba(220, 53, 69, 0.08);
        }

        .view-details-btn {
          background: #ffffff;
          color: #334155;
          border: 1px solid #cbd5e1;
          font-size: 12px;
          white-space: nowrap;
          transition: all 0.18s ease;
        }
        .view-details-btn:hover {
          background: #0f172a;
          color: #ffffff;
          border-color: #0f172a;
        }

        /* Action Buttons Polish */
        .action-btn-primary {
          box-shadow: 0 4px 10px rgba(220, 53, 69, 0.18);
          transition: all 0.18s ease;
        }
        .action-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(220, 53, 69, 0.24);
        }
        .action-btn-secondary {
          background-color: #ffffff !important;
          transition: all 0.18s ease;
        }
        .action-btn-secondary:hover {
          background-color: #f1f5f9 !important;
          border-color: #cbd5e1 !important;
        }

        /* Expandable Section Animation */
        .expandable-section {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.4s ease-in-out;
        }
        .expandable-section.show {
          max-height: 1800px;
        }

        /* Avatars */
        .avatar-lg {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #fff1f2;
          border: 1px solid #fecdd3;
          color: #dc3545;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 16px;
          flex-shrink: 0;
        }
        .avatar-xl {
          width: 78px;
          height: 78px;
          border-radius: 50%;
          background: #fff;
          border: 3px solid #fecdd3;
          color: #dc3545;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 26px;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
        }

        /* Status Badges */
        .status-badge {
          padding: 5px 12px;
          border-radius: 50px;
          font-weight: 600;
          font-size: 11.5px;
          display: inline-flex;
          align-items: center;
          white-space: nowrap;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-rejected { background: #fee2e2; color: #991b1b; }

        /* Details List */
        .detail-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; }
        .details-list { display: flex; flex-direction: column; gap: 9px; }
        .detail-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 13px;
          line-height: 1.45;
          color: #475569;
        }
        .detail-item svg {
          color: #94a3b8;
          flex-shrink: 0;
          margin-top: 2px;
        }

        /* Search Box */
        .search-box { position: relative; }
        .search-box .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          z-index: 10;
        }
        .search-box input {
          padding: 10px 14px 10px 40px;
          border-radius: 11px;
          border: 1px solid #cbd5e1;
          box-shadow: none;
          font-size: 13px;
          background-color: #fff;
          transition: all 0.18s ease;
        }
        .search-box input:focus {
          border-color: #dc3545;
          box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1);
        }

        /* Pagination */
        .page-btn {
          font-variant-numeric: tabular-nums;
          transition: all 0.15s ease;
        }

        /* Modal */
        .modal-backdrop-custom {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100dvh;
          background-color: rgba(15,23,42,0.6);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 1rem;
          overflow-y: auto;
        }
        .modal-content-custom {
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
          width: 100%;
          max-height: 90dvh;
          overflow-y: auto;
          margin: auto;
        }
        .animate-modal { animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .custom-input {
          background-color: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          color: #0f172a !important;
          padding: 10px 14px !important;
          border-radius: 11px !important;
          font-size: 14px !important;
          box-shadow: none !important;
        }
        .custom-input:focus {
          background-color: #fff !important;
          border-color: #dc3545 !important;
        }

        /* Tablet & Mobile Responsive Adjustments */
        @media (max-width: 991px) {
          .border-end-lg {
            border-right: none !important;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 18px;
            margin-bottom: 4px;
          }
          .border-start-lg {
            border-left: none !important;
            border-top: 1px solid #e2e8f0;
            padding-top: 18px;
            margin-top: 4px;
          }
        }

        @media (max-width: 768px) {
          .membership-container { padding: 0; }
          .membership-hero-header { padding: 16px; border-radius: 16px; gap: 12px !important; }
          .membership-hero-header h2 { font-size: 20px; }
          .membership-stats-group { gap: 8px !important; }
          .stat-pill { font-size: 11px; padding: 6px 10px; }

          .membership-tabs-bar {
            flex-wrap: nowrap;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .membership-tabs-bar::-webkit-scrollbar { display: none; }
          .tab-pill { padding: 7px 13px; font-size: 12px; }

          .membership-search-box { max-width: 100%; }
          .search-box input { font-size: 14px; padding: 10px 14px 10px 38px; }

          .request-card { border-radius: 16px !important; }
          .request-row-main {
            flex-direction: column;
            align-items: stretch;
            padding: 15px 16px;
            gap: 12px;
          }
          .request-row-left { width: 100%; gap: 12px; }
          .avatar-lg { width: 40px; height: 40px; border-radius: 11px; font-size: 15px; }
          .applicant-name { white-space: normal; font-size: 14.5px; }
          .applicant-business { font-size: 12.5px; }

          .request-row-right {
            width: 100%;
            justify-content: space-between;
            padding-top: 11px;
            border-top: 1px dashed #e2e8f0;
            gap: 8px;
          }
          .status-badge { padding: 5px 10px; font-size: 11px; }
          .view-details-btn { padding: 6px 13px !important; font-size: 11.5px; }

          .avatar-xl { width: 66px; height: 66px; font-size: 22px; margin-bottom: 10px !important; }
          .detail-item { font-size: 12.5px; }
          .quick-actions-col { gap: 8px !important; }
          .quick-actions-col .btn { width: 100% !important; padding-top: 9px !important; padding-bottom: 9px !important; font-size: 13px; }

          .pagination-bar { text-align: center; gap: 10px !important; }
        }
      `}</style>
    </div>
  );
};

export default MembershipRequests;