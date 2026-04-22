import React from 'react';
import './EmployeesTab.css';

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
          <div className="table-header" style={{ gridTemplateColumns: '1.2fr 1.2fr 1fr 0.8fr 1fr' }}>
            <span>EMP Name</span>
            <span>Email Address</span>
            <span>Department</span>
            <span>Role</span>
            <span>Joined On</span>
          </div>
          {actualEmployees.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
              <p>{employeeError || "No employee records found in backend."}</p>
              <p style={{ fontSize: '0.75rem', marginTop: '1rem', opacity: 0.6 }}>Check backend console for Endpoint connection status.</p>
            </div>
          ) : (
            actualEmployees.map((emp, index) => (
              <div className="table-row" key={index} style={{ gridTemplateColumns: '1.2fr 1.2fr 1fr 0.8fr 1fr' }}>
                <span className="emp-name" style={{ fontWeight: 600 }}>{emp.name || emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.username}</span>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{emp.email || 'N/A'}</span>
                <span>{emp.dept || emp.department || 'Staff'}</span>
                <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 700 }}>{emp.role || 'User'}</span>
                <span>{emp.joinDate || emp.createdAt ? new Date(emp.joinDate || emp.createdAt).toLocaleDateString() : 'N/A'}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default EmployeesTab;
