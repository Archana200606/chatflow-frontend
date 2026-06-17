import { useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = process.env.REACT_APP_WS_URL || 'http://localhost:8080/ws';

export function useWebSocket({ token, onMessage, onStatusChange }) {
  const clientRef = useRef(null);
  const subscriptionsRef = useRef({});

  useEffect(() => {
    if (!token) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000,
      onConnect: () => {
        onStatusChange?.('connected');
      },
      onDisconnect: () => {
        onStatusChange?.('disconnected');
      },
      onStompError: () => {
        onStatusChange?.('error');
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
      subscriptionsRef.current = {};
    };
  }, [token]);

  const subscribeToChat = useCallback((chatId) => {
    const client = clientRef.current;
    if (!client?.connected || subscriptionsRef.current[chatId]) return;

    const sub = client.subscribe(`/topic/chat/${chatId}`, (frame) => {
      try {
        const message = JSON.parse(frame.body);
        onMessage?.(message);
      } catch (e) {}
    });

    subscriptionsRef.current[chatId] = sub;
  }, [onMessage]);

  const unsubscribeFromChat = useCallback((chatId) => {
    subscriptionsRef.current[chatId]?.unsubscribe();
    delete subscriptionsRef.current[chatId];
  }, []);

  const sendMessage = useCallback((chatId, content) => {
    const client = clientRef.current;
    if (!client?.connected) return false;

    client.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ chatId, content }),
    });
    return true;
  }, []);

  const sendTyping = useCallback((chatId) => {
    const client = clientRef.current;
    if (!client?.connected) return;
    client.publish({
      destination: '/app/chat.typing',
      body: JSON.stringify({ chatId }),
    });
  }, []);

  return { subscribeToChat, unsubscribeFromChat, sendMessage, sendTyping };
}
