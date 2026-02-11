# 💬 ChatApp — Real-Time Chat Application

A full-stack real-time chat application built with **Spring Boot**, **React**, **MongoDB**, and **WebSocket (STOMP)**. Features include JWT authentication, Google OAuth2 login, room-based chat, host-managed rooms, and a modern glassmorphism UI.

---

## ✨ Features

- **Real-Time Messaging** — WebSocket (STOMP) powered instant chat
- **JWT Authentication** — Secure signup/login with email and password
- **Google OAuth2** — One-click sign in with Google
- **Room-Based Chat** — Create, join, and manage chat rooms
- **Room Host System** — Room creators can view and delete their rooms from "My Rooms"
- **Email-Based Identity** — Unique user identification via email
- **Modern UI** — Glassmorphism design with gradient accents and smooth animations

---

## 🏗️ Tech Stack

| Layer        | Technology                                       |
| ------------ | ------------------------------------------------ |
| **Frontend** | React 19, Vite, Tailwind CSS, Lucide Icons       |
| **Backend**  | Spring Boot 3, Spring Security, Spring WebSocket |
| **Database** | MongoDB                                          |
| **Auth**     | JWT + Google OAuth2                              |
| **Realtime** | STOMP over WebSocket (SockJS)                    |

---

## 📁 Project Structure

```
chatapp/
├── chat-app-backend/          # Spring Boot backend
│   ├── src/main/java/com/substring/chat/
│   │   ├── config/            # Security, WebSocket, OAuth2 config
│   │   ├── controllers/       # REST + WebSocket controllers
│   │   ├── entities/          # MongoDB documents (User, Room, Message)
│   │   ├── repositories/      # MongoDB repositories
│   │   ├── security/          # JWT filter & helper
│   │   └── services/          # Business logic
│   └── src/main/resources/
│       └── application.properties.example
│
├── front-chat/                # React frontend
│   ├── src/
│   │   ├── components/        # Pages (Home, Login, Signup, ChatPage)
│   │   ├── config/            # Routes, Axios config
│   │   ├── context/           # Auth & Chat context providers
│   │   └── services/          # API service functions
│   └── index.html
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Java 21** (JDK)
- **Node.js 18+** and npm
- **MongoDB** running on `localhost:27017`
- **Google Cloud Console** project (for OAuth2)

### 1. Clone the Repository

```bash
git clone https://github.com/shravankumarpatell/chatapp.git
cd chatapp
```

### 2. Backend Setup

```bash
cd chat-app-backend
```

1. Copy the example config and add your credentials:

```bash
cp src/main/resources/application.properties.example src/main/resources/application.properties
```

2. Edit `application.properties` and replace the placeholders:

```properties
spring.security.oauth2.client.registration.google.client-id=YOUR_GOOGLE_CLIENT_ID
spring.security.oauth2.client.registration.google.client-secret=YOUR_GOOGLE_CLIENT_SECRET
```

3. Start the backend:

```bash
./mvnw spring-boot:run
```

> Backend runs on **http://localhost:8080**

### 3. Frontend Setup

```bash
cd front-chat
npm install
npm run dev
```

> Frontend runs on **http://localhost:5173**

### 4. Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Set **Authorized JavaScript origins**: `http://localhost:8080`
4. Set **Authorized redirect URIs**: `http://localhost:8080/login/oauth2/code/google`
5. Copy the Client ID and Client Secret into `application.properties`

---

## 📸 Screenshots

> _Coming soon — add screenshots of the app UI here_

---

## 🔐 API Endpoints

### Auth

| Method | Endpoint           | Description               |
| ------ | ------------------ | ------------------------- |
| POST   | `/api/auth/signup` | Register a new user       |
| POST   | `/api/auth/login`  | Login with email/password |
| GET    | `/api/auth/me`     | Get current user details  |

### Rooms

| Method | Endpoint                          | Description               |
| ------ | --------------------------------- | ------------------------- |
| POST   | `/api/v1/rooms`                   | Create a new room         |
| GET    | `/api/v1/rooms/{roomId}`          | Join/get room details     |
| GET    | `/api/v1/rooms/my-rooms`          | Get rooms created by user |
| DELETE | `/api/v1/rooms/{roomId}`          | Delete a room (host only) |
| GET    | `/api/v1/rooms/{roomId}/messages` | Get paginated messages    |

### WebSocket

| Endpoint                    | Description                |
| --------------------------- | -------------------------- |
| `/chat`                     | STOMP WebSocket endpoint   |
| `/app/sendMessage/{roomId}` | Send message to room       |
| `/topic/room/{roomId}`      | Subscribe to room messages |

---

## 🧑‍💻 Author

**Shravan Kumar Patel**

- GitHub: [@shravankumarpatell](https://github.com/shravankumarpatell)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
