# ChatFlow — Frontend

Real-time chat UI built with React, communicating with the [ChatFlow backend](https://github.com/YOUR_USERNAME/chatflow-backend) over REST and WebSockets.

## Tech Stack

- **React 18** + **React Router v6**
- **Axios** — REST API calls with JWT auto-attach
- **STOMP.js + SockJS** — WebSocket client for real-time messaging
- **date-fns** — timestamp formatting

## Features

- Login / registration with JWT persisted in localStorage
- Real-time messaging — no polling, no refresh
- Typing indicators
- Live WebSocket connection status indicator
- User search to start new conversations
- Message grouping by sender with timestamps

## Architecture

```
context/       AuthContext — JWT + current user state
hooks/         useWebSocket — STOMP/SockJS connection lifecycle
services/      api.js — Axios instance with Bearer token interceptor
pages/         LoginPage, RegisterPage, ChatPage
components/    Sidebar (chat list + search), ChatWindow (messages + input)
```

## Getting Started

### Prerequisites
- Node.js 18+
- Running instance of the [ChatFlow backend](https://github.com/YOUR_USERNAME/chatflow-backend)

### Setup
```bash
cp .env.example .env
npm install
npm start
```
Opens at `http://localhost:3000`.

### Environment variables
```
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_WS_URL=http://localhost:8080/ws
```
For production, point these at your deployed backend URL.

## How It Works

1. On login, the backend returns a JWT, stored in `localStorage` via `AuthContext`.
2. `useWebSocket` opens a STOMP connection over SockJS, passing the JWT as a STOMP CONNECT header.
3. Opening a chat subscribes to `/topic/chat/{chatId}`.
4. Sending a message publishes to `/app/chat.send`; the backend broadcasts the saved message back to all subscribers instantly.
5. Typing publishes to `/app/chat.typing`, broadcast the same way, and auto-clears client-side after 2.5s.

## License
MIT