import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import './ChatWindow.css';

export default function ChatWindow({ chat, messages, currentUser, typingUser, onSend, onTyping }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => onTyping?.(), 300);
  };

  const getChatName = () => {
    if (!chat) return '';
    if (chat.chatType === 'GROUP') return chat.name;
    const other = chat.participants?.find(p => p.id !== currentUser?.id);
    return other?.username || 'Unknown';
  };

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const groupedMessages = () => {
    const groups = [];
    messages.forEach((msg, i) => {
      const prev = messages[i - 1];
      const sameSender = prev?.senderId === msg.senderId;
      const closeTime = prev && (new Date(msg.timestamp) - new Date(prev.timestamp)) < 60000;
      if (sameSender && closeTime) {
        groups[groups.length - 1].messages.push(msg);
      } else {
        groups.push({ senderId: msg.senderId, senderName: msg.senderName, messages: [msg] });
      }
    });
    return groups;
  };

  if (!chat) {
    return (
      <div className="chat-window chat-window--empty">
        <div className="chat-empty-state">
          <div className="chat-empty-icon">⚡</div>
          <h2>ChatFlow</h2>
          <p>Select a conversation or search for a user to start chatting in real-time.</p>
          <div className="chat-empty-features">
            <span>🔐 JWT Auth</span>
            <span>⚡ WebSockets</span>
            <span>🗄️ PostgreSQL</span>
          </div>
        </div>
      </div>
    );
  }

  const chatName = getChatName();

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-avatar">{getInitials(chatName)}</div>
        <div className="chat-header-info">
          <div className="chat-header-name">{chatName}</div>
          <div className="chat-header-status">
            {typingUser ? (
              <span className="typing-status">
                typing
                <span className="typing-dots"><span/><span/><span/></span>
              </span>
            ) : (
              <span className="online-status">● Online</span>
            )}
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="messages-empty">
            <p>No messages yet. Say hello! 👋</p>
          </div>
        )}

        {groupedMessages().map((group, gi) => {
          const isMe = group.senderId === currentUser?.id;
          return (
            <div key={gi} className={`msg-group ${isMe ? 'msg-group--me' : 'msg-group--them'}`}>
              {!isMe && (
                <div className="msg-group-avatar">{getInitials(group.senderName)}</div>
              )}
              <div className="msg-group-content">
                {!isMe && <div className="msg-sender">{group.senderName}</div>}
                {group.messages.map((msg, mi) => (
                  <div key={msg.id || mi} className="msg-bubble" style={{ animationDelay: `${mi * 0.04}s` }}>
                    <span className="msg-text">{msg.content}</span>
                    <span className="msg-time">
                      {msg.timestamp ? format(new Date(msg.timestamp), 'HH:mm') : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {typingUser && (
          <div className="msg-group msg-group--them">
            <div className="msg-group-avatar">{getInitials(typingUser)}</div>
            <div className="typing-bubble">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="chat-input-area">
        <textarea
          className="chat-input"
          placeholder="Type a message..."
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button
          className={`chat-send-btn ${input.trim() ? 'chat-send-btn--active' : ''}`}
          onClick={handleSend}
          disabled={!input.trim()}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
