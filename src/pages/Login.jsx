import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import '../App.css';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // 🛡️ PRE-LOGIN CLEANUP: Clear any stale session data before attempting new login
    const keysToClear = ['token', 'userId', 'employeeId', 'username', 'loginUsername', 'firstName', 'lastName', 'email'];
    keysToClear.forEach(k => localStorage.removeItem(k));

    try {
      const trimmedUsername = username.trim();
      
      // Using relative path to go through Vite proxy (handles CORS and port issues automatically)
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ username: trimmedUsername, password }),
      });

      // Handle non-JSON or empty responses gracefully
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        // Show specific server error or default to 'Invalid credentials'
        const errorMsg = (data && data.message) || (typeof data === 'string' ? data : 'Invalid credentials');
        throw new Error(errorMsg);
      }

      if (!data || !data.token) {
        throw new Error('Login failed: No token received from server');
      }

      // ✅ STORE NEW FRESH DATA
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username || trimmedUsername);
      localStorage.setItem('loginUsername', data.username || trimmedUsername); // Scoping key
      localStorage.setItem('firstName', data.firstName || '');
      localStorage.setItem('lastName', data.lastName || '');
      localStorage.setItem('email', data.email || '');
      localStorage.setItem('employeeId', data.employeeId || '');
      localStorage.setItem('userId', data.id || '');

      console.log("Login success:", data.username);
      navigate('/dashboard');

    } catch (err) {
      console.error("Login Error:", err.message);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-graphic-side">
        <div className="graphic-content">

          <h1>Empowering your workday.</h1>
          <p>Sign in to your neo-morphic command center to seamlessly manage your tasks, attendance, leaves, and collaboration all in one beautiful place.</p>
        </div>
        <img src="/login_banner.png" alt="Cabptoid 3D Abstract" className="login-hero-img" />
      </div>
      <div className="login-form-side">
        <div className="login-form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-header">
              <img 
                src="https://cabptoidsolutions.com/assets/images/logo/logo.svg" 
                alt="Cabptoid logo" 
                className="login-form-logo"
              />
              <p>Welcome back! Please enter your details.</p>
            </div>
            
            {error && <div className="error-message">{error}</div>}

            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" disabled={isLoading} className="login-btn">
              {isLoading ? "Authenticating..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;