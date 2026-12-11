# Chatzy — Real-Time MERN Chat Application

Chatzy is a full-stack real-time messaging application built using the MERN stack. It allows users to register, discover other users, create one-to-one conversations, and exchange messages instantly.

## Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- User discovery
- One-to-one conversations
- Persistent message storage
- Real-time messaging using Socket.IO
- Conversation history
- Protected API routes

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- Socket.IO
- JWT Authentication
- bcrypt

**Database**
- MongoDB
- Mongoose

## Project Structure

```text
Chatzy/
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Chatzy
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## Current Version

**Version:** 1.0.0 (Initial deployment preparation)

## Future Improvements

- Online and offline presence
- Typing indicators
- Message delivery and read receipts
- Last seen information
- Profile pictures
- Group conversations

## Author
Leelaprasath V

Developed as a learning project to explore full-stack development, REST APIs, authentication, MongoDB, and real-time communication.