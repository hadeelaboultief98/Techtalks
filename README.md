# TechTalks - Developer Community Platform

A full-stack developer community platform built with **Next.js 16**, **TypeScript**, **MongoDB Atlas**, **NextAuth/Auth.js**, **Zod**, and **Tailwind CSS**.

![TechTalks](https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800)

## Features

- **Authentication**: Google and GitHub OAuth via NextAuth/Auth.js v5
- **Blog System**: Create, edit, delete, and browse technical blogs with ISR
- **Communities**: Browse, join, and leave developer communities
- **Profiles**: Public developer profiles with skills, social links, and authored content
- **Search & Filter**: Full-text search and tag/category filtering
- **Responsive Design**: Mobile-first UI built with Tailwind CSS
- **Server Components**: Leveraging Next.js 16 Server Components for performance
- **Route Handlers**: RESTful API endpoints with Zod validation
- **ISR**: Incremental Static Regeneration for blog content

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend | Route Handlers, NextResponse, Zod validation |
| Database | MongoDB Atlas, Mongoose ODM |
| Auth | NextAuth/Auth.js v5, Google OAuth, GitHub OAuth |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account
- Google Cloud Console project (OAuth)
- GitHub OAuth App

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/techtalks.git
cd techtalks

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your environment variables (see below)

# Seed the database
npm run seed

# Start development server
npm run dev
```

### Environment Variables

Create a `.env.local` file with the following:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/techtalks
AUTH_SECRET=your-secret-key-generate-with-openssl-rand-base64-32
AUTH_GOOGLE_ID=your-google-client-id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your-google-client-secret
AUTH_GITHUB_ID=your-github-client-id
AUTH_GITHUB_SECRET=your-github-client-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a database user with read/write permissions
3. Whitelist your IP address (or 0.0.0.0/0 for development)
4. Get your connection string and add it to `MONGODB_URI`
5. Run `npm run seed` to populate initial data

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. For production: `https://your-domain.vercel.app/api/auth/callback/google`

### GitHub OAuth Setup

1. Go to GitHub > Settings > Developer Settings > OAuth Apps
2. Create a new OAuth App
3. Set Homepage URL: `http://localhost:3000`
4. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
5. For production, update both URLs to your Vercel domain

## Rendering Strategy

| Page | Strategy | Reason |
|------|----------|--------|
| Home | Server-rendered | Fresh stats, personalized navigation |
| Blogs listing | ISR (60s) | Static performance with periodic refresh |
| Blog details | ISR (60s) | Content changes infrequently |
| Communities | Server-rendered | Membership data changes frequently |
| Community details | Server-rendered | Fresh member/join state |
| Profiles | Server-rendered | Profile data should be current |

**Why ISR for blogs?** Blog content benefits from static performance (instant loads, CDN caching) but should refresh periodically after new content is published. A 60-second revalidation interval ensures new posts appear within a minute while serving cached pages to most visitors.

## Database Models

### User
Stores developer profiles, skills, social links, and OAuth provider identities. Email and username are unique indexed.

### Blog
Blog posts with title, slug, content, tags, and author reference. Supports draft/published status with publishedAt timestamps.

### Community
Developer communities with categories, descriptions, and member arrays. Slugs are unique indexed.

### Membership
Tracks user-community relationships with a compound unique index on (user, community) to prevent duplicate memberships.

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|----------|
| GET | /api/blogs | List published blogs with filters |
| POST | /api/blogs | Create blog (auth) |
| GET | /api/blogs/[id] | Get blog by ID |
| PATCH | /api/blogs/[id] | Update blog (author only) |
| DELETE | /api/blogs/[id] | Delete blog (author only) |
| GET | /api/communities | List communities |
| POST | /api/communities | Create community (auth) |
| GET | /api/communities/[id] | Get community details |
| POST | /api/communities/[id]/membership | Join (auth) |
| DELETE | /api/communities/[id]/membership | Leave (auth) |
| GET | /api/profile/[username] | Public profile |
| PATCH | /api/profile | Update profile (auth) |

## Architecture Notes

- **No Server Actions**: All mutations go through Route Handlers consumed via fetch
- **Proxy/Middleware**: Protects /blogs/new, /blogs/[slug]/edit, and /profile/edit routes
- **Server Components**: Used for all data-fetching pages; Client Components only for interactivity
- **Zod Validation**: Both client-side (UX) and server-side (security)
- **Reusable utilities**: DB connection caching, API response helpers, slug generation

## Deployment

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables
4. Deploy
5. Update OAuth callback URLs to production domain

## Project Structure

```
src/
  app/
    (public)/         # Public pages (home, blogs, communities, profiles)
    (auth)/           # Auth pages (login)
    (protected)/      # Protected pages (create/edit blog, edit profile)
    api/              # Route Handlers
  components/
    layout/           # Header, Footer
    ui/               # BlogCard, CommunityCard, Skeleton, Toast
    forms/            # BlogForm, ProfileForm, LoginForm
  lib/
    models/           # Mongoose models
    validations/      # Zod schemas
    auth.ts           # NextAuth configuration
    db.ts             # MongoDB connection utility
    utils.ts          # Helper functions
  types/              # TypeScript interfaces
```

## License

MIT
