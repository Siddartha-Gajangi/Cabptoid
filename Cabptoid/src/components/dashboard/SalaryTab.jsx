import React, { useState } from 'react';
import './SalaryTab.css';

// KPI Card
const KpiCard = ({ title, value, icon, bg }) => (
  <div className="kpi-card">
    <div className="kpi-icon" style={{ background: bg }}>{icon}</div>
    <div className="kpi-info">
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  </div>
);

// INR Formatter
const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);

const SalaryTab = () => {
  const [showPayroll, setShowPayroll] = useState(false);

  const salaryData = {
    basic: 45000,
    hra: 18000,
    conveyance: 5000,
    medical: 2500,
    special: 9500,
    bonus: 5000,
    pf: 5400,
    pt: 200,
    tds: 1500,
  };

  const totalEarnings =
    salaryData.basic +
    salaryData.hra +
    salaryData.conveyance +
    salaryData.medical +
    salaryData.special +
    salaryData.bonus;

  const totalDeductions =
    salaryData.pf +
    salaryData.pt +
    salaryData.tds;

  const netSalary = totalEarnings - totalDeductions;

  const history = [
    { month: 'March 2024', basic: 45000, total: 73100 },
    { month: 'February 2024', basic: 45000, total: 72500 },
  ];

  return (
    <>
      <h1 className="dashboard-title">Salary</h1>

      {/* KPI */}
      <div className="salary-stats">
        <KpiCard
          title="Net Salary (Month)"
          value={formatCurrency(netSalary)}
          bg="rgba(16, 185, 129, 0.15)"
          icon={<span>💰</span>}
        />
        <KpiCard
          title="Bonus Earned"
          value={formatCurrency(salaryData.bonus)}
          bg="rgba(99, 102, 241, 0.15)"
          icon={<span>⭐</span>}
        />
      </div>

      {/* History */}
      <div className="chart-card">
        <h3>Salary History</h3>

        <div className="attendance-table">
          <div className="table-header">
            <span>Month</span>
            <span>Basic Pay</span>
            <span>Allowances</span>
            <span>Net Amount</span>
          </div>

          {history.map((item, index) => {
            return (
              <div className="table-row" key={index}>
                <span>{item.month}</span>
                <span>{formatCurrency(item.basic)}</span>
                <span>Fixed Monthly</span>
                <span>{formatCurrency(item.total)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payroll Summary */}
      <div className="chart-card">
        <h3>Payroll Summary - April 2024</h3>

        <div className="attendance-table">
          <div className="table-row">
            <span>Basic Pay</span>
            <span>{formatCurrency(salaryData.basic)}</span>
          </div>
          <div className="table-row">
            <span>HRA</span>
            <span>{formatCurrency(salaryData.hra)}</span>
          </div>
          <div className="table-row">
            <span>Other Allowances</span>
            <span>{formatCurrency(salaryData.conveyance + salaryData.medical + salaryData.special)}</span>
          </div>
          <div className="table-row">
            <span>Bonus</span>
            <span>{formatCurrency(salaryData.bonus)}</span>
          </div>
          <div className="table-row">
            <span>Deductions (PF/PT/TDS)</span>
            <span>-{formatCurrency(totalDeductions)}</span>
          </div>

          <div className="table-row net">
            <strong>Net Salary</strong>
            <strong>{formatCurrency(netSalary)}</strong>
          </div>
        </div>

        <button className="generate-btn" onClick={() => setShowPayroll(true)}>
          Generate Payroll
        </button>
      </div>

      {/* PREMIUM MODAL / INVOICE */}
      {showPayroll && (
        <div className="payroll-overlay">
          <div className="payslip-modal">
            <div className="payslip-container" id="printable-payslip">
              <div className="payslip-header">
                <div className="company-info">
                  <h1 className="company-name">CABPTOID PVT. LTD.</h1>
                  <p>Bangalore, Karnataka, India</p>
                </div>
                <div className="payslip-title">
                  <h2>Pay Slip</h2>
                  <p>April 2024</p>
                </div>
              </div>

              <div className="employee-info">
                <div className="info-group">
                  <label>Employee Name:</label>
                  <span>{localStorage.getItem("username") || "Employee User"}</span>
                </div>
                <div className="info-group">
                  <label>Employee ID:</label>
                  <span>EMP-{localStorage.getItem("userId") || "001"}</span>
                </div>
                <div className="info-group">
                  <label>Designation:</label>
                  <span>Software Engineer</span>
                </div>
                <div className="info-group">
                  <label>Bank A/C No:</label>
                  <span>XXXX XXXX 5542</span>
                </div>
              </div>

              <div className="payslip-grid">
                <div className="grid-section">
                  <h3 className="section-title">Earnings</h3>
                  <div className="grid-item">
                    <span>Basic Pay</span>
                    <span>{formatCurrency(salaryData.basic)}</span>
                  </div>
                  <div className="grid-item">
                    <span>HRA</span>
                    <span>{formatCurrency(salaryData.hra)}</span>
                  </div>
                  <div className="grid-item">
                    <span>Conveyance</span>
                    <span>{formatCurrency(salaryData.conveyance)}</span>
                  </div>
                  <div className="grid-item">
                    <span>Medical Allowance</span>
                    <span>{formatCurrency(salaryData.medical)}</span>
                  </div>
                  <div className="grid-item">
                    <span>Special Allowance</span>
                    <span>{formatCurrency(salaryData.special)}</span>
                  </div>
                  <div className="grid-item highlight">
                    <span>Bonus</span>
                    <span>{formatCurrency(salaryData.bonus)}</span>
                  </div>
                  <div className="grid-footer">
                    <span>Total Earnings</span>
                    <span>{formatCurrency(totalEarnings)}</span>
                  </div>
                </div>

                <div className="grid-section">
                  <h3 className="section-title">Deductions</h3>
                  <div className="grid-item">
                    <span>Provident Fund (PF)</span>
                    <span>{formatCurrency(salaryData.pf)}</span>
                  </div>
                  <div className="grid-item">
                    <span>Professional Tax (PT)</span>
                    <span>{formatCurrency(salaryData.pt)}</span>
                  </div>
                  <div className="grid-item">
                    <span>TDS / Income Tax</span>
                    <span>{formatCurrency(salaryData.tds)}</span>
                  </div>
                  <div className="grid-footer">
                    <span>Total Deductions</span>
                    <span>{formatCurrency(totalDeductions)}</span>
                  </div>
                </div>
              </div>

              <div className="net-salary-section">
                <div className="net-amount">
                  <span>Net Salary Payable:</span>
                  <strong>{formatCurrency(netSalary)}</strong>
                </div>
                <p className="amount-words">
                  (In Words: Seventy Three Thousand One Hundred Rupees Only)
                </p>
              </div>

              <div className="payslip-footer">
                <p>This is a computer-generated payslip and does not require a physical signature.</p>
              </div>
            </div>

            <div className="modal-actions">
              <button className="print-btn" onClick={() => window.print()}>
                Download / Print
              </button>
              <button className="close-btn" onClick={() => setShowPayroll(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SalaryTab;
