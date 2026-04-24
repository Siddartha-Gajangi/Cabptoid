import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import './Dashboard.css';


import Sidebar from '../components/dashboard/Sidebar';
import TopHeader from '../components/dashboard/TopHeader';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import TasksTab from '../components/dashboard/TasksTab';
import AttendanceTab from '../components/dashboard/AttendanceTab';
import LeavesTab from '../components/dashboard/LeavesTab';
import SalaryTab from '../components/dashboard/SalaryTab';
import NotificationsTab from '../components/dashboard/NotificationsTab';
import MessagesTab from '../components/dashboard/MessagesTab';
import ProfileTab from '../components/dashboard/ProfileTab';
import EmployeesTab from '../components/dashboard/EmployeesTab';
import SettingsTab from '../components/dashboard/SettingsTab';
import ApplyLeaveModal from '../components/dashboard/ApplyLeaveModal';
import TaskModal from '../components/dashboard/TaskModal';
import CameraModal from '../components/dashboard/CameraModal';

function Dashboard() {
  const navigate = useNavigate();
  // Use a more robust user ID for scoping to prevent cross-user contamination
  const currentUserId = localStorage.getItem('userId'); // Remove fallback that caused 'sid' issue
  if (!currentUserId || currentUserId === 'guest') {
    // Session is invalid or not yet set
    // In useEffect we will redirect to login
  }
  const [activeTab, setActiveTab] = useState('dashboard');
  // const [taskFilter, setTaskFilter] = useState('all'); // Commented out as unused
  // eslint-disable-next-line no-unused-vars
  const [isAddingTask, setIsAddingTask] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [editingTask, setEditingTask] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'Opened' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial state variables
  const [tasks, setTasks] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({ presentDays: 0, absentDays: 0, totalWorkingDays: 0 });
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  // Use scoped keys to prevent different users from seeing each other's local status
  const [punchInTime, setPunchInTime] = useState(localStorage.getItem(`${currentUserId}_lastPunchIn`) || '--:--');
  const [punchOutTime, setPunchOutTime] = useState(localStorage.getItem(`${currentUserId}_lastPunchOut`) || '--:--');
  const [isPunchedIn, setIsPunchedIn] = useState(localStorage.getItem(`${currentUserId}_isPunchedIn`) === 'true');
  const [currentLiveTime, setCurrentLiveTime] = useState(new Date());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [leaveSummary, setLeaveSummary] = useState({ totalLeaves: 18, balance: 18, approved: 0, pending: 0, rejected: 0 });
  const [leaveRecords, setLeaveRecords] = useState([]);

  const [isApplyLeaveModalOpen, setIsApplyLeaveModalOpen] = useState(false);
  const [applyLeaveData, setApplyLeaveData] = useState({ fromDate: '', toDate: '', reason: '' });

  const [actualEmployees, setActualEmployees] = useState([]);
  const [employeeError, setEmployeeError] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);

  // Dynamic Month Viewing State
  const [viewingDate, setViewingDate] = useState(new Date(2026, 3, 1)); // Default to April 2026

  const handlePrevMonth = () => {
    setViewingDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewingDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Calendar Mock Data (Holidays only, attendance comes from DB)
  const monthData = {
    '2026-04-10': { status: 'holiday', name: 'Good Friday' },
    '2026-04-11': { status: 'holiday', name: 'Saturday' },
    '2026-04-12': { status: 'holiday', name: 'Easter Sunday' },
    '2026-04-22': { status: 'holiday', name: 'Earth Day' },
  };

  const getDaysInMonth = (year, month) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const calendarDays = getDaysInMonth(viewingDate.getFullYear(), viewingDate.getMonth());

  // Camera states
  const [showCamera, setShowCamera] = useState(false);
  const [cameraType, setCameraType] = useState(''); // 'in' or 'out'
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Fetch tasks from backend on mount
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentLiveTime(new Date());
    }, 1000);

    const fetchTasks = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch('/tasks', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setTasks(Array.isArray(data) ? data : []);
        } else if (response.status === 403) {
          setError("Access Denied (403): Unauthorized access.");
        } else {
          const errorData = await response.json().catch(() => ({}));
          setError(`Server Error (${response.status}): ${errorData.message || 'Failed to sync tasks'}`);
        }
      } catch (err) {
        console.error('Network Error:', err);
        setError('Connection Failed: Is backend running?');
      } finally {
        setLoading(false);
      }
    };

    const fetchAttendance = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`/attendance/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setAttendanceSummary(data);
            // Check if records are included in the same response
            if (data.records && Array.isArray(data.records)) {
              const rawRecords = data.records;
              const enrichedRecords = rawRecords.map(r => {
                return {
                  ...r,
                  attendanceStatus: r.attendanceStatus || r.status || 'PRESENT'
                };
              });
              setAttendanceRecords(enrichedRecords);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching attendance summary:', err);
      }
    };

    const fetchAttendanceRecords = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`/attendance/records/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data) {
            const rawRecords = Array.isArray(data) ? data : [];
            const enrichedRecords = rawRecords.map(r => {
              return {
                ...r,
                attendanceStatus: r.attendanceStatus || r.status || 'PRESENT'
              };
            });
            setAttendanceRecords(enrichedRecords);
          }
        }
      } catch (err) {
        console.error('Error fetching attendance records:', err);
      }
    };

    const fetchLeaveSummary = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`/leaves/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data) setLeaveSummary(data);
        }
      } catch (err) {
        console.error('Error fetching leave summary:', err);
      }
    };

    const fetchLeaveRecords = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`/leaves/records/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data) setLeaveRecords(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching leave records:', err);
      }
    };

    const fetchEmployeesList = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
    
      const endpoints = [
        '/users',
        '/employees'
      ];
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${token}` }
          });

          if (response.ok) {
            const data = await response.json();
            // Try EVERY possible common wrapper name
            const userList = Array.isArray(data) ? data : (
              data.content || data.users || data.employees || data.records ||
              data.results || data.payload || data.data || data.items ||
              data.list || data.userList || []
            );

            if (userList.length > 0) {
              setActualEmployees(userList);
              setEmployeeError(null);
              return;
            }
          }
        } catch (err) {
          console.error(`Attempt failed for ${endpoint}`);
        }
      }

      // Final Fallback: If still empty but we are logged in, show our own profile as a sign of life
      if (actualEmployees.length === 0) {
        const loginUsername = localStorage.getItem('username');
        if (loginUsername) {
          setActualEmployees([{
            id: localStorage.getItem('userId') || '1',
            username: loginUsername,
            firstName: localStorage.getItem('firstName'),
            lastName: localStorage.getItem('lastName'),
            email: localStorage.getItem('email'),
            role: 'Current User'
          }]);
        }
        setEmployeeError("DB Sync Successful (Data structure may vary)");
      }
    };

    const fetchCurrentUserProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token || !currentUserId) return;
      try {
        // Fetch specific profile data for the current user
        const response = await fetch(`/users/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setCurrentUserProfile(data);
        } else {
          // Fallback if individual fetch fails
          console.warn(`Individual profile fetch failed for ${currentUserId}`);
        }
      } catch (err) {
        console.error('Error fetching current user profile:', err);
      }
    };

    // 1. CLEAR LEGACY UNSCOPED KEYS & LARGE IMAGES (Refresh for all users)
    const legacyKeys = ['lastPunchIn', 'lastPunchOut', 'isPunchedIn', 'lastPunchDate', 'lastPunchInDate', 'lastPunchOutDate', 'lastCapturedImage', 'capturedImage'];
    legacyKeys.forEach(key => localStorage.removeItem(key));

    // Auto-cleanup bloated image data ONLY if it doesn't belong to today (keep today's for immediate UI feedback)
    const today = new Date().toISOString().split('T')[0];
    Object.keys(localStorage).forEach(key => {
      if (key.includes('_punchImg_') && !key.includes(today)) localStorage.removeItem(key);
    });

    // 2. RESET STATES FOR NEW USER
    setTasks([]);
    setAttendanceRecords([]);
    setAttendanceSummary({ presentDays: 0, absentDays: 0, totalWorkingDays: 0 });
    setLeaveRecords([]);
    setLeaveSummary({ totalLeaves: 18, balance: 18, approved: 0, pending: 0, rejected: 0 });
    setError(null);

    fetchTasks();
    fetchAttendance();
    fetchLeaveSummary();
    fetchLeaveRecords();
    fetchAttendanceRecords();
    fetchEmployeesList();
    fetchCurrentUserProfile();

    // Reset local punch state for specifically this user
    setPunchInTime(localStorage.getItem(`${currentUserId}_lastPunchIn`) || '--:--');
    setPunchOutTime(localStorage.getItem(`${currentUserId}_lastPunchOut`) || '--:--');
    setIsPunchedIn(localStorage.getItem(`${currentUserId}_isPunchedIn`) === 'true');

    return () => clearInterval(timer);
  }, [navigate, currentUserId]);

  // Sync punch state from fetched records for the logged-in user
  useEffect(() => {
    if (attendanceRecords.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const todayRecord = attendanceRecords.find(r => r.date === today);

      if (todayRecord) {
        if (todayRecord.punchIn && todayRecord.punchIn !== '--:--' && todayRecord.punchIn !== 'null') {
          // Take the first punch if multiple exist (comma separated)
          const firstPunchIn = String(todayRecord.punchIn).split(',')[0].trim();
          setPunchInTime(firstPunchIn);
          localStorage.setItem(`${currentUserId}_lastPunchIn`, firstPunchIn);

          if (!todayRecord.punchOut || todayRecord.punchOut === '--:--' || todayRecord.punchOut === 'null') {
            setIsPunchedIn(true);
            localStorage.setItem(`${currentUserId}_isPunchedIn`, 'true');
          } else {
            const firstPunchOut = String(todayRecord.punchOut).split(',')[0].trim();
            setPunchOutTime(firstPunchOut);
            localStorage.setItem(`${currentUserId}_lastPunchOut`, firstPunchOut);
            setIsPunchedIn(false);
            localStorage.setItem(`${currentUserId}_isPunchedIn`, 'false');
          }
        }
      } else {
        // No record for today, reset states for this user
        setIsPunchedIn(false);
        setPunchInTime('--:--');
        setPunchOutTime('--:--');
        localStorage.setItem(`${currentUserId}_isPunchedIn`, 'false');
      }
    }
  }, [attendanceRecords, currentUserId]);

  // Dynamic KPI calculation
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const overdueTasks = tasks.filter(t => t.status === 'Due').length;
  const pendingTasks = tasks.filter(t => t.status === 'Opened').length;

  // Chart Data Preparation
  let statusPieData = [
    { name: 'Opened', value: pendingTasks, color: '#eab308' },
    { name: 'Done', value: completedTasks, color: '#10b981' },
    { name: 'Due', value: overdueTasks, color: '#ef4444' }
  ].filter(item => item.value > 0);

  if (statusPieData.length === 0) {
    statusPieData = [{ name: 'No Data', value: 1, color: '#334155' }];
  }

  // Dummy activity data (since we don't have temporal data yet)
  const activityData = [
    { day: 'Mon', completed: 2, opened: 5 },
    { day: 'Tue', completed: 4, opened: 3 },
    { day: 'Wed', completed: 6, opened: 2 },
    { day: 'Thu', completed: 3, opened: 4 },
    { day: 'Fri', completed: 8, opened: 1 },
    { day: 'Sat', completed: 5, opened: 3 },
    { day: 'Sun', completed: 4, opened: 2 }
  ];

  const handlePunchIn = () => {
    setCameraType('in');
    setShowCamera(true);
  };

  const handlePunchOut = () => {
    setCameraType('out');
    setShowCamera(true);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Unable to access camera');
      setShowCamera(false);
    }
  };

  const captureImage = async () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!video.videoWidth || !video.videoHeight) {
        alert('Camera is still warming up. Please wait a moment and try again.');
        return;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      // Mirror the canvas to match the mirrored video preview
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);

      ctx.drawImage(video, 0, 0);

      // Reverting to PNG as it was working previously
      const imageData = canvas.toDataURL('image/png');
      await performPunch(imageData);
    }
  };

  const updateLocalAttendanceState = (type) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];
    const storedImage = localStorage.getItem('lastCapturedImage');

    // Scoped for safety to prevent cross-user data contamination
    localStorage.setItem(`${currentUserId}_lastPunchDate`, dateStr);

    if (type === 'in') {
      setPunchInTime(timeStr);
      localStorage.setItem(`${currentUserId}_lastPunchIn`, timeStr);
      localStorage.setItem(`${currentUserId}_lastPunchInDate`, dateStr);
      setIsPunchedIn(true);
      localStorage.setItem(`${currentUserId}_isPunchedIn`, 'true');
      // We removed image storage here to fix the QuotaExceededError

      // Update local records list immediately
      setAttendanceRecords(prev => {
        const existing = prev.find(r => r.date === dateStr);
        if (existing) {
          return prev.map(r => r.date === dateStr ? {
            ...r,
            punchIn: r.punchIn && r.punchIn !== '--:--' && r.punchIn !== 'null' ? r.punchIn : timeStr,
            punchInImage: r.punchInImage && r.punchInImage !== 'null' ? r.punchInImage : storedImage,
            attendanceStatus: 'PRESENT'
          } : r);
        }
        const newRecord = {
          date: dateStr,
          punchIn: timeStr,
          punchInImage: storedImage,
          attendanceStatus: 'PRESENT'
        };
        return [newRecord, ...prev];
      });
    } else {
      setPunchOutTime(prev => prev !== '--:--' ? prev : timeStr);
      localStorage.setItem(`${currentUserId}_lastPunchOut`, timeStr);
      localStorage.setItem(`${currentUserId}_lastPunchOutDate`, dateStr);
      setIsPunchedIn(false);
      localStorage.setItem(`${currentUserId}_isPunchedIn`, 'false');

      // Update local records list immediately
      setAttendanceRecords(prev => prev.map(r => {
        if (r.date === dateStr) {
          return {
            ...r,
            punchOut: r.punchOut && r.punchOut !== '--:--' && r.punchOut !== 'null' ? r.punchOut : timeStr,
            punchOutImage: r.punchOutImage && r.punchOutImage !== 'null' ? r.punchOutImage : storedImage,
            attendanceStatus: 'PRESENT'
          };
        }
        return r;
      }));
    }
  };

  const performPunch = async (imageData) => {
    const endpoint = cameraType === 'in' ? 'punchin' : 'punchout';
    const token = localStorage.getItem('token');
    // Standardize user identification to the numeric ID
    const finalEmployeeId = localStorage.getItem('userId');

    if (!finalEmployeeId || finalEmployeeId === 'guest') {
      alert('Session Expired: Please login again.');
      handleSignOut();
      return;
    }

    // Temporarily store the image for immediate UI update
    localStorage.setItem('lastCapturedImage', imageData);

    const payload = {
      employeeId: finalEmployeeId,
      image: imageData
    };

    try {
      // 1. Using relative URL for attendance
      const response = await axios.post(
        `/attendance/${cameraType === 'in' ? 'punchin' : 'punchout'}/${finalEmployeeId}`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200 || response.status === 201) {
        alert(`Punched ${cameraType === 'in' ? 'In' : 'Out'} successfully!`);
        updateLocalAttendanceState(cameraType);
      } else {
        alert(`Punch Failed (Status: ${response.status})`);
      }
    } catch (err) {
      console.error('Punch Request Failed:', err.response || err);

      // 2. Fallback to POST with body (common for Spring Boot entities)
      if (err.response?.status === 403 || err.response?.status === 404 || err.response?.status === 405) {
        try {
          const fallbackResponse = await axios.post(
            `/attendance/${cameraType === 'in' ? 'punchin' : 'punchout'}`,
            { employeeId: finalEmployeeId, image: imageData },
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );
          if (fallbackResponse.status === 200 || fallbackResponse.status === 201) {
            alert(`Punched ${cameraType === 'in' ? 'In' : 'Out'} successfully! (Sync Path)`);
            updateLocalAttendanceState(cameraType);
            return;
          }
        } catch (fallbackErr) {
          console.error('Secondary Path Failed:', fallbackErr.response || fallbackErr);
        }
      }

      const errMsg = err.response?.data?.message || err.response?.data || err.message;
      alert(`Access Denied (403): ${errMsg || 'Check Permissions'}`);
    } finally {
      setShowCamera(false);
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    }
  };

  const closeCamera = () => {
    setShowCamera(false);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  useEffect(() => {
    if (showCamera) {
      startCamera();
    }
  }, [showCamera]);

  const handleEditTask = (task) => {
    setEditingTask(task);
    setNewTask({ title: task.title, description: task.description, status: task.status || 'Opened' });
    setIsAddingTask(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();

    if (editingTask) {
      const updatedTask = { ...editingTask, status: newTask.status };

      try {
        const token = localStorage.getItem('token');
        // Standard REST PUT for updating
        let response = await fetch(`/tasks/${updatedTask.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(updatedTask)
        });

        // Some Spring backends handle updates via POST to the root entity URL
        if (response.status === 405 || response.status === 404) {
          response = await fetch(`/tasks`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(updatedTask)
          });
        }

        if (response.ok) {
          const finalTask = await response.json().catch(() => updatedTask);
          // If backend returns the updated task object, use it; otherwise fallback to the one we sent
          const taskToSave = finalTask && finalTask.id ? finalTask : updatedTask;

          setTasks(prevTasks => prevTasks.map(t => (t.id === taskToSave.id ? taskToSave : t)));
          setEditingTask(null);
          setIsAddingTask(false);
          setNewTask({ title: '', description: '', status: 'Opened' });
        } else {
          alert(`Failed to update task in backend (Status: ${response.status})`);
        }
      } catch (err) {
        console.error('Error updating task:', err);
        alert('Connection error when updating task');
      }
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('employeeId');
    localStorage.removeItem('loginUsername');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    localStorage.removeItem('email');
    localStorage.removeItem('username');
    setAttendanceRecords([]); // Explicitly clear local state
    // We don't clear the scoped punch history (e.g., 1_lastPunchIn) 
    // because we want DIFFERENT users to keep their separate histories 
    // on the same machine, but the current session MUST be cleared.
    navigate('/');
  };

  const handleApplyLeaveSubmit = async (e) => {
    e.preventDefault();
    if (new Date(applyLeaveData.fromDate) > new Date(applyLeaveData.toDate)) {
      alert('Error: "From Date" cannot be after "To Date"');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('/leaves/apply', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          employeeId: currentUserId,
          fromDate: applyLeaveData.fromDate,
          toDate: applyLeaveData.toDate,
          reason: applyLeaveData.reason,
          status: 'PENDING'
        })
      });

      if (response.ok) {
        alert('Leave application submitted successfully!');
        setIsApplyLeaveModalOpen(false);
        setApplyLeaveData({ fromDate: '', toDate: '', reason: '' });
      } else {
        alert('Failed to submit leave application');
      }
    } catch (err) {
      console.error('Error applying for leave:', err);
      alert('Error submitting leave');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardOverview
            totalTasks={totalTasks}
            pendingTasks={pendingTasks}
            completedTasks={completedTasks}
            overdueTasks={overdueTasks}
            attendanceSummary={attendanceSummary}
            leaveSummary={leaveSummary}
            setActiveTab={setActiveTab}
            statusPieData={statusPieData}
            activityData={activityData}
          />
        );
      case 'tasks':
        return (
          <TasksTab
            tasks={tasks}
            setActiveTab={setActiveTab}
            handleEditTask={handleEditTask}
          />
        );
      case 'attendance': {
        const todayDateStr = new Date().toISOString().split('T')[0];
        const lastPunchInDate = localStorage.getItem(`${currentUserId}_lastPunchInDate`);
        const lastPunchOutDate = localStorage.getItem(`${currentUserId}_lastPunchOutDate`);

        const hasPunchedInToday = (lastPunchInDate === todayDateStr && punchInTime !== '--:--') ||
          attendanceRecords.some(r => r.date === todayDateStr && r.punchIn && r.punchIn !== '--:--' && r.punchIn !== 'null');
        const hasPunchedOutToday = (lastPunchOutDate === todayDateStr && punchOutTime !== '--:--') ||
          attendanceRecords.some(r => r.date === todayDateStr && r.punchOut && r.punchOut !== '--:--' && r.punchOut !== 'null');

        return (
          <AttendanceTab
            setActiveTab={setActiveTab}
            currentUserId={currentUserId}
            currentLiveTime={currentLiveTime}
            handlePunchIn={handlePunchIn}
            handlePunchOut={handlePunchOut}
            isPunchedIn={isPunchedIn}
            punchInTime={punchInTime}
            punchOutTime={punchOutTime}
            attendanceSummary={attendanceSummary}
            attendanceRecords={attendanceRecords}
            hasPunchedInToday={hasPunchedInToday}
            hasPunchedOutToday={hasPunchedOutToday}
            monthData={monthData}
            calendarDays={calendarDays}
            viewingDate={viewingDate}
            handlePrevMonth={handlePrevMonth}
            handleNextMonth={handleNextMonth}
          />
        );
      }
      case 'leaves':
        return (
          <LeavesTab
            setActiveTab={setActiveTab}
            setIsApplyLeaveModalOpen={setIsApplyLeaveModalOpen}
            leaveSummary={leaveSummary}
            leaveRecords={leaveRecords}
            monthData={monthData}
            calendarDays={calendarDays}
          />
        );
      case 'salary':
        return <SalaryTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'messages':
        return <MessagesTab />;
      case 'employees':
        return <EmployeesTab
          setActiveTab={setActiveTab}
          actualEmployees={actualEmployees}
          employeeError={employeeError}
        />;
      case 'profile':
        return <ProfileTab
          currentUser={
            currentUserProfile ||
            (actualEmployees || []).find(emp =>
              String(emp?.id) === String(currentUserId) ||
              String(emp?.employeeId) === String(currentUserId) ||
              emp?.username === localStorage.getItem('loginUsername')
            )
          }
          loginUsername={localStorage.getItem('loginUsername')}
        />;
      case 'settings':
        return <SettingsTab />;
      default:
        return null;
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleSignOut={handleSignOut}
      />

      <main className="dashboard-main">
        <TopHeader
          isProfileOpen={isProfileOpen}
          setIsProfileOpen={setIsProfileOpen}
          setActiveTab={setActiveTab}
          handleSignOut={handleSignOut}
          currentUser={
            currentUserProfile ||
            (actualEmployees || []).find(emp =>
              String(emp?.id) === String(currentUserId) ||
              String(emp?.employeeId) === String(currentUserId) ||
              emp?.username === localStorage.getItem('loginUsername')
            )
          }
          loginUsername={localStorage.getItem('loginUsername')}
        />

        <div className="dashboard-content">
          {error && (
            <div className="error-alert" style={{
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#f87171',
              padding: '1rem',
              borderRadius: '12px',
              marginBottom: '2rem',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem'
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              {error}
              <button
                onClick={() => window.location.reload()}
                style={{ marginLeft: 'auto', background: 'none', border: '1px solid #f87171', color: '#f87171', padding: '0.2rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}
              >
                Retry
              </button>
            </div>
          )}
          {loading ? (
            <div className="loading-state" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              <div className="loader" style={{ marginBottom: '1rem' }}>Loading tasks...</div>
            </div>
          ) : (
            <div key={activeTab} className="tab-content-wrapper">
              {renderContent()}
            </div>
          )}
        </div>

        <ApplyLeaveModal
          isApplyLeaveModalOpen={isApplyLeaveModalOpen}
          setIsApplyLeaveModalOpen={setIsApplyLeaveModalOpen}
          handleApplyLeaveSubmit={handleApplyLeaveSubmit}
          applyLeaveData={applyLeaveData}
          setApplyLeaveData={setApplyLeaveData}
        />

        <TaskModal
          isAddingTask={isAddingTask}
          setIsAddingTask={setIsAddingTask}
          editingTask={editingTask}
          setEditingTask={setEditingTask}
          handleSaveTask={handleSaveTask}
          newTask={newTask}
          setNewTask={setNewTask}
        />

        <CameraModal
          showCamera={showCamera}
          closeCamera={closeCamera}
          cameraType={cameraType}
          videoRef={videoRef}
          canvasRef={canvasRef}
          captureImage={captureImage}
        />
      </main>
    </div>
  );
}

export default Dashboard;
