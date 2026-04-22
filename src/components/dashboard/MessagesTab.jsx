import React from 'react';
import './MessagesTab.css';

const MessagesTab = () => {
  return (
    <>
      <h1 className="dashboard-title">Messages</h1>
      <div className="messages-layout">
        <div className="messages-list">
          {[
            { sender: 'Jane Smith (HR)', msg: 'Working on the final designs.', time: '10:45 AM' },
            { sender: 'Michael Scott', msg: 'Meeting at 2 PM today.', time: '09:30 AM' },
            { sender: 'System Admin', msg: 'Please update your profile.', time: 'Yesterday' }
          ].map((msg, idx) => (
            <div key={idx} className="msg-row">
              <div className="msg-avatar">{msg.sender[0]}</div>
              <div className="msg-info">
                <div className="msg-top">
                  <h4>{msg.sender}</h4>
                  <span>{msg.time}</span>
                </div>
                <p>{msg.msg}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default MessagesTab;
