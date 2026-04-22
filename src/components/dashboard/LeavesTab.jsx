import React from 'react';
import './LeavesTab.css';

const LeavesTab = ({
  setActiveTab,
  setIsApplyLeaveModalOpen,
  leaveSummary,
  leaveRecords,
  monthData,
  calendarDays
}) => {
  return (
    <>
      <div className="tab-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <div className="breadcrumb" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="15 18 9 12 15 6" /></svg>
            Back to Dashboard
          </div>
          <h1 className="dashboard-title" style={{ margin: 0 }}>Leaves</h1>
        </div>
        <button className="btn-primary" onClick={() => setIsApplyLeaveModalOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" style={{ marginRight: '8px' }}><path d="M12 5v14M5 12h14" /></svg>
          Apply Leave
        </button>
      </div>

      <div className="attendance-calendar-section" style={{ marginBottom: '2rem' }}>
        <div className="chart-card calendar-card">
          <div className="calendar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Attendance Calendar — April 2026</h3>
            <div className="calendar-legend" style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><span className="legend-dot present"></span> Present</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><span className="legend-dot absent"></span> Absent</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><span className="legend-dot leave"></span> Leave</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><span className="legend-dot holiday"></span> Holiday</div>
            </div>
          </div>

          <div className="calendar-grid">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="calendar-day-label">{day}</div>
            ))}

            {/* Leading empty days */}
            {[...Array((new Date(2026, 3, 1).getDay() + 6) % 7)].map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day empty"></div>
            ))}

            {calendarDays.map(date => {
              const dateStr = date.toISOString().split('T')[0];
              const dayInfo = monthData[dateStr];
              const isToday = dateStr === '2026-04-16';

              return (
                <div key={dateStr} className={`calendar-day ${dayInfo?.status || ''} ${isToday ? 'today' : ''}`}>
                  <span className="day-number">{date.getDate()}</span>
                  {dayInfo?.name && <span className="holiday-name">{dayInfo.name}</span>}
                  {dayInfo?.type && <span className="leave-type">{dayInfo.type}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Total Leave Balance</h3>
            <p>{leaveSummary.balance || 0}</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Approved</h3>
            <p>{leaveSummary.approved || 0}</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(234, 179, 8, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Pending Requests</h3>
            <p>{leaveSummary.pending || 0}</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(239, 68, 68, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Rejected</h3>
            <p>{leaveSummary.rejected || 0}</p>
          </div>
        </div>
      </div>

      <div className="chart-card" style={{ minHeight: '400px' }}>
        <h3>My Leave History</h3>
        <div className="attendance-table">
          <div className="table-header">
            <span>Applied On</span>
            <span>Type</span>
            <span>Duration</span>
            <span>Status</span>
          </div>
          {leaveRecords && leaveRecords.length > 0 ? (
            leaveRecords.map((record, index) => (
              <div className="table-row" key={record.id || index}>
                <span className="emp-name">{record.appliedOn || record.createdAt || 'N/A'}</span>
                <span>{record.leaveType || record.type || 'N/A'}</span>
                <span>{record.fromDate && record.toDate ? `${record.fromDate} - ${record.toDate}` : (record.fromDate || 'N/A')}</span>
                <span className={`status-badge badge-${(record.status || 'pending').toLowerCase() === 'approved' ? 'present' : (record.status || 'pending').toLowerCase() === 'rejected' ? 'absent' : 'late'}`}>
                  {record.status || 'Pending'}
                </span>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>
              No leave applications found.
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default LeavesTab;
