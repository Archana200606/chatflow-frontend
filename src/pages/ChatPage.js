import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { chatService, messageService, userService } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import './ChatPage.css';

export default function ChatPage() {
  const { token, user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [wsStatus, setWsStatus] = useState('disconnected');
  const [typingUsers, setTypingUsers] = useState({});
  const activeChatRef = useRef(null);

  const handleMessage = useCallback((msg) => {
    if (msg.type === 'TYPING') {
      if (msg.senderId !== user?.id) {
        setTypingUsers(prev => ({ ...prev, [msg.chatId]: msg.senderName }));
        setTimeout(() => {
          setTypingUsers(prev => { const n = { ...prev }; delete n[msg.chatId]; return n; });
        }, 2500);
      }
      return;
    }
    setMessages(prev => {
      if (prev.some(m => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
    setChats(prev => prev.map(c =>
      c.id === msg.chatId
        ? { ...c, lastMessage: msg.content, lastMessageTime: msg.timestamp }
        : c
    ));
  }, [user]);

  const { subscribeToChat, unsubscribeFromChat, sendMessage, sendTyping } = useWebSocket({
    token,
    onMessage: handleMessage,
    onStatusChange: setWsStatus,
  });

  useEffect(() => {
    chatService.getMyChats().then(res => setChats(res.data));
  }, []);

  useEffect(() => {
    if (!activeChat) return;
    activeChatRef.current = activeChat;
    messageService.getMessages(activeChat.id).then(res => setMessages(res.data));
    subscribeToChat(activeChat.id);
  }, [activeChat]);

  const handleSelectChat = (chat) => {
    if (activeChatRef.current?.id && activeChatRef.current.id !== chat.id) {
      unsubscribeFromChat(activeChatRef.current.id);
    }
    setActiveChat(chat);
    setMessages([]);
  };

  const handleSend = (content) => {
    if (!activeChat || !content.trim()) return;
    const ok = sendMessage(activeChat.id, content);
    if (!ok) alert('WebSocket disconnected. Please refresh.');
  };

  const handleStartChat = async (userId) => {
    try {
      const res = await chatService.createOrGetChat(userId);
      const chat = res.data;
      setChats(prev => prev.some(c => c.id === chat.id) ? prev : [chat, ...prev]);
      handleSelectChat(chat);
    } catch {}
  };

  return (
    <div className="chat-page">
      <Sidebar
        chats={chats}
        activeChat={activeChat}
        currentUser={user}
        wsStatus={wsStatus}
        onSelectChat={handleSelectChat}
        onStartChat={handleStartChat}
      />
      <ChatWindow
        chat={activeChat}
        messages={messages}
        currentUser={user}
        typingUser={activeChat ? typingUsers[activeChat.id] : null}
        onSend={handleSend}
        onTyping={() => activeChat && sendTyping(activeChat.id)}
      />
    </div>
  );
}
