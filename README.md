# TravelBuddy AI ✈️

> **Your Next Journey, Intelligently Planned.**

A premium AI-powered travel planning SaaS application built with React + Vite, featuring a stunning dark glassmorphism design system.

---

## 🚀 Getting Started (Clone & Run in Web)

```bash
# 1. Clone from GitHub
git clone <your-github-repo-url>
cd Travelbuddy

# 2. Install dependencies
npm install

# 3. Optional: copy .env.example to .env if adding Gemini / EmailJS keys
cp .env.example .env

# 4. Run in Web Browser (http://localhost:5173)
npm run dev

# Production build / preview
npm run build
npm run preview

# Build Windows Desktop .exe (outputs to release/TravelBuddy AI.exe)
npm run exe:build
```

App runs at **http://localhost:5173**

---

## 🎨 Design System

- **Theme:** Dark Glassmorphism (default) + Light theme toggle
- **Typography:** Plus Jakarta Sans
- **Colour palette:** Deep navy `#080D1A`, Electric blue `#4285FF`, Cyan `#35D6E8`, Violet `#8B5CF6`
- **Glass cards:** `backdrop-filter: blur(18px)` with subtle white borders
- **Icons:** Lucide React (consistent stroke weight)

---

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/         # AppLayout, Sidebar, TopBar
│   └── ui/             # Logo, DestinationCard
├── data/               # destinations.js (mock data)
├── pages/
│   ├── Dashboard.jsx   # Main dashboard with stats, destinations, budget
│   ├── AIAssistant.jsx # AI chat interface
│   ├── Explore.jsx     # Browse & filter destinations
│   ├── TripPlanner.jsx # Form + AI itinerary generation
│   ├── MyTrips.jsx     # Manage saved trips
│   ├── Favorites.jsx   # Saved destinations
│   └── Settings.jsx    # Profile, theme, preferences
└── App.jsx             # Router + theme persistence
```

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Dark / Light glassmorphism theme | ✅ |
| Theme persistence (localStorage) | ✅ |
| Responsive design (desktop/tablet/mobile) | ✅ |
| AI chat interface with typing indicators | ✅ |
| Destination cards with favorites | ✅ |
| Budget pie chart (Recharts) | ✅ |
| Trip planner with AI itinerary generation | ✅ |
| Smooth hover / transition animations | ✅ |
| Toast notifications | ✅ |
| PWA manifest | ✅ |

---

## 🛠 Tech Stack

- **React 19** — UI framework
- **Vite 8** — Build tool
- **React Router v7** — Client-side routing
- **Lucide React** — Icon system
- **Recharts** — Budget charts
- **Framer Motion** — Ready for animations
- **React Hot Toast** — Notifications

---

*Capstone project — TravelBuddy AI*
