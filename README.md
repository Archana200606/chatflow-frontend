# ChatFlow — Frontend

React + WebSocket real-time chat frontend.

## Stack
- React 18, React Router v6
- Axios (REST API calls)
- STOMP.js + SockJS (WebSocket)
- date-fns (time formatting)

## Setup

```bash
cp .env.example .env
npm install
npm start
```

## Folder Structure
```
src/
  context/       AuthContext (JWT state)
  hooks/         useWebSocket (STOMP connection)
  pages/         LoginPage, RegisterPage, ChatPage
  components/    Sidebar, ChatWindow
  services/      api.js (Axios wrappers)
```

## Features (Phase 1)
- JWT login / register
- Real-time messaging via WebSockets (STOMP/SockJS)
- Chat history loaded on open
- Typing indicators
- Online status dot (WebSocket connected indicator)
- User search to start new chats
- Message grouping by sender
