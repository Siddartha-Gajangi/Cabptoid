import React from 'react';

const EmployeesTab = ({ setActiveTab, actualEmployees, employeeError }) => {
  return (
    <>
      <div className="tab-header">
        <div className="breadcrumb" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="15 18 9 12 15 6" /></svg>
          Back to Dashboard
        </div>
        <h1 className="dashboard-title">Employee Directory</h1>
      </div>

      <div className="chart-card" style={{ minHeight: '400px' }}>
        <h3>Staff Members</h3>
        <div className="attendance-table custom-employee-table">
          <div className="table-header" style={{ gridTemplateColumns: '1.5fr 1.2fr 1fr 0.8fr 1fr' }}>
            <span>EMP Name</span>
            <span>Email Address</span>
            <span>Department</span>
            <span>Role</span>
            <span>Joined On</span>
          </div>
          {actualEmployees.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
              <p>{employeeError || "No employee records found in backend."}</p>
              <p style={{ fontSize: '0.75rem', marginTop: '1rem', opacity: 0.6 }}>The directory will update automatically as new users register.</p>
            </div>
          ) : (
            actualEmployees.map((emp, index) => {
              const fullName = emp.name || emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.username;
              const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
              
              return (
                <div className="table-row" key={index} style={{ gridTemplateColumns: '1.5fr 1.2fr 1fr 0.8fr 1fr', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '36px', 
                      height: '36px', 
                      borderRadius: '50%', 
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      color: 'white'
                    }}>
                      {initials}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="emp-name" style={{ fontWeight: 600 }}>{fullName}</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{emp.employeeId || `EMP-${emp.id}`}</span>
                    </div>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{emp.email || 'N/A'}</span>
                  <span>{emp.dept || emp.department || 'Operations'}</span>
                  <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 700, background: 'rgba(129, 140, 248, 0.1)', padding: '4px 8px', borderRadius: '6px', width: 'fit-content' }}>
                    {emp.role || 'Member'}
                  </span>
                  <span>{emp.joinDate || emp.createdAt ? new Date(emp.joinDate || emp.createdAt).toLocaleDateString() : 'Active'}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};

export default EmployeesTab;
