# 🌍 Travel Planner
A modern, fully functional travel planning web application built with **React**, **Vite**, and **Tailwind CSS**. Features include itinerary management with drag-and-drop, budget tracking, packing checklists, and interactive map integration.

## ✨ Features
- 📝 **Destination Cards**: Add, edit, and delete trips with dates and notes
- 📅 **Day-by-Day Itinerary**: Daily plans per destination with drag-and-drop reordering
- 💰 **Budget Tracker**: Real-time expense tracking with visual progress bars
- 🎒 **Packing List**: Checkable items list persisted per trip
- 🗺️ **Map Integration**: Interactive destination markers (Google Maps ready, with elegant fallback)
- 💾 **Data Persistence**: Auto-saves everything to `localStorage`
- 📱 **Responsive Design**: Works seamlessly on mobile and desktop

## 🛠️ Tech Stack
- **Frontend**: React 18 (Functional Components & Hooks)
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand + Persist Middleware
- **Styling**: Tailwind CSS
- **Drag & Drop**: `@dnd-kit`
- **Mapping**: Google Maps API (with graceful mock fallback)

## 🚀 Setup & Installation

1. **Clone & Install**
   ```bash
   git clone <repo-url>
   cd travel-planner
   npm install