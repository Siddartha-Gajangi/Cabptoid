import React from 'react';
import './SettingsTab.css';

const SettingsTab = () => {
  return (
    <>
      <h1 className="dashboard-title">Settings</h1>
      <div className="settings-grid">
        <div className="settings-section">
          <h3>Account Settings</h3>
          <div className="setting-control">
            <span>Change Password</span>
            <button className="btn-secondary small">Edit</button>
          </div>
          <div className="setting-control">
            <span>Email Notifications</span>
            <input type="checkbox" defaultChecked />
          </div>
        </div>
        <div className="settings-section">
          <h3>Display</h3>
          <div className="setting-control">
            <span>Dark Mode</span>
            <input type="checkbox" defaultChecked />
          </div>
          <div className="setting-control">
            <span>Language</span>
            <select>
              <option>English (US)</option>
              <option>Spanish</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsTab;
