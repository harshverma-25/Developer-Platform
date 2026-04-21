# Developer Platform 🚀

A social platform for developers to share resumes, get AI-powered ATS analysis, and practice mock interviews.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 + Tailwind CSS + TypeScript |
| Backend | Express.js + TypeScript |
| Database | MongoDB + Mongoose |
| AI | Google Gemini API |
| Storage | Cloudinary (PDFs) |
| Video | LiveKit |
| Auth | JWT + Google OAuth |

## Project Structure

```
developer-platform/
├── apps/
│   ├── frontend/          # Next.js App
│   └── backend/           # Express API
├── packages/
│   └── shared/            # Shared TypeScript types
└── package.json           # Monorepo root
```

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/harshverma-25/Developer-Platform.git
cd Developer-Platform
npm install --legacy-peer-deps
```

### 2. Environment Setup

```bash
cp .env.example apps/backend/.env
# Fill in your keys in apps/backend/.env
```

### 3. Run Development Servers

```bash
# Both frontend & backend
npm run dev

# Or separately
npm run dev:frontend   # Next.js on :3000
npm run dev:backend    # Express on :5000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/google` | Google OAuth |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/resume/upload` | Upload PDF resume |
| GET | `/api/resume/feed` | Get resume feed |
| GET | `/api/resume/:id` | Get single resume |
| POST | `/api/resume/:id/like` | Toggle like |
| POST | `/api/resume/:id/upvote` | Toggle upvote |
| POST | `/api/resume/:id/comment` | Add comment |
| GET | `/api/interview` | List interviews |
| POST | `/api/interview/create` | Create interview |
| POST | `/api/interview/apply` | Apply to interview |
| POST | `/api/interview/:id/token` | Get LiveKit token |

## Environment Variables

See `.env.example` for all required environment variables.

Required services:
- **MongoDB Atlas** — Database
- **Cloudinary** — PDF storage  
- **Google Gemini API** — AI analysis
- **LiveKit** — Video interviews
- **Google OAuth** — Social login

## Phases

- [x] Phase 1 — Monorepo scaffold
- [x] Phase 2 — Backend auth
- [x] Phase 3 — Resume upload & AI  
- [x] Phase 4 — Social + Interview APIs
- [x] Phase 5 — Frontend auth & design
- [x] Phase 6 — Resume feed & upload UI
- [ ] Phase 7 — Mock interview LiveKit
- [ ] Phase 8 — Polish & deployment
