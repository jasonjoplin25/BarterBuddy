<div align="center">

<svg width="660" height="120" viewBox="0 0 660 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bbg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#10b981;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:1" />
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="660" height="120" rx="12" fill="#0a0f0a"/>
  <text x="330" y="78" text-anchor="middle"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="58" font-weight="800" letter-spacing="3"
    fill="url(#bbg)" filter="url(#glow)">BarterBuddy</text>
</svg>

**Community Trading Platform**

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=flat-square)

</div>

---

BarterBuddy is a community trading platform where users can exchange goods and services — trade goods for goods, services for goods, or skills for items — without money changing hands. It features real-time messaging, a watchlist, user ratings, and an admin verification system.

## Features

- **Trade listings** — post, browse, edit, and manage trade offers
- **Trade detail** — view full listing with contact and offer options
- **Real-time messaging** — direct messages between traders
- **Watchlist** — save and track listings you're interested in
- **User profiles** — public profile with trade history and ratings
- **User ratings** — rate traders after completed exchanges
- **Account verification** — submit verification documents, admin review queue
- **Admin panel** — verify user accounts and moderate listings
- **Authentication** — JWT-based registration and login

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Material UI, Framer Motion |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| File uploads | Multer |

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env    # configure DB and JWT
npm run dev             # http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm start               # http://localhost:3000
```

### Environment

`backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=barterbuddy
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret
```

## Structure

```
barterbuddy/
├── frontend/src/
│   ├── pages/        # Dashboard, BrowseTrades, PostTrade, TradeDetail,
│   │                 # EditTrade, Messages, Profile, MyWatchlist,
│   │                 # VerifyAccount, AdminVerification
│   ├── context/      # Auth context
│   ├── hooks/        # Custom React hooks
│   ├── services/     # API client
│   └── types/        # TypeScript types
└── backend/src/
    ├── routes/       # auth, trades, messages, ratings, users,
    │                 # watchlist, verification
    ├── models/       # User, TradePost, Message, Rating,
    │                 # Watchlist, Verification
    ├── controllers/  # Business logic
    ├── middleware/   # Auth, rate limiting
    └── services/     # Business services
```
