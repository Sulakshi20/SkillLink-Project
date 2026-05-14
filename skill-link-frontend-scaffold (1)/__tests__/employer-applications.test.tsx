/**
 * Minimal test for employer applications page.
 * Mocks the API client to return a sample response and asserts rendering.
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: (k: string) => '42' }),
}));

jest.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: null, token: 'fake', role: 'employer', loading: false, login: jest.fn(), logout: jest.fn(), refreshUser: jest.fn(), isAuthenticated: true }),
}));

const sampleResponse = {
  items: [
    {
      id: 1,
      job_id: 42,
      status: 'pending',
      created_at: '2026-04-09T12:00:00Z',
      job: { id: 42, title: 'Test Job', company_name: 'Acme' },
      applicant: { id: 7, full_name: 'Alice', email: 'alice@example.com', avatar_path: null, intro_video_path: null, resume_skills: ['React'] },
    },
  ],
  total: 1,
};

jest.mock('@/lib/api-client', () => ({
  apiClient: { get: jest.fn(async (url: string) => sampleResponse) },
}));

import ApplicationsPage from '@/app/app/employer/applications/page';

test('renders job title and skill badge from API', async () => {
  render(<ApplicationsPage />);

  await waitFor(() => expect(screen.getByText('Test Job')).toBeInTheDocument());
  expect(screen.getByText('Acme')).toBeInTheDocument();
  expect(screen.getByText('React')).toBeInTheDocument();
});
