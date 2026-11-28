import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Calendar, Users, CheckCircle, Clock, Plus, Search, MoreVertical, 
  Edit, Trash2, X, Video, MapPin, Upload, FileText, 
  UserCheck, Filter, Eye, ChevronLeft, ChevronRight, XCircle, IndianRupee,
  Layers, BadgeCheck
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { API_BASE_URL } from '../../config/api';

const MeetingsEvents = () => {
  const [events, setEvents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [message, setMessage] = useState('');
  
  // View States
  const [isCalendarView, setIsCalendarView] = useState(false);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  
  // 🌟 View Details Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewEvent, setViewEvent] = useState(null);

  // QR Modal State
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [qrEvent, setQrEvent] = useState(null);

  // Calendar State
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 5;

  const [formData, setFormData] = useState({
    id: null, title: '', type: 'Networking', description: '', date: '', startTime: '', endTime: '', 
    mode: 'Offline', location: '', link: '', targetMembers: 'All', status: 'Upcoming', imageUrl: '', selectedUserIds: [], amount: ''
  });

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events`);
      const data = await res.json();
      setEvents(Array.isArray(data) ? data : []);

      const batchRes = await fetch(`${API_BASE_URL}/api/admin/batches`);
      const batchData = await batchRes.json();
      setBatches(Array.isArray(batchData.batches) ? batchData.batches : []);
    } catch (error) { 
      setEvents([]); 
      setBatches([]);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, imageUrl: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const formatTo12Hour = (timeStr) => {
    if (!timeStr) return '';
    const [hour, minute] = timeStr.split(':');
    const h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour.toString().padStart(2, '0')}:${minute} ${ampm}`;
  };

  const handleOpenForm = (mode, event = null) => {
    setFormMode(mode);
    if (event) {
      setFormData({ 
        ...event, 
        amount: event.amount || '', 
        selectedUserIds: event.selectedUserIds || [],
        startTime: formatTo12Hour(event.startTime),
        endTime: formatTo12Hour(event.endTime)
      });
    } else {
      setFormData({ 
        id: null, title: '', type: 'Networking', description: '', date: '', startTime: '', endTime: '', 
        mode: 'Offline', location: '', link: '', targetMembers: 'All', status: 'Upcoming', imageUrl: '', 
        amount: '', selectedUserIds: [] 
      });
    }
    setIsFormModalOpen(true);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    let formattedStartTime = formData.startTime;
    if (formData.startTime && formData.startTime.includes(' ')) {
       const [time, modifier] = formData.startTime.split(' ');
       let [hours, minutes] = time.split(':');
       if (hours === '12') hours = '00';
       if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
       formattedStartTime = `${hours}:${minutes}`;
    }

    let formattedEndTime = formData.endTime;
    if (formData.endTime && formData.endTime.includes(' ')) {
       const [time, modifier] = formData.endTime.split(' ');
       let [hours, minutes] = time.split(':');
       if (hours === '12') hours = '00';
       if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
       formattedEndTime = `${hours}:${minutes}`;
    }

    let finalTargetMembers = "All";
    if (formData.targetMembers === 'Selected' && formData.selectedUserIds.length > 0) {
      const selectedBatchNames = formData.selectedUserIds.map(id => {
        const batch = batches.find(b => b.id === id);
        return batch ? batch.name : '';
      }).filter(name => name !== '');
      finalTargetMembers = selectedBatchNames.join(', '); 
    }

    const payload = {
      ...formData,
      targetMembers: finalTargetMembers,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      amount: parseFloat(formData.amount) || 0
    };

    const url = `${API_BASE_URL}/api/admin/events`;
    const method = formMode === 'create' ? 'POST' : 'PUT';

    try {
      const response = await fetch(url, { 
        method, 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      if (!response.ok) throw new Error('Failed to submit event');

      setMessage(`Event ${formMode === 'create' ? 'Created' : 'Updated'} Successfully!`);
      setIsFormModalOpen(false);
      fetchEvents();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      await fetch(`${API_BASE_URL}/api/admin/events/${id}`, { method: 'DELETE' });
      setMessage('Event Deleted!'); fetchEvents(); setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleViewRegistrations = async (event) => {
    setSelectedEvent(event);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/${event.id}/registrations`);
      const data = await res.json();
      setRegistrations(Array.isArray(data) ? data : []);
      setIsRegModalOpen(true);
    } catch (error) { console.error(error); }
  };

  const handleViewAttendance = async (event) => {
    setSelectedEvent(event);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/${event.id}/registrations`);
      const data = await res.json();
      setRegistrations(Array.isArray(data) ? data : []);
      setIsAttendanceModalOpen(true);
    } catch (error) { console.error(error); }
  };

  const handleAttendanceUpdate = async (regId, attendance) => {
    await fetch(`${API_BASE_URL}/api/admin/attendance`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ registrationId: regId, attendance })
    });
    const res = await fetch(`${API_BASE_URL}/api/admin/events/${selectedEvent.id}/registrations`);
    const data = await res.json();
    setRegistrations(Array.isArray(data) ? data : []);
  };

  const formatTime = (timeStr) => {
    if(!timeStr) return '';
    const [hour, minute] = timeStr.split(':');
    const h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minute} ${ampm}`;
  };

  const handleBatchSelect = (batchId) => {
    const selected = formData.selectedUserIds.includes(batchId)
      ? formData.selectedUserIds.filter(id => id !== batchId)
      : [...formData.selectedUserIds, batchId];
    setFormData({ ...formData, selectedUserIds: selected });
  };

  const handleOpenQR = (event) => {
    setQrEvent(event);
    setIsQRModalOpen(true);
  };

  const handleOpenView = (event) => {
    setViewEvent(event);
    setIsViewModalOpen(true);
  };

  const handleEditFromView = () => {
    setIsViewModalOpen(false);
    handleOpenForm('edit', viewEvent);
  };

  const getEventStatus = (event) => {
    if (event.status === 'Cancelled') return 'Cancelled';
    const eventDate = new Date(event.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    if (eventDate < today) return 'Completed'; 
    return 'Upcoming'; 
  };

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const calendarDays = [];
  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const isEventDate = (day) => {
    if(!day) return false;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.some(e => e.date === dateStr);
  };

  const safeEvents = Array.isArray(events) ? events : [];
  const totalEvents = safeEvents.length;
  const upcoming = safeEvents.filter(e => getEventStatus(e) === 'Upcoming').length;
  const completed = safeEvents.filter(e => getEventStatus(e) === 'Completed').length;
  const totalRegs = safeEvents.reduce((acc, curr) => acc + (curr._count?.registrations || 0), 0);

  const filteredEvents = safeEvents.filter(e => {
    const currentStatus = getEventStatus(e);
    const matchesTab = activeTab === 'All' || currentStatus === activeTab;
    const matchesType = filterType === 'All' || e.type === filterType;
    const matchesSearch = (e.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);

  const generateTimeOptions = () => {
    const times = [];
    for (let h = 1; h <= 12; h++) {
      for (let m = 0; m < 60; m += 15) { 
        const minStr = m.toString().padStart(2, '0');
        const hourStr = h.toString().padStart(2, '0');
        times.push(`${hourStr}:${minStr} AM`);
        times.push(`${hourStr}:${minStr} PM`);
      }
    }
    return times;
  };
  const timeOptions = generateTimeOptions();

  return (
    <div className="membership-container events-mgmt-wrapper animate-fade-in pb-5">
      {message && <div className="alert alert-success border-0 shadow-sm rounded-3 mb-4 animate-slide-down">{message}</div>}

      {/* Header */}
      <div className="events-header-card d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 animate-slide-up">
        <div className="events-header-brand" style={{ minWidth: 0 }}>
          <div className="events-header-icon flex-shrink-0"><Calendar size={21} /></div>
          <div style={{ minWidth: 0 }}>
            <h2 className="events-page-title mb-1 text-dark">Meetings & Events</h2>
            <p className="text-muted small mb-0">Create and manage community events</p>
          </div>
        </div>
        <div className="d-flex gap-2">
          <button type="button" onClick={() => handleOpenForm('create')} className="btn btn-danger fw-medium rounded-3 px-4 py-2 d-flex align-items-center justify-content-center gap-2 btn-animate w-100 w-md-auto">
            <Plus size={18} /> Create Event
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-2 g-md-3 mb-4">
        {[
          { label: 'Total Events', val: totalEvents, icon: <Calendar size={18}/>, color: 'danger' },
          { label: 'Upcoming Events', val: upcoming, icon: <Clock size={18}/>, color: 'primary' },
          { label: 'Completed Events', val: completed, icon: <CheckCircle size={18}/>, color: 'success' },
          { label: 'Total Registrations', val: totalRegs, icon: <Users size={18}/>, color: 'info' }
        ].map((stat, i) => (
          <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }} key={i}>
            <div className="stat-card-mini bg-white rounded-4 shadow-sm border d-flex align-items-center h-100 hover-lift">
              <div className={`stat-icon-pill bg-${stat.color} bg-opacity-10 text-${stat.color} rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0`}>{stat.icon}</div>
              <div className="stat-content-col" style={{ minWidth: 0 }}>
                <h3 className="events-stat-num mb-0">{stat.val}</h3>
                <span className="text-muted events-stat-label d-block">{stat.label}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="events-filter-card bg-white p-3 rounded-4 shadow-sm border mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-lg-3">
            <div className="input-group-custom bg-light rounded-3 border">
              <Search size={17} className="text-muted ms-3 flex-shrink-0" />
              <input type="text" className="form-control border-0 bg-transparent shadow-none ps-2" placeholder="Search Event Name..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} />
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <select className="form-select border rounded-3 custom-input" onChange={(e) => { setActiveTab(e.target.value); setCurrentPage(1); }}>
              <option value="All">All Status</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="col-6 col-lg-2">
            <select className="form-select border rounded-3 custom-input" onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}>
              <option value="All">All Types</option>
              <option value="Networking">Networking</option>
              <option value="Workshop">Workshop</option>
              <option value="Seminar">Seminar</option>
              <option value="Conference">Conference</option>
            </select>
          </div>
          <div className="col-6 col-lg-2">
             <button type="button" onClick={() => setIsCalendarView(!isCalendarView)} className="btn btn-outline-dark w-100 fw-medium rounded-3 py-2 btn-animate filter-btn">
               {isCalendarView ? 'List View' : 'Calendar View'}
             </button>
          </div>
          <div className="col-6 col-lg-3">
            <button type="button" onClick={() => setCurrentPage(1)} className="btn btn-dark w-100 fw-medium rounded-3 py-2 d-flex align-items-center justify-content-center gap-2 btn-animate filter-btn">
              <Filter size={15} /> Filter
            </button>
          </div>
        </div>
      </div>

      {/* List View or Calendar */}
      {isCalendarView ? (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white animate-slide-up">
          <div className="d-flex justify-content-between align-items-center mb-4">
             <h4 className="events-cal-title mb-0">{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h4>
             <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border p-2 rounded-circle btn-animate" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}><ChevronLeft size={18}/></button>
                <button type="button" className="btn btn-light border p-2 rounded-circle btn-animate" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}><ChevronRight size={18}/></button>
             </div>
          </div>
          
          <div className="calendar-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="calendar-header">{day}</div>
            ))}
            {calendarDays.map((day, index) => (
              <div key={index} className={`calendar-day ${!day ? 'empty' : ''} ${isEventDate(day) ? 'has-event' : ''}`}>
                {day && <span className="day-number">{day}</span>}
                {isEventDate(day) && <span className="event-dot"></span>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white d-none d-md-block animate-slide-up" style={{ animationDelay: '0.25s' }}>
            <div className="table-responsive custom-scrollbar">
              <table className="table table-hover align-middle mb-0 custom-table">
                <thead className="table-dark">
                  <tr>
                    <th className="py-3 px-4 fw-medium">#</th>
                    <th className="py-3 fw-medium">Event Name</th>
                    <th className="py-3 fw-medium">Amount</th>
                    <th className="py-3 fw-medium">Date & Time</th>
                    <th className="py-3 fw-medium">Status</th>
                    <th className="py-3 fw-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentEvents.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-5 text-muted">No events found.</td></tr>
                  ) : (
                    currentEvents.map((event, index) => {
                      const currentStatus = getEventStatus(event);
                      return (
                      <tr key={event.id} className="animate-row">
                        <td className="py-3 px-4 text-muted">{indexOfFirstEvent + index + 1}</td>
                        <td className="py-3">
                          <div className="d-flex align-items-center gap-3">
                            <div className="rounded-3 shadow-sm hover-scale flex-shrink-0" style={{ width: '42px', height: '42px', overflow: 'hidden' }}>
                                <img src={event.imageUrl || 'https://via.placeholder.com/50'} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div className="events-row-title text-dark">{event.title}</div>
                              <div className="small text-muted text-truncate" style={{maxWidth:'150px'}}>{event.type}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 fw-semibold text-danger">₹{event.amount || 0}</td>
                        <td className="py-3 small">
                          <div className="fw-medium text-dark">{event.date}</div>
                          <div className="text-muted">{formatTime(event.startTime)} - {formatTime(event.endTime)}</div>
                        </td>
                        <td className="py-3"><span className={`status-badge status-${currentStatus === 'Upcoming' ? 'pending' : currentStatus === 'Completed' ? 'approved' : 'rejected'}`}>{currentStatus}</span></td>
                        <td className="py-3 text-center">
                          <div className="d-flex justify-content-center gap-2">
                            <button type="button" onClick={() => handleOpenView(event)} className="btn btn-sm btn-light border action-btn" title="View Details"><Eye size={16} /></button>
                            <button type="button" onClick={() => handleOpenQR(event)} className="btn btn-sm btn-dark border action-btn" title="Show QR"><IndianRupee size={16} /></button>
                            <button type="button" onClick={() => handleViewRegistrations(event)} className="btn btn-sm btn-light border action-btn" title="Registrations"><Users size={16} /></button>
                            <button type="button" onClick={() => handleViewAttendance(event)} className="btn btn-sm btn-light border action-btn" title="Attendance"><UserCheck size={16} /></button>
                            <button type="button" onClick={() => handleDelete(event.id)} className="btn btn-sm btn-light border text-danger action-btn" title="Delete"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    )})
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile View */}
          <div className="d-md-none d-flex flex-column gap-3 animate-slide-up" style={{ animationDelay: '0.25s' }}>
            {currentEvents.length === 0 ? (
              <div className="bg-white p-4 rounded-4 shadow-sm border text-center text-muted small">
                No events found.
              </div>
            ) : (
              currentEvents.map((event) => {
                 const currentStatus = getEventStatus(event);
                 return (
                <div key={event.id} className="events-mobile-card bg-white rounded-4 shadow-sm border hover-lift animate-row">
                  <div className="events-mobile-top mb-3">
                    <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                      <div className="rounded-3 shadow-sm flex-shrink-0" style={{ width: '46px', height: '46px', overflow: 'hidden' }}>
                          <img src={event.imageUrl || 'https://via.placeholder.com/50'} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h6 className="events-mobile-title text-dark mb-1">{event.title}</h6>
                        <span className="badge bg-light text-secondary border" style={{ fontSize: '11px', fontWeight: 500 }}>{event.type}</span>
                      </div>
                    </div>
                    <span className={`status-badge status-${currentStatus === 'Upcoming' ? 'pending' : currentStatus === 'Completed' ? 'approved' : 'rejected'} flex-shrink-0`}>
                      {currentStatus}
                    </span>
                  </div>

                  <div className="events-meta-box small mb-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-2"><span className="text-muted">Amount</span> <span className="fw-semibold text-danger">₹{event.amount || 0}</span></div>
                    <div className="d-flex justify-content-between align-items-center mb-2"><span className="text-muted">Date</span> <span className="fw-medium text-dark">{event.date}</span></div>
                    <div className="d-flex justify-content-between align-items-center"><span className="text-muted">Time</span> <span className="fw-medium text-dark">{formatTime(event.startTime)}</span></div>
                  </div>

                  <div className="d-flex gap-2">
                     <button type="button" onClick={() => handleOpenView(event)} className="btn btn-sm btn-light border flex-grow-1 fw-medium py-2 rounded-3 action-btn"><Eye size={14}/> View</button>
                     <button type="button" onClick={() => handleOpenQR(event)} className="btn btn-sm btn-dark border flex-grow-1 fw-medium py-2 rounded-3 action-btn"><IndianRupee size={14}/> QR</button>
                     <button type="button" onClick={() => handleViewRegistrations(event)} className="btn btn-sm btn-light border flex-grow-1 fw-medium py-2 rounded-3 action-btn"><Users size={14}/> Reg</button>
                  </div>
                </div>
              )})
            )}
          </div>
        </>
      )}

      {/* Pagination */}
      {filteredEvents.length > 0 && (
        <div className="events-pagination d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 gap-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <span className="text-muted small text-center">
            Showing {indexOfFirstEvent + 1} - {Math.min(indexOfLastEvent, filteredEvents.length)} of {filteredEvents.length} events
          </span>
          <div className="d-flex flex-wrap justify-content-center gap-2">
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

      {/* --- CREATE / EDIT EVENT MODAL --- */}
      {isFormModalOpen && createPortal(
        <div className="events-mgmt-wrapper" style={{ position: "relative", zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '700px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="events-modal-title mb-0">{formMode === 'create' ? 'Create Meeting / Event' : 'Edit Event'}</h5>
              <button type="button" onClick={() => setIsFormModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                 <div className="col-12 col-md-3 text-center">
                    <label className="form-label small fw-medium w-100 text-start">Upload Banner</label>
                    <div className="image-upload-box mx-auto hover-scale" style={{ backgroundImage: `url(${formData.imageUrl || 'https://via.placeholder.com/150'})` }}>
                       <label htmlFor="event-image" className="upload-overlay">
                          <Upload size={20} className="text-white" />
                          <span className="text-white mt-1" style={{fontSize:'10px'}}>Upload</span>
                          <input type="file" id="event-image" accept="image/*" onChange={handleImageUpload} hidden />
                       </label>
                    </div>
                 </div>
                 <div className="col-12 col-md-9">
                    <div className="row g-3">
                       <div className="col-12">
                          <label className="form-label small fw-medium">Event Title *</label>
                          <input type="text" className="form-control custom-input" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="e.g. Business Networking Meeting" />
                       </div>
                       <div className="col-12">
                          <label className="form-label small fw-medium">Event Type *</label>
                          <select className="form-select custom-input" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                             <option value="Networking">Networking</option>
                             <option value="Workshop">Workshop</option>
                             <option value="Seminar">Seminar</option>
                             <option value="Conference">Conference</option>
                          </select>
                       </div>
                       <div className="col-12">
                          <label className="form-label small fw-medium">Description *</label>
                          <textarea className="form-control custom-input" rows="2" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Short description..."></textarea>
                       </div>
                    </div>
                 </div>

                 <div className="col-12 col-md-4">
                    <label className="form-label small fw-medium">Meeting Date *</label>
                    <input type="date" className="form-control custom-input" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required />
                 </div>
                 
                 <div className="col-6 col-md-4">
                    <label className="form-label small fw-medium">Start Time *</label>
                    <select className="form-select custom-input" value={formData.startTime} onChange={(e) => setFormData({...formData, startTime: e.target.value})} required>
                       <option value="">Select Time</option>
                       {timeOptions.map((t, idx) => (
                         <option key={idx} value={t}>{t}</option>
                       ))}
                    </select>
                 </div>
                 <div className="col-6 col-md-4">
                    <label className="form-label small fw-medium">End Time *</label>
                    <select className="form-select custom-input" value={formData.endTime} onChange={(e) => setFormData({...formData, endTime: e.target.value})} required>
                       <option value="">Select Time</option>
                       {timeOptions.map((t, idx) => (
                         <option key={idx} value={t}>{t}</option>
                       ))}
                    </select>
                 </div>

                 <div className="col-12 col-md-6">
                    <label className="form-label small fw-medium">Meeting Mode *</label>
                    <div className="d-flex gap-3 mt-2">
                       <div className="form-check">
                          <input className="form-check-input" type="radio" name="mode" id="online" value="Online" checked={formData.mode === 'Online'} onChange={(e) => setFormData({...formData, mode: e.target.value})} />
                          <label className="form-check-label small" htmlFor="online">Online</label>
                       </div>
                       <div className="form-check">
                          <input className="form-check-input" type="radio" name="mode" id="offline" value="Offline" checked={formData.mode === 'Offline'} onChange={(e) => setFormData({...formData, mode: e.target.value})} />
                          <label className="form-check-label small" htmlFor="offline">Offline</label>
                       </div>
                    </div>
                 </div>
                 <div className="col-12 col-md-6">
                    <label className="form-label small fw-medium">{formData.mode === 'Online' ? 'Meeting Link' : 'Location'} *</label>
                    {formData.mode === 'Online' ? (
                       <input type="url" className="form-control custom-input" value={formData.link} onChange={(e) => setFormData({...formData, link: e.target.value})} placeholder="https://meet.genfounders.in/..." required />
                    ) : (
                       <input type="text" className="form-control custom-input" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} placeholder="e.g. Coimbatore" required />
                    )}
                 </div>
                 
                 <div className="col-12 col-md-6">
                    <label className="form-label small fw-medium">Registration Fee (Amount) ₹ *</label>
                    <input type="number" className="form-control custom-input" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="e.g. 500" required />
                 </div>

                 <div className="col-12 col-md-6">
                    <label className="form-label small fw-medium">Target Members *</label>
                    <select className="form-select custom-input" value={formData.targetMembers} onChange={(e) => setFormData({...formData, targetMembers: e.target.value})}>
                       <option value="All">All Members</option>
                       <option value="Selected">Selected Batch</option>
                    </select>
                 </div>

                 {formData.targetMembers === 'Selected' && (
                   <div className="col-12">
                     <label className="form-label small fw-medium">Select Batches to Invite</label>
                     <div className="bg-light p-3 rounded-3 border" style={{maxHeight: '200px', overflowY: 'auto'}}>
                       {batches.length === 0 ? (
                         <p className="small text-muted mb-0">No batches found. Please create one.</p>
                       ) : (
                         batches.map(batch => (
                           <div className="form-check mb-2" key={batch.id}>
                             <input 
                               className="form-check-input" 
                               type="checkbox" 
                               id={`batch-${batch.id}`} 
                               checked={formData.selectedUserIds.includes(batch.id)} 
                               onChange={() => handleBatchSelect(batch.id)} 
                             />
                             <label className="form-check-label small" htmlFor={`batch-${batch.id}`}>
                               <span className="fw-semibold">{batch.name}</span> <br/>
                               <span className="text-muted" style={{fontSize: '11px'}}>{batch.members.length} Members</span>
                             </label>
                           </div>
                         ))
                       )}
                     </div>
                   </div>
                  )}
              </div>
              
              <div className="modal-footer-custom d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                 <button type="button" className="btn btn-light border px-4 py-2 rounded-3 fw-medium" onClick={() => setIsFormModalOpen(false)}>Cancel</button>
                 <button type="submit" className="btn btn-danger px-4 py-2 rounded-3 fw-medium btn-animate">{formMode === 'create' ? 'Create Event' : 'Update Event'}</button>
              </div>
            </form>
          </div>
        </div>
              </div>,
        document.body
      )}

      {/* 🌟 NEW: VIEW DETAILS MODAL (Image fix & Batch name fix) */}
      {isViewModalOpen && viewEvent && createPortal(
        <div className="events-mgmt-wrapper" style={{ position: "relative", zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '500px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="events-modal-title mb-0">Event Details</h5>
              <button type="button" onClick={() => setIsViewModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <div className="bg-light p-3 rounded-4 mb-4 border">
              <div className="d-flex align-items-center gap-3 mb-2">
                 <div className="rounded-3 shadow-sm flex-shrink-0" style={{ width: '56px', height: '56px', overflow: 'hidden' }}>
                    <img src={viewEvent.imageUrl || 'https://via.placeholder.com/50'} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                 </div>
                 <div style={{ minWidth: 0 }}>
                    <h5 className="events-view-title text-dark mb-1">{viewEvent.title}</h5>
                    <span className="badge bg-secondary" style={{ fontWeight: 500 }}>{viewEvent.type}</span>
                 </div>
              </div>
              <p className="text-muted small mb-0">{viewEvent.description || "No description provided."}</p>
            </div>

            <div className="row g-2 mb-4">
               <div className="col-6">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">Date</span>
                     <span className="fw-semibold text-dark small">{viewEvent.date}</span>
                  </div>
               </div>
               <div className="col-6">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">Time</span>
                     <span className="fw-semibold text-dark small">{formatTime(viewEvent.startTime)} - {formatTime(viewEvent.endTime)}</span>
                  </div>
               </div>
               <div className="col-6">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">Amount</span>
                     <span className="fw-semibold text-danger small">₹{viewEvent.amount || 0}</span>
                  </div>
               </div>
               <div className="col-6">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">Status</span>
                     <span className="fw-semibold text-primary small">{getEventStatus(viewEvent)}</span>
                  </div>
               </div>
               <div className="col-12">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">{viewEvent.mode === 'Online' ? 'Meeting Link' : 'Location'}</span>
                     <span className="fw-medium text-dark small text-break">{viewEvent.mode === 'Online' ? viewEvent.link : viewEvent.location}</span>
                  </div>
               </div>
               
               {/* 🌟 Batch Details Show Pandrom (Fix applied here) */}
               <div className="col-12">
                  <div className="detail-tile border rounded-3 bg-white">
                     <span className="text-muted small d-block">Target Batch</span>
                     <span className="fw-medium text-dark small">
                       {viewEvent.targetMembers && viewEvent.targetMembers !== "All" 
                         ? viewEvent.targetMembers 
                         : "All Members"}
                     </span>
                  </div>
               </div>
            </div>

            <div className="modal-footer-custom d-flex justify-content-end gap-2 pt-3 border-top">
               <button type="button" onClick={() => setIsViewModalOpen(false)} className="btn btn-light border px-4 py-2 rounded-3 fw-medium">Close</button>
               <button type="button" onClick={handleEditFromView} className="btn btn-danger px-4 py-2 rounded-3 fw-medium btn-animate"><Edit size={16} className="me-2"/> Edit Event</button>
            </div>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* --- REGISTRATIONS MODAL --- */}
      {isRegModalOpen && selectedEvent && createPortal(
        <div className="events-mgmt-wrapper" style={{ position: "relative", zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '800px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <div style={{ minWidth: 0 }}>
                <h5 className="events-modal-title mb-0">Registration Management</h5>
                <p className="small text-muted mb-0 text-truncate">{selectedEvent.title} | {selectedEvent.date}</p>
              </div>
              <button type="button" onClick={() => setIsRegModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn flex-shrink-0"><X size={18} /></button>
            </div>
            
            <div className="row g-2 mb-4">
               <div className="col-4">
                  <div className="reg-stat rounded-3 bg-light border text-center h-100 hover-lift">
                     <h6 className="text-muted small mb-1">Total Registered</h6>
                     <h4 className="events-stat-num mb-0">{registrations.length}</h4>
                  </div>
               </div>
               <div className="col-4">
                  <div className="reg-stat rounded-3 bg-success bg-opacity-10 border text-center h-100 text-success hover-lift">
                     <h6 className="small mb-1">Attended</h6>
                     <h4 className="events-stat-num mb-0">{registrations.filter(r => r.attendance === 'Present').length}</h4>
                  </div>
               </div>
               <div className="col-4">
                  <div className="reg-stat rounded-3 bg-danger bg-opacity-10 border text-center h-100 text-danger hover-lift">
                     <h6 className="small mb-1">Absent</h6>
                     <h4 className="events-stat-num mb-0">{registrations.filter(r => r.attendance === 'Absent').length}</h4>
                  </div>
               </div>
            </div>

            <div className="table-responsive custom-scrollbar" style={{ maxHeight: '350px', overflowX: 'auto' }}>
              <table className="table table-hover align-middle custom-table mb-0" style={{ minWidth: '600px' }}>
                <thead className="table-light sticky-top">
                  <tr>
                    <th className="small text-nowrap">Member Name</th>
                    <th className="small text-nowrap">Business Name</th>
                    <th className="small text-nowrap">Email</th>
                    <th className="small text-nowrap">Mobile</th>
                    <th className="small text-nowrap">Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-4 text-muted small">No registrations yet.</td></tr>
                  ) : (
                    registrations.map(reg => (
                      <tr key={reg.id} className="animate-row">
                        <td className="small fw-medium text-nowrap">{reg.user?.business?.fullName || reg.user?.username}</td>
                        <td className="small text-nowrap">{reg.user?.business?.businessName}</td>
                        <td className="small text-muted text-nowrap">{reg.user?.email}</td>
                        <td className="small text-muted text-nowrap">{reg.user?.business?.phone}</td>
                        <td>
                          <span className={`badge ${reg.attendance === 'Present' ? 'bg-success' : reg.attendance === 'Absent' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                            {reg.attendance}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="modal-footer-custom d-flex justify-content-end mt-4 border-top pt-3">
                <button type="button" onClick={() => setIsRegModalOpen(false)} className="btn btn-light border px-4 py-2 rounded-3 fw-medium">Close</button>
            </div>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* --- ATTENDANCE MODAL --- */}
      {isAttendanceModalOpen && selectedEvent && createPortal(
        <div className="events-mgmt-wrapper" style={{ position: "relative", zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal" style={{ maxWidth: '600px' }}>
             <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h5 className="events-modal-title mb-0">Attendance Management</h5>
              <button type="button" onClick={() => setIsAttendanceModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <div className="d-flex flex-column flex-md-row gap-4 mb-4">
               <div className="w-100 w-md-50">
                  <h6 className="text-success fw-semibold mb-3 d-flex align-items-center gap-2 small"><CheckCircle size={16}/> Mark Present</h6>
                  <div className="d-flex flex-column gap-2" style={{maxHeight:'200px', overflowY:'auto'}}>
                     {registrations.filter(r => r.attendance !== 'Present').map(reg => (
                        <div key={reg.id} className="d-flex justify-content-between align-items-center bg-light p-2 rounded border hover-lift">
                           <span className="small text-truncate" style={{maxWidth:'150px'}}>{reg.user?.business?.fullName}</span>
                           <button type="button" onClick={() => handleAttendanceUpdate(reg.id, 'Present')} className="btn btn-sm btn-success py-0 px-2 action-btn mark-btn">Mark</button>
                        </div>
                     ))}
                  </div>
               </div>
               <div className="w-100 w-md-50">
                  <h6 className="text-danger fw-semibold mb-3 d-flex align-items-center gap-2 small"><XCircle size={16}/> Mark Absent</h6>
                  <div className="d-flex flex-column gap-2" style={{maxHeight:'200px', overflowY:'auto'}}>
                     {registrations.filter(r => r.attendance !== 'Absent').map(reg => (
                        <div key={reg.id} className="d-flex justify-content-between align-items-center bg-light p-2 rounded border hover-lift">
                           <span className="small text-truncate" style={{maxWidth:'150px'}}>{reg.user?.business?.fullName}</span>
                           <button type="button" onClick={() => handleAttendanceUpdate(reg.id, 'Absent')} className="btn btn-sm btn-danger py-0 px-2 action-btn mark-btn">Mark</button>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            <div className="mt-3 border-top pt-3">
               <h6 className="fw-medium small text-muted mb-2 d-flex align-items-center gap-2"><Clock size={14}/> Attendance History</h6>
               <div className="d-flex flex-wrap justify-content-between gap-2 small bg-light p-2 rounded">
                  <span className="text-success">Present: {registrations.filter(r => r.attendance === 'Present').length}</span>
                  <span className="text-danger">Absent: {registrations.filter(r => r.attendance === 'Absent').length}</span>
                  <span className="text-warning">Pending: {registrations.filter(r => r.attendance === 'Pending').length}</span>
               </div>
            </div>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* 🚨 PUTHU QR CODE MODAL */}
      {isQRModalOpen && qrEvent && createPortal(
        <div className="events-mgmt-wrapper" style={{ position: "relative", zIndex: 9999 }}>
        <div className="modal-backdrop-custom">
          <div className="modal-content-custom p-3 p-sm-4 animate-modal text-center" style={{ maxWidth: '400px' }}>
             <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="events-modal-title mb-0">Payment QR Code</h5>
              <button type="button" onClick={() => setIsQRModalOpen(false)} className="btn btn-light rounded-circle p-2 close-btn"><X size={18} /></button>
            </div>
            
            <div className="bg-light p-3 rounded-4 mb-3 border">
              <h6 className="fw-semibold text-danger mb-1">{qrEvent.title}</h6>
              <p className="small text-muted mb-1">Scan this QR code to pay</p>
              <h3 className="events-qr-amount text-dark mb-3">₹{qrEvent.amount || 0}</h3>
              
              <div className="bg-white p-3 rounded-4 d-inline-block shadow-sm border mb-2">
                <QRCodeSVG 
                  value={`upi://pay?pa=genfounders@upi&pn=GenFounders&am=${qrEvent.amount}&cu=INR&tn=${qrEvent.title}`} 
                  size={180} 
                />
              </div>
              
              <p className="small text-muted mb-0">UPI ID: genfounders@upi</p>
            </div>

            <button type="button" onClick={() => setIsQRModalOpen(false)} className="btn btn-secondary w-100 py-2 fw-medium rounded-3">Close</button>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .events-mgmt-wrapper {
          --ev-ink: #0f172a;
          --ev-muted: #64748b;
          --ev-line: #e5e7eb;
          --ev-surface: #ffffff;
          --ev-canvas: #f6f7f9;
          --ev-accent: #dc3545;
          --ev-accent-soft: #fdecee;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          color: var(--ev-ink);
          overflow-x: clip;
          -webkit-font-smoothing: antialiased;
        }
        .events-mgmt-wrapper *,
        .events-mgmt-wrapper input,
        .events-mgmt-wrapper select,
        .events-mgmt-wrapper textarea,
        .events-mgmt-wrapper button { font-family: inherit; }

        /* Surfaces: one calm border + one soft shadow, no per-card decoration */
        .events-mgmt-wrapper .shadow-sm { box-shadow: 0 1px 2px rgba(15,23,42,0.04) !important; }
        .events-mgmt-wrapper .border { border-color: var(--ev-line) !important; }

        /* Header */
        .events-header-card {
          background: var(--ev-surface);
          border: 1px solid var(--ev-line);
          padding: 18px 22px;
          border-radius: 16px;
        }
        .events-header-brand { display: flex; align-items: center; gap: 14px; }
        .events-header-icon {
          width: 42px; height: 42px; border-radius: 12px;
          background: var(--ev-accent-soft); color: var(--ev-accent);
          display: inline-flex; align-items: center; justify-content: center;
        }
        .events-page-title { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; }

        /* Stats */
        .stat-card-mini { padding: 16px; gap: 12px; border-color: var(--ev-line) !important; border-radius: 16px !important; }
        .stat-icon-pill { width: 40px; height: 40px; }
        .events-stat-num { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1.1; }
        .events-stat-label { font-size: 12px; line-height: 1.3; margin-top: 3px; font-weight: 500; }

        /* Filters */
        .events-filter-card { border-color: var(--ev-line) !important; border-radius: 16px !important; }
        .filter-btn { font-size: 13px; min-height: 40px; }
        .input-group-custom { display: flex; align-items: center; padding: 2px; min-height: 40px; }
        .input-group-custom input { font-size: 13.5px; }
        .custom-input {
          background-color: #f8fafc !important; border: 1px solid #d5dbe3 !important;
          padding: 9px 13px !important; border-radius: 10px !important;
          font-size: 13.5px !important; min-height: 40px; transition: border-color .15s, box-shadow .15s;
        }
        .custom-input:focus { background-color: #fff !important; border-color: var(--ev-accent) !important; box-shadow: 0 0 0 3px rgba(220,53,69,0.12) !important; }

        /* Table */
        .events-mgmt-wrapper .card { border-radius: 16px !important; }
        .custom-table th {
          background-color: #f8fafc; color: var(--ev-muted); font-size: 12px; font-weight: 600;
          letter-spacing: 0.02em; border-bottom: 1px solid var(--ev-line); white-space: nowrap;
        }
        .custom-table thead.table-dark th { background-color: #f8fafc; color: var(--ev-muted); }
        .custom-table tbody tr { border-bottom: 1px solid #f1f5f9; transition: background-color .15s; }
        .custom-table tbody tr:hover { background-color: #fafbfc; }
        .events-row-title { font-size: 14px; font-weight: 600; line-height: 1.35; }
        .hover-scale { transition: transform .2s; }
        .hover-scale:hover { transform: scale(1.04); }

        .status-badge { padding: 4px 11px; border-radius: 999px; font-weight: 600; font-size: 11.5px; display: inline-flex; align-items: center; white-space: nowrap; }
        .status-pending { background: #fff4d6; color: #8a5a00; }
        .status-approved { background: #dcf5e7; color: #14653a; }
        .status-rejected { background: #fde4e6; color: #a02334; }

        .action-btn { transition: background-color .15s, color .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .action-btn:hover { background-color: var(--ev-accent) !important; color: #fff !important; border-color: var(--ev-accent) !important; }
        .mark-btn { font-size: 11px; min-height: 28px; }

        /* Mobile cards */
        .events-mobile-card { padding: 16px; border-color: var(--ev-line) !important; border-radius: 16px !important; }
        .events-mobile-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
        .events-mobile-title { font-size: 14.5px; font-weight: 600; line-height: 1.35; word-break: break-word; }
        .events-meta-box { padding: 12px 14px !important; border-color: var(--ev-line) !important; }

        /* Calendar */
        .events-cal-title { font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
        .calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; }
        .calendar-header { text-align: center; font-weight: 600; color: var(--ev-muted); padding: 10px 0; border-bottom: 1px solid var(--ev-line); font-size: 12.5px; }
        .calendar-day { height: 58px; border-radius: 10px; border: 1px solid #f1f5f9; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; }
        .calendar-day.empty { border: none; }
        .day-number { font-weight: 600; font-size: 13.5px; }
        .calendar-day.has-event { background: var(--ev-accent-soft); border-color: #f9ccd1; }
        .calendar-day.has-event .day-number { color: var(--ev-accent); }
        .event-dot { width: 6px; height: 6px; background: var(--ev-accent); border-radius: 50%; position: absolute; bottom: 8px; }

        /* Pagination */
        .page-btn { transition: background-color .15s, color .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; }
        .page-btn:hover:not(:disabled) { background-color: var(--ev-accent); color: #fff; border-color: var(--ev-accent); }

        /* Buttons */
        .btn-animate { transition: transform .15s, box-shadow .15s, background-color .15s; }
        .btn-animate:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15,23,42,0.12); }
        .close-btn { transition: background-color .15s, color .15s; }
        .close-btn:hover { background-color: var(--ev-accent) !important; color: #fff !important; }
        .events-mgmt-wrapper :is(button, input, select, textarea):focus-visible { outline: 2px solid var(--ev-accent); outline-offset: 2px; }

        /* Modals */
        .image-upload-box { width: 100px; height: 100px; border-radius: 12px; background-size: cover; background-position: center; position: relative; overflow: hidden; border: 2px dashed #cbd5e1; }
        .upload-overlay { position: absolute; inset: 0; background: rgba(15,23,42,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; }
        .modal-backdrop-custom { position: fixed; inset: 0; width: 100%; height: 100dvh; background-color: rgba(15,23,42,0.55); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem; overflow-y: auto; }
        .modal-content-custom { background: #fff; border-radius: 18px; border: 1px solid var(--ev-line); box-shadow: 0 24px 48px -12px rgba(15,23,42,0.28); width: 100%; max-height: 90dvh; overflow-y: auto; margin: auto; overscroll-behavior: contain; }
        .events-modal-title { font-size: 17px; font-weight: 600; letter-spacing: -0.01em; color: var(--ev-ink); }
        .events-view-title { font-size: 17px; font-weight: 600; line-height: 1.35; }
        .events-qr-amount { font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .detail-tile { padding: 10px 12px; }
        .reg-stat { padding: 12px 8px; }

        /* Motion: one quiet entrance, modal answers the click */
        @keyframes evFade { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in, .animate-slide-up, .animate-slide-down, .animate-row { animation: evFade .3s ease-out both; }
        .animate-modal { animation: evPop .22s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes evPop { from { opacity: 0; transform: scale(0.97) translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes evSheet { from { transform: translateY(100%); } to { transform: none; } }

        .hover-lift { transition: box-shadow .2s; }
        .hover-lift:hover { box-shadow: 0 6px 18px rgba(15,23,42,0.07) !important; }

        @media (prefers-reduced-motion: reduce) {
          .events-mgmt-wrapper *, .events-mgmt-wrapper *::before, .events-mgmt-wrapper *::after { animation: none !important; transition: none !important; }
        }

        /* Tablet and below */
        @media (max-width: 768px) {
          .events-header-card { padding: 14px; border-radius: 14px; }
          .events-header-brand { gap: 11px; }
          .events-page-title { font-size: 18px; }
          .stat-card-mini { padding: 12px; gap: 10px; border-radius: 14px !important; }
          .stat-icon-pill { width: 34px; height: 34px; border-radius: 9px !important; }
          .events-stat-num { font-size: 18px; }
          .events-stat-label { font-size: 11px; }
          .events-mobile-card { padding: 14px; border-radius: 14px !important; }
          .events-mobile-top { flex-wrap: wrap; }
          .events-mobile-title { font-size: 14px; }
          .custom-table th, .custom-table td { padding: 10px 8px !important; font-size: 12px; }
          .calendar-grid { gap: 3px; }
          .calendar-day { height: 46px; border-radius: 8px; }
          .day-number { font-size: 12px; }
          .calendar-header { font-size: 11px; padding: 8px 0; }
          .events-mobile-card .action-btn { min-height: 40px; }
        }

        /* Phones: modals become bottom sheets, footers stack */
        @media (max-width: 576px) {
          .modal-backdrop-custom { padding: 0; align-items: flex-end; }
          .modal-content-custom { border-radius: 20px 20px 0 0; max-height: 92dvh; margin: 0; border-bottom: 0; animation: evSheet .28s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .modal-footer-custom { flex-direction: column-reverse; position: sticky; bottom: -1rem; background: #fff; padding-bottom: 0.5rem; }
          .modal-footer-custom .btn { width: 100%; }
          .image-upload-box { width: 84px; height: 84px; }
          .reg-stat { padding: 10px 4px; }
          .reg-stat h6 { font-size: 11px; }
        }
      `}</style>
    </div>
  );
};

export default MeetingsEvents;