import React from 'react';
import './ProfileTab.css';

const ProfileTab = () => {

  const firstName = localStorage.getItem('firstName');
  const lastName = localStorage.getItem('lastName');
  const email = localStorage.getItem('email');
  const username = localStorage.getItem('username');
  const employeeId = localStorage.getItem('employeeId');

  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <h1 className="dashboard-title">My Profile</h1>

      <div className="profile-details-card">
        <div className="profile-header-large">
          <div className="profile-avatar-large">
            {getInitials(fullName || username)}
          </div>

          <div className="profile-title-group">
            <h2>{fullName || username || 'Employee'}</h2>
            <p>Staff Member</p>
          </div>
        </div>

        <div className="profile-info-grid">

          <div className="info-item">
            <label>Employee ID</label>
            <p>{employeeId || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Full Name</label>
            <p>{fullName || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Username</label>
            <p>{username || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Email Address</label>
            <p>{email || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Department</label>
            <p>Staff Member</p>
          </div>

        </div>
      </div>
    </>
  );
};

export default ProfileTab;