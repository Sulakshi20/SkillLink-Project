# SkillLink - Career Marketplace Frontend

A modern, production-ready frontend for SkillLink, a career marketplace connecting job seekers, employers, institutions, and admins.

## Features

- **Multi-Role Support**: Job Seeker, Employer, Institution, Admin dashboards
- **JWT Authentication**: Secure token-based authentication with automatic interceptors
- **Job Management**: Browse, search, and apply for jobs with AI-powered recommendations
- **Resume Upload**: Parse and extract skills from resumes
- **Program Discovery**: Find and express interest in educational programs
- **Real-time Notifications**: Stay updated with job matches and applications
- **Analytics Dashboard**: View platform metrics and trends
- **Responsive Design**: Mobile-first design with Tailwind CSS and shadcn/ui

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **HTTP Client**: Axios with JWT interceptor
- **State Management**: React Context + React Query
- **Forms**: React Hook Form + Zod

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Backend API running (see Configuration section)

### Installation

1. **Clone and install dependencies:**

```bash
npm install
# or
yarn install
```

2. **Set environment variables:**

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

3. **Run development server:**

```bash
npm run dev
# or
yarn dev
```

4. **Open browser:**

Visit [http://localhost:3000](http://localhost:3000)

## Environment Variables

### Required

- `NEXT_PUBLIC_API_BASE_URL` - Backend API base URL (default: `http://127.0.0.1:8000`)

## API Integration

The frontend uses a configured Axios client (`lib/api-client.ts`) that:

- Automatically attaches JWT tokens to all requests
- Handles authentication errors (401) by redirecting to login
- Supports JSON, form data, and multipart uploads

All API services are organized in `lib/api-services/`:

- `auth.ts` - Authentication endpoints
- `jobs.ts` - Job listing and management
- `programs.ts` - Educational programs
- `index.ts` - Applications, resume, salary, notifications, chatbot, analytics

## Project Structure

```
/app
  /app/jobseeker     - Job seeker dashboard and features
  /app/employer      - Employer dashboard and features
  /app/institution   - Institution dashboard and features
  /app/admin         - Admin dashboard and features
  /auth              - Authentication pages
  page.tsx           - Landing page
  layout.tsx         - Root layout with AuthProvider

/components
  /ui                - shadcn/ui components
  /shared            - Shared components (layout, navigation)
  /jobs              - Job-related components
  /auth              - Auth-related components

/lib
  api-client.ts      - Configured Axios instance
  auth-context.tsx   - Authentication context and provider
  types.ts           - TypeScript types and interfaces
  /api-services      - Organized API service functions
  utils.ts           - Utility functions

/hooks
  use-auth-guard.ts  - Protected route hook
```

## Authentication Flow

1. User navigates to `/login`
2. Enters credentials (email/password)
3. Frontend calls `POST /api/auth/login` with form data
4. Backend returns `access_token` and `token_type`
5. Token stored in localStorage and attached to all subsequent requests
6. User redirected to `/app` (smart redirect based on role)

### Login Credentials (Example)

```
Email: demo@skilllink.com
Password: password123

Role: job_seeker (or employer, institution, admin)
```

_Note: Replace with actual test credentials from your backend._

## Common Issues & Troubleshooting

### CORS Errors

**Problem**: API calls fail with CORS errors

**Solution**:
- Ensure backend is running and accessible
- Check backend CORS configuration includes `http://localhost:3000`
- Verify `NEXT_PUBLIC_API_BASE_URL` is correct

### 401 Unauthorized Errors

**Problem**: Getting 401 errors on protected routes

**Solution**:
- Clear localStorage and tokens: Open DevTools → Application → Clear all
- Log out and log back in
- Ensure token is valid and not expired

### Backend Connection Issues

**Problem**: "Cannot connect to backend"

**Solution**:
- Verify backend is running: `curl http://127.0.0.1:8000/health`
- Check `NEXT_PUBLIC_API_BASE_URL` environment variable
- Ensure no firewall blocking localhost connections
- Try restarting both frontend and backend

### Form Submission Fails

**Problem**: Forms don't submit or return validation errors

**Solution**:
- Check browser console for error messages
- Verify API endpoint path matches backend routes
- Ensure form data matches backend expected schema
- Check request payload in Network tab

## Development

### Adding New Pages

1. Create page directory in `/app`
2. Add `page.tsx` component
3. Import and use `useAuthGuard` for protected routes
4. Use API services from `lib/api-services/`

Example:

```tsx
'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';

export default function NewPage() {
  const { user, loading } = useAuthGuard();

  if (loading) return <div>Loading...</div>;

  return <div>Welcome, {user?.full_name}</div>;
}
```

### Using API Services

```tsx
import { jobsService } from '@/lib/api-services';

// In component
const { data, isLoading, error } = useSWR(
  '/api/jobs',
  () => jobsService.getJobs({ limit: 10 })
);
```

### Adding Type Safety

All API responses are typed through `lib/types.ts`. Add new types as needed:

```tsx
export interface MyNewType {
  id: string;
  name: string;
  // ...
}
```

## Deployment

### Deploy to Vercel

1. Connect repository to Vercel
2. Add environment variable: `NEXT_PUBLIC_API_BASE_URL`
3. Deploy

```bash
vercel deploy
```

### Production Considerations

- Update `NEXT_PUBLIC_API_BASE_URL` to production API URL
- Ensure HTTPS for token transmission
- Consider enabling HSTS headers
- Set secure cookie flags (if backend uses cookies)
- Add rate limiting for authentication endpoints
- Implement proper error logging

## Documentation

- **API Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **OpenAPI Schema**: [http://127.0.0.1:8000/openapi.json](http://127.0.0.1:8000/openapi.json)

## Support

For issues or questions:

1. Check console for error messages
2. Review backend logs
3. Check API endpoint accessibility
4. Verify authentication tokens are valid
5. Create an issue with detailed error information

## Profile Avatar Upload

The profile page includes an avatar upload feature for job seekers.

### API Endpoints

| Endpoint | Method | Description | Body |
|----------|--------|-------------|------|
| `/api/users/me/avatar` | POST | Upload avatar | `multipart/form-data` with field `file` |
| `/api/users/me/avatar` | DELETE | Remove avatar | - |
| `/api/auth/me` | GET | Get user (includes `avatar_url`) | - |

### Client-side Validation

- **Allowed extensions**: `jpg`, `jpeg`, `png`, `webp`
- **Maximum file size**: 5MB

### Component Usage

```tsx
import { ProfileAvatar } from '@/components/shared/profile-avatar';

// In your page component
<ProfileAvatar className="my-4" />
```

The component automatically:
- Shows preview before upload
- Handles loading/error states
- Refreshes user context after upload/delete
- Validates files before sending to server

### Running Tests

First install test dependencies:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom
```

Add test script to `package.json`:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

Run tests:

```bash
npm test
```

## License

MIT
