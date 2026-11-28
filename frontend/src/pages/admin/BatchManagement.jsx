import React, { useState, useEffect } from 'react';
import { 
  Layers, Users, CheckCircle, Clock, Plus, Search, Eye, 
  X, ChevronLeft, ChevronRight, Briefcase 
} from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';

const BatchManagement = () => {
  const [batches, setBatches] = useState([]);
  const [stats, setStats] = useState({});
  const [unassignedMembers, setUnassignedMembers] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [message, setMessage] = useState('');
  
  // Form State
  const [batchName, setBatchName] = useState('');
  const [maxMembers, setMaxMembers] = useState(10);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const batchesPerPage = 5;

  const fetchData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/batches`);
      const data = await res.json();
      setBatches(data.batches || []);
      setStats(data.stats || {});
      if (data.batches && data.batches.length > 0) setSelectedBatch(data.batches[0]);

      const resUnassigned = await fetch(`${API_BASE_URL}/api/admin/batches/unassigned`);
      const dataUnassigned = await resUnassigned.json();
      setUnassignedMembers(Array.isArray(dataUnassigned) ? dataUnassigned : []);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE_URL}/api/admin/batches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: batchName, maxMembers })
      });
      setMessage('Batch created successfully!');
      setBatchName('');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) { console.error(error); }
  };

  // Pagination Logic
  const indexOfLastBatch = currentPage * batchesPerPage;
  const indexOfFirstBatch = indexOfLastBatch - batchesPerPage;
  const currentBatches = batches.slice(indexOfFirstBatch, indexOfLastBatch);
  const totalPages = Math.ceil(batches.length / batchesPerPage);

  return (
    <div className="animate-fade-in pb-5 membership-container batch-mgmt-wrapper">
      {message && (
        <div className="alert alert-success border-0 shadow-sm rounded-3 mb-3 animate-fade-in fw-medium" style={{ fontSize: '13px' }}>
          {message}
        </div>
      )}

      {/* Header */}
      <div className="batch-hero-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 gap-3">
        <div>
          <h3 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2 batch-page-title">
            <span className="batch-header-icon">
              <Layers size={19} />
            </span>
            Batch Management
          </h3>
          <p className="text-muted mb-0 batch-page-subtitle">Organize members into smart batches.</p>
        </div>
      </div>

      {/* Stats Cards (Mobile: 2x2 Grid) */}
      <div className="row g-2 g-md-3 mb-3">
        {[
          { title: 'Total Batches', val: stats.totalBatches || 0, icon: <Layers size={18}/>, color: 'primary' },
          { title: 'Members Assigned', val: `${stats.assignedMembers || 0} / ${stats.totalMembers || 0}`, icon: <Users size={18}/>, color: 'success' },
          { title: 'Categories', val: stats.availableCategories || 0, icon: <Briefcase size={18}/>, color: 'info' },
          { title: 'Unassigned', val: stats.unassignedMembers || 0, icon: <Clock size={18}/>, color: 'warning' }
        ].map((stat, i) => (
          <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }} key={i}>
            <div className="stat-card-mini bg-white p-3 rounded-4 border d-flex flex-column flex-md-row align-items-start align-items-md-center gap-2 gap-md-3 h-100">
              <div className={`bg-${stat.color} bg-opacity-10 text-${stat.color} p-2 rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0`}>
                {stat.icon}
              </div>
              <div className="min-w-0">
                <h4 className="fw-bold mb-0 text-dark stat-value">{stat.val}</h4>
                <span className="text-muted stat-label d-block">{stat.title}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 align-items-start">
        {/* Left Side: Create & List */}
        <div className="col-12 col-lg-8">
          
          {/* Create Batch Form */}
          <div className="card batch-surface-card border-0 rounded-4 mb-3 bg-white p-3 p-md-4 animate-slide-up">
            <h6 className="fw-bold mb-3 text-danger d-flex align-items-center gap-2 batch-section-heading">
              <Plus size={16}/> Create New Batch
            </h6>
            <form onSubmit={handleCreateBatch} className="row g-2 g-md-3 align-items-end">
              <div className="col-12 col-md-5">
                <label className="form-label fw-semibold mb-1 batch-field-label">Batch Name *</label>
                <input
                  type="text"
                  className="form-control custom-input"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  required
                  placeholder="e.g. Batch 1"
                />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label fw-semibold mb-1 batch-field-label">Max Members *</label>
                <select
                  className="form-select custom-input"
                  value={maxMembers}
                  onChange={(e) => setMaxMembers(e.target.value)}
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="15">15</option>
                </select>
              </div>
              <div className="col-12 col-md-4">
                <button type="submit" className="btn btn-danger batch-create-btn w-100 fw-semibold rounded-3">
                  Create Batch
                </button>
              </div>
            </form>
          </div>

          {/* Batch List */}
          <div className="card batch-surface-card border-0 rounded-4 bg-white p-3 p-md-4 animate-slide-up">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-stretch align-items-md-center mb-3 gap-2">
              <h6 className="fw-bold mb-0 text-dark batch-section-heading">Batch List</h6>
              <div className="input-group-custom batch-search-wrap rounded-3 border">
                <Search size={14} className="text-muted ms-3 flex-shrink-0" />
                <input
                  type="text"
                  className="form-control border-0 bg-transparent shadow-none ps-2"
                  placeholder="Search batch..."
                />
              </div>
            </div>
            
            <div className="d-flex flex-column gap-2">
              {currentBatches.map((batch) => (
                <div 
                  key={batch.id} 
                  className={`batch-list-item p-3 rounded-3 border d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 cursor-pointer transition-all ${
                    selectedBatch?.id === batch.id ? 'batch-item-selected' : 'hover-bg-light'
                  }`} 
                  onClick={() => setSelectedBatch(batch)}
                >
                  <div className="min-w-0">
                    <h6 className="fw-bold text-dark mb-1 batch-item-title">{batch.name}</h6>
                    <div className="d-flex flex-wrap align-items-center gap-2 text-muted batch-item-meta">
                      <span>{batch.members.length} / {batch.maxMembers} Members</span>
                      <span>•</span>
                      <span>{new Set(batch.members.map(m => m.business?.categoryName)).size} Categories</span>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2 w-100 w-sm-auto pt-2 pt-sm-0 border-top border-sm-0 batch-item-actions">
                    <span className={`badge batch-status-pill ${batch.status === 'Full' ? 'bg-danger text-danger' : 'bg-success text-success'} bg-opacity-10 rounded-pill`}>
                      {batch.status}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-light border rounded-circle d-inline-flex align-items-center justify-content-center batch-eye-btn"
                      aria-label={`View ${batch.name}`}
                    >
                      <Eye size={14}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {batches.length > batchesPerPage && (
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mt-3 pt-2 gap-2 batch-pagination">
                <span className="text-muted batch-page-info">
                  Showing {indexOfFirstBatch + 1} - {Math.min(indexOfLastBatch, batches.length)} of {batches.length}
                </span>
                <div className="d-flex gap-1 align-items-center flex-wrap justify-content-center">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="btn btn-light border rounded-circle d-inline-flex align-items-center justify-content-center p-0"
                    style={{ width: '30px', height: '30px' }}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`btn rounded-circle p-0 fw-semibold d-inline-flex align-items-center justify-content-center ${currentPage === i + 1 ? 'btn-danger' : 'btn-light border text-dark'}`}
                      style={{ width: '30px', height: '30px', fontSize: '12px' }}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="btn btn-light border rounded-circle d-inline-flex align-items-center justify-content-center p-0"
                    style={{ width: '30px', height: '30px' }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Batch Details */}
        <div className="col-12 col-lg-4">
          {selectedBatch && (
            <div className="card batch-surface-card border-0 rounded-4 bg-white overflow-hidden sticky-top animate-slide-left" style={{ top: '20px' }}>
              <div className="batch-detail-header text-white p-3 d-flex justify-content-between align-items-center gap-2">
                <h6 className="fw-bold mb-0 text-truncate" style={{ fontSize: '14px' }}>{selectedBatch.name} - Details</h6>
                <span className="badge bg-success rounded-pill px-2 py-1 flex-shrink-0" style={{ fontSize: '10px' }}>{selectedBatch.status}</span>
              </div>
              <div className="p-3">
                <div className="row g-2 mb-3 text-center">
                  <div className="col-4">
                    <div className="batch-mini-metric p-2 rounded-3">
                      <h5 className="fw-bold mb-0 text-danger" style={{ fontSize: '16px' }}>{selectedBatch.members.length}</h5>
                      <small className="text-muted" style={{ fontSize: '10px', fontWeight: 500 }}>Members</small>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="batch-mini-metric p-2 rounded-3">
                      <h5 className="fw-bold mb-0 text-danger" style={{ fontSize: '16px' }}>{new Set(selectedBatch.members.map(m => m.business?.categoryName)).size}</h5>
                      <small className="text-muted" style={{ fontSize: '10px', fontWeight: 500 }}>Categories</small>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="batch-mini-metric p-2 rounded-3">
                      <h5 className="fw-bold mb-0 text-danger" style={{ fontSize: '16px' }}>0</h5>
                      <small className="text-muted" style={{ fontSize: '10px', fontWeight: 500 }}>Pending</small>
                    </div>
                  </div>
                </div>

                <h6 className="fw-bold text-muted mb-2 batch-roster-heading">
                  MEMBERS IN {selectedBatch.name.toUpperCase()}
                </h6>
                <div className="d-flex flex-column gap-2 batch-member-list">
                  {selectedBatch.members.map(m => (
                    <div key={m.id} className="batch-member-row d-flex align-items-center justify-content-between gap-2 p-2 border rounded-3 hover-bg-light transition-all">
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0 overflow-hidden" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                          {getMediaUrl(m.profileImage) ? (
                            <img src={getMediaUrl(m.profileImage)} alt={m.business?.fullName || m.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            m.business?.businessName?.charAt(0) || m.fullName?.charAt(0) || 'M'
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="fw-bold text-dark text-truncate" style={{ fontSize: '12.5px' }}>{m.business?.fullName || m.username}</div>
                          <div className="text-muted text-truncate" style={{ fontSize: '11px' }}>{m.business?.businessName}</div>
                        </div>
                      </div>
                      <span className="badge bg-light text-dark border px-2 py-1 flex-shrink-0" style={{ fontSize: '10px', fontWeight: 600 }}>
                        {m.business?.categoryName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .batch-mgmt-wrapper,
        .batch-mgmt-wrapper * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }

        .batch-mgmt-wrapper {
          color: #0f172a;
          letter-spacing: -0.01em;
          width: 100%;
          max-width: 100%;
          overflow-x: clip;
        }

        .batch-hero-header {
          background: linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%);
          padding: 18px 22px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }

        .batch-page-title {
          font-size: 21px;
          letter-spacing: -0.02em;
        }

        .batch-header-icon {
          background: rgba(220, 53, 69, 0.1);
          color: #dc3545;
          padding: 8px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .batch-page-subtitle {
          font-size: 13px;
        }

        .stat-card-mini {
          border-color: #e2e8f0 !important;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03) !important;
          transition: all 0.2s ease;
        }

        .stat-card-mini:hover {
          border-color: #cbd5e1 !important;
          box-shadow: 0 6px 16px -4px rgba(15, 23, 42, 0.06) !important;
        }

        .stat-value {
          font-size: 17px;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
        }

        .stat-label {
          font-size: 11.5px;
          font-weight: 500;
          line-height: 1.25;
        }

        .batch-surface-card {
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 2px 12px rgba(15, 23, 42, 0.03) !important;
        }

        .batch-section-heading {
          font-size: 14px;
          letter-spacing: -0.01em;
        }

        .batch-field-label {
          font-size: 11.5px;
          color: #334155;
        }

        .batch-create-btn {
          font-size: 13px;
          padding: 8px 14px;
          box-shadow: 0 4px 10px rgba(220, 53, 69, 0.16);
        }

        .batch-search-wrap {
          background-color: #f8fafc;
          border-color: #cbd5e1 !important;
          width: 100%;
          max-width: 240px;
        }

        .batch-list-item {
          border-color: #e2e8f0 !important;
          background-color: #ffffff;
        }

        .batch-item-selected {
          background-color: #fffafa !important;
          border-color: #dc3545 !important;
          box-shadow: 0 4px 12px rgba(220, 53, 69, 0.08);
        }

        .batch-item-title {
          font-size: 13.5px;
        }

        .batch-item-meta {
          font-size: 11.5px;
          font-variant-numeric: tabular-nums;
        }

        .batch-status-pill {
          font-size: 10.5px;
          font-weight: 600;
          padding: 4px 10px;
        }

        .batch-eye-btn {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
        }

        .batch-page-info {
          font-size: 11.5px;
          font-variant-numeric: tabular-nums;
        }

        .batch-detail-header {
          background: #0f172a;
        }

        .batch-mini-metric {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          font-variant-numeric: tabular-nums;
        }

        .batch-roster-heading {
          font-size: 10.5px;
          letter-spacing: 0.05em;
        }

        .batch-member-list {
          max-height: 320px;
          overflow-y: auto;
        }

        .batch-member-row {
          border-color: #f1f5f9 !important;
          background-color: #ffffff;
        }

        .cursor-pointer { cursor: pointer; }
        .hover-bg-light:hover { background-color: #f8fafc !important; }
        .transition-all { transition: all 0.2s ease-in-out; }
        
        .custom-input {
          background-color: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 9px !important;
          font-size: 13px !important;
          padding: 8px 11px !important;
          color: #0f172a !important;
        }
        .custom-input:focus {
          background-color: #fff !important;
          border-color: #dc3545 !important;
          box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1) !important;
        }
        .input-group-custom { display: flex; align-items: center; }

        /* Animations */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
        
        @keyframes slideLeft { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-slide-left { animation: slideLeft 0.5s ease-out forwards; }

        /* Mobile Adjustments */
        @media (max-width: 768px) {
          .batch-hero-header { padding: 14px 16px; border-radius: 14px; }
          .batch-page-title { font-size: 19px; }
          .stat-card-mini { flex-direction: column !important; align-items: flex-start !important; padding: 12px !important; }
          .stat-value { font-size: 15.5px; }
          .batch-search-wrap { max-width: 100%; }
          .batch-list-item { padding: 12px 14px !important; }
          .batch-item-actions { padding-top: 8px !important; border-top: 1px dashed #e2e8f0 !important; }
          .sticky-top { position: relative !important; top: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default BatchManagement;