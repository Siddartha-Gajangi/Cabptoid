import React, { useState, useEffect, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';
import './MessagesTab.css';

const MessagesTab = ({ actualEmployees = [], currentUserId }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const scrollRef = useRef(null);
  const activeChatRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const onEmojiClick = (emojiObject) => {
    setMessageText(prev => prev + emojiObject.emoji);
  };

  useEffect(() => {
    if (selectedUser) {
      const receiverId = String(selectedUser.id || selectedUser.employeeId);
      activeChatRef.current = receiverId;
      fetchMessages(receiverId);
    }
  }, [selectedUser]);

  const fetchMessages = async (receiverId) => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/messages?senderId=${String(currentUserId)}&receiverId=${receiverId}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (activeChatRef.current === receiverId) {
          setMessages(Array.isArray(data) ? data : []);
        }
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      if (activeChatRef.current === receiverId) setLoading(false);
    }
  };

  const handleSendMessage = async (e, customContent = null) => {
    if (e) e.preventDefault();
    const cleanMsg = customContent || messageText.trim();
    if (!cleanMsg || !selectedUser) return;

    const receiverId = String(selectedUser.id || selectedUser.employeeId);
    const senderId = String(currentUserId);

    const tempMsg = {
      id: Date.now(),
      senderId,
      receiverId,
      content: cleanMsg,
      timestamp: new Date().toISOString()
    };

    // Optimistic Update
    setMessages(prev => [...prev, tempMsg]);
    if (!customContent) {
      setMessageText('');
      setShowEmojiPicker(false);
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ senderId, receiverId, content: cleanMsg })
      });

      if (!res.ok) {
        const errorData = await res.text();
        console.error('Server rejection:', errorData);
        alert("Server rejected the file. It might be too large for your database or server settings. Try a smaller file.");
        // Remove the failed message from UI
        setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
      }
    } catch (err) {
      console.error('Network error:', err);
      alert("Network error: Could not connect to the server.");
    }
  };

  // Function to compress image to keep it under 1MB
  const compressImage = (base64Str, maxWidth = 800, maxHeight = 600) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6)); // Compress to 60% quality JPEG
      };
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    
    if (file.type.startsWith('image/')) {
      reader.onload = async (event) => {
        const compressed = await compressImage(event.target.result);
        handleSendMessage(null, compressed);
      };
      reader.readAsDataURL(file);
    } else {
      // Check file size (max 500KB for text/code)
      if (file.size > 500 * 1024) {
        alert("File is too large. Please share code snippets under 500KB.");
        return;
      }
      reader.onload = (event) => {
        const codeContent = `[CODE:${file.name}]\n${event.target.result}`;
        handleSendMessage(null, codeContent);
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  const renderMessageContent = (content) => {
    if (content.startsWith('data:image/')) {
      return <img src={content} alt="shared" className="shared-image" onClick={() => window.open(content)} />;
    }
    if (content.startsWith('[CODE:')) {
      const firstLineEnd = content.indexOf(']');
      const fileName = content.substring(6, firstLineEnd);
      const code = content.substring(firstLineEnd + 2);
      return (
        <div className="code-container">
          <div style={{fontSize: '0.7rem', opacity: 0.7, marginBottom: '4px'}}>File: {fileName}</div>
          <pre className="code-block">{code}</pre>
        </div>
      );
    }
    return content;
  };

  const filteredEmployees = actualEmployees.filter(emp => 
    String(emp.id) !== String(currentUserId) && 
    (emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) || emp.username?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={{ height: '100%' }}>
      <div className="tab-header"><h1 className="dashboard-title">Internal Messenger</h1></div>
      <div className="messages-container">
        <div className="messages-sidebar">
          <div className="sidebar-header">
            <input type="text" className="search-box" placeholder="Search employees..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="contacts-list">
            {filteredEmployees.map((emp) => (
              <div key={emp.id || emp.employeeId} className={`contact-item ${selectedUser?.id === emp.id ? 'active' : ''}`} onClick={() => setSelectedUser(emp)}>
                <div className="contact-avatar">{emp.name?.slice(0,2).toUpperCase() || emp.username?.slice(0,2).toUpperCase()}</div>
                <div className="contact-info"><h4>{emp.name || emp.username}</h4><p>{emp.role || 'Member'}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="chat-main">
          {selectedUser ? (
            <>
              <div className="chat-header">
                <div className="active-user-info">
                  <h4 style={{ margin: 0 }}>{selectedUser.name || selectedUser.username}</h4>
                  <span className="status-dot" style={{marginLeft: '10px'}}></span> <span style={{fontSize: '0.7rem'}}>Active Session</span>
                </div>
              </div>
              <div className="chat-messages" ref={scrollRef}>
                {messages.length === 0 && !loading && <div className="empty-chat">No messages. Send a file to start!</div>}
                {messages.map((msg) => (
                  <div key={msg.id} className={`message-bubble ${String(msg.senderId) === String(currentUserId) ? 'sent' : 'received'}`}>
                    {renderMessageContent(msg.content)}
                    <span className="msg-time">{msg.timestamp?.includes('T') ? new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
                  </div>
                ))}
              </div>
              <form className="chat-input-area" onSubmit={handleSendMessage}>
                <div className="input-wrapper" style={{ position: 'relative' }}>
                  {showEmojiPicker && (
                    <div className="emoji-picker-container">
                      <button 
                        type="button" 
                        className="close-emoji-btn"
                        onClick={() => setShowEmojiPicker(false)}
                        title="Close"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                      <EmojiPicker onEmojiClick={onEmojiClick} theme="dark" width={320} height={400} />
                    </div>
                  )}
                  <button type="button" className="send-btn" style={{background: 'none', border: '1px solid rgba(255,255,255,0.1)'}} onClick={() => fileInputRef.current.click()}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  </button>
                  <button type="button" className="send-btn" style={{background: 'none', border: '1px solid rgba(255,255,255,0.1)'}} onClick={() => setShowEmojiPicker(prev => !prev)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
                  </button>
                  <input type="file" ref={fileInputRef} style={{display: 'none'}} onChange={handleFileUpload} accept="image/*,.txt,.js,.jsx,.java,.py,.cpp,.html,.css" />
                  <input type="text" placeholder="Type a message..." value={messageText} onChange={(e) => setMessageText(e.target.value)} onClick={() => setShowEmojiPicker(false)} />
                  <button type="submit" className="send-btn" disabled={!messageText.trim()}><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polyline points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
                </div>
              </form>
            </>
          ) : (
            <div className="empty-chat"><h2>Select a contact</h2><p>Share files and code snippets with your team.</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesTab;
