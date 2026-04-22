import React from 'react';
import './TasksTab.css';

const TasksTab = ({ tasks, setActiveTab, handleEditTask }) => {
  return (
    <>
      <div className="tab-header">
        <div className="breadcrumb" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="15 18 9 12 15 6" /></svg>
          Back to Dashboard
        </div>
        <h1 className="dashboard-title">Project Tasks</h1>
      </div>

      <div className="clean-task-container">
        {tasks.length === 0 ? (
          <div className="empty-state-large">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" width="64" height="64"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
            <p>No tasks found. Start by adding your first project task.</p>
          </div>
        ) : (
          <div className="task-vertical-list">
            {tasks.map((task) => (
              <div className="task-row-item" key={task.id}>
                <div className={`status-indicator indicator-${task.status.toLowerCase()}`}></div>
                <div className="task-row-content">
                  <div className="task-row-main">
                    <h4>{task.title}</h4>
                    <div className={`task-row-badge badge-${task.status.toLowerCase()}`}>
                      {task.status}
                    </div>
                  </div>
                  <p>{task.description || 'No description provided.'}</p>
                </div>
                <div className="task-actions-group">
                  <button className="task-action-btn edit" onClick={() => handleEditTask(task)} title="Update Task">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default TasksTab;
