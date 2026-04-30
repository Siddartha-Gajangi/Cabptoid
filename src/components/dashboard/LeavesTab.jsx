import React, { useState } from 'react';
import './LeavesTab.css';

const LeavesTab = ({
  setActiveTab,
  setIsApplyLeaveModalOpen,
  leaveSummary,
  leaveRecords,
  monthData,
  calendarDays,
  viewingDate,
  handlePrevMonth,
  handleNextMonth
}) => {
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredRecords = statusFilter === 'all' 
    ? leaveRecords 
    : leaveRecords.filter(record => (record.status || 'pending').toLowerCase() === statusFilter.toLowerCase());

  const handleStatusClick = (status) => {
    setStatusFilter(prev => prev === status ? 'all' : status);
  };

  const currentMonthYear = viewingDate ? viewingDate.toLocaleString('default', { month: 'long', year: 'numeric' }) : 'April 2026';

  return (
    <div className="leaves-container">
      <div className="tab-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="breadcrumb" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><polyline points="15 18 9 12 15 6" /></svg>
            Back to Dashboard
          </div>
          <h1 className="dashboard-title" style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>Leave Management</h1>
        </div>
        <button className="btn-primary" onClick={() => setIsApplyLeaveModalOpen(true)} style={{ padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 5v14M5 12h14" /></svg>
          Apply for Leave
        </button>
      </div>

      <div className="leaves-layout-grid">
        <div className="calendar-section">
          <div className="calendar-card">
            <div className="calendar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div className="calendar-nav" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button className="nav-btn" onClick={handlePrevMonth}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <h3 style={{ margin: 0, minWidth: '140px', textAlign: 'center' }}>{currentMonthYear}</h3>
                <button className="nav-btn" onClick={handleNextMonth}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </div>
              <div className="calendar-legend-compact" style={{ display: 'flex', gap: '0.5rem' }}>
                <span className="legend-dot present" title="Present"></span>
                <span className="legend-dot absent" title="Absent"></span>
                <span className="legend-dot leave" title="Leave"></span>
                <span className="legend-dot holiday" title="Holiday"></span>
                <span className="legend-dot sunday" title="Sunday"></span>
              </div>
            </div>

            <div className="calendar-grid">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(day => (
                <div key={day} className="calendar-day-label">{day}</div>
              ))}

              {[...Array((new Date(viewingDate.getFullYear(), viewingDate.getMonth(), 1).getDay() + 6) % 7)].map((_, i) => (
                <div key={`empty-${i}`} className="calendar-day empty"></div>
              ))}

              {calendarDays.map(date => {
                const dateStr = date.toISOString().split('T')[0];
                const dayInfo = monthData[dateStr];
                const isToday = dateStr === new Date().toISOString().split('T')[0];
                const isSunday = date.getDay() === 0;
                
                // Determine display status (priority: Holiday > Leave > Present/Absent)
                const statusClass = dayInfo?.status || (isSunday ? 'sunday' : '');
                const tooltipText = dayInfo ? `${dayInfo.name || ''} (${dayInfo.status || ''})` : (isSunday ? 'Sunday' : '');

                return (
                  <div 
                    key={dateStr} 
                    className={`calendar-day ${statusClass} ${isToday ? 'today' : ''}`}
                    data-tooltip={tooltipText || date.toLocaleDateString()}
                  >
                    <span className="day-number">{date.getDate()}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="stats-section">
          <div className="compact-stats-grid">
            <div 
              className={`stat-item ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
              style={{ cursor: 'pointer' }}
            >
              <span className="stat-label">Total Balance</span>
              <span className="stat-value">{leaveSummary.balance || 0}</span>
            </div>
            <div 
              className={`stat-item ${statusFilter === 'approved' ? 'active' : ''}`}
              onClick={() => handleStatusClick('approved')}
              style={{ cursor: 'pointer' }}
            >
              <span className="stat-label">Approved</span>
              <span className="stat-value" style={{ color: '#10b981' }}>{leaveSummary.approved || 0}</span>
            </div>
            <div 
              className={`stat-item ${statusFilter === 'pending' ? 'active' : ''}`}
              onClick={() => handleStatusClick('pending')}
              style={{ cursor: 'pointer' }}
            >
              <span className="stat-label">Pending</span>
              <span className="stat-value" style={{ color: '#eab308' }}>{leaveSummary.pending || 0}</span>
            </div>
            <div 
              className={`stat-item ${statusFilter === 'rejected' ? 'active' : ''}`}
              onClick={() => handleStatusClick('rejected')}
              style={{ cursor: 'pointer' }}
            >
              <span className="stat-label">Rejected</span>
              <span className="stat-value" style={{ color: '#ef4444' }}>{leaveSummary.rejected || 0}</span>
            </div>
          </div>
          
          <div className="quick-info-card">
            <h4>Quick Stats</h4>
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: '65%' }}></div>
            </div>
            <p>You have used 65% of your allocated leaves for this year.</p>
          </div>
        </div>
      </div>

      <div className="history-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h3 style={{ margin: 0 }}>My Leave History</h3>
            {statusFilter !== 'all' && (
              <span className="filter-tag" onClick={() => setStatusFilter('all')}>
                {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} x
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Showing {filteredRecords.length} entries</span>
        </div>
        <div className="attendance-table">
          <div className="table-header">
            <span>From Date</span>
            <span>To Date</span>
            <span>Reason</span>
            <span>Status</span>
          </div>
          <div className="table-body">
            {filteredRecords && filteredRecords.length > 0 ? (
              filteredRecords.map((record, index) => (
                <div className="table-row" key={record.id || index}>
                  <span className="emp-name" style={{ fontWeight: 600 }}>{record.fromDate || 'N/A'}</span>
                  <span>{record.toDate || 'N/A'}</span>
                  <span style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{record.reason || 'N/A'}</span>
                  <span className={`status-badge badge-${(record.status || 'pending').toLowerCase()}`}>
                    {record.status || 'Pending'}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" width="40" height="40" style={{ opacity: 0.3 }}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" /></svg>
                No {statusFilter !== 'all' ? statusFilter : ''} leave applications found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeavesTab;
