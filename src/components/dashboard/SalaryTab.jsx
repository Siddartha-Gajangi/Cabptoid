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
    basic: 380000,
    allowances: 70000,
    bonus: 25000,
    deductions: 20000,
  };

  const netSalary =
    salaryData.basic +
    salaryData.allowances +
    salaryData.bonus -
    salaryData.deductions;

  const history = [
    { month: 'March 2024', basic: 380000, allowances: 70000 },
    { month: 'February 2024', basic: 380000, allowances: 65000 },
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
            const total = item.basic + item.allowances;
            return (
              <div className="table-row" key={index}>
                <span>{item.month}</span>
                <span>{formatCurrency(item.basic)}</span>
                <span>{formatCurrency(item.allowances)}</span>
                <span>{formatCurrency(total)}</span>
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
            <span>Allowances</span>
            <span>{formatCurrency(salaryData.allowances)}</span>
          </div>
          <div className="table-row">
            <span>Bonus</span>
            <span>{formatCurrency(salaryData.bonus)}</span>
          </div>
          <div className="table-row">
            <span>Deductions</span>
            <span>-{formatCurrency(salaryData.deductions)}</span>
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

      {/* PREMIUM MODAL */}
      {showPayroll && (
        <div className="payroll-overlay">
          <div className="payroll-modal">

            <div className="payroll-header">
              <h2>Payroll Generated</h2>
              <span className="success-badge">✔</span>
            </div>

            <div className="payroll-body">
              <div className="payroll-item">
                <span>Date</span>
                <strong>{new Date().toLocaleDateString()}</strong>
              </div>

              <div className="payroll-item highlight">
                <span>Net Salary</span>
                <strong>{formatCurrency(netSalary)}</strong>
              </div>
            </div>

            <button
              className="close-btn"
              onClick={() => setShowPayroll(false)}
            >
              Close
            </button>

          </div>
        </div>
      )}
    </>
  );
};

export default SalaryTab;