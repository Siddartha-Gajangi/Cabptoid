import React, { useState, useEffect } from 'react';
import './SettingsTab.css';

const SettingsTab = ({ language, setLanguage, t }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === null ? true : saved === 'true';
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setFormStatus({ type: '', message: '' });
    
    if (passwords.new !== passwords.confirm) {
      setFormStatus({ type: 'error', message: "New passwords do not match!" });
      return;
    }

    setIsSubmitting(true);
    try {
      const userId = localStorage.getItem('userId');
      const token = localStorage.getItem('token');
      
      const response = await fetch(`/users/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: userId,
          oldPassword: passwords.old,
          newPassword: passwords.new
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update password. Please check your old password.');
      }

      setFormStatus({ type: 'success', message: 'Password updated successfully!' });
      
      // Clear form after success
      setTimeout(() => {
        setShowPasswordForm(false);
        setPasswords({ old: '', new: '', confirm: '' });
        setFormStatus({ type: '', message: '' });
      }, 2000);

    } catch (err) {
      setFormStatus({ type: 'error', message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
    
    // Support RTL for Arabic
    if (newLang === 'ar') {
      document.body.dir = 'rtl';
    } else {
      document.body.dir = 'ltr';
    }
  };

  return (
    <>
      <h1 className="dashboard-title">{t.settings}</h1>
      <div className="settings-grid">
        <div className="settings-section">
          <h3>{t.accountSettings}</h3>
          <div className="setting-control">
            <span>{t.changePassword}</span>
            <button className="btn-secondary small" onClick={() => setShowPasswordForm(!showPasswordForm)}>
              {showPasswordForm ? t.cancel : t.edit}
            </button>
          </div>
          
          {showPasswordForm && (
            <form className="password-change-form" onSubmit={handlePasswordChange}>
              {formStatus.message && (
                <div className={`status-message ${formStatus.type}`} style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  marginBottom: '1rem',
                  fontSize: '0.85rem',
                  backgroundColor: formStatus.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  color: formStatus.type === 'error' ? '#f87171' : '#10b981',
                  border: `1px solid ${formStatus.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`
                }}>
                  {formStatus.message}
                </div>
              )}
              <div className="form-group-mini">
                <input 
                  type="password" 
                  placeholder={t.oldPassword} 
                  required 
                  value={passwords.old}
                  onChange={(e) => setPasswords({...passwords, old: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group-mini">
                <input 
                  type="password" 
                  placeholder={t.newPassword} 
                  required 
                  value={passwords.new}
                  onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group-mini">
                <input 
                  type="password" 
                  placeholder={t.confirmPassword} 
                  required 
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>
              <button 
                type="submit" 
                className="btn-primary small" 
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : t.updatePassword}
              </button>
            </form>
          )}

          <div className="setting-control">
            <span>{t.emailNotifications}</span>
            <input type="checkbox" defaultChecked />
          </div>
        </div>
        <div className="settings-section">
          <h3>{t.display}</h3>
          <div className="setting-control">
            <span>{t.darkMode}</span>
            <input 
              type="checkbox" 
              checked={darkMode} 
              onChange={(e) => setDarkMode(e.target.checked)} 
            />
          </div>
          <div className="setting-control">
            <span>{t.language}</span>
            <select value={language} onChange={handleLanguageChange}>
              <option value="en">English (US)</option>
              <option value="es">Spanish</option>
              <option value="ar">Dubai (Corporate)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="te">Telugu (తెలుగు)</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsTab;
