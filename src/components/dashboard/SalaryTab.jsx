import React from 'react';

const SalaryTab = () => {
  return (
    <>
      <h1 className="dashboard-title">Salary & Earnings</h1>
      <div className="salary-stats">
        <div className="kpi-card glass">
          <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Net Salary (Month)</h3>
            <p>$4,500.00</p>
          </div>
        </div>
        <div className="kpi-card glass">
          <div className="kpi-icon" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
          </div>
          <div className="kpi-info">
            <h3>Bonus Earned</h3>
            <p>$250.00</p>
          </div>
        </div>
      </div>
      <div className="chart-card">
        <h3>Salary History</h3>
        <div className="attendance-table">
          <div className="table-header">
            <span>Month</span>
            <span>Basic Pay</span>
            <span>Allowances</span>
            <span>Net Amount</span>
          </div>
          <div className="table-row">
            <span>March 2024</span>
            <span>$3,800.00</span>
            <span>$700.00</span>
            <span className="emp-name">$4,500.00</span>
          </div>
          <div className="table-row">
            <span>February 2024</span>
            <span>$3,800.00</span>
            <span>$650.00</span>
            <span className="emp-name">$4,450.00</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default SalaryTab;
