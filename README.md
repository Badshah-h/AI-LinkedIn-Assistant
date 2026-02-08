# LinkedIn AI Assistant

An AI-powered LinkedIn content creation and publishing platform that helps professionals generate engaging posts and automate their social media presence.

## Features

- 🤖 **AI-Powered Content Generation**: Generate LinkedIn posts using OpenAI, Google Gemini, or Anthropic
- 📝 **Content Review & Editing**: Human-in-the-loop approval process with quality scoring
- 🔗 **LinkedIn Integration**: Direct publishing to LinkedIn with OAuth authentication
- ⚙️ **Customizable Settings**: Configure posting preferences, AI providers, and automation rules
- 📊 **Post Management**: Track, edit, and manage all your generated content
- 🎨 **Modern UI**: Clean, responsive interface built with Next.js and Tailwind CSS

## Tech Stack

### Frontend
- **Framework**: Next.js 14 with TypeScript
- **UI**: Radix UI components with Tailwind CSS
- **State Management**: React Context
- **Forms**: React Hook Form with Zod validation

### Backend
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with Passport
- **AI Integration**: OpenAI, Google Gemini, Anthropic APIs
- **Social**: LinkedIn OAuth 2.0 API

## Prerequisites

- Node.js 18+
- PostgreSQL 13+
- LinkedIn Developer App (for OAuth)
- API keys for your chosen AI providers

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd linkedin-ai-assistant

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 3. Environment Configuration

#### Backend (.env)
```bash
cp .env.example .env
# Edit with your values:
# DATABASE_URL=postgresql://user:password@localhost:5432/linkedin_assistant
# JWT_SECRET=your-jwt-secret
# ENCRYPTION_KEY=your-32-char-encryption-key
# LINKEDIN_CLIENT_ID=your-linkedin-client-id
# LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret
# FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. LinkedIn OAuth Setup

1. Create a LinkedIn Developer App at https://developer.linkedin.com/
2. Add these scopes: `openid profile email w_member_social`
3. Set redirect URI: `http://localhost:3000/api/linkedin/callback`
4. Update your `.env` with the client credentials

### 5. AI Provider Setup

Get API keys from:
- **OpenAI**: https://platform.openai.com/api-keys
- **Google Gemini**: https://makersuite.google.com/app/apikey
- **Anthropic**: https://console.anthropic.com/

### 6. Start Development

```bash
# Terminal 1: Backend
cd backend
npm run start:dev

# Terminal 2: Frontend
npm run dev
```

Visit `http://localhost:3000` to use the application.

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### AI Endpoints
- `POST /api/ai/generate-post` - Generate LinkedIn post content

### Posts Management
- `GET /api/posts` - List user posts
- `GET /api/posts/:id` - Get specific post
- `PUT /api/posts/:id/text` - Update post content
- `POST /api/posts/:id/approve` - Approve and publish post
- `POST /api/posts/:id/reject` - Reject post

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings
- `GET /api/ai-providers` - List AI providers
- `POST /api/ai-providers` - Add AI provider
- `PUT /api/ai-providers/:id` - Update AI provider
- `DELETE /api/ai-providers/:id` - Delete AI provider

### LinkedIn Integration
- `GET /api/linkedin/auth-url` - Get OAuth authorization URL
- `GET /api/linkedin/status` - Check connection status
- `DELETE /api/linkedin/disconnect` - Disconnect LinkedIn account

## Production Deployment

### Environment Variables
Ensure all environment variables are set for production:

```bash
# Database
DATABASE_URL=postgresql://...

# Security
JWT_SECRET=...
ENCRYPTION_KEY=...

# LinkedIn OAuth
LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...
LINKEDIN_REDIRECT_URI=https://yourdomain.com/api/linkedin/callback

# URLs
FRONTEND_URL=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://yourapi.com/api
```

### Build Commands

```bash
# Backend
cd backend
npm run build
npm run start:prod

# Frontend
npm run build
npm start
```

## Development

### Running Tests
```bash
# Backend tests
cd backend
npm run test

# Frontend tests (when implemented)
npm run test
```

### Database Migrations
```bash
cd backend
npx prisma migrate dev
npx prisma studio  # Open Prisma Studio
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open a GitHub issue or contact the maintainers.
