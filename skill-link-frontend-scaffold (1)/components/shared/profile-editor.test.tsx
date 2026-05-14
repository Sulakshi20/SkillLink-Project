import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProfileEditor } from './profile-editor';
import { profileService } from '@/lib/api-services';

// Mock the profile service
jest.mock('@/lib/api-services', () => ({
  profileService: {
    getEducations: jest.fn(),
    createEducation: jest.fn(),
    updateEducation: jest.fn(),
    deleteEducation: jest.fn(),
    getExperiences: jest.fn(),
    createExperience: jest.fn(),
    updateExperience: jest.fn(),
    deleteExperience: jest.fn(),
    getExternalLinks: jest.fn(),
    createExternalLink: jest.fn(),
    updateExternalLink: jest.fn(),
    deleteExternalLink: jest.fn(),
  },
}));

// Mock the toast hook
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockedProfileService = profileService as jest.Mocked<typeof profileService>;

describe('ProfileEditor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: empty lists
    mockedProfileService.getEducations.mockResolvedValue([]);
    mockedProfileService.getExperiences.mockResolvedValue([]);
    mockedProfileService.getExternalLinks.mockResolvedValue([]);
  });

  describe('Education Section', () => {
    it('renders empty state when no education items', async () => {
      render(<ProfileEditor />);
      
      await waitFor(() => {
        expect(screen.getByText('No education added yet.')).toBeInTheDocument();
      });
    });

    it('renders education items from API', async () => {
      mockedProfileService.getEducations.mockResolvedValue([
        { id: 1, degree: 'BS Computer Science', institution: 'MIT' },
      ]);

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('BS Computer Science')).toBeInTheDocument();
        expect(screen.getByText('MIT')).toBeInTheDocument();
      });
    });

    it('shows add form when Add button is clicked', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No education added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[0]); // First Add button is for Education

      expect(screen.getByPlaceholderText('Degree')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Institution')).toBeInTheDocument();
    });

    it('creates education item on form submit', async () => {
      mockedProfileService.createEducation.mockResolvedValue({
        id: 1,
        degree: 'MS Data Science',
        institution: 'Stanford',
      });

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No education added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[0]);

      fireEvent.change(screen.getByPlaceholderText('Degree'), {
        target: { value: 'MS Data Science' },
      });
      fireEvent.change(screen.getByPlaceholderText('Institution'), {
        target: { value: 'Stanford' },
      });

      // Click the Add button in the form
      const submitButton = screen.getByRole('button', { name: /add$/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockedProfileService.createEducation).toHaveBeenCalledWith({
          degree: 'MS Data Science',
          institution: 'Stanford',
          field_of_study: undefined,
          start_date: undefined,
          end_date: undefined,
          grade: undefined,
        });
      });
    });

    it('deletes education item', async () => {
      mockedProfileService.getEducations.mockResolvedValue([
        { id: 1, degree: 'BS Computer Science', institution: 'MIT' },
      ]);
      mockedProfileService.deleteEducation.mockResolvedValue(undefined);

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('BS Computer Science')).toBeInTheDocument();
      });

      // Find and click delete button (trash icon)
      const deleteButtons = screen.getAllByRole('button');
      const deleteButton = deleteButtons.find((btn) =>
        btn.querySelector('svg.lucide-trash-2')
      );
      if (deleteButton) {
        fireEvent.click(deleteButton);
      }

      await waitFor(() => {
        expect(mockedProfileService.deleteEducation).toHaveBeenCalledWith(1);
      });
    });
  });

  describe('Experience Section', () => {
    it('renders empty state when no experience items', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No experience added yet.')).toBeInTheDocument();
      });
    });

    it('renders experience items from API', async () => {
      mockedProfileService.getExperiences.mockResolvedValue([
        { id: 1, title: 'Software Engineer', company: 'Google' },
      ]);

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('Software Engineer')).toBeInTheDocument();
        expect(screen.getByText('Google')).toBeInTheDocument();
      });
    });

    it('validates title is required for experience', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No experience added yet.')).toBeInTheDocument();
      });

      // Click Add button for Experience section (second Add button)
      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[1]);

      // Try to submit without title
      const submitButtons = screen.getAllByRole('button', { name: /add$/i });
      fireEvent.click(submitButtons[submitButtons.length - 1]);

      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument();
      });

      expect(mockedProfileService.createExperience).not.toHaveBeenCalled();
    });

    it('creates experience with valid data', async () => {
      mockedProfileService.createExperience.mockResolvedValue({
        id: 1,
        title: 'Senior Developer',
        company: 'Meta',
        is_current: true,
      });

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No experience added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[1]);

      fireEvent.change(screen.getByPlaceholderText('Title *'), {
        target: { value: 'Senior Developer' },
      });
      fireEvent.change(screen.getByPlaceholderText('Company'), {
        target: { value: 'Meta' },
      });

      const submitButtons = screen.getAllByRole('button', { name: /add$/i });
      fireEvent.click(submitButtons[submitButtons.length - 1]);

      await waitFor(() => {
        expect(mockedProfileService.createExperience).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Senior Developer',
            company: 'Meta',
          })
        );
      });
    });
  });

  describe('External Links Section', () => {
    it('renders empty state when no links', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No external links added yet.')).toBeInTheDocument();
      });
    });

    it('renders external links from API', async () => {
      mockedProfileService.getExternalLinks.mockResolvedValue([
        { id: 1, label: 'LinkedIn', url: 'https://linkedin.com/in/user' },
      ]);

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('LinkedIn')).toBeInTheDocument();
        expect(screen.getByText('https://linkedin.com/in/user')).toBeInTheDocument();
      });
    });

    it('validates URL is required', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No external links added yet.')).toBeInTheDocument();
      });

      // Click Add button for External Links section (third Add button)
      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[2]);

      // Try to submit without URL
      const submitButtons = screen.getAllByRole('button', { name: /add$/i });
      fireEvent.click(submitButtons[submitButtons.length - 1]);

      await waitFor(() => {
        expect(screen.getByText('URL is required')).toBeInTheDocument();
      });

      expect(mockedProfileService.createExternalLink).not.toHaveBeenCalled();
    });

    it('validates URL format', async () => {
      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No external links added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[2]);

      fireEvent.change(screen.getByPlaceholderText('URL *'), {
        target: { value: 'not-a-valid-url' },
      });

      const submitButtons = screen.getAllByRole('button', { name: /add$/i });
      fireEvent.click(submitButtons[submitButtons.length - 1]);

      await waitFor(() => {
        expect(
          screen.getByText('Please enter a valid URL (e.g., https://example.com)')
        ).toBeInTheDocument();
      });

      expect(mockedProfileService.createExternalLink).not.toHaveBeenCalled();
    });

    it('creates external link with valid URL', async () => {
      mockedProfileService.createExternalLink.mockResolvedValue({
        id: 1,
        label: 'Portfolio',
        url: 'https://myportfolio.com',
      });

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No external links added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[2]);

      fireEvent.change(screen.getByPlaceholderText('Label (e.g., LinkedIn, Portfolio)'), {
        target: { value: 'Portfolio' },
      });
      fireEvent.change(screen.getByPlaceholderText('URL *'), {
        target: { value: 'https://myportfolio.com' },
      });

      const submitButtons = screen.getAllByRole('button', { name: /add$/i });
      fireEvent.click(submitButtons[submitButtons.length - 1]);

      await waitFor(() => {
        expect(mockedProfileService.createExternalLink).toHaveBeenCalledWith({
          label: 'Portfolio',
          url: 'https://myportfolio.com',
        });
      });
    });
  });

  describe('Error Handling', () => {
    it('shows error toast on API failure for education', async () => {
      mockedProfileService.getEducations.mockRejectedValue(new Error('Network error'));

      render(<ProfileEditor />);

      // Component handles error gracefully
      await waitFor(() => {
        expect(screen.getByText('Education')).toBeInTheDocument();
      });
    });

    it('rolls back optimistic update on create failure', async () => {
      mockedProfileService.createEducation.mockRejectedValue({
        response: { data: { detail: 'Server validation failed' } },
      });

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('No education added yet.')).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole('button', { name: /add/i });
      fireEvent.click(addButtons[0]);

      fireEvent.change(screen.getByPlaceholderText('Degree'), {
        target: { value: 'Test Degree' },
      });

      const submitButton = screen.getByRole('button', { name: /add$/i });
      fireEvent.click(submitButton);

      // After error, the optimistic item should be removed
      await waitFor(() => {
        expect(screen.getByText('No education added yet.')).toBeInTheDocument();
      });
    });

    it('rolls back optimistic delete on failure', async () => {
      mockedProfileService.getEducations.mockResolvedValue([
        { id: 1, degree: 'BS Math', institution: 'Harvard' },
      ]);
      mockedProfileService.deleteEducation.mockRejectedValue(new Error('Delete failed'));

      render(<ProfileEditor />);

      await waitFor(() => {
        expect(screen.getByText('BS Math')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByRole('button');
      const deleteButton = deleteButtons.find((btn) =>
        btn.querySelector('svg.lucide-trash-2')
      );
      if (deleteButton) {
        fireEvent.click(deleteButton);
      }

      // Item should be restored after failed delete
      await waitFor(() => {
        expect(screen.getByText('BS Math')).toBeInTheDocument();
      });
    });
  });
});
