import React, { useState, useEffect } from 'react';
import { 
  Users, Briefcase, Calendar, Megaphone, TrendingUp, Clock, 
  MapPin, ChevronRight, Bell, Plus, ArrowRight, CheckCircle, Activity 
} from 'lucide-react';
import { 
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, getMediaUrl } from '../../config/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('current');
  const [chartScope, setChartScope] = useState('selected'); // 'selected' | 'all'

  useEffect(() => {
    const scrollToTopNow = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      document.querySelectorAll('main, .admin-main, .content, [class*="content"], [class*="main"]').forEach((el) => {
        if (el.scrollTop > 0) el.scrollTop = 0;
      });
    };

    scrollToTopNow();
    const rafId = requestAnimationFrame(scrollToTopNow);
    const timerId = setTimeout(scrollToTopNow, 120);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [loading]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/dashboard-stats`);
        const result = await res.json();
        setData(result);
      } catch (error) { console.error(error); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading || !data) return <div className="p-5 text-center fw-bold text-muted">Loading Dashboard...</div>;

  const { stats, monthlyOverview = [], upcomingEvents, batches, recentUsers } = data;

  const now = new Date();
  const monthOptions = Array.from({ length: 6 }, (_, idx) => {
    const offset = idx - 2;
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortLabel = d.toLocaleDateString('en-US', { month: 'short' });
    const fullLabel = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const isCurrent = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    return { key, shortLabel, fullLabel, isCurrent };
  });

  const activeMonthObj =
    selectedMonth === 'current'
      ? monthOptions.find((m) => m.isCurrent) || monthOptions[2]
      : monthOptions.find((m) => m.key === selectedMonth) || monthOptions[2];

  const isFutureSelected =
    new Date(
      Number(activeMonthObj.key.split('-')[0]),
      Number(activeMonthObj.key.split('-')[1]) - 1,
      1
    ) > new Date(now.getFullYear(), now.getMonth(), 1);

  const areaChartData = monthOptions.map((m) => {
    const matched = monthlyOverview.find((item) => item.key === m.key);
    return {
      key: m.key,
      name: m.shortLabel,
      fullLabel: m.fullLabel,
      members: matched ? Number(matched.members || 0) : 0,
      businesses: matched ? Number(matched.businesses || 0) : 0,
      events: matched ? Number(matched.events || 0) : 0,
      inactive: matched ? Number(matched.inactive || matched.suspended || 0) : 0,
    };
  });

  const selectedMonthSnapshot =
    areaChartData.find((item) => item.key === activeMonthObj.key) || {
      members: 0,
      businesses: 0,
      events: 0,
      inactive: 0,
    };

  // Left Chart: Selected Month Bar Data (updates dynamically per selected month)
  const selectedMonthBarData = [
    { metric: 'Members', count: selectedMonthSnapshot.members, color: '#dc3545' },
    { metric: 'Businesses', count: selectedMonthSnapshot.businesses, color: '#0f172a' },
    { metric: 'Events', count: selectedMonthSnapshot.events, color: '#0dcaf0' },
  ];

  const maxLeftAxis = Math.max(
    4,
    ...areaChartData.map((d) => Math.max(d.members, d.businesses, d.events))
  );

  // Right Chart: Synced with selected month (shows month-specific Active vs Inactive)
  const activeCount = selectedMonthSnapshot.members;
  const inactiveCount = activeMonthObj.isCurrent
    ? Math.max(selectedMonthSnapshot.inactive, stats.suspendedMembers || 0)
    : selectedMonthSnapshot.inactive;

  const totalMemberPool = activeCount + inactiveCount;
  const activePct = totalMemberPool > 0 ? Math.round((activeCount / totalMemberPool) * 100) : 0;
  const inactivePct = totalMemberPool > 0 ? Math.max(0, 100 - activePct) : 0;

  const donutData =
    totalMemberPool > 0
      ? [
          { name: 'Active Members', value: activeCount, color: '#dc3545' },
          { name: 'Inactive Members', value: inactiveCount, color: '#0f172a' },
        ]
      : [{ name: 'No Members', value: 1, color: '#e2e8f0' }];

  return (
    <div className="animate-fade-in dash-mgmt-wrapper">
      
      {/* 1. Welcome Header */}
      <div className="welcome-banner mb-4 animate-slide-up">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div style={{ minWidth: 0 }}>
            <h2 className="dash-welcome-title fw-bold mb-1 text-dark">
              Welcome Back, <span className="text-danger">Super Admin!</span>
            </h2>
            <p className="dash-subtitle text-muted mb-0">
              Here's what's happening in your GenFounders community today.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2 admin-header-actions">
            <div className="bg-white px-3 py-2 rounded-3 shadow-sm border d-flex align-items-center gap-3 admin-date-pill hover-lift">
              <div className="bg-danger bg-opacity-10 text-danger rounded-2 p-2 d-flex align-items-center justify-content-center flex-shrink-0">
                <Calendar size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="fw-bold d-block text-truncate text-dark" style={{ fontSize: '13.5px', lineHeight: '1.3' }}>
                  {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="text-muted d-block text-truncate" style={{ fontSize: '12px', lineHeight: '1.3', marginTop: '2px' }}>
                  {now.toLocaleDateString('en-US', { weekday: 'long' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Stats Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Members', val: stats.totalMembers, icon: <Users size={20}/>, color: 'danger', trend: '+12%' },
          { label: 'Total Businesses', val: stats.totalBusinesses, icon: <Briefcase size={20}/>, color: 'primary', trend: '+8%' },
          { label: 'Total Events', val: stats.totalEvents, icon: <Calendar size={20}/>, color: 'success', trend: '+20%' },
          { label: 'Announcements', val: stats.totalAnnouncements, icon: <Megaphone size={20}/>, color: 'warning', trend: '+5%' }
        ].map((stat, i) => (
          <div className="col-6 col-md-3 animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }} key={i}>
            <div className={`stat-card-mini stat-accent-${stat.color} bg-white rounded-4 shadow-sm border h-100 hover-lift position-relative overflow-hidden`}>
              <div className="d-flex align-items-center justify-content-between gap-2">
                <div style={{ minWidth: 0 }}>
                  <span className="stat-lbl text-muted fw-medium d-block text-truncate mb-1">{stat.label}</span>
                  <h4 className="stat-val fw-bold mb-0">{stat.val}</h4>
                </div>
                <div className={`stat-icon-box bg-${stat.color} bg-opacity-10 text-${stat.color} rounded-3 flex-shrink-0`}>
                  {stat.icon}
                </div>
              </div>
              <div className="mt-3 pt-2 border-top border-light d-flex align-items-center gap-2 stat-trend-row" style={{ fontSize: '12px' }}>
                <span className="badge bg-success bg-opacity-10 text-success fw-semibold rounded-pill px-2 py-0.5 d-inline-flex align-items-center gap-1 flex-shrink-0">
                  <TrendingUp size={12} /> {stat.trend}
                </span>
                <span className="text-muted fw-normal text-truncate">this month</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        {/* 3. Community Overview (Dynamic Selected-Month & 6-Month Bar Chart) */}
        <div className="col-12 col-lg-7 animate-slide-up" style={{ animationDelay: '0.35s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 hover-card">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2 mb-3">
              <div style={{ minWidth: 0 }}>
                <h5 className="dash-section-title fw-bold mb-1 d-flex align-items-center gap-2">
                  <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                    <TrendingUp size={16} />
                  </span>
                  <span className="text-truncate">Community Overview</span>
                </h5>
                <span className="text-muted d-block" style={{ fontSize: '12.5px' }}>
                  {activeMonthObj.fullLabel} {activeMonthObj.isCurrent ? '(Current Month)' : isFutureSelected ? '(Upcoming Month)' : '(Month View)'}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <div className="btn-group btn-group-sm" role="group" aria-label="Chart View Mode">
                  <button
                    type="button"
                    onClick={() => setChartScope('selected')}
                    className={`btn px-2.5 fw-semibold ${chartScope === 'selected' ? 'btn-danger text-white' : 'btn-light border text-muted'}`}
                    style={{ fontSize: '11.5px' }}
                  >
                    Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartScope('all')}
                    className={`btn px-2.5 fw-semibold ${chartScope === 'all' ? 'btn-danger text-white' : 'btn-light border text-muted'}`}
                    style={{ fontSize: '11.5px' }}
                  >
                    6 Months
                  </button>
                </div>

                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="form-select custom-input month-select-control fw-semibold"
                  aria-label="Select Month"
                >
                  <option value="current">Current ({monthOptions.find((m) => m.isCurrent)?.fullLabel || activeMonthObj.fullLabel})</option>
                  {monthOptions.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.fullLabel} {m.isCurrent ? '• Current' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clickable Month Chips */}
            <div className="d-flex flex-nowrap flex-sm-wrap overflow-auto month-chips-scroll gap-2 mb-3 pb-1">
              {monthOptions.map((m) => {
                const isSelected = m.key === activeMonthObj.key;
                return (
                  <button
                    type="button"
                    key={m.key}
                    onClick={() => setSelectedMonth(m.key)}
                    className={`btn btn-sm rounded-pill px-3 py-1 month-chip-btn flex-shrink-0 ${isSelected ? 'btn-danger text-white fw-semibold shadow-sm' : 'btn-light border text-muted'}`}
                  >
                    {m.fullLabel}
                  </button>
                );
              })}
            </div>

            {/* Selected Month Summary Strip */}
            <div className="row g-2 mb-3">
              <div className="col-4">
                <div className="p-2 px-3 rounded-3 border hover-lift-sm snapshot-tile snapshot-members">
                  <span className="text-muted d-block snapshot-lbl fw-medium">Members</span>
                  <span className="fw-bold text-danger snapshot-val">{selectedMonthSnapshot.members}</span>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 px-3 rounded-3 border hover-lift-sm snapshot-tile snapshot-businesses">
                  <span className="text-muted d-block snapshot-lbl fw-medium">Businesses</span>
                  <span className="fw-bold text-dark snapshot-val">{selectedMonthSnapshot.businesses}</span>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 px-3 rounded-3 border hover-lift-sm snapshot-tile snapshot-events">
                  <span className="text-muted d-block snapshot-lbl fw-medium">Events</span>
                  <span className="fw-bold text-info snapshot-val">{selectedMonthSnapshot.events}</span>
                </div>
              </div>
            </div>

            <div className="area-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                {chartScope === 'selected' ? (
                  <BarChart data={selectedMonthBarData} barSize={46} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="metric" axisLine={false} tickLine={false} tick={{ fontSize: 12.5, fill: '#475569', fontWeight: 600 }} />
                    <YAxis width={36} domain={[0, maxLeftAxis]} allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      formatter={(val) => [val, activeMonthObj.fullLabel]}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
                        fontSize: '12.5px',
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {selectedMonthBarData.map((entry, index) => (
                        <Cell key={`bar-cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <BarChart
                    data={areaChartData}
                    margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
                    onClick={(state) => {
                      if (state && state.activeLabel) {
                        const matched = areaChartData.find((d) => d.name === state.activeLabel);
                        if (matched) setSelectedMonth(matched.key);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis width={36} domain={[0, maxLeftAxis]} allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
                        fontSize: '12.5px',
                      }}
                    />
                    <Bar dataKey="members" name="Members" fill="#dc3545" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="businesses" name="Businesses" fill="#0f172a" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="events" name="Events" fill="#0dcaf0" radius={[5, 5, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Member Statistics (Month-Synced Donut Ring + Ratio Bars) */}
        <div className="col-12 col-lg-5 animate-slide-up" style={{ animationDelay: '0.45s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 d-flex flex-column justify-content-between hover-card">
             <div className="d-flex justify-content-between align-items-start gap-2">
               <div>
                 <h5 className="dash-section-title fw-bold mb-1 d-flex align-items-center gap-2">
                   <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                     <Activity size={16} />
                   </span>
                   <span className="text-truncate">Member Statistics</span>
                 </h5>
                 <p className="text-muted mb-2" style={{ fontSize: '12.5px' }}>
                   Active vs inactive split • {activeMonthObj.fullLabel}
                 </p>
               </div>
               <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 fw-semibold" style={{ fontSize: '11.5px' }}>
                 {activeMonthObj.shortLabel}
               </span>
             </div>

             <div className="radar-chart-box position-relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={donutData}
                     cx="50%"
                     cy="50%"
                     innerRadius={54}
                     outerRadius={76}
                     paddingAngle={totalMemberPool > 0 ? 3 : 0}
                     dataKey="value"
                     stroke="none"
                   >
                     {donutData.map((entry, idx) => (
                       <Cell key={`donut-cell-${idx}`} fill={entry.color} />
                     ))}
                   </Pie>
                   {totalMemberPool > 0 && (
                     <Tooltip
                       contentStyle={{
                         borderRadius: '12px',
                         border: '1px solid #e2e8f0',
                         boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
                         fontSize: '12.5px',
                       }}
                     />
                   )}
                 </PieChart>
               </ResponsiveContainer>
               <div
                 className="position-absolute top-50 start-50 translate-middle text-center"
                 style={{ pointerEvents: 'none' }}
               >
                 <div className="fw-bold text-dark" style={{ fontSize: '20px', lineHeight: '1.1' }}>
                   {totalMemberPool}
                 </div>
                 <div className="text-muted fw-medium" style={{ fontSize: '11px' }}>
                   {activeMonthObj.shortLabel} Joined
                 </div>
               </div>
             </div>

             <div className="d-flex flex-column gap-2 mt-2 pt-3 border-top">
               <div>
                 <div className="d-flex justify-content-between mb-1" style={{ fontSize: '12.5px' }}>
                   <span className="fw-semibold text-dark d-flex align-items-center gap-2">
                     <span className="rounded-circle bg-danger d-inline-block" style={{ width: '7px', height: '7px' }}></span>
                     Active Members ({activeCount})
                   </span>
                   <span className="fw-bold text-danger">{activePct}%</span>
                 </div>
                 <div className="progress rounded-pill" style={{ height: '7px', backgroundColor: '#f1f5f9' }}>
                   <div className="progress-bar bg-danger rounded-pill" style={{ width: `${activePct}%` }}></div>
                 </div>
               </div>

               <div>
                 <div className="d-flex justify-content-between mb-1" style={{ fontSize: '12.5px' }}>
                   <span className="fw-semibold text-dark d-flex align-items-center gap-2">
                     <span className="rounded-circle bg-dark d-inline-block" style={{ width: '7px', height: '7px' }}></span>
                     Inactive Members ({inactiveCount})
                   </span>
                   <span className="fw-bold text-secondary">{inactivePct}%</span>
                 </div>
                 <div className="progress rounded-pill" style={{ height: '7px', backgroundColor: '#f1f5f9' }}>
                   <div className="progress-bar bg-dark rounded-pill" style={{ width: `${inactivePct}%` }}></div>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* 4. Batch Overview */}
        <div className="col-12 col-lg-6 animate-slide-up" style={{ animationDelay: '0.55s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 hover-card">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
              <h5 className="dash-section-title fw-bold mb-0 d-flex align-items-center gap-2">
                <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                  <Users size={16} />
                </span>
                <span className="text-truncate">Batch Overview</span>
              </h5>
              <button type="button" onClick={() => navigate('/admin/batches')} className="btn btn-sm btn-light border rounded-pill px-3 flex-shrink-0 btn-pill-hover d-inline-flex align-items-center gap-1 fw-medium" style={{ fontSize: '12px' }}>
                View All <ArrowRight size={13}/>
              </button>
            </div>
            <div className="bg-danger bg-opacity-10 p-2 px-3 rounded-3 mb-3 d-flex align-items-center gap-2 text-danger fw-semibold border border-danger border-opacity-10" style={{ fontSize: '13px' }}>
               <Users size={16} className="flex-shrink-0"/> <span className="text-truncate">{stats.totalBatches} Batches • {stats.assignedMembers} Members Assigned</span>
            </div>
            <div className="d-flex flex-column gap-2">
              {batches.map(b => (
                <div key={b.id} onClick={() => navigate('/admin/batches')} className="dash-list-row rounded-3 border d-flex justify-content-between align-items-center gap-2 cursor-pointer transition-all">
                  <div style={{ minWidth: 0 }}>
                    <h6 className="fw-bold mb-0 text-dark text-truncate" style={{ fontSize: '14px' }}>{b.name}</h6>
                    <span className="text-muted" style={{ fontSize: '12.5px' }}>{b.members.length} / {b.maxMembers} Members</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-shrink-0">
                    <span className={`badge ${b.status === 'Full' ? 'bg-danger' : 'bg-success'} bg-opacity-10 text-${b.status === 'Full' ? 'danger' : 'success'} rounded-pill px-2 py-1 fw-semibold`} style={{ fontSize: '11.5px' }}>{b.status}</span>
                    <ChevronRight size={17} className="text-muted row-chevron" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. Upcoming Events */}
        <div className="col-12 col-lg-6 animate-slide-up" style={{ animationDelay: '0.65s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 hover-card">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
              <h5 className="dash-section-title fw-bold mb-0 d-flex align-items-center gap-2">
                <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                  <Calendar size={16} />
                </span>
                <span className="text-truncate">Upcoming Events</span>
              </h5>
              <button type="button" onClick={() => navigate('/admin/meetings')} className="btn btn-sm btn-light border rounded-pill px-3 flex-shrink-0 btn-pill-hover d-inline-flex align-items-center gap-1 fw-medium" style={{ fontSize: '12px' }}>
                View All <ArrowRight size={13}/>
              </button>
            </div>
            <div className="d-flex flex-column gap-2">
              {upcomingEvents.length === 0 ? (
                <div className="text-center py-4 bg-light rounded-3 border">
                  <p className="text-muted mb-0" style={{ fontSize: '13px' }}>No upcoming events.</p>
                </div>
              ) : (
                upcomingEvents.map(e => (
                  <div key={e.id} onClick={() => navigate('/admin/meetings')} className="dash-list-row rounded-3 border d-flex gap-3 align-items-center cursor-pointer transition-all">
                    <div className="event-date-box rounded-3 p-2 text-center flex-shrink-0" style={{ width: '54px' }}>
                      <span className="text-danger fw-bold d-block" style={{ fontSize: '10.5px', letterSpacing: '0.03em' }}>
                        {new Date(e.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                      </span>
                      <span className="fw-bold text-dark" style={{ fontSize: '17px', lineHeight: '1.2' }}>
                        {new Date(e.date).getDate()}
                      </span>
                    </div>
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <h6 className="fw-bold text-dark mb-1 text-truncate" style={{ fontSize: '14px' }}>{e.title}</h6>
                      <div className="d-flex align-items-center flex-wrap gap-2 text-muted" style={{ fontSize: '12px' }}>
                        <span className="d-inline-flex align-items-center gap-1"><Clock size={12}/> {e.startTime} - {e.endTime}</span>
                        <span className="d-inline-flex align-items-center gap-1"><MapPin size={12}/> {e.location || 'Online'}</span>
                      </div>
                    </div>
                    <div className="align-self-center flex-shrink-0">
                      <span className={`badge bg-${e.status === 'Upcoming' ? 'primary' : 'success'} bg-opacity-10 text-${e.status === 'Upcoming' ? 'primary' : 'success'} rounded-pill px-2 py-1 fw-semibold`} style={{ fontSize: '11.5px' }}>{e.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* 6. Recent Activities */}
        <div className="col-12 col-lg-6 animate-slide-up" style={{ animationDelay: '0.75s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 hover-card">
            <h5 className="dash-section-title fw-bold mb-3 d-flex align-items-center gap-2">
              <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                <Bell size={16} />
              </span>
              <span className="text-truncate">Recent Activities</span>
            </h5>
            <div className="d-flex flex-column gap-2">
              {recentUsers.map((u, idx) => (
                <div key={u.id} className="d-flex gap-3 align-items-center p-2 rounded-3 hover-bg-light transition-all">
                  <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0 border border-danger border-opacity-10 overflow-hidden" style={{ width: '38px', height: '38px', fontSize: '14px' }}>
                    {getMediaUrl(u.profileImage) ? <img src={getMediaUrl(u.profileImage)} alt={u.business?.fullName || u.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (u.business?.businessName?.charAt(0) || 'U')}
                  </div>
                  <div className={`flex-grow-1 ${idx !== recentUsers.length - 1 ? 'border-bottom pb-2' : ''}`} style={{ minWidth: 0 }}>
                    <p className="mb-0 text-secondary" style={{ fontSize: '13.5px', wordBreak: 'break-word' }}>
                      <strong className="text-dark">{u.business?.fullName || u.username}</strong> joined as a new member.
                    </p>
                    <span className="text-muted d-inline-flex align-items-center gap-1" style={{ fontSize: '11.5px' }}>
                      <Clock size={11} /> {new Date(u.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 7. Quick Actions */}
        <div className="col-12 col-lg-6 animate-slide-up" style={{ animationDelay: '0.85s' }}>
          <div className="card border-0 shadow-sm rounded-4 bg-white dash-card-pad h-100 hover-card">
             <h5 className="dash-section-title fw-bold mb-3 d-flex align-items-center gap-2">
               <span className="section-icon-pill bg-danger bg-opacity-10 text-danger">
                 <CheckCircle size={16} />
               </span>
               <span className="text-truncate">Quick Actions</span>
             </h5>
             <div className="row g-2">
               {[
                 { label: 'Create Event', icon: <Calendar size={20}/>, path: '/admin/meetings' },
                 { label: 'Send Announcement', icon: <Megaphone size={20}/>, path: '/admin/announcements' },
                 { label: 'Manage Batches', icon: <Users size={20}/>, path: '/admin/batches' },
                 { label: 'Add Member', icon: <Plus size={20}/>, path: '/admin/requests' },
                 { label: 'Update Settings', icon: <Briefcase size={20}/>, path: '/admin/settings' },
               ].map((action, i) => (
                 <div className="col-6 col-sm-4" key={i}>
                   <button type="button" onClick={() => navigate(action.path)} className="btn w-100 py-3 px-2 rounded-4 d-flex flex-column align-items-center justify-content-center gap-2 action-btn h-100">
                     <div className="action-icon-wrap rounded-3 d-flex align-items-center justify-content-center">
                       {action.icon}
                     </div>
                     <span className="fw-semibold text-center" style={{ fontSize: '12.5px', lineHeight: '1.3' }}>{action.label}</span>
                   </button>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* CSS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .dash-mgmt-wrapper {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 14px;
          color: #0f172a;
          padding-bottom: 36px;
          overflow-x: clip;
        }
        
        .welcome-banner {
          background: linear-gradient(135deg, #ffffff 0%, #fff5f6 65%, #ffecee 100%);
          padding: 22px 26px;
          border-radius: 18px;
          border: 1px solid #f1f5f9;
          border-left: 4px solid #dc3545;
          box-shadow: 0 6px 20px -6px rgba(15, 23, 42, 0.06);
        }

        .dash-welcome-title {
          font-size: 22px;
          letter-spacing: -0.02em;
        }

        .dash-subtitle {
          font-size: 13.5px;
        }

        .admin-date-pill {
          min-width: 165px;
        }

        .stat-card-mini {
          padding: 18px 20px;
          border-color: #e2e8f0 !important;
          box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.05) !important;
        }

        .stat-card-mini::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          opacity: 0.85;
        }
        .stat-accent-danger::before { background: #dc3545; }
        .stat-accent-primary::before { background: #0d6efd; }
        .stat-accent-success::before { background: #198754; }
        .stat-accent-warning::before { background: #ffc107; }

        .stat-icon-box {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-val {
          font-size: 24px;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }

        .stat-lbl {
          font-size: 12.5px;
        }

        .dash-card-pad {
          padding: 22px 24px;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 4px 18px -6px rgba(15, 23, 42, 0.06) !important;
        }

        .dash-section-title {
          font-size: 16px;
          letter-spacing: -0.01em;
        }

        .section-icon-pill {
          width: 30px;
          height: 30px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .month-select-control {
          width: auto !important;
          max-width: 100%;
          min-width: 165px;
          padding-right: 34px !important;
        }

        .snapshot-tile {
          min-width: 0;
          background: #f8fafc;
          border-color: #e2e8f0 !important;
        }
        .snapshot-members { border-left: 3px solid #dc3545 !important; }
        .snapshot-businesses { border-left: 3px solid #0f172a !important; }
        .snapshot-events { border-left: 3px solid #0dcaf0 !important; }

        .snapshot-lbl {
          font-size: 11.5px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .snapshot-val {
          font-size: 16px;
          font-variant-numeric: tabular-nums;
        }

        .area-chart-box {
          width: 100%;
          height: 215px;
        }

        .radar-chart-box {
          width: 100%;
          height: 185px;
        }

        .event-date-box {
          background: linear-gradient(180deg, #fff5f6 0%, #f8fafc 100%);
          border: 1px solid #fecdd3;
        }

        .dash-list-row {
          padding: 13px 16px;
          border-color: #e2e8f0 !important;
          background: #ffffff;
        }
        .dash-list-row:hover {
          background-color: #fff9fa;
          border-color: #fecdd3 !important;
          transform: translateX(3px);
          box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.08);
        }
        .dash-list-row:hover .row-chevron {
          transform: translateX(3px);
          color: #dc3545 !important;
        }
        .row-chevron {
          transition: transform 0.2s ease, color 0.2s ease;
        }

        .month-chip-btn {
          font-size: 12px;
          font-family: 'Inter', sans-serif;
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
        }
        .month-chip-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
        }

        .month-chips-scroll::-webkit-scrollbar {
          height: 4px;
        }
        .month-chips-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 999px;
        }

        .btn-pill-hover {
          transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
        }
        .btn-pill-hover:hover {
          transform: translateY(-1px);
          background-color: #fff1f2 !important;
          border-color: #fecdd3 !important;
          color: #dc3545 !important;
        }

        .hover-card {
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
        }
        .hover-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px -8px rgba(15, 23, 42, 0.09) !important;
        }

        .hover-lift { transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.25s ease; }
        .hover-lift:hover { transform: translateY(-3px); border-color: #fecdd3 !important; box-shadow: 0 12px 24px -6px rgba(15, 23, 42, 0.09) !important; }

        .hover-lift-sm { transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease; }
        .hover-lift-sm:hover { transform: translateY(-2px); border-color: #cbd5e1 !important; box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06); }

        .hover-bg-light:hover { background-color: #f8fafc; }
        .cursor-pointer { cursor: pointer; }
        .transition-all { transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1); }
        
        .action-btn {
          background-color: #fff5f6 !important;
          color: #dc3545 !important;
          border: 1px solid #ffe4e6 !important;
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease, box-shadow 0.22s ease, border-color 0.2s ease;
        }
        .action-icon-wrap {
          width: 38px;
          height: 38px;
          background-color: rgba(220, 53, 69, 0.1);
          transition: background-color 0.2s ease;
        }
        .action-btn:hover {
          background-color: #dc3545 !important;
          border-color: #dc3545 !important;
          color: #fff !important;
          transform: translateY(-3px);
          box-shadow: 0 10px 20px -4px rgba(220, 53, 69, 0.3);
        }
        .action-btn:hover .action-icon-wrap {
          background-color: rgba(255, 255, 255, 0.18);
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }

        .custom-input {
          background-color: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          color: #0f172a !important;
          padding: 8px 12px !important;
          border-radius: 10px !important;
          font-size: 13px !important;
          font-family: 'Inter', sans-serif !important;
          transition: all 0.2s ease;
        }
        .custom-input:focus {
          background-color: #fff !important;
          border-color: #dc3545 !important;
          box-shadow: 0 0 0 0.2rem rgba(220,53,69,0.1) !important;
        }
        
        @media (max-width: 768px) {
          .dash-mgmt-wrapper {
            font-size: 13.5px;
            padding-bottom: 24px;
          }
          .welcome-banner {
            padding: 16px 15px;
            border-radius: 16px;
          }
          .dash-welcome-title {
            font-size: 19px;
          }
          .dash-subtitle {
            font-size: 12.5px;
          }
          .admin-header-actions,
          .admin-date-pill {
            width: 100%;
          }
          .stat-card-mini {
            padding: 13px 14px;
            border-radius: 14px !important;
          }
          .stat-icon-box {
            width: 38px;
            height: 38px;
          }
          .stat-val {
            font-size: 19px;
          }
          .stat-lbl {
            font-size: 11.5px;
          }
          .stat-trend-row {
            margin-top: 10px !important;
            padding-top: 8px !important;
            font-size: 11px !important;
          }
          .dash-card-pad {
            padding: 16px 15px;
            border-radius: 16px !important;
          }
          .dash-section-title {
            font-size: 15px;
          }
          .month-select-control {
            width: 100% !important;
            padding: 8px 34px 8px 12px !important;
            font-size: 12.5px !important;
          }
          .snapshot-tile {
            padding: 8px 9px !important;
          }
          .snapshot-lbl {
            font-size: 10.5px;
          }
          .snapshot-val {
            font-size: 14px;
          }
          .area-chart-box {
            height: 185px;
          }
          .radar-chart-box {
            height: 168px;
          }
          .dash-list-row {
            padding: 11px 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;