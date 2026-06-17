import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import './Sidebar.css';

export default function Sidebar({ chats, activeChat, currentUser, wsStatus, onSelectChat, onStartChat }) {
  const { logout } = useAuth();
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearch(q);
    if (q.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await userService.search(q);
      setSearchResults(res.data.filter(u => u.id !== currentUser?.id));
    } catch {} finally { setSearching(false); }
  };

  const getChatName = (chat) => {
    if (chat.chatType === 'GROUP') return chat.name;
    const other = chat.participants?.find(p => p.id !== currentUser?.id);
    return other?.username || 'Unknown';
  };

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">⚡</span>
          <span className="sidebar-brand-name">ChatFlow</span>
          <div className={`ws-dot ws-dot--${wsStatus}`} title={`WebSocket: ${wsStatus}`} />
        </div>
        <button className="sidebar-logout" onClick={logout} title="Logout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
        </button>
      </div>

      <div className="sidebar-me">
        <div className="avatar avatar--accent">{getInitials(currentUser?.username)}</div>
        <div>
          <div className="sidebar-me-name">{currentUser?.username}</div>
          <div className="sidebar-me-status">Online</div>
        </div>
      </div>

      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search users to chat..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      {search && (
        <div className="search-results">
          {searching && <div className="search-hint">Searching...</div>}
          {!searching && searchResults.length === 0 && (
            <div className="search-hint">No users found</div>
          )}
          {searchResults.map(u => (
            <div key={u.id} className="search-result-item" onClick={() => {
              onStartChat(u.id);
              setSearch('');
              setSearchResults([]);
            }}>
              <div className="avatar">{getInitials(u.username)}</div>
              <div>
                <div className="result-name">{u.username}</div>
                <div className="result-email">{u.email}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="sidebar-section-label">Messages</div>

      <div className="chat-list">
        {chats.length === 0 && (
          <div className="chat-list-empty">
            <div className="chat-list-empty-icon">💬</div>
            <p>No conversations yet.<br/>Search for a user above.</p>
          </div>
        )}
        {chats.map(chat => (
          <div
            key={chat.id}
            className={`chat-item ${activeChat?.id === chat.id ? 'chat-item--active' : ''}`}
            onClick={() => onSelectChat(chat)}
          >
            <div className="avatar">{getInitials(getChatName(chat))}</div>
            <div className="chat-item-info">
              <div className="chat-item-row">
                <span className="chat-item-name">{getChatName(chat)}</span>
                {chat.lastMessageTime && (
                  <span className="chat-item-time">
                    {formatDistanceToNow(new Date(chat.lastMessageTime), { addSuffix: false })}
                  </span>
                )}
              </div>
              <div className="chat-item-last">
                {chat.lastMessage || 'Start a conversation'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
