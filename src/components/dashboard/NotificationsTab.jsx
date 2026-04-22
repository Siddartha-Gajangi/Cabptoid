import React from 'react';
import './NotificationsTab.css';

const NotificationsTab = () => {
  return (
    <>
      <h1 className="dashboard-title">Notifications</h1>
      <div className="notifications-container">
        {[
          { title: 'Task Assigned', msg: 'You have been assigned a new task: "Client Review"', time: '2 mins ago', type: 'info' },
          { title: 'Leave Approved', msg: 'Your casual leave for next week has been approved.', time: '1 hour ago', type: 'success' },
          { title: 'System Alert', msg: 'The daily backup was successful.', time: '4 hours ago', type: 'system' }
        ].map((notif, idx) => (
          <div key={idx} className="notif-item">
            <div className={`notif-dot dot-${notif.type}`}></div>
            <div className="notif-content">
              <h4>{notif.title}</h4>
              <p>{notif.msg}</p>
              <span className="notif-time">{notif.time}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default NotificationsTab;
