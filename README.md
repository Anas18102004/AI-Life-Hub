# 🌟 AURA AI Life Hub

> Your Intelligent AI Life Companion - Seamlessly connecting your digital world

![AURA Banner](https://img.shields.io/badge/AURA-AI%20Life%20Hub-00C6A7?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Integrated-success?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-0.1.0-blue?style=for-the-badge)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Detailed Setup](#detailed-setup)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

AURA AI Life Hub is a comprehensive AI-powered personal assistant platform that helps you manage tasks, integrate with your favorite services, and interact naturally through voice and chat. Built with modern technologies and designed for seamless cross-platform experiences.

### Key Highlights

- 🤖 **AI-Powered Agent** - Intelligent conversation and task automation
- 📱 **Cross-Platform** - Web, mobile (via RunAnywhere SDK), and voice interfaces
- 🔗 **Smart Integrations** - Connect with Gmail, Calendar, Notion, Slack, and more
- 🎤 **Voice-First** - Natural speech-to-text and text-to-speech capabilities
- ⚡ **Real-Time Updates** - WebSocket-powered live synchronization
- 📊 **Insights & Analytics** - AI-generated productivity insights

## ✨ Features

### Core Features

#### 🔐 Authentication & User Management
- Secure JWT-based authentication
- User registration and login
- Session management
- Test user quick access

#### 💬 AI Chat Interface
- Real-time conversation with AURA AI
- Context-aware responses using Gemini AI
- Session persistence
- WebSocket live updates
- Voice input support

#### ✅ Task Management
- Create, update, delete tasks
- Calendar integration
- Task categorization (Work, Personal, Urgent)
- Voice task creation
- Real-time synchronization across devices
- Task completion tracking

#### 🎤 Speech Services
- **Speech-to-Text** - Powered by Deepgram
- **Text-to-Speech** - Google TTS with gTTS fallback
- Multi-language support
- Real-time transcription

#### 🔗 Third-Party Integrations
- **Gmail** - Email management and insights
- **Google Calendar** - Event synchronization
- **Google Drive** - File access and search
- **Notion** - Workspace integration
- **Slack** - Team communication
- OAuth 2.0 secure authentication

#### 📊 Insights & Analytics
- Productivity metrics
- Task completion rates
- AI-generated summaries
- Historical data tracking
- Voice-enabled insights

#### 📱 RunAnywhere SDK
- Cross-device synchronization
- Push notifications
- Wake word detection
- Button press events
- Mobile app support

### UI/UX Features

- 🌓 **Dark/Light Mode** - Adaptive theming
- 🎨 **Modern Design** - Glassmorphism and smooth animations
- 📱 **Responsive** - Works on all screen sizes
- ♿ **Accessible** - WCAG compliant
- 🎭 **Interactive** - Framer Motion animations

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 14 (React 18)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Charts:** Recharts
- **State Management:** React Hooks

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Database:** MongoDB
- **Cache:** Redis
- **Authentication:** JWT (python-jose)
- **Password Hashing:** Passlib with bcrypt
- **Validation:** Pydantic

### AI & ML
- **LLM:** Google Gemini AI
- **Speech-to-Text:** Deepgram
- **Text-to-Speech:** Google Cloud TTS / gTTS
- **Agent Framework:** Custom agentic workflow

### Infrastructure
- **WebSockets:** FastAPI WebSocket / Next.js
- **File Storage:** Local filesystem (configurable)
- **Background Tasks:** Celery (optional)
- **API Documentation:** OpenAPI/Swagger

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js** 18+ ([Download](https://nodejs.org/))
- ✅ **Python** 3.10+ ([Download](https://www.python.org/))
- ✅ **MongoDB** 5.0+ ([Download](https://www.mongodb.com/try/download/community))
- ✅ **Git** ([Download](https://git-scm.com/))

### One-Command Setup (Windows)

```batch
# 1. Clone the repository
git clone <repository-url>
cd "AI Lifehub"

# 2. Run setup scripts
setup_backend.bat
setup_frontend.bat

# 3. Configure environment variables
# Edit aura_backend\.env and add your API keys

# 4. Start the application
start_dev.bat
```

### Manual Setup

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for detailed setup instructions.

## 📦 Detailed Setup

### Step 1: Backend Setup

```bash
# Navigate to backend directory
cd aura_backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env and add your API keys
notepad .env

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Step 2: Frontend Setup

```bash
# Navigate to frontend directory
cd aura-web

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Start frontend server
npm run dev
```

### Step 3: Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

## 📁 Project Structure

```
AI Lifehub/
├── aura_backend/              # FastAPI Backend
│   ├── app/
│   │   ├── api/              # API routes & endpoints
│   │   │   ├── routes_auth.py
│   │   │   ├── routes_agent.py
│   │   │   ├── routes_tasks.py
│   │   │   ├── routes_speech.py
│   │   │   └── v1/endpoints/
│   │   ├── core/             # Core utilities
│   │   │   ├── security.py
│   │   │   ├── websocket.py
│   │   │   └── crypto.py
│   │   ├── db/               # Database layer
│   │   │   ├── database.py
│   │   │   └── repositories/
│   │   ├── models/           # Pydantic models
│   │   ├── services/         # Business logic
│   │   │   └── speech.py
│   │   ├── agents/           # AI agent workflows
│   │   ├── integrations/     # Third-party integrations
│   │   ├── workers/          # Background tasks
│   │   ├── config.py         # Configuration
│   │   └── main.py           # FastAPI application
│   ├── .env                  # Environment variables
│   └── requirements.txt      # Python dependencies
│
├── aura-web/                 # Next.js Frontend
│   ├── app/                  # Next.js App Router
│   │   ├── login/
│   │   ├── register/
│   │   ├── dashboard/
│   │   ├── chat/
│   │   ├── tasks/
│   │   ├── integrations/
│   │   └── insights/
│   ├── components/           # React components
│   │   ├── chat/
│   │   ├── dashboard/
│   │   └── ui/
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useAgent.ts
│   │   └── useTasks.ts
│   ├── lib/                  # Utilities
│   │   └── api.ts            # API client
│   ├── .env.local            # Environment variables
│   └── package.json          # Node dependencies
│
├── INTEGRATION_GUIDE.md      # Detailed integration guide
├── README.md                 # This file
├── setup_backend.bat         # Backend setup script
├── setup_frontend.bat        # Frontend setup script
└── start_dev.bat             # Development startup script
```

## 📚 API Documentation

### Authentication Endpoints

```
POST   /api/auth/register     - Register new user
POST   /api/auth/token        - Login and get JWT token
GET    /api/auth/me           - Get current user info
```

### Agent/Chat Endpoints

```
POST   /api/agent/ask         - Send message to AI agent
WS     /api/agent/ws/{id}     - WebSocket for real-time updates
```

### Task Endpoints

```
GET    /api/tasks/tasks       - Get all tasks (grouped)
POST   /api/tasks/tasks       - Create new task
PUT    /api/tasks/tasks/{id}  - Update task
DELETE /api/tasks/tasks/{id}  - Delete task
POST   /api/tasks/tasks/voice - Create task from voice
WS     /api/tasks/ws/tasks/{user_id} - WebSocket for updates
```

### Speech Endpoints

```
POST   /api/speech/stt        - Speech to text
POST   /api/speech/tts        - Text to speech
GET    /api/speech/audio/{filename} - Get audio file
```

### Integration Endpoints

```
GET    /api/v1/integrations/providers - List providers
GET    /api/v1/integrations/oauth/start/{provider} - Start OAuth
GET    /api/v1/integrations/ - Get user integrations
POST   /api/v1/integrations/{id}/sync - Sync integration
DELETE /api/v1/integrations/{id} - Delete integration
```

For complete API documentation, visit: http://localhost:8000/docs

## 🔧 Development

### Running Tests

```bash
# Backend tests
cd aura_backend
pytest

# Frontend tests
cd aura-web
npm test
```

### Code Quality

```bash
# Backend linting
cd aura_backend
flake8 app/
black app/

# Frontend linting
cd aura-web
npm run lint
```

### Database Management

```bash
# Access MongoDB shell
mongo

# Use AURA database
use aura

# View collections
show collections

# Query users
db.users.find()
```

## 🌐 Deployment

### Backend Deployment

```bash
# Using Uvicorn with Gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker

# Using Docker
docker build -t aura-backend .
docker run -p 8000:8000 aura-backend
```

### Frontend Deployment

```bash
# Build for production
npm run build

# Start production server
npm start

# Deploy to Vercel
vercel deploy
```

### Environment Variables for Production

**Backend (.env):**
```env
ENV=production
DEBUG=false
SECRET_KEY=<strong-random-key>
MONGODB_URI=<production-mongodb-uri>
CORS_ORIGINS=["https://yourdomain.com"]
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation
- Ensure all tests pass

## 📄 License

This project is proprietary software. All rights reserved.

## 🙏 Acknowledgments

- **Google Gemini** - AI capabilities
- **Deepgram** - Speech recognition
- **MongoDB** - Database
- **FastAPI** - Backend framework
- **Next.js** - Frontend framework
- **Vercel** - Hosting platform

## 📞 Support

For support, please:
- Open an issue on GitHub
- Contact the development team
- Check the [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)

---

<div align="center">

**Built with ❤️ by the AURA Team**

[Website](https://aura.ai) • [Documentation](./INTEGRATION_GUIDE.md) • [API Docs](http://localhost:8000/docs)

</div>
