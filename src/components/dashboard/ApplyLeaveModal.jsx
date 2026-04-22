import React from 'react';
import './ApplyLeaveModal.css';

const ApplyLeaveModal = ({ 
  isApplyLeaveModalOpen, 
  setIsApplyLeaveModalOpen, 
  handleApplyLeaveSubmit, 
  applyLeaveData, 
  setApplyLeaveData 
}) => {
  if (!isApplyLeaveModalOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass">
        <div className="modal-header">
          <h2>Apply for Leave</h2>
          <button className="close-btn" onClick={() => setIsApplyLeaveModalOpen(false)}>&times;</button>
        </div>
        <form onSubmit={handleApplyLeaveSubmit} className="task-form">
          <div className="form-group">
            <label>From Date</label>
            <input
              type="date"
              required
              value={applyLeaveData.fromDate}
              onChange={(e) => setApplyLeaveData({ ...applyLeaveData, fromDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input
              type="date"
              required
              value={applyLeaveData.toDate}
              onChange={(e) => setApplyLeaveData({ ...applyLeaveData, toDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Reason</label>
            <textarea
              placeholder="Enter reason for leave..."
              required
              value={applyLeaveData.reason}
              onChange={(e) => setApplyLeaveData({ ...applyLeaveData, reason: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsApplyLeaveModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Submit Application</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeaveModal;
