import React from 'react';
import './TaskModal.css';

const TaskModal = ({ 
  isAddingTask, 
  setIsAddingTask, 
  editingTask, 
  setEditingTask, 
  handleSaveTask, 
  newTask, 
  setNewTask 
}) => {
  if (!isAddingTask) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass" style={{ maxWidth: '550px' }}>
        <div className="modal-header">
          <h2>{editingTask ? 'Update Task' : 'New Task'}</h2>
          <button className="close-btn" onClick={() => { setIsAddingTask(false); setEditingTask(null); setNewTask({ title: '', description: '', status: 'Opened' }); }}>&times;</button>
        </div>
        <form onSubmit={handleSaveTask} className="task-form">
          <div className="form-group">
            <label>Task Title</label>
            <input
              type="text"
              value={newTask.title}
              disabled
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={newTask.description}
              disabled
            />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select
              value={newTask.status}
              onChange={(e) => setNewTask(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="Opened">Opened</option>
              <option value="Done">Done</option>
              <option value="Due">Due</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => { setIsAddingTask(false); setEditingTask(null); setNewTask({ title: '', description: '', status: 'Opened' }); }}>Cancel</button>
            <button type="submit" className="btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
