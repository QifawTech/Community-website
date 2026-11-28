import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Layers, Search, Plus, Edit, Trash2, X, Eye, LayoutList, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

const BusinessCategories = () => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', description: '', icon: '', status: 'active'
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Oru page la 5 categories

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/categories`);
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenModal = (mode, category = null) => {
    setModalMode(mode);
    setSelectedCategory(category);
    if (category) {
      setFormData({ name: category.name, description: category.description || '', icon: category.icon || '', status: category.status });
    } else {
      setFormData({ name: '', description: '', icon: '', status: 'active' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = `${API_BASE_URL}/api/admin/categories`;
    const method = modalMode === 'add' ? 'POST' : 'PUT';
    const payload = modalMode === 'add' ? formData : { ...formData, id: selectedCategory.id };

    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setMessage(`Category ${modalMode === 'add' ? 'Added' : 'Updated'} Successfully!`);
      setIsModalOpen(false);
      fetchCategories();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        await fetch(`${API_BASE_URL}/api/admin/categories/${id}`, { method: 'DELETE' });
        setMessage('Category Deleted!');
        fetchCategories();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  // Stats
  const total = categories.length;
  const active = categories.filter(c => c.status === 'active').length;
  const inactive = categories.filter(c => c.status === 'inactive').length;

  return (
    <div className="animate-fade-in pb-5 business-container">
      {message && <div className="alert alert-success border-0 shadow-sm rounded-3 mb-4 animate-slide-down">{message}</div>}

      {/* Header */}
      <div className="cat-header-card d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 animate-slide-up">
        <div className="cat-header-brand" style={{ minWidth: 0 }}>
          <div className="cat-header-icon flex-shrink-0"><Layers size={21} /></div>
          <div className="cat-header-text">
            <h2 className="fw-bold mb-1 text-dark cat-title text-truncate">Business Categories</h2>
            <p className="text-muted small mb-0">Manage categories for business registration</p>
          </div>
        </div>
        <button type="button" onClick={() => handleOpenModal('add')} className="btn btn-danger fw-semibold rounded-3 px-4 py-2.5 d-flex align-items-center justify-content-center gap-2 btn-animate cat-add-btn">
          <Plus size={18} /> <span>Add Category</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="row g-3 mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="col-6 col-md-4">
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-pill-icon bg-primary bg-opacity-10 text-primary rounded-3 flex-shrink-0"><LayoutList size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <h3 className="fw-bold mb-0 stat-num">{total}</h3>
              <span className="text-muted stat-caption d-block text-truncate">Total Categories</span>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-4">
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-pill-icon bg-success bg-opacity-10 text-success rounded-3 flex-shrink-0"><Eye size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <h3 className="fw-bold mb-0 stat-num">{active}</h3>
              <span className="text-muted stat-caption d-block text-truncate">Active</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center gap-3 h-100 hover-lift">
            <div className="stat-pill-icon bg-warning bg-opacity-10 text-warning rounded-3 flex-shrink-0"><X size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <h3 className="fw-bold mb-0 stat-num">{inactive}</h3>
              <span className="text-muted stat-caption d-block text-truncate">Inactive</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="cat-toolbar-card bg-white rounded-4 shadow-sm border p-3 mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-6">
            <div className="input-group-custom bg-light rounded-3 border">
              <Search size={17} className="text-muted ms-3 flex-shrink-0" />
              <input
                type="text"
                className="form-control border-0 bg-transparent shadow-none ps-2"
                placeholder="Search by category name..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white d-none d-md-block animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="table-responsive custom-scrollbar">
          <table className="table table-hover align-middle mb-0 custom-table">
            <thead>
              <tr>
                <th className="py-3 px-4 fw-semibold">#</th>
                <th className="py-3 fw-semibold">Category Name</th>
                <th className="py-3 fw-semibold">Description</th>
                <th className="py-3 fw-semibold">Created Date</th>
                <th className="py-3 fw-semibold">Status</th>
                <th className="py-3 px-4 fw-semibold text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-muted">No categories found.</td></tr>
              ) : (
                currentItems.map((c, index) => (
                  <tr key={c.id} className="animate-row">
                    <td className="py-3 px-4 text-muted fw-medium">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar-circle bg-danger bg-opacity-10 text-danger hover-scale">{c.name?.charAt(0)}</div>
                        <div className="fw-bold text-dark">{c.name}</div>
                      </div>
                    </td>
                    <td className="py-3 small text-muted">{c.description || 'N/A'}</td>
                    <td className="py-3 small text-secondary">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      <span className={`status-badge ${c.status === 'active' ? 'status-approved' : 'status-rejected'}`}>
                        <span className={`dot ${c.status === 'active' ? 'bg-success' : 'bg-danger'}`}></span>
                        {c.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="d-inline-flex align-items-center gap-2">
                        <button type="button" onClick={() => handleOpenModal('edit', c)} className="btn btn-sm btn-light border rounded-circle action-btn"><Edit size={14} /></button>
                        <button type="button" onClick={() => handleDelete(c.id)} className="btn btn-sm btn-light border rounded-circle text-danger action-btn"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="d-md-none d-flex flex-column gap-3.5 animate-slide-up" style={{ animationDelay: '0.3s' }}>
        {currentItems.length === 0 ? (
          <div className="bg-white p-4 rounded-4 shadow-sm border text-center text-muted small">
            No categories found.
          </div>
        ) : (
          currentItems.map(c => (
            <div key={c.id} className="cat-mobile-card bg-white rounded-4 shadow-sm border hover-lift animate-row">
              <div className="d-flex justify-content-between align-items-start gap-2.5 pb-2.5 border-bottom">
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                  <div className="avatar-circle bg-danger bg-opacity-10 text-danger">{c.name?.charAt(0)}</div>
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-bold text-dark text-truncate" style={{ fontSize: '15.5px', lineHeight: 1.3 }}>{c.name}</div>
                    <div className="text-muted mt-0.5" style={{ fontSize: '12px' }}>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}</div>
                  </div>
                </div>
                <span className={`status-badge ${c.status === 'active' ? 'status-approved' : 'status-rejected'} flex-shrink-0`}>
                  <span className={`dot ${c.status === 'active' ? 'bg-success' : 'bg-danger'}`}></span>
                  {c.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="cat-mobile-desc my-3">
                {c.description || 'No description'}
              </p>

              <div className="cat-mobile-actions">
                <button type="button" onClick={() => handleOpenModal('edit', c)} className="btn btn-sm btn-light border py-2 fw-semibold rounded-3 cat-action-btn" style={{ fontSize: '12.5px' }}>
                  <Edit size={14} />
                  <span>Edit</span>
                </button>
                <button type="button" onClick={() => handleDelete(c.id)} className="btn btn-sm btn-outline-danger py-2 fw-semibold rounded-3 cat-action-btn" style={{ fontSize: '12.5px' }}>
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {filteredCategories.length > 0 && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 gap-3 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <span className="text-muted small">
            Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredCategories.length)} of {filteredCategories.length} categories
          </span>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="btn btn-light border rounded-circle p-2 page-btn">
              <ChevronLeft size={18} />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button type="button" key={i} onClick={() => setCurrentPage(i + 1)} className={`btn rounded-circle p-2 page-btn ${currentPage === i + 1 ? 'btn-danger' : 'btn-light border text-dark'}`} style={{ width: '36px', height: '36px' }}>
                {i + 1}
              </button>
            ))}
            <button type="button" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="btn btn-light border rounded-circle p-2 page-btn">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* --- ADD / EDIT MODAL --- */}
      {isModalOpen && createPortal(
        <div className="modal-backdrop-custom" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content-custom p-4 animate-modal" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="fw-bold mb-0">{modalMode === 'add' ? 'Add New Category' : 'Edit Category'}</h5>
              <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Category Name</label>
                <input type="text" className="form-control custom-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Information Technology" />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Description</label>
                <textarea className="form-control custom-input" rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Brief description about this category..."></textarea>
              </div>
              <div className="mb-4">
                <label className="form-label small fw-semibold">Status</label>
                <select className="form-select custom-input" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
              <div className="d-flex justify-content-end gap-2">
                 <button type="button" className="btn btn-light border px-4 py-2 rounded-3 fw-semibold" onClick={() => setIsModalOpen(false)}>Cancel</button>
                 <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold btn-animate">{modalMode === 'add' ? 'Add Category' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        .business-container { font-family: 'Inter', sans-serif; color: #0f172a; }

        .cat-header-card {
          background: #ffffff;
          padding: 20px 24px;
          border-radius: 18px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }

        .cat-header-brand {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .cat-header-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: rgba(220, 53, 69, 0.1);
          color: #dc3545;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .cat-header-text {
          min-width: 0;
          flex: 1;
        }

        .cat-title {
          font-size: 22px;
          line-height: 1.25;
          letter-spacing: -0.015em;
        }

        .cat-add-btn {
          white-space: nowrap;
        }

        .cat-toolbar-card {
          border-color: #e2e8f0 !important;
        }

        .stat-card-mini {
          padding: 16px 18px;
          border-color: #e2e8f0 !important;
        }

        .stat-pill-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-num {
          font-size: 20px;
          font-variant-numeric: tabular-nums;
        }

        .stat-caption {
          font-size: 12.5px;
        }

        .cat-mobile-card {
          padding: 16px;
          border-color: #e2e8f0 !important;
        }

        .cat-mobile-desc {
          font-size: 13px;
          line-height: 1.5;
          color: #64748b;
          word-break: break-word;
        }

        .cat-mobile-actions {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .cat-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
        }
        
        /* Table Styles */
        .custom-table th { background-color: #12161a; color: #fff; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
        .custom-table tbody tr { transition: background-color 0.2s ease; border-bottom: 1px solid #f1f5f9; }
        .custom-table tbody tr:hover { background-color: #f8fafc; }
        
        .avatar-circle { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14.5px; flex-shrink: 0; transition: transform 0.2s ease; }
        .hover-scale:hover { transform: scale(1.06); }
        
        .status-badge { padding: 5px 11px; border-radius: 50px; font-weight: 600; font-size: 11.5px; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .dot { width: 6.5px; height: 6.5px; border-radius: 50%; display: inline-block; }
        
        .input-group-custom { display: flex; align-items: center; padding: 2px; }
        .input-group-custom input { font-size: 13.5px; }
        
        .custom-input { background-color: #f8fafc !important; border: 1px solid #cbd5e1 !important; padding: 10px 14px !important; border-radius: 10px !important; font-size: 13.5px !important; transition: all 0.2s; }
        .custom-input:focus { background-color: #fff !important; border-color: #dc3545 !important; box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1) !important; }
        
        /* Modal Styles */
        .modal-backdrop-custom {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100dvh;
          background-color: rgba(15, 23, 42, 0.58);
          backdrop-filter: blur(2px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 1rem;
          overflow-y: auto;
          box-sizing: border-box;
        }
        .modal-content-custom {
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
          width: 100%;
          max-height: 90dvh;
          overflow-y: auto;
          margin: auto;
          box-sizing: border-box;
        }
        .animate-modal { animation: scaleUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }

        /* Animations */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
        
        @keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-down { animation: slideDown 0.4s ease-out forwards; }

        @keyframes rowFadeIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .animate-row { animation: rowFadeIn 0.4s ease-out forwards; }

        /* Hover & Click Effects */
        .hover-lift { transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06) !important; }

        .action-btn { transition: all 0.2s; }
        .action-btn:hover { background-color: #dc3545 !important; color: #fff !important; border-color: #dc3545 !important; }

        .page-btn { transition: all 0.2s; }
        .page-btn:hover:not(:disabled) { background-color: #dc3545; color: #fff; border-color: #dc3545; }
        
        .btn-animate { transition: all 0.2s; }
        .btn-animate:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(220,53,69,0.3); }
        .close-btn:hover { background-color: #dc3545 !important; color: #fff !important; transform: rotate(90deg); }
        
        @media (max-width: 768px) {
          .cat-header-card {
            padding: 15px 14px;
            border-radius: 15px;
          }
          .cat-header-brand {
            gap: 12px;
          }
          .cat-title {
            font-size: 19px;
          }
          .stat-card-mini {
            padding: 13px 14px !important;
            gap: 11px !important;
            border-radius: 15px !important;
          }
          .stat-pill-icon {
            width: 36px;
            height: 36px;
            border-radius: 10px !important;
          }
          .stat-num {
            font-size: 18px;
          }
          .stat-caption {
            font-size: 11.5px;
          }
          .cat-mobile-card {
            padding: 16px 14px;
            border-radius: 15px !important;
          }
          .modal-backdrop-custom { padding: 12px; align-items: center; }
          .modal-content-custom { padding: 18px !important; border-radius: 16px; max-height: 92dvh; }
        }
      `}</style>
    </div>
  );
};

export default BusinessCategories;