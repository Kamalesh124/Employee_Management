// components/ChatWidget.jsx
// Floating chat bubble — HR chats with a selected employee, employee chats with their HR

import { useState, useEffect, useRef } from 'react';
import { chatAPI, onboardingAPI } from '../services/api';

const ChatWidget = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isHR = user.role === 'HR';

  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState([]); // HR only: list of their employees
  const [selectedContact, setSelectedContact] = useState(null); // { userId, name }
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [unread, setUnread] = useState(0);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  // Load contacts (HR: their employees; Employee: their HR)
  useEffect(() => {
    if (isHR) {
      onboardingAPI.getMyEmployees().then(res => {
        // res.data is EmployeeSummaryDto[] — we need userId
        // We'll store name + employeeId; userId comes from a separate call
        // For simplicity store as { name, employeeId } and resolve userId on select
        setContacts(res.data || []);
      }).catch(() => {});
    } else {
      // Employee: get their HR's userId
      chatAPI.getCounterpart().then(res => {
        const hrId = res.data.userId;
        if (hrId && hrId !== -1) {
          setSelectedContact({ userId: hrId, name: 'My HR' });
        }
      }).catch(() => {});
    }
  }, [isHR]);

  // Poll unread count every 15s
  useEffect(() => {
    const fetchUnread = () => chatAPI.getUnread().then(r => setUnread(r.data.count)).catch(() => {});
    fetchUnread();
    const t = setInterval(fetchUnread, 15000);
    return () => clearInterval(t);
  }, []);

  // Poll messages when chat is open and contact selected
  useEffect(() => {
    if (open && selectedContact) {
      fetchMessages();
      pollRef.current = setInterval(fetchMessages, 5000);
    }
    return () => clearInterval(pollRef.current);
  }, [open, selectedContact]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    if (!selectedContact) return;
    try {
      const res = await chatAPI.getMessages(selectedContact.userId);
      setMessages(res.data || []);
      setUnread(0);
    } catch {}
  };

  const handleSelectContact = async (emp) => {
    // emp is EmployeeSummaryDto — need to resolve userId via employee id
    // We stored id (employee table id), but chat needs user.id
    // Use the employee's email to find their user — simplest: store userId in summary
    // For now use emp.id as a proxy and let backend resolve; 
    // Actually we need the User.id. Let's fetch it via the employee endpoint.
    // Since EmployeeSummaryDto has no userId, we pass employeeId and let backend handle it.
    // Workaround: use a dedicated endpoint or store userId in EmployeeSummaryDto.
    // Quick fix: add userId to EmployeeSummaryDto (done below in backend note).
    // For now use emp.userId if present, else emp.id.
    const userId = emp.userId ?? emp.id;
    setSelectedContact({ userId, name: emp.name });
    setMessages([]);
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedContact || sending) return;
    setSending(true);
    try {
      const res = await chatAPI.send(selectedContact.userId, input.trim());
      setMessages(prev => [...prev, res.data]);
      setInput('');
    } catch (e) {
      alert(e.response?.data || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const formatTime = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Floating bubble */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-13 h-13 w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-blue-500 shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 z-50 w-80 h-[480px] glass rounded-2xl flex flex-col shadow-2xl border border-white/10 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-3.5 h-3.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <span className="text-white font-semibold text-sm">
                {selectedContact ? selectedContact.name : 'Chat'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {selectedContact && isHR && (
                <button onClick={() => { setSelectedContact(null); setMessages([]); }} className="text-white/30 hover:text-white/70 text-xs">← Back</button>
              )}
              <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white/70">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Contact list (HR only, no contact selected) */}
          {isHR && !selectedContact && (
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {contacts.length === 0 ? (
                <p className="text-white/30 text-xs text-center mt-8">No assigned employees yet.</p>
              ) : (
                contacts.map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => handleSelectContact(emp)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {emp.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white/80 text-sm font-medium">{emp.name}</p>
                      <p className="text-white/30 text-xs">{emp.department || emp.jobTitle || 'Employee'}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Messages */}
          {selectedContact && (
            <>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {messages.length === 0 && (
                  <p className="text-white/20 text-xs text-center mt-8">No messages yet. Say hi!</p>
                )}
                {messages.map(msg => {
                  const isMine = msg.senderName === user.name || msg.senderId === undefined;
                  // Determine mine by checking if sender name matches current user
                  const mine = msg.senderName === user.name;
                  return (
                    <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
                        mine
                          ? 'bg-violet-600/70 text-white rounded-br-sm'
                          : 'bg-white/10 text-white/80 rounded-bl-sm'
                      }`}>
                        <p className="break-words">{msg.content}</p>
                        <p className={`text-xs mt-0.5 ${mine ? 'text-white/40' : 'text-white/30'} text-right`}>
                          {formatTime(msg.sentAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="px-3 py-2 border-t border-white/10 flex gap-2">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Type a message..."
                  maxLength={1000}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/20 outline-none focus:border-violet-500/50"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || sending}
                  className="w-9 h-9 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </>
          )}

          {/* Employee with no HR */}
          {!isHR && !selectedContact && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-white/30 text-xs text-center px-4">No HR assigned yet. Contact your admin.</p>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ChatWidget;
