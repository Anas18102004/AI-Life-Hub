# 🚀 AURA - Quick Start Guide

## ⚠️ IMPORTANT: Before You Start

### 1. Configure API Keys

Edit `aura_backend\.env` and add your API keys:

```env
# REQUIRED - Get from https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your-gemini-api-key-here

# REQUIRED - Get from https://console.deepgram.com/
DEEPGRAM_API_KEY=your-deepgram-api-key-here

# REQUIRED - Generate a strong random string
SECRET_KEY=your-super-secret-key-change-this-now

# REQUIRED - MongoDB connection
MONGODB_URI=mongodb://localhost:27017
```

### 2. Start MongoDB

Make sure MongoDB is running:
```bash
net start MongoDB
```

If MongoDB is not installed, download from: https://www.mongodb.com/try/download/community

---

## 🎯 Starting the Application

### Option 1: Automated Start (Recommended)

```bash
# Double-click this file:
start_dev.bat
```

This will:
- ✅ Check MongoDB
- ✅ Start backend (port 8000)
- ✅ Start frontend (port 3000)
- ✅ Open browser automatically

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd aura_backend
venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd aura-web
npm run dev
```

---

## 🌐 Access Points

Once running, access:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs
- **MongoDB:** mongodb://localhost:27017

---

## 🧪 Testing the Integration

### 1. Test Authentication
1. Go to http://localhost:3000/login
2. Click "Continue as Test User" OR register new account
3. Should redirect to dashboard

### 2. Test AI Chat
1. Navigate to `/chat`
2. Type: "Hello, what can you do?"
3. Should get AI response via LangGraph workflow

### 3. Test Tasks
1. Navigate to `/tasks`
2. Click the floating "+" button
3. Create a new task
4. Should save to MongoDB and sync in real-time

---

## 🐛 Troubleshooting

### Backend won't start?

**Check MongoDB:**
```bash
sc query MongoDB
```

**Check .env file:**
```bash
notepad aura_backend\.env
```
Make sure all required keys are set.

**Check Python version:**
```bash
python --version  # Should be 3.10+
```

### Frontend won't start?

**Check Node.js version:**
```bash
node --version  # Should be 18+
```

**Reinstall dependencies:**
```bash
cd aura-web
rm -rf node_modules
npm install
```

### Can't login?

**Check backend is running:**
Visit http://localhost:8000/docs

**Clear browser storage:**
- Open DevTools (F12)
- Application → Storage → Clear site data

### API errors?

**Check CORS settings in backend .env:**
```env
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]
```

---

## 📚 Documentation

- **Full Setup:** [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
- **Validation:** [INTEGRATION_VALIDATION.md](./INTEGRATION_VALIDATION.md)
- **Quick Start:** [QUICK_START.md](./QUICK_START.md)
- **Main README:** [README.md](./README.md)

---

## 🎓 What's Integrated

✅ **Authentication** - Login/Register with JWT
✅ **AI Chat** - LangGraph workflow with Gemini AI
✅ **Task Management** - CRUD with real-time WebSocket sync
✅ **Speech Services** - STT (Deepgram) and TTS
✅ **API Client** - Complete TypeScript API layer
✅ **WebSocket** - Real-time updates for chat and tasks

---

## 🔑 Getting API Keys

### Gemini API Key (Required for AI Chat)
1. Go to https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy and paste into `.env`

### Deepgram API Key (Required for Speech)
1. Go to https://console.deepgram.com/
2. Sign up for free account
3. Go to API Keys section
4. Create new key
5. Copy and paste into `.env`

### Generate SECRET_KEY
```bash
# Python method:
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Or use any random string generator
```

---

## ✅ Verification Checklist

Before reporting issues, verify:

- [ ] MongoDB is running
- [ ] `.env` file exists with all required keys
- [ ] Virtual environment activated (backend)
- [ ] Dependencies installed (both frontend and backend)
- [ ] No other services using ports 3000 or 8000
- [ ] Browser cache cleared

---

## 🚀 You're Ready!

Everything is set up and integrated. Just:

1. Add your API keys to `.env`
2. Start MongoDB
3. Run `start_dev.bat`
4. Open http://localhost:3000

**Enjoy your AI Life Hub! 🌟**
