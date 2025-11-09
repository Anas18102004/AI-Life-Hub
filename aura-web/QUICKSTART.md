# AURA - Quick Start Guide

## ✅ Setup Complete!

Your futuristic AURA homepage is ready to run.

## 🚀 Run the Application

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎨 What You'll See

### Hero Section
- **Animated AURA Orb** - Breathing pulse animation with parallax mouse tracking
- **RunAnywhere SDK Badge** - Rotating holographic badge
- **CTA Buttons** - Gradient buttons with ripple effects

### Live Interaction Strip
- **Chat Messages** - Horizontally scrolling message bubbles
- **Waveform Indicator** - Animated sound wave visualization

### Features Section
- **4 Feature Cards** - Glowing cards with hover lift effects
  - Intelligent Automation
  - RunAnywhere SDK Integration
  - Always Listening
  - Connected Everywhere

### How It Works
- **3-Step Flow** - Animated process with connecting SVG lines
  - Voice Input → AI Core → Mobile Sync

### Testimonials
- **3 User Cards** - Glowing avatar testimonials

### RunAnywhere SDK CTA
- **Holographic Globe** - Rotating 3D effect
- **Animated Diagonal Lines** - Data flow visualization

### Footer
- **Frosted Glass** - Blurred backdrop with scanning motion effect
- **Social Links** - Animated icon buttons

## 🌓 Theme Toggle

Click the **moon/sun icon** in the top-right corner to switch between:
- **Dark Mode** (default) - Steel blue with aqua-mint accents
- **Light Mode** - Soft gradient with high contrast

## 🎯 Key Features

✨ **Particle Background** - 30 animated particles with connecting lines
✨ **Smooth Animations** - Framer Motion for all transitions
✨ **Responsive Design** - Mobile, tablet, and desktop optimized
✨ **Glassmorphism** - Frosted glass effects throughout
✨ **Microinteractions** - Every element responds to hover/click

## 📁 Project Structure

```
aura-web/
├── app/
│   ├── layout.tsx          # Root layout with Providers
│   ├── page.tsx            # Main homepage
│   └── globals.css         # Global styles & animations
├── components/
│   ├── AuraOrb.tsx         # Animated orb component
│   ├── ParticleBackground.tsx
│   ├── RunAnywhereBadge.tsx
│   ├── ThemeProvider.tsx   # Theme context
│   ├── ThemeToggle.tsx     # Theme switcher
│   └── Providers.tsx       # Wrapper component
├── tailwind.config.ts      # Tailwind configuration
├── tsconfig.json           # TypeScript config
└── package.json            # Dependencies
```

## 🎨 Customization

### Colors
Edit `tailwind.config.ts` to change the color scheme:
- `accent.primary` - Main teal color
- `accent.secondary` - Sky blue color

### Animations
Edit `app/globals.css` to modify animation speeds:
- `@keyframes breathe` - Orb breathing effect
- `@keyframes float` - Floating elements

### Content
Edit `app/page.tsx` to change:
- `chatMessages` - Live interaction messages
- `features` - Feature card content
- `testimonials` - User testimonials

## 🐛 Troubleshooting

If you see errors:
1. Make sure all dependencies are installed: `npm install`
2. Clear Next.js cache: `rm -rf .next`
3. Restart dev server: `npm run dev`

## 🚀 Production Build

```bash
npm run build
npm start
```

---

**Built for Hackathon 2025** 🌌
Enjoy your futuristic AI Life Hub!
