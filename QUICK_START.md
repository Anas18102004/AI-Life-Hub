# 🚀 AURA Quick Start Guide

## ⚡ Get Running in 5 Minutes

### Step 1: Prerequisites Check ✓

```bash
# Check Node.js (need 18+)
node --version

# Check Python (need 3.10+)
python --version

# Check MongoDB (need 5.0+)
mongo --version
```

**Don't have these?**
- Node.js: https://nodejs.org/
- Python: https://www.python.org/
- MongoDB: https://www.mongodb.com/try/download/community

---

### Step 2: One-Time Setup (5 minutes)

```batch
# Run these commands in order:

1. setup_backend.bat
   # Creates Python environment, installs packages

2. Edit aura_backend\.env
   # Add your API keys (see below)

3. setup_frontend.bat
   # Installs Node packages

4. Start MongoDB
   net start MongoDB
```

#### Required API Keys

Edit `aura_backend\.env` and add:

```env
SECRET_KEY=your-secret-key-here-make-it-long-and-random
GEMINI_API_KEY=your-gemini-api-key
DEEPGRAM_API_KEY=your-deepgram-api-key
MONGODB_URI=mongodb://localhost:27017
```

**Get API Keys:**
- Gemini: https://makersuite.google.com/app/apikey
- Deepgram: https://console.deepgram.com/

---

### Step 3: Start Everything

```batch
# Just run this:
start_dev.bat

# That's it! Browser opens automatically.
```

**What it does:**
1. ✅ Checks MongoDB
2. ✅ Starts backend (port 8000)
3. ✅ Starts frontend (port 3000)
4. ✅ Opens browser

---

## 🎯 First Login

1. **Go to:** http://localhost:3000/login
2. **Click:** "Continue as Test User"
   - OR register a new account
3. **Explore:**
   - Dashboard: Overview of everything
   - Chat: Talk to AURA AI
   - Tasks: Manage your to-dos
   - Integrations: Connect services

---

## 🔧 Daily Usage

### Start Working

```batch
# Every time you want to work:
start_dev.bat
```

### Stop Everything

```
# Press any key in the start_dev.bat window
```

### Manual Start (if needed)

**Terminal 1 - Backend:**
```bash
cd aura_backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd aura-web
npm run dev
```

---

## 📍 Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Main app |
| Backend | http://localhost:8000 | API server |
| API Docs | http://localhost:8000/docs | Interactive API docs |
| MongoDB | mongodb://localhost:27017 | Database |

---

## 🐛 Quick Troubleshooting

### Backend won't start?

```bash
# Check MongoDB
sc query MongoDB

# If not running:
net start MongoDB

# Check .env file exists
dir aura_backend\.env
```

### Frontend won't start?

```bash
# Reinstall packages
cd aura-web
rm -rf node_modules
npm install
```

### Can't login?

```bash
# Check backend is running
# Visit: http://localhost:8000/health

# Clear browser data
# DevTools → Application → Clear storage
```

### API errors?

```bash
# Check .env has API keys
notepad aura_backend\.env

# Restart backend after changes
```

---

## 📚 Learn More

- **Full Setup:** [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
- **Features:** [README.md](./README.md)
- **Summary:** [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)

---

## 🎓 Quick Tips

### Test the Integration

1. **Register:** Create account at `/register`
2. **Login:** Use your credentials
3. **Chat:** Send "Hello" in `/chat`
4. **Task:** Create a task in `/tasks`
5. **Check:** See real-time updates

### Explore Features

- 💬 **Chat:** Natural language AI assistant
- ✅ **Tasks:** Voice or text task creation
- 🎤 **Voice:** Click mic icons to speak
- 🌓 **Theme:** Toggle dark/light mode
- 📱 **Mobile:** Responsive on all devices

### Development

```bash
# Backend logs
# Check Terminal 1

# Frontend logs
# Check Terminal 2 or browser console (F12)

# Database
mongo
use aura
db.users.find()
```

---

## ✅ Success Checklist

- [ ] MongoDB running
- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can register new user
- [ ] Can login successfully
- [ ] Chat sends messages
- [ ] Tasks can be created
- [ ] Theme toggle works

---

## 🆘 Need Help?

1. Check error messages in terminal
2. Look at browser console (F12)
3. Review [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
4. Check MongoDB is running
5. Verify API keys in .env

---

## 🎉 You're Ready!

Everything is set up and integrated. Start building amazing things with AURA!

**Next Steps:**
- Explore all features
- Customize the UI
- Add your own integrations
- Deploy to production

---

**Happy Coding! 🚀**
