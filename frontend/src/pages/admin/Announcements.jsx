import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Megaphone, CheckCircle, FileEdit, Clock, Plus, Search, 
  MoreVertical, Eye, Edit, Trash2, X, Paperclip, ChevronLeft, ChevronRight, Users
} from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import axios from 'axios';
import { API_BASE_URL } from '../../config/api'; // 🌟 Axios import panniyachu

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');
  
  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedAnn, setSelectedAnn] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  
  // Dropdown Position State
  const [actionMenuOpen, setActionMenuOpen] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const dropdownRef = useRef(null);

  // 🌟 File Upload State
  const [file, setFile] = useState(null);

  const [formData, setFormData] = useState({
    id: null, title: '', type: 'General Update', message: '', targetMembers: 'All', 
    priority: 'Normal', attachmentUrl: '', 
    publishDate: '', publishTime: '', 
    status: 'Draft', selectedUserIds: []
  });

  const fetchData = async () => {
    try {
      const resAnn = await fetch(`${API_BASE_URL}/api/admin/announcements`);
      const dataAnn = await resAnn.json();
      setAnnouncements(Array.isArray(dataAnn) ? dataAnn : []);

      const resMem = await fetch(`${API_BASE_URL}/api/admin/members`);
      const dataMem = await resMem.json();
      setMembers(Array.isArray(dataMem) ? dataMem : []);
    } catch (error) { 
      setAnnouncements([]); 
      setMembers([]);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActionMenuOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getCurrentDateTime = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const time = `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    return { date, time };
  };

  const handleOpenForm = (mode, ann = null) => {
    setFormMode(mode);
    setFile(null); // Reset file state
    const { date, time } = getCurrentDateTime();

    if (ann) {
      const [pDate, pTime] = ann.publishDate ? ann.publishDate.split('T') : ['', ''];
      setFormData({ 
        ...ann, 
        publishDate: pDate, 
        publishTime: pTime, 
        selectedUserIds: ann.selectedUserIds || [] 
      });
    } else {
      setFormData({ 
        id: null, title: '', type: 'General Update', message: '', targetMembers: 'All', 
        priority: 'Normal', attachmentUrl: '', 
        publishDate: date, 
        publishTime: time, 
        status: 'Draft', selectedUserIds: [] 
      });
    }
    setIsFormModalOpen(true);
    setActionMenuOpen(null);
  };

  const handleSubmit = async (statusAction) => {
    if (!formData.message || formData.message === '<p><br></p>') {
      alert("Message cannot be empty!");
      return;
    }

    let finalPublishTime = formData.publishTime;
    if (formData.publishTime && formData.publishTime.includes(' ')) {
       const [time, modifier] = formData.publishTime.split(' ');
       let [hours, minutes] = time.split(':');
       if (hours === '12') hours = '00';
       if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
       finalPublishTime = `${hours}:${minutes}`;
    }

    const combinedPublishDate = formData.publishDate && finalPublishTime 
      ? `${formData.publishDate}T${finalPublishTime}` 
      : '';

    // 🌟 Ippo namma FormData use pandrom
    const data = new FormData();
    data.append('title', formData.title);
    data.append('type', formData.type);
    data.append('message', formData.message);
    data.append('targetMembers', formData.targetMembers);
    data.append('priority', formData.priority);
    data.append('publishDate', combinedPublishDate);
    data.append('status', statusAction);
    
    // Batch/Selected users
    if (formData.selectedUserIds && formData.selectedUserIds.length > 0) {
      data.append('selectedUserIds', JSON.stringify(formData.selectedUserIds));
    }

    // File attach pannirundha adha add pandrom
    if (file) {
      data.append('attachment', file); // 'attachment' nu peru backend-ku match aaganum
    }
    
    const url = formMode === 'create' 
      ? `${API_BASE_URL}/api/admin/announcements`
      : `${API_BASE_URL}/api/admin/announcements/${formData.id}`; // Put route unga backend la check pannikonga
      
    const method = formMode === 'create' ? 'POST' : 'PUT';

    try {
      const token = localStorage.getItem("token"); // Admin token
      await axios({
        method,
        url,
        data,
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      
      setMessage(`Announcement ${statusAction === 'Draft' ? 'Saved as Draft' : 'Published/Scheduled'}!`);
      setIsFormModalOpen(false);
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) { 
      console.error(error); 
      alert("Failed to save announcement.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      await fetch(`${API_BASE_URL}/api/admin/announcements/${id}`, { method: 'DELETE' });
      setMessage('Announcement Deleted!'); fetchData(); setTimeout(() => setMessage(''), 3000);
    }
  };

  // 🌟 File Upload Fix (Ippo Base64 illa, direct file ah anuppuvom)
  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Preview ku mattum filename ah set pandrom
      setFormData({ ...formData, attachmentUrl: selectedFile.name });
    }
  };

  const handleUserSelect = (userId) => {
    const selected = formData.selectedUserIds.includes(userId)
      ? formData.selectedUserIds.filter(id => id !== userId)
      : [...formData.selectedUserIds, userId];
    setFormData({ ...formData, selectedUserIds: selected });
  };

  const handleBatchSelect = (batchName, batchMembers) => {
    const batchUserIds = batchMembers.map(m => m.id);
    const allSelected = batchUserIds.every(id => formData.selectedUserIds.includes(id));

    let newSelectedIds;
    if (allSelected) {
      newSelectedIds = formData.selectedUserIds.filter(id => !batchUserIds.includes(id));
    } else {
      newSelectedIds = [...new Set([...formData.selectedUserIds, ...batchUserIds])];
    }

    setFormData({ 
      ...formData, 
      selectedUserIds: newSelectedIds,
      targetMembers: batchName 
    });
  };

  const groupedMembers = members.reduce((acc, member) => {
    const batchName = member.batch?.name || "No Batch Assigned";
    if (!acc[batchName]) {
      acc[batchName] = [];
    }
    acc[batchName].push(member);
    return acc;
  }, {});

  const safeAnns = Array.isArray(announcements) ? announcements : [];
  const total = safeAnns.length;
  const published = safeAnns.filter(a => a.status === 'Published').length;
  const drafts = safeAnns.filter(a => a.status === 'Draft').length;
  const scheduled = safeAnns.filter(a => a.status === 'Scheduled').length;

  const filteredAnns = safeAnns.filter(a => {
    const matchesTab = activeTab === 'All' || a.status === activeTab;
    const matchesSearch = (a.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAnns.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAnns.length / itemsPerPage);

  const handleOpenMenu = (e, ann) => {
    e.stopPropagation();
    if (actionMenuOpen === ann.id) {
      setActionMenuOpen(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const isNearBottom = rect.bottom > window.innerHeight - 150;
    const topPos = isNearBottom ? rect.top - 120 : rect.bottom + 5;

    setMenuPosition({
      top: topPos,
      left: rect.right - 180
    });
    setActionMenuOpen(ann.id);
  };

  return (
    <div className="animate-fade-in pb-5 membership-container ann-wrapper">
      {message && <div className="alert alert-success border-0 shadow-sm rounded-3 mb-4 animate-slide-down">{message}</div>}

      {/* Header & Stats */}
      <div className="ann-header-card d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 animate-slide-up">
        <div className="ann-header-brand" style={{ minWidth: 0 }}>
          <div className="ann-header-icon flex-shrink-0"><Megaphone size={21} /></div>
          <div style={{ minWidth: 0 }}>
            <h2 className="ann-page-title mb-1 text-dark">Announcements</h2>
            <p className="text-muted small mb-0">Send important updates to business members.</p>
          </div>
        </div>
        <button onClick={() => handleOpenForm('create')} className="btn btn-danger fw-semibold rounded-3 px-4 py-2 d-flex align-items-center justify-content-center gap-2 btn-animate">
          <Plus size={18} /> Create Announcement
        </button>
      </div>

      <div className="row g-2 g-md-3 mb-4">
        {[
          { label: 'Total', val: total, icon: <Megaphone size={18}/>, color: 'danger' },
          { label: 'Published', val: published, icon: <CheckCircle size={18}/>, color: 'success' },
          { label: 'Drafts', val: drafts, icon: <FileEdit size={18}/>, color: 'primary' },
          { label: 'Scheduled', val: scheduled, icon: <Clock size={18}/>, color: 'warning' }
        ].map((stat, i) => (
          <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }} key={i}>
            <div className="ann-stat-card bg-white rounded-4 shadow-sm border d-flex align-items-center h-100 hover-lift">
              <div className={`ann-stat-icon bg-${stat.color} bg-opacity-10 text-${stat.color} rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0`}>{stat.icon}</div>
              <div style={{ minWidth: 0 }}><h3 className="ann-stat-num mb-0">{stat.val}</h3><span className="text-muted ann-stat-label d-block">{stat.label}</span></div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="row g-2 mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="col-12 col-lg-3">
          <div className="input-group-custom bg-white rounded-3 border shadow-sm">
            <Search size={18} className="text-muted ms-3 flex-shrink-0" />
            <input type="text" className="form-control border-0 shadow-none ps-2 bg-transparent" placeholder="Search..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} />
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <select className="form-select border shadow-sm rounded-3 custom-input" onChange={(e) => { setActiveTab(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Announcements</option>
            <option value="Published">Published</option>
            <option value="Draft">Drafts</option>
            <option value="Scheduled">Scheduled</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white d-none d-md-block animate-slide-up" style={{ animationDelay: '0.25s' }}>
        <div className="table-responsive custom-scrollbar">
          <table className="table table-hover align-middle mb-0 custom-table">
            <thead className="table-dark">
              <tr>
                <th className="py-3 px-4 fw-semibold">#</th>
                <th className="py-3 fw-semibold">Title</th>
                <th className="py-3 fw-semibold">Type</th>
                <th className="py-3 fw-semibold">Priority</th>
                <th className="py-3 fw-semibold">Status</th>
                <th className="py-3 fw-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-muted">No announcements found.</td></tr>
              ) : (
                currentItems.map((ann, index) => (
                  <tr key={ann.id} className="animate-row">
                    <td className="py-3 px-4 text-muted fw-medium">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3">
                      <div className="ann-row-title text-dark text-truncate" style={{maxWidth:'250px'}}>{ann.title}</div>
                      <div className="small text-muted">{ann.targetMembers === 'All' ? 'All Members' : ann.targetMembers}</div>
                    </td>
                    <td className="py-3"><span className="badge bg-light text-dark border">{ann.type}</span></td>
                    <td className="py-3"><span className={`badge ${ann.priority === 'Urgent' ? 'bg-danger' : ann.priority === 'Important' ? 'bg-warning text-dark' : 'bg-secondary'}`}>{ann.priority}</span></td>
                    <td className="py-3"><span className={`status-badge status-${ann.status === 'Published' ? 'approved' : ann.status === 'Scheduled' ? 'pending' : 'rejected'}`}>{ann.status}</span></td>
                    <td className="py-3 text-center">
                      <button className="btn btn-sm btn-light border rounded-circle action-btn" onClick={(e) => handleOpenMenu(e, ann)}>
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

      {/* Mobile Card View */}
      <div className="d-block d-md-none animate-slide-up" style={{ animationDelay: '0.25s' }}>
        {currentItems.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm border text-muted">No announcements found.</div>
        ) : (
          currentItems.map((ann) => (
            <div key={ann.id} className="ann-mobile-card bg-white rounded-4 shadow-sm border mb-3 position-relative animate-row">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h6 className="ann-mobile-title text-dark mb-0" style={{wordBreak: 'break-word', paddingRight: '44px'}}>{ann.title}</h6>
                <button className="btn btn-sm btn-light border rounded-circle position-absolute ann-menu-btn" style={{top: '10px', right: '10px'}} onClick={(e) => handleOpenMenu(e, ann)}>
                  <MoreVertical size={16} />
                </button>
              </div>
              <div className="text-muted small mb-3">{ann.targetMembers === 'All' ? 'All Members' : ann.targetMembers}</div>
              
              <div className="d-flex flex-wrap gap-2">
                <span className="badge bg-light text-dark border">{ann.type}</span>
                <span className={`badge ${ann.priority === 'Urgent' ? 'bg-danger' : ann.priority === 'Important' ? 'bg-warning text-dark' : 'bg-secondary'}`}>{ann.priority}</span>
                <span className={`status-badge status-${ann.status === 'Published' ? 'approved' : ann.status === 'Scheduled' ? 'pending' : 'rejected'}`}>{ann.status}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Dropdown Menu */}
      {actionMenuOpen && (
        <div 
          ref={dropdownRef}
          className="shadow-lg bg-white border rounded-3 position-fixed animate-scale-up ann-dropdown" 
          style={{ top: menuPosition.top, left: menuPosition.left, zIndex: 3000, minWidth: '150px', padding: '5px' }}
        >
          <button onClick={() => { setSelectedAnn(currentItems.find(a => a.id === actionMenuOpen)); setIsPreviewModalOpen(true); setActionMenuOpen(null); }} className="action-item"><Eye size={14} /> View</button>
          <button onClick={() => { handleOpenForm('edit', currentItems.find(a => a.id === actionMenuOpen)); setActionMenuOpen(null); }} className="action-item"><Edit size={14} /> Edit</button>
          <button onClick={() => { handleDelete(actionMenuOpen); setActionMenuOpen(null); }} className="action-item text-danger"><Trash2 size={14} /> Delete</button>
        </div>
      )}

      {/* Pagination */}
      {filteredAnns.length > 0 && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 gap-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <span className="text-muted small text-center">Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredAnns.length)} of {filteredAnns.length}</span>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="btn btn-light border rounded-circle p-2 page-btn"><ChevronLeft size={18} /></button>
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} onClick={() => setCurrentPage(i + 1)} className={`btn rounded-circle p-2 page-btn ${currentPage === i + 1 ? 'btn-danger' : 'btn-light border text-dark'}`} style={{ width: '36px', height: '36px' }}>{i + 1}</button>
            ))}
            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="btn btn-light border rounded-circle p-2 page-btn"><ChevronRight size={18} /></button>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isFormModalOpen && createPortal(
        <div className="ann-wrapper" style={{ position: 'relative', zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '900px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="ann-modal-title mb-0">{formMode === 'create' ? 'Create Announcement' : 'Edit Announcement'}</h5>
              <button onClick={() => setIsFormModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit('Published'); }}>
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                   <div className="mb-3">
                      <label className="form-label small fw-semibold">Announcement Title *</label>
                      <input type="text" className="form-control custom-input" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="Enter title..." />
                   </div>
                   
                   <div className="row g-3 mb-3">
                      <div className="col-12 col-md-6">
                         <label className="form-label small fw-semibold">Type *</label>
                         <select className="form-select custom-input" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                            <option value="General Update">General Update</option>
                            <option value="Important Notice">Important Notice</option>
                            <option value="Event Reminder">Event Reminder</option>
                         </select>
                      </div>
                      <div className="col-12 col-md-6">
                         <label className="form-label small fw-semibold d-block">Priority *</label>
                         <div className="d-flex flex-wrap gap-3 mt-2">
                            {['Normal', 'Important', 'Urgent'].map(p => (
                               <div className="form-check" key={p}>
                                  <input className="form-check-input" type="radio" name="priority" id={p} checked={formData.priority === p} onChange={() => setFormData({...formData, priority: p})} />
                                  <label className="form-check-label small" htmlFor={p}>{p}</label>
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>

                   <div className="mb-3">
                      <label className="form-label small fw-semibold">Message / Description *</label>
                      <div className="bg-white rounded-3 border overflow-hidden ann-quill-box">
                         <ReactQuill 
                           theme="snow" 
                           value={formData.message} 
                           onChange={(content) => setFormData({...formData, message: content})} 
                           modules={{
                             toolbar: [
                               ['bold', 'italic', 'underline'],
                               [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                               ['link'],
                               ['clean']
                             ]
                           }}
                           style={{ marginBottom: 0 }}
                         />
                      </div>
                   </div>
                </div>

                <div className="col-12 col-lg-4">
                   <div className="bg-light p-3 rounded-4 mb-3 border">
                      <label className="form-label small fw-semibold">Target Members *</label>
                      <div className="d-flex flex-wrap gap-3 mt-1 mb-3">
                         <div className="form-check">
                            <input className="form-check-input" type="radio" name="target" id="all" checked={formData.targetMembers === 'All'} onChange={() => setFormData({...formData, targetMembers: 'All', selectedUserIds: []})} />
                            <label className="form-check-label small" htmlFor="all">All Members</label>
                         </div>
                         <div className="form-check">
                            <input className="form-check-input" type="radio" name="target" id="selected" checked={formData.targetMembers !== 'All'} onChange={() => setFormData({...formData, targetMembers: 'Selected'})} />
                            <label className="form-check-label small" htmlFor="selected">Selected</label>
                         </div>
                      </div>

                      {/* 🌟 Batch-wise Member Selection with Batch Checkbox */}
                      {formData.targetMembers !== 'All' && (
                        <div className="mt-3">
                          <label className="form-label small fw-semibold">Select Members (Batch-wise)</label>
                          <div className="bg-white p-2 rounded-3 border" style={{maxHeight: '250px', overflowY: 'auto'}}>
                             {Object.keys(groupedMembers).length === 0 ? (
                                <div className="text-muted small text-center py-2">No members found.</div>
                             ) : (
                                Object.entries(groupedMembers).map(([batchName, batchMembers]) => {
                                   const batchUserIds = batchMembers.map(m => m.id);
                                   const isBatchSelected = batchUserIds.length > 0 && batchUserIds.every(id => formData.selectedUserIds.includes(id));
                                   
                                   return (
                                   <div key={batchName} className="mb-3 border-bottom pb-2">
                                      <div className="d-flex align-items-center gap-2 mb-2">
                                        {/* 🌟 Batch Checkbox */}
                                        <input 
                                          type="checkbox" 
                                          className="form-check-input mt-0" 
                                          checked={isBatchSelected} 
                                          onChange={() => handleBatchSelect(batchName, batchMembers)} 
                                          style={{cursor: 'pointer'}}
                                        />
                                        <h6 className="small fw-bold text-primary mb-0 d-flex align-items-center gap-1" style={{cursor: 'pointer'}} onClick={() => handleBatchSelect(batchName, batchMembers)}>
                                          <Users size={14} /> {batchName}
                                        </h6>
                                      </div>
                                      
                                      {batchMembers.map(m => (
                                         <div className="form-check mb-1 ms-4" key={m.id}>
                                            <input className="form-check-input" type="checkbox" id={`user-${m.id}`} checked={formData.selectedUserIds.includes(m.id)} onChange={() => handleUserSelect(m.id)} />
                                            <label className="form-check-label small" htmlFor={`user-${m.id}`}>
                                               <strong>{m.business?.fullName || m.username}</strong> 
                                            </label>
                                         </div>
                                      ))}
                                   </div>
                                )})
                             )}
                          </div>
                        </div>
                      )}

                      <label className="form-label small fw-semibold mt-3">Attach File (Optional)</label>
                      <div className="input-group">
                         <input type="file" className="form-control custom-input" id="ann-file" onChange={handleFileUpload} hidden />
                         <label className="btn btn-outline-secondary w-100 rounded-3 small" htmlFor="ann-file"><Paperclip size={14}/> Choose File</label>
                      </div>
                      {formData.attachmentUrl && <div className="small text-success mt-2 text-break">{formData.attachmentUrl}</div>}
                   </div>
                </div>
              </div>
              
              <div className="modal-footer-custom d-flex flex-wrap justify-content-end gap-2 mt-4 pt-3 border-top">
                 <button type="button" className="btn btn-light border px-3 py-2 rounded-3 fw-semibold" onClick={() => handleSubmit('Draft')}>Save as Draft</button>
                 <button type="button" className="btn btn-dark px-4 py-2 rounded-3 fw-semibold" onClick={() => handleSubmit('Scheduled')}>Schedule</button>
                 <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-semibold btn-animate">Publish Now</button>
              </div>
            </form>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* PREVIEW MODAL */}
      {isPreviewModalOpen && selectedAnn && createPortal(
        <div className="ann-wrapper" style={{ position: 'relative', zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '500px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="ann-modal-title mb-0">Announcement Preview</h5>
              <button onClick={() => setIsPreviewModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <div className="bg-white border rounded-4 p-3 p-sm-4 shadow-sm position-relative overflow-hidden">
               <span className={`position-absolute top-0 end-0 badge ${selectedAnn.priority === 'Urgent' ? 'bg-danger' : selectedAnn.priority === 'Important' ? 'bg-warning text-dark' : 'bg-secondary'} rounded-bottom-left px-3 py-2`}>{selectedAnn.priority}</span>
               <div className="d-flex align-items-center gap-2 mb-3 text-danger fw-bold fs-5">
                  <Megaphone size={20} /> GenFounders
               </div>
               <h4 className="ann-preview-title text-dark mb-3">{selectedAnn.title}</h4>

               <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="badge bg-light text-dark border">
                    Target: {selectedAnn.targetMembers === 'All' ? 'All Members' : selectedAnn.targetMembers}
                  </span>
               </div>

               <div className="text-muted small mb-4 ql-editor-preview" dangerouslySetInnerHTML={{ __html: selectedAnn.message || '<p>Message content will appear here...</p>' }} />
               
               <div className="d-flex flex-column gap-2 small text-muted mb-4">
                  {selectedAnn.publishDate && (
                    <div>
                      <Clock size={14} className="me-1"/> 
                      {new Date(selectedAnn.publishDate).toLocaleString('en-US', { 
                        month: 'short', day: 'numeric', year: 'numeric', 
                        hour: 'numeric', minute: '2-digit', hour12: true 
                      })}
                    </div>
                  )}
                  {selectedAnn.attachmentUrl && <div><Paperclip size={14} className="me-1"/> 1 Attachment</div>}
               </div>

               <div className="text-muted small">— GenFounders Team</div>
            </div>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .ann-wrapper {
          --ev-ink: #0f172a;
          --ev-muted: #64748b;
          --ev-line: #e5e7eb;
          --ev-accent: #dc3545;
          --ev-accent-soft: #fdecee;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          color: var(--ev-ink);
          overflow-x: clip;
          -webkit-font-smoothing: antialiased;
        }
        .ann-wrapper *,
        .ann-wrapper input,
        .ann-wrapper select,
        .ann-wrapper textarea,
        .ann-wrapper button { font-family: inherit; }

        .ann-wrapper .shadow-sm { box-shadow: 0 1px 2px rgba(15,23,42,0.04) !important; }
        .ann-wrapper .border { border-color: var(--ev-line) !important; }

        /* Header */
        .ann-header-card { background: #fff; border: 1px solid var(--ev-line); padding: 18px 22px; border-radius: 16px; }
        .ann-header-brand { display: flex; align-items: center; gap: 14px; }
        .ann-header-icon { width: 42px; height: 42px; border-radius: 12px; background: var(--ev-accent-soft); color: var(--ev-accent); display: inline-flex; align-items: center; justify-content: center; }
        .ann-page-title { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; }

        /* Stats */
        .ann-stat-card { padding: 16px; gap: 12px; border-color: var(--ev-line) !important; border-radius: 16px !important; }
        .ann-stat-icon { width: 40px; height: 40px; }
        .ann-stat-num { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1.1; }
        .ann-stat-label { font-size: 12px; line-height: 1.3; margin-top: 3px; font-weight: 500; }

        /* Inputs */
        .input-group-custom { display: flex; align-items: center; padding: 2px; min-height: 42px; }
        .input-group-custom input { font-size: 13.5px; }
        .custom-input {
          background-color: #f8fafc !important; border: 1px solid #d5dbe3 !important;
          padding: 9px 13px !important; border-radius: 10px !important;
          font-size: 13.5px !important; min-height: 40px; transition: border-color .15s, box-shadow .15s;
        }
        .custom-input:focus { background-color: #fff !important; border-color: var(--ev-accent) !important; box-shadow: 0 0 0 3px rgba(220,53,69,0.12) !important; }

        /* Table */
        .ann-wrapper .card { border-radius: 16px !important; }
        .custom-table th, .custom-table thead.table-dark th {
          background-color: #f8fafc; color: var(--ev-muted); font-size: 12px; font-weight: 600;
          letter-spacing: 0.02em; border-bottom: 1px solid var(--ev-line); white-space: nowrap;
        }
        .custom-table tbody tr { border-bottom: 1px solid #f1f5f9; transition: background-color .15s; }
        .custom-table tbody tr:hover { background-color: #fafbfc; }
        .ann-row-title { font-size: 14px; font-weight: 600; line-height: 1.35; }

        .status-badge { padding: 4px 11px; border-radius: 999px; font-weight: 600; font-size: 11.5px; display: inline-flex; align-items: center; white-space: nowrap; }
        .status-approved { background: #dcf5e7; color: #14653a; }
        .status-pending { background: #fff4d6; color: #8a5a00; }
        .status-rejected { background: #fde4e6; color: #a02334; }

        .action-btn { transition: background-color .15s, color .15s, border-color .15s; }
        .action-btn:hover { background-color: var(--ev-accent) !important; color: #fff !important; border-color: var(--ev-accent) !important; }

        /* Mobile cards */
        .ann-mobile-card { padding: 16px; border-color: var(--ev-line) !important; border-radius: 16px !important; }
        .ann-mobile-title { font-size: 14.5px; font-weight: 600; line-height: 1.35; }
        .ann-menu-btn { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; padding: 0; }

        /* Action dropdown */
        .ann-dropdown { border-color: var(--ev-line) !important; border-radius: 12px !important; box-shadow: 0 12px 28px rgba(15,23,42,0.14) !important; }
        .action-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 12px; border: none; background: transparent; text-align: left; border-radius: 8px; font-size: 13px; font-weight: 500; color: #1f2937; transition: background-color .15s; min-height: 40px; }
        .action-item:hover { background: #f3f4f6; }

        /* Pagination and buttons */
        .page-btn { transition: background-color .15s, color .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; }
        .page-btn:hover:not(:disabled) { background-color: var(--ev-accent); color: #fff; border-color: var(--ev-accent); }
        .btn-animate { transition: transform .15s, box-shadow .15s; }
        .btn-animate:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15,23,42,0.12); }
        .close-btn { transition: background-color .15s, color .15s; }
        .close-btn:hover { background-color: var(--ev-accent) !important; color: #fff !important; }
        .ann-wrapper :is(button, input, select, textarea):focus-visible { outline: 2px solid var(--ev-accent); outline-offset: 2px; }

        /* Modals */
        .modal-backdrop-custom { position: fixed; inset: 0; width: 100%; height: 100dvh; background-color: rgba(15,23,42,0.55); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem; overflow-y: auto; }
        .modal-content-custom { background: #fff; border-radius: 18px; border: 1px solid var(--ev-line); box-shadow: 0 24px 48px -12px rgba(15,23,42,0.28); width: 100%; max-height: 90dvh; overflow-y: auto; margin: auto; overscroll-behavior: contain; }
        .ann-modal-title { font-size: 17px; font-weight: 600; letter-spacing: -0.01em; }
        .ann-preview-title { font-size: 20px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.3; word-break: break-word; }
        .ql-editor-preview { overflow-wrap: anywhere; }

        /* Quill */
        .ql-editor { min-height: 150px; max-height: 240px; overflow-y: auto; font-family: 'Inter', sans-serif; font-size: 14px; }
        .ql-toolbar { border-top-left-radius: 10px; border-top-right-radius: 10px; background: #f8fafc; }
        .ql-toolbar.ql-snow, .ql-container.ql-snow { border-color: var(--ev-line) !important; }
        .ql-container { font-family: 'Inter', sans-serif; }

        /* Motion: one quiet entrance, modal answers the click */
        @keyframes evFade { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in, .animate-slide-up, .animate-slide-down, .animate-row { animation: evFade .3s ease-out both; }
        .animate-modal { animation: evPop .22s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes evPop { from { opacity: 0; transform: scale(0.97) translateY(8px); } to { opacity: 1; transform: none; } }
        .animate-scale-up { animation: evPop .15s ease-out both; }
        @keyframes evSheet { from { transform: translateY(100%); } to { transform: none; } }

        .hover-lift { transition: box-shadow .2s; }
        .hover-lift:hover { box-shadow: 0 6px 18px rgba(15,23,42,0.07) !important; }

        @media (prefers-reduced-motion: reduce) {
          .ann-wrapper *, .ann-wrapper *::before, .ann-wrapper *::after { animation: none !important; transition: none !important; }
        }

        /* Tablet and below */
        @media (max-width: 768px) {
          .ann-header-card { padding: 14px; border-radius: 14px; }
          .ann-header-brand { gap: 11px; }
          .ann-page-title { font-size: 18px; }
          .ann-stat-card { padding: 12px; gap: 10px; border-radius: 14px !important; }
          .ann-stat-icon { width: 34px; height: 34px; border-radius: 9px !important; }
          .ann-stat-num { font-size: 18px; }
          .ann-stat-label { font-size: 11px; }
          .ann-mobile-card { padding: 14px; border-radius: 14px !important; }
        }

        /* Phones: modals become bottom sheets, footers stack */
        @media (max-width: 576px) {
          .modal-backdrop-custom { padding: 0; align-items: flex-end; }
          .modal-content-custom { border-radius: 20px 20px 0 0; max-height: 92dvh; margin: 0; border-bottom: 0; animation: evSheet .28s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .modal-footer-custom { flex-direction: column-reverse; position: sticky; bottom: -1rem; background: #fff; padding-bottom: 0.5rem; }
          .modal-footer-custom .btn { width: 100%; }
          .ql-toolbar.ql-snow { padding: 6px; }
        }
      `}</style>
    </div>
  );
};

export default Announcements;