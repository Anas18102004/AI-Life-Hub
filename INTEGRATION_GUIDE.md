# AURA AI Life Hub - Frontend-Backend Integration Guide

## Overview

This guide provides comprehensive instructions for setting up and running the fully integrated AURA AI Life Hub application with frontend (Next.js) and backend (FastAPI) connected.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AURA AI Life Hub                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐          ┌──────────────┐               │
│  │   Frontend   │          │   Backend    │               │
│  │   Next.js    │◄────────►│   FastAPI    │               │
│  │  (Port 3000) │   HTTP   │  (Port 8000) │               │
│  └──────────────┘  WebSocket└──────────────┘               │
│         │                          │                        │
│         │                          │                        │
│         ▼                          ▼                        │
│  ┌──────────────┐          ┌──────────────┐               │
│  │  Components  │          │   Services   │               │
│  │   & Hooks    │          │  & Workers   │               │
│  └──────────────┘          └──────────────┘               │
│                                    │                        │
│                                    ▼                        │
│                            ┌──────────────┐               │
│                            │   MongoDB    │               │
│                            │   & Redis    │               │
│                            └──────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

## Prerequisites

### Required Software
- **Node.js** >= 18.0.0
- **Python** >= 3.10
- **MongoDB** >= 5.0
- **Redis** >= 6.0 (optional, for caching)

### API Keys (Required)
- **Gemini API Key** - For LLM capabilities
- **Deepgram API Key** - For speech-to-text
- **ElevenLabs API Key** (optional) - For enhanced text-to-speech

### API Keys (Optional for Integrations)
- Google OAuth credentials
- Notion OAuth credentials
- Slack OAuth credentials

## Setup Instructions

### 1. Backend Setup

#### Step 1.1: Navigate to Backend Directory
```bash
cd "d:\AI Lifehub\aura_backend"
```

#### Step 1.2: Create Virtual Environment
```bash
python -m venv venv
```

#### Step 1.3: Activate Virtual Environment
**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

#### Step 1.4: Install Dependencies
```bash
pip install -r requirements.txt
```

If `requirements.txt` doesn't exist, install core dependencies:
```bash
pip install fastapi uvicorn motor pymongo redis pydantic pydantic-settings python-jose[cryptography] passlib[bcrypt] python-multipart deepgram-sdk google-generativeai
```

#### Step 1.5: Configure Environment Variables
Create `.env` file in `aura_backend` directory:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```env
# Application
APP_NAME=AURA AI Life Hub
ENV=development
DEBUG=true

# Server
HOST=0.0.0.0
PORT=8000
WORKERS=1

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# Database
MONGODB_URI=mongodb://localhost:27017
MONGODB_NAME=aura

# Redis
REDIS_URL=redis://localhost:6379/0

# LLM
GEMINI_API_KEY=your-gemini-api-key-here

# Speech Services
DEEPGRAM_API_KEY=your-deepgram-api-key-here
ELEVENLABS_API_KEY=your-elevenlabs-api-key-here

# CORS
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]

# Frontend URL
FRONTEND_URL=http://localhost:3000

# API URL
API_URL=http://localhost:8000
```

#### Step 1.6: Start MongoDB
Make sure MongoDB is running:
```bash
# Windows (if installed as service)
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
```

#### Step 1.7: Start Backend Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### 2. Frontend Setup

#### Step 2.1: Navigate to Frontend Directory
```bash
cd "d:\AI Lifehub\aura-web"
```

#### Step 2.2: Install Dependencies
```bash
npm install
```

#### Step 2.3: Configure Environment Variables
Create `.env.local` file:
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# WebSocket URL
NEXT_PUBLIC_WS_URL=ws://localhost:8000

# Application Settings
NEXT_PUBLIC_APP_NAME=AURA AI Life Hub
NEXT_PUBLIC_APP_VERSION=0.1.0

# Feature Flags
NEXT_PUBLIC_ENABLE_VOICE=true
NEXT_PUBLIC_ENABLE_SDK=true
NEXT_PUBLIC_ENABLE_INTEGRATIONS=true
```

#### Step 2.4: Start Frontend Server
```bash
npm run dev
```

The frontend will be available at: `http://localhost:3000`

## Features & Integration Points

### ✅ Implemented Features

#### 1. **Authentication System**
- **Login** - `/login`
  - Email/username + password authentication
  - JWT token-based session management
  - Test user quick login
  
- **Registration** - `/register`
  - New user account creation
  - Email validation
  - Password confirmation
  - Auto-login after registration

#### 2. **AI Agent Chat** - `/chat`
- Real-time conversation with AURA AI
- WebSocket connection for live updates
- Context-aware responses
- Session management
- Voice input support (UI ready, backend integrated)

#### 3. **Task Management** - `/tasks`
- Create, read, update, delete tasks
- Task categorization (Work, Personal, Urgent)
- Calendar view integration
- Real-time WebSocket updates
- Voice task creation (backend ready)
- Task completion tracking

#### 4. **Speech Services**
- Speech-to-Text (Deepgram integration)
- Text-to-Speech (Google TTS with gTTS fallback)
- Audio file management
- Real-time transcription

#### 5. **Dashboard** - `/dashboard`
- Activity overview
- Quick stats
- Recent tasks
- Navigation cards to all features

### 🔄 Partially Implemented

#### 6. **Integrations** - `/integrations`
- OAuth flow setup (Google, Notion, Slack)
- Backend endpoints ready
- Frontend UI needs connection

#### 7. **Insights & Analytics** - `/insights`
- Backend analytics engine ready
- Frontend visualization pending

#### 8. **RunAnywhere SDK**
- WebSocket infrastructure ready
- Device registration endpoints
- Push notification system
- Frontend integration pending

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/token` - Login and get access token
- `GET /api/auth/me` - Get current user info

### Agent/Chat
- `POST /api/agent/ask` - Send message to AURA agent
- `WS /api/agent/ws/{session_id}` - WebSocket for real-time updates

### Tasks
- `GET /api/tasks/tasks` - Get all tasks (grouped)
- `POST /api/tasks/tasks` - Create new task
- `PUT /api/tasks/tasks/{task_id}` - Update task
- `DELETE /api/tasks/tasks/{task_id}` - Delete task
- `POST /api/tasks/tasks/voice` - Create task from voice
- `WS /api/tasks/ws/tasks/{user_id}` - WebSocket for task updates

### Speech
- `POST /api/speech/stt` - Speech to text
- `POST /api/speech/tts` - Text to speech
- `GET /api/speech/audio/{filename}` - Get audio file

### Integrations
- `GET /api/v1/integrations/providers` - List available providers
- `GET /api/v1/integrations/oauth/start/{provider}` - Start OAuth flow
- `GET /api/v1/integrations/` - Get user integrations
- `POST /api/v1/integrations/{id}/sync` - Sync integration
- `DELETE /api/v1/integrations/{id}` - Delete integration

### Insights
- `GET /api/v1/insights/stats` - Get statistics
- `GET /api/v1/insights/summary` - Get AI-generated summary
- `GET /api/v1/insights/history` - Get historical data

## Testing the Integration

### 1. Test Authentication
1. Open `http://localhost:3000/login`
2. Click "Continue as Test User" or register a new account
3. Verify redirect to dashboard after successful login

### 2. Test Chat
1. Navigate to `/chat`
2. Type a message and send
3. Verify AI response appears
4. Check browser console for WebSocket connection

### 3. Test Tasks
1. Navigate to `/tasks`
2. Click the floating "+" button
3. Create a new task
4. Verify task appears in the list
5. Toggle task completion
6. Check real-time updates

### 4. Test Speech (if API keys configured)
1. In chat or tasks, click the microphone icon
2. Allow microphone access
3. Speak your message/task
4. Verify transcription appears

## Troubleshooting

### Backend Issues

**MongoDB Connection Error:**
```
Solution: Ensure MongoDB is running and MONGODB_URI is correct
```

**Import Errors:**
```
Solution: Activate virtual environment and reinstall dependencies
pip install -r requirements.txt
```

**CORS Errors:**
```
Solution: Check CORS_ORIGINS in .env includes frontend URL
CORS_ORIGINS=["http://localhost:3000"]
```

### Frontend Issues

**API Connection Failed:**
```
Solution: Verify backend is running and NEXT_PUBLIC_API_URL is correct
```

**WebSocket Connection Failed:**
```
Solution: Check NEXT_PUBLIC_WS_URL and ensure backend WebSocket endpoints are accessible
```

**Authentication Not Persisting:**
```
Solution: Check browser localStorage for 'auth_token'
Clear cache and cookies, then login again
```

## Development Workflow

### Running Both Servers

**Terminal 1 - Backend:**
```bash
cd "d:\AI Lifehub\aura_backend"
venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd "d:\AI Lifehub\aura-web"
npm run dev
```

### Making Changes

**Backend Changes:**
- FastAPI auto-reloads on file changes (with `--reload` flag)
- Check logs in Terminal 1
- Test endpoints at `http://localhost:8000/docs`

**Frontend Changes:**
- Next.js auto-reloads on file changes
- Check browser console for errors
- Hot reload updates UI instantly

## Project Structure

```
d:\AI Lifehub\
├── aura_backend/              # FastAPI Backend
│   ├── app/
│   │   ├── api/              # API routes
│   │   ├── core/             # Core utilities
│   │   ├── db/               # Database layer
│   │   ├── models/           # Pydantic models
│   │   ├── services/         # Business logic
│   │   ├── agents/           # AI agents
│   │   ├── workers/          # Background tasks
│   │   └── main.py           # FastAPI app
│   ├── .env                  # Environment variables
│   └── requirements.txt      # Python dependencies
│
└── aura-web/                 # Next.js Frontend
    ├── app/                  # Next.js pages
    ├── components/           # React components
    ├── hooks/                # Custom React hooks
    ├── lib/                  # Utilities & API client
    ├── .env.local            # Environment variables
    └── package.json          # Node dependencies
```

## Next Steps

### Immediate Priorities
1. ✅ Complete authentication integration
2. ✅ Connect chat with agent API
3. ✅ Connect tasks with backend
4. 🔄 Integrate voice features fully
5. 🔄 Connect integrations page
6. 🔄 Add insights visualization

### Future Enhancements
- Mobile app with RunAnywhere SDK
- Advanced analytics dashboard
- More third-party integrations
- Offline mode support
- Multi-language support

## Support & Resources

- **Backend API Docs:** `http://localhost:8000/docs`
- **Frontend:** `http://localhost:3000`
- **MongoDB:** `mongodb://localhost:27017`

## Security Notes

⚠️ **Important for Production:**
1. Change `SECRET_KEY` to a strong random value
2. Use HTTPS for all connections
3. Set `DEBUG=false` in production
4. Implement rate limiting
5. Add request validation
6. Use environment-specific configs
7. Enable MongoDB authentication
8. Implement proper logging

## License

Proprietary - AURA AI Life Hub

---

**Status:** ✅ Core integration complete and functional
**Last Updated:** 2024
**Version:** 0.1.0
