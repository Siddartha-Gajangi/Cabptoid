import React, { useState } from 'react';
import './TopHeader.css';

const TopHeader = ({ isProfileOpen, setIsProfileOpen, setActiveTab, handleSignOut, currentUser, loginUsername, isSidebarOpen, setIsSidebarOpen }) => {
  const [hasUnread, setHasUnread] = useState(true);
  // Extracting Initials for Avatar
  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const firstName = localStorage.getItem('firstName');
  const lastName = localStorage.getItem('lastName');
  const username = localStorage.getItem('username');
  const userId = localStorage.getItem('userId');
  
  // Local storage key for profile picture
  const photoKey = `profile_photo_${userId}`;
  const profilePhoto = localStorage.getItem(photoKey);
  
  const fullName = [firstName, lastName].filter(Boolean).join(' ');
  const displayName = fullName || username || 'User';
  const displayRole = username ? `@${username}` : 'Staff Member';

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
      </div>

      <div className="header-profile">
        <div 
          className="header-icon" 
          onClick={() => {
            setActiveTab('notifications');
            setHasUnread(false);
          }} 
          style={{ cursor: 'pointer' }}
          title="Notifications"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
          {hasUnread && <div className="notification-badge"></div>}
        </div>

        <div className="profile-group" onClick={() => setIsProfileOpen(!isProfileOpen)}>
          <div className="profile-avatar">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
            ) : (
              getInitials(displayName)
            )}
          </div>

          <div className="profile-info">
            <h4>{displayName}</h4>
            <p>{displayRole}</p>
          </div>
          {isProfileOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-item" onClick={() => setActiveTab('profile')}>My Profile</div>
              <div className="dropdown-item" onClick={() => setActiveTab('settings')}>Settings</div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item logout" onClick={handleSignOut}>Sign Out</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
