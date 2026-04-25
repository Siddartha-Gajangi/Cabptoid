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
    <div className="login-container">
      <form onSubmit={handleSubmit}>
        <h2>Employee Portal</h2>
        {error && <p className="error-message">{error}</p>}

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Loading..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;