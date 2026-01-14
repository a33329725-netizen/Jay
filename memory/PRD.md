# GenAI Studio - AI Image & Video Generator Platform

## Product Requirements Document

### Original Problem Statement
Create a modern, high-performance AI Image & Video Generator Platform that works fully in real time and is available as both a Website and Web App (PWA supported). The platform must be production-ready, scalable, and optimized for fast performance.

### User Personas
1. **Content Creators** - Need quick, high-quality visuals for social media
2. **Designers** - Looking for AI-assisted ideation and concept generation
3. **Marketers** - Need promotional images and videos quickly
4. **General Users** - Want to explore AI creativity for personal projects

### Core Requirements (Static)
- Text-to-Image generation using GPT Image 1.5
- Text-to-Video generation using Sora 2
- Google OAuth authentication
- Credit-based monetization system
- Razorpay payment integration
- Dark/Light theme support
- PWA support for mobile installation

---

## What's Been Implemented

### Date: January 14, 2025

#### Backend (FastAPI + MongoDB)
- [x] User authentication with Emergent Google OAuth
- [x] Session management with httpOnly cookies
- [x] Image generation endpoint (`/api/generate/image`)
- [x] Video generation endpoint (`/api/generate/video`)
- [x] Generation history management (CRUD)
- [x] Credit system with deduction on generation
- [x] Razorpay order creation and payment verification
- [x] Subscription plans API
- [x] Prompt templates API
- [x] Public gallery API

#### Frontend (React + Tailwind)
- [x] Landing page with hero, features, gallery showcase
- [x] Responsive navigation with mobile menu
- [x] Theme toggle (dark/light mode)
- [x] Google Sign-In integration
- [x] Protected routes with auth checking
- [x] Dashboard with stats and recent creations
- [x] Image Generator with:
  - Prompt input with templates
  - 9 style options (Realistic, 3D, Anime, Cartoon, Cinematic, Pixar, Cyberpunk, Fantasy, Ultra HD)
  - Aspect ratio selection
  - Real-time progress indicator
  - Download functionality
- [x] Video Generator with:
  - Duration selection (4s, 8s, 12s)
  - Size selection (HD, Square, Portrait)
  - Model selection (Sora 2, Sora 2 Pro)
  - Progress indicator
- [x] Gallery page with grid/list view
- [x] Pricing page with plans and credit packages
- [x] Profile/Settings page
- [x] PWA manifest for installability

#### Design Implementation
- [x] "Neon Obsidian" dark theme
- [x] Outfit + Manrope + JetBrains Mono fonts
- [x] Glass-morphism navigation
- [x] Gradient mesh backgrounds
- [x] Hover animations and transitions
- [x] Responsive design (mobile, tablet, desktop)

---

## Prioritized Backlog

### P0 (Critical) - COMPLETED
- [x] Core AI generation (Image + Video)
- [x] User authentication
- [x] Credit system

### P1 (High Priority) - NEXT
- [ ] Actual Razorpay keys integration (currently using test setup)
- [ ] Image-to-Image transformation
- [ ] Image-to-Video animation
- [ ] Watermark for free users
- [ ] Generation queue management

### P2 (Medium Priority)
- [ ] Community gallery with likes/shares
- [ ] Prompt history with edit/re-generate
- [ ] Multi-language support
- [ ] Background music for videos
- [ ] FPS selection for videos
- [ ] Camera controls (zoom, pan, rotate)

### P3 (Nice to Have)
- [ ] Admin panel for analytics
- [ ] Trending creations page
- [ ] Team collaboration features
- [ ] API access for enterprise users
- [ ] Rate limiting and abuse prevention
- [ ] CDN integration for media delivery

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│                   React + Tailwind CSS                       │
│        Landing │ Dashboard │ Generators │ Gallery            │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTPS
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend API                             │
│                    FastAPI (Python)                          │
│    /api/auth │ /api/generate │ /api/generations │ /api/...  │
└──────┬───────────────┬──────────────────┬───────────────────┘
       │               │                  │
       ▼               ▼                  ▼
┌──────────┐  ┌─────────────────┐  ┌────────────┐
│ MongoDB  │  │ Emergent LLM    │  │ Razorpay   │
│ Database │  │ (GPT + Sora)    │  │ Payments   │
└──────────┘  └─────────────────┘  └────────────┘
```

---

## Next Tasks
1. User needs to provide Razorpay production keys for live payments
2. Implement image-to-image transformation feature
3. Add watermark overlay for free-tier users
4. Implement generation queue for handling multiple requests
5. Add social sharing functionality
