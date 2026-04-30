import React, { useState } from "react";
import axios from "axios";
import './AttendanceTab.css';

const AttendanceTab = ({
  currentUserId,
  isPunchedIn: propIsPunchedIn,
  punchInTime: propPunchInTime,
  punchOutTime: propPunchOutTime,
  handlePunchIn: propHandlePunchIn,
  handlePunchOut: propHandlePunchOut,
  attendanceRecords = []
}) => {
  const [loading, setLoading] = useState(false);
  const [localIsPunchedIn, setLocalIsPunchedIn] = useState(false);
  const [localPunchInTime, setLocalPunchInTime] = useState("");
  const [localPunchOutTime, setLocalPunchOutTime] = useState("");

  const isActuallyPunchedIn = propIsPunchedIn !== undefined ? propIsPunchedIn : localIsPunchedIn;
  const displayPunchInTime = propPunchInTime || localPunchInTime || "--:--:--";
  const displayPunchOutTime = propPunchOutTime || localPunchOutTime || "--:--:--";

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
  };

  // ✅ PUNCH IN (FIXED)
  const onPunchIn = async () => {
    if (propHandlePunchIn) {
      propHandlePunchIn();
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error("User not authenticated. Please login again.");
      }

      const response = await fetch(`/attendance/punchin`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          id: localStorage.getItem('userId'),
          employeeId: localStorage.getItem('userId'),
          username: localStorage.getItem('username'),
          image: ""
        })
      });

      if (response.ok) {
        setLocalIsPunchedIn(true);
        setLocalPunchInTime(getCurrentTime());
        alert("Punched in successfully!");
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`Punch In Failed: ${errorData.message || response.statusText}`);
      }

    } catch (err) {
      console.error("Punch In Error Details:", err);
      alert(`Error: Connection Failed. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ PUNCH OUT (FIXED)
  const onPunchOut = async () => {
    if (propHandlePunchOut) {
      propHandlePunchOut();
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error("User not authenticated. Please login again.");
      }

      const response = await fetch(`/attendance/punchout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          id: localStorage.getItem('userId'),
          employeeId: localStorage.getItem('userId'),
          username: localStorage.getItem('username'),
          image: ""
        })
      });

      if (response.ok) {
        setLocalIsPunchedIn(false);
        setLocalPunchOutTime(getCurrentTime());
        alert("Punched out successfully!");
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`Punch Out Failed: ${errorData.message || response.statusText}`);
      }

    } catch (err) {
      console.error("Punch Out Error Details:", err);
      alert(`Error: Connection Failed. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", color: "white" }}>
      <div className="tab-header" style={{ marginBottom: "2.5rem" }}>
        <h1 style={{ fontSize: "2rem", color: "#818cf8" }}>My Attendance Log</h1>
        <p style={{ color: "#94a3b8" }}>Daily punch tracking and status overview.</p>
      </div>

      <div className="punch-panel" style={{
        background: "rgba(30, 41, 59, 0.7)",
        backdropFilter: "blur(12px)",
        padding: "2.5rem",
        borderRadius: "20px",
        border: "1px solid rgba(255,255,255,0.08)",
        marginBottom: "3rem",
        display: "flex",
        flexDirection: "column",
        gap: "2rem"
      }}>
        <div className="punch-panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.5rem" }}>Logged User</span>
            <span style={{ fontSize: "1.1rem", fontWeight: "600" }}>
              {localStorage.getItem("username")}
            </span>
          </div>

          <div className="shift-status-container" style={{ textAlign: "right" }}>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.5rem" }}>Shift Status</span>
            <span style={{
              background: isActuallyPunchedIn ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isActuallyPunchedIn ? "#10b981" : "#ef4444",
              padding: "4px 12px",
              borderRadius: "1000px",
              fontSize: "0.85rem",
              fontWeight: "600"
            }}>
              {isActuallyPunchedIn ? "ACTIVE" : "INACTIVE"}
            </span>
          </div>
        </div>

        <div className="punch-buttons" style={{ display: "flex", gap: "1.5rem" }}>
          <button
            onClick={onPunchIn}
            disabled={isActuallyPunchedIn || loading}
            style={{
              flex: 1,
              padding: "16px",
              background: isActuallyPunchedIn
                ? "rgba(255,255,255,0.05)"
                : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: isActuallyPunchedIn ? "default" : "pointer",
              fontWeight: "bold"
            }}
          >
            {loading ? "Processing..." : "PUNCH IN"}
          </button>

          <button
            onClick={onPunchOut}
            disabled={!isActuallyPunchedIn || loading}
            style={{
              flex: 1,
              padding: "16px",
              background: !isActuallyPunchedIn
                ? "rgba(255,255,255,0.05)"
                : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: !isActuallyPunchedIn ? "default" : "pointer",
              fontWeight: "bold"
            }}
          >
            {loading ? "Processing..." : "PUNCH OUT"}
          </button>
        </div>

        <div className="punch-info-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ background: "rgba(0,0,0,0.2)", padding: "1.25rem", borderRadius: "12px" }}>
            <span style={{ color: "#94a3b8" }}>First Punch</span>
            <div>{displayPunchInTime}</div>
          </div>
          <div style={{ background: "rgba(148, 148, 148, 0.2)", padding: "1.25rem", borderRadius: "12px" }}>
            <span style={{ color: "#94a3b8" }}>Last Punch</span>
            <div>{displayPunchOutTime}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTab;