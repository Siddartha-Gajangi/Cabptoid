import React, { useState, useRef, useEffect } from 'react';
import './CabptoidBetaChatbot.css';

const CabptoidBetaChatbot = ({ 
  pendingTasks = 0, 
  completedTasks = 0, 
  overdueTasks = 0, 
  punchInTime = '--:--', 
  punchOutTime = '--:--', 
  leaveSummary = { totalLeaves: 0, balance: 0 }, 
  userName = 'User',
  totalEmployees = 0
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am Cabptoid Beta, your AI assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    const newMessages = [...messages, { sender: 'user', text: userMessage }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        setMessages(prev => [...prev, { 
          sender: 'bot', 
          text: "I am unable to respond because my Gemini API key is missing. Please add your VITE_GEMINI_API_KEY to the .env file!" 
        }]);
        setIsTyping(false);
        return;
      }

      const chatHistory = newMessages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Ensure the history starts with a user message for the API
      const firstUserIndex = chatHistory.findIndex(msg => msg.role === 'user');
      const validContents = firstUserIndex >= 0 ? chatHistory.slice(firstUserIndex) : [];

      let hoursWorked = "Not available";
      if (punchInTime !== '--:--' && punchInTime !== 'null') {
        try {
          const parseTime = (timeStr) => {
            let parts = timeStr.split(' ');
            let time = parts[0];
            let modifier = parts[1];
            if (!time) return new Date();
            let [hours, minutes] = time.split(':').map(Number);
            if (modifier === 'PM' && hours < 12) hours += 12;
            if (modifier === 'AM' && hours === 12) hours = 0;
            return new Date(2000, 0, 1, hours, minutes || 0);
          };
          
          const inDate = parseTime(punchInTime);
          const outDate = (punchOutTime !== '--:--' && punchOutTime !== 'null') 
            ? parseTime(punchOutTime) 
            : new Date(2000, 0, 1, new Date().getHours(), new Date().getMinutes());
            
          let diffMs = outDate - inDate;
          if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000; // Handle overnight shift
          
          const hrs = Math.floor(diffMs / 3600000);
          const mins = Math.round((diffMs % 3600000) / 60000);
          hoursWorked = `${hrs} hours and ${mins} minutes`;
        } catch (e) {
          console.error("Time parse error", e);
        }
      }

      const usedLeaves = (leaveSummary.totalLeaves || 0) - (leaveSummary.balance || 0);

      const systemInstructionText = `You are Cabptoid Beta, an AI assistant integrated into a modern CRM dashboard. You are helpful, concise, and friendly. 
Current User Context & Module Information:
- Profile: Name is ${userName}. Update personal details in the Profile tab.
- Tasks Module: ${pendingTasks} pending, ${completedTasks} completed, ${overdueTasks} overdue. Use the Tasks tab to create or edit tasks.
- Attendance Module: Punched in at ${punchInTime}, Punched out at ${punchOutTime}. Time in office today: ${hoursWorked}. Use the Attendance tab for full history and calendar.
- Leaves Module: Total leaves: ${leaveSummary.totalLeaves || 0}, Used leaves: ${usedLeaves}, Balance: ${leaveSummary.balance || 0}. Apply for new leaves in the Leaves tab.
- Employees Module: Total employees in the company: ${totalEmployees}. View directory in the Employees tab.
- Salary Module: Direct the user to the Salary tab to view payslips, net pay, earnings, and deductions.
- Notifications Module: Check system alerts, task assignments, and leave approvals in the Notifications tab.
- Messages Module: Chat securely with colleagues and share files in the Messages tab.
- Settings Module: Change language, theme (Dark/Light mode), and preferences in the Settings tab.

Use this comprehensive context to answer the user's questions naturally. If they ask about a feature, guide them to the correct module tab. Do not say "based on your context", just answer.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: validContents,
          systemInstruction: {
            parts: [{ text: systemInstructionText }]
          }
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || 'API Error');
      }
      
      const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that.";
      
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: botReply
      }]);
    } catch (error) {
      console.error('Gemini API Error:', error);
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: "Sorry, I ran into an error trying to connect to my AI brain. Please check your API key or network connection." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="cabptoid-beta-container">
      {isOpen && (
        <div className="cabptoid-beta-window">
          <div className="cabptoid-beta-header">
            <div className="cabptoid-beta-title">
              <div className="cabptoid-beta-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 8V4H8"></path>
                  <rect x="4" y="8" width="16" height="12" rx="2"></rect>
                  <path d="M2 14h2"></path>
                  <path d="M20 14h2"></path>
                  <path d="M15 13v2"></path>
                  <path d="M9 13v2"></path>
                </svg>
              </div>
              <span>Cabptoid Beta</span>
            </div>
            <button className="cabptoid-beta-close" onClick={toggleChat}>
              &times;
            </button>
          </div>
          
          <div className="cabptoid-beta-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`cabptoid-beta-message ${msg.sender}`}>
                <div className="message-content">
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <form className="cabptoid-beta-input-area" onSubmit={handleSend}>
            <input 
              type="text" 
              placeholder="Ask me anything..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      )}
      
      <div className="cabptoid-beta-toggle-wrapper">
        {!isOpen && (
          <div className="cabptoid-lets-chat-badge">
            <span role="img" aria-label="wave">👋</span> Let's Chat
          </div>
        )}
        <button className={`cabptoid-beta-toggle ${isOpen ? 'open' : ''}`} onClick={toggleChat} title="Chat with Cabptoid Beta">
          {isOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 5.82 2 10.5c0 2.7 1.48 5.1 3.8 6.64-.17 1.34-.86 3.12-.9 3.24a.5.5 0 0 0 .66.6c2.4-.8 4.08-1.92 5.08-2.73.44.06.88.09 1.36.09 5.52 0 10-3.82 10-8.5S17.52 2 12 2z"></path>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default CabptoidBetaChatbot;
