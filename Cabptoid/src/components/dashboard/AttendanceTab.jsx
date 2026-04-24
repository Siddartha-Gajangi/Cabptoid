import React, { useState } from "react";
import axios from "axios";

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
  const [localIsPunchedIn, setLocalIsPunchedIn] = useState(propIsPunchedIn || false);
  const [localPunchInTime, setLocalPunchInTime] = useState(propPunchInTime || "");
  const [localPunchOutTime, setLocalPunchOutTime] = useState(propPunchOutTime || "");

  // Safe helper to get the ID
  const getEmpId = () => {
    return localStorage.getItem("userId") || String(currentUserId);
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
  };

  const onPunchIn = async () => {
    if (propHandlePunchIn) {
      propHandlePunchIn();
      return;
    }
    // Fallback if prop not handled
    try {
      setLoading(true);
      const empId = getEmpId();
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `/attendance/punchin/${empId}`,
        { employeeId: empId, image: "" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLocalIsPunchedIn(true);
      setLocalPunchInTime(getCurrentTime());
      alert("Punched in successfully!");
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const onPunchOut = async () => {
    if (propHandlePunchOut) {
      propHandlePunchOut();
      return;
    }
    // Fallback if prop not handled
    try {
      setLoading(true);
      const empId = getEmpId();
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `/attendance/punchout/${empId}`,
        { employeeId: empId, image: "" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLocalIsPunchedIn(false);
      setLocalPunchOutTime(getCurrentTime());
      alert("Punched out successfully!");
    } catch (err) {
      alert(`Error: ${err.message}`);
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.5rem" }}>Live Session ID</span>
            <span style={{ fontSize: "1.1rem", fontWeight: "600" }}>{getEmpId()}</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.5rem" }}>Shift Status</span>
            <span style={{
              background: (propIsPunchedIn ?? localIsPunchedIn) ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: (propIsPunchedIn ?? localIsPunchedIn) ? "#10b981" : "#ef4444",
              padding: "4px 12px",
              borderRadius: "100px",
              fontSize: "0.85rem",
              fontWeight: "600"
            }}>
              {(propIsPunchedIn ?? localIsPunchedIn) ? "ACTIVE" : "INACTIVE"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1.5rem" }}>
          <button
            onClick={onPunchIn}
            disabled={(propIsPunchedIn ?? localIsPunchedIn) || loading}
            style={{
              flex: 1,
              padding: "16px",
              background: (propIsPunchedIn ?? localIsPunchedIn) ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: (propIsPunchedIn ?? localIsPunchedIn) ? "default" : "pointer",
              fontWeight: "bold",
              fontSize: "1rem",
              transition: "transform 0.2s"
            }}
          >
            {loading ? "Processing..." : "PUNCH IN"}
          </button>

          <button
            onClick={onPunchOut}
            disabled={!(propIsPunchedIn ?? localIsPunchedIn) || loading}
            style={{
              flex: 1,
              padding: "16px",
              background: !(propIsPunchedIn ?? localIsPunchedIn) ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: !(propIsPunchedIn ?? localIsPunchedIn) ? "default" : "pointer",
              fontWeight: "bold",
              fontSize: "1rem",
              transition: "transform 0.2s"
            }}
          >
            {loading ? "Processing..." : "PUNCH OUT"}
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ background: "rgba(0,0,0,0.2)", padding: "1.25rem", borderRadius: "12px" }}>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.25rem", fontSize: "0.8rem" }}>First Punch</span>
            <span style={{ fontSize: "1.1rem", fontWeight: "bold" }}>{propPunchInTime || localPunchInTime || "--:--:--"}</span>
          </div>
          <div style={{ background: "rgba(0,0,0,0.2)", padding: "1.25rem", borderRadius: "12px" }}>
            <span style={{ color: "#94a3b8", display: "block", marginBottom: "0.25rem", fontSize: "0.8rem" }}>Last Punch</span>
            <span style={{ fontSize: "1.1rem", fontWeight: "bold" }}>{propPunchOutTime || localPunchOutTime || "--:--:--"}</span>
          </div>
        </div>
      </div>

      <div className="attendance-history">
        <h3 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>Monthly Activity</h3>
        <div style={{
          background: "rgba(30, 41, 59, 0.4)",
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.05)"
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                <th style={{ padding: "16px 20px", color: "#94a3b8", fontWeight: "600", fontSize: "0.9rem" }}>DATE</th>
                <th style={{ padding: "16px 20px", color: "#94a3b8", fontWeight: "600", fontSize: "0.9rem" }}>IN TIME</th>
                <th style={{ padding: "16px 20px", color: "#94a3b8", fontWeight: "600", fontSize: "0.9rem" }}>OUT TIME</th>
                <th style={{ padding: "16px 20px", color: "#94a3b8", fontWeight: "600", fontSize: "0.9rem" }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.length > 0 ? attendanceRecords.map((record, index) => (
                <tr key={index} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "16px 20px" }}>{record.date}</td>
                  <td style={{ padding: "16px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      {record.punchInImage && (
                        <img
                          src={`/${record.punchInImage}`}
                          alt="In"
                          style={{ width: "30px", height: "30px", borderRadius: "4px", objectFit: "cover", border: "1px solid rgba(255,255,255,0.1)" }}
                        />
                      )}
                      {record.punchIn || "--:--:--"}
                    </div>
                  </td>
                  <td style={{ padding: "16px 20px" }}>{record.punchOut || "--:--:--"}</td>
                  <td style={{ padding: "16px 20px" }}>
                    <span style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      fontSize: "0.75rem",
                      fontWeight: "700",
                      background: record.attendanceStatus === 'PRESENT' ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
                      color: record.attendanceStatus === 'PRESENT' ? "#10b981" : "#ef4444"
                    }}>
                      {record.attendanceStatus || "LOGGED"}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                    No records found for the current period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTab;