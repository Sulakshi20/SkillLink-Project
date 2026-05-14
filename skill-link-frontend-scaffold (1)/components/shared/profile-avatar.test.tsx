import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileAvatar } from './profile-avatar';
import { avatarService } from '@/lib/api-services';

// Mock the auth context
const mockRefreshUser = jest.fn();
const mockUser = {
  id: '123',
  full_name: 'Test User',
  email: 'test@example.com',
  role: 'job_seeker' as const,
  avatar_url: null as string | null,
};

jest.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    user: mockUser,
    refreshUser: mockRefreshUser,
  }),
}));

// Mock the avatar service
jest.mock('@/lib/api-services', () => ({
  avatarService: {
    uploadAvatar: jest.fn(),
    deleteAvatar: jest.fn(),
  },
}));

const mockedAvatarService = avatarService as jest.Mocked<typeof avatarService>;

describe('ProfileAvatar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUser.avatar_url = null;
  });

  describe('Rendering', () => {
    it('renders placeholder when no avatar', () => {
      render(<ProfileAvatar />);
      expect(screen.getByLabelText('Profile avatar')).toBeInTheDocument();
      expect(screen.getByLabelText('Choose profile picture')).toBeInTheDocument();
    });

    it('renders existing avatar image', () => {
      mockUser.avatar_url = 'https://example.com/avatar.jpg';
      render(<ProfileAvatar />);
      const img = screen.getByAltText("Test User's profile picture");
      expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    });

    it('shows remove button when avatar exists', () => {
      mockUser.avatar_url = 'https://example.com/avatar.jpg';
      render(<ProfileAvatar />);
      expect(screen.getByLabelText('Remove avatar')).toBeInTheDocument();
    });

    it('hides remove button when no avatar', () => {
      render(<ProfileAvatar />);
      expect(screen.queryByLabelText('Remove avatar')).not.toBeInTheDocument();
    });
  });

  describe('Client-side Validation', () => {
    it('rejects files with invalid extension', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const invalidFile = new File(['test'], 'test.gif', { type: 'image/gif' });
      fireEvent.change(fileInput, { target: { files: [invalidFile] } });

      expect(screen.getByRole('alert')).toHaveTextContent('Invalid file type');
      expect(mockedAvatarService.uploadAvatar).not.toHaveBeenCalled();
    });

    it('rejects files over 5MB', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      // Create a file that reports >5MB
      const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      Object.defineProperty(largeFile, 'size', { value: 6 * 1024 * 1024 });
      
      fireEvent.change(fileInput, { target: { files: [largeFile] } });

      expect(screen.getByRole('alert')).toHaveTextContent('File too large');
      expect(mockedAvatarService.uploadAvatar).not.toHaveBeenCalled();
    });

    it('accepts valid jpg file', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      // Should show preview and upload button, no error
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(screen.getByLabelText('Upload selected avatar')).toBeInTheDocument();
    });

    it('accepts valid png file', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(screen.getByLabelText('Upload selected avatar')).toBeInTheDocument();
    });

    it('accepts valid webp file', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.webp', { type: 'image/webp' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Upload Flow', () => {
    it('uploads file and refreshes user on success', async () => {
      mockedAvatarService.uploadAvatar.mockResolvedValue({
        avatar_path: '/uploads/avatar.jpg',
        avatar_url: 'https://example.com/uploads/avatar.jpg',
      });

      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      const uploadBtn = screen.getByLabelText('Upload selected avatar');
      fireEvent.click(uploadBtn);

      await waitFor(() => {
        expect(mockedAvatarService.uploadAvatar).toHaveBeenCalledWith(validFile);
        expect(mockRefreshUser).toHaveBeenCalled();
      });
    });

    it('shows loading state during upload', async () => {
      mockedAvatarService.uploadAvatar.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      const uploadBtn = screen.getByLabelText('Upload selected avatar');
      fireEvent.click(uploadBtn);

      expect(screen.getByText('Uploading...')).toBeInTheDocument();
    });

    it('shows error message on upload failure', async () => {
      mockedAvatarService.uploadAvatar.mockRejectedValue({
        response: { data: { detail: 'Server error: invalid image' } },
      });

      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      const uploadBtn = screen.getByLabelText('Upload selected avatar');
      fireEvent.click(uploadBtn);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Server error: invalid image');
      });
    });

    it('shows generic error on network failure', async () => {
      mockedAvatarService.uploadAvatar.mockRejectedValue(new Error('Network error'));

      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      const uploadBtn = screen.getByLabelText('Upload selected avatar');
      fireEvent.click(uploadBtn);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Failed to upload avatar');
      });
    });
  });

  describe('Delete Flow', () => {
    beforeEach(() => {
      mockUser.avatar_url = 'https://example.com/avatar.jpg';
    });

    it('deletes avatar and refreshes user on success', async () => {
      mockedAvatarService.deleteAvatar.mockResolvedValue({ message: 'Deleted' });

      render(<ProfileAvatar />);
      const removeBtn = screen.getByLabelText('Remove avatar');
      fireEvent.click(removeBtn);

      await waitFor(() => {
        expect(mockedAvatarService.deleteAvatar).toHaveBeenCalled();
        expect(mockRefreshUser).toHaveBeenCalled();
      });
    });

    it('shows loading state during delete', async () => {
      mockedAvatarService.deleteAvatar.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(<ProfileAvatar />);
      const removeBtn = screen.getByLabelText('Remove avatar');
      fireEvent.click(removeBtn);

      expect(screen.getByText('Removing...')).toBeInTheDocument();
    });

    it('shows error message on delete failure', async () => {
      mockedAvatarService.deleteAvatar.mockRejectedValue({
        response: { data: { detail: 'Cannot delete avatar' } },
      });

      render(<ProfileAvatar />);
      const removeBtn = screen.getByLabelText('Remove avatar');
      fireEvent.click(removeBtn);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Cannot delete avatar');
      });
    });
  });

  describe('Cancel Preview', () => {
    it('clears preview when cancel is clicked', async () => {
      render(<ProfileAvatar />);
      const fileInput = screen.getByLabelText('Choose avatar image file');
      
      const validFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      expect(screen.getByLabelText('Upload selected avatar')).toBeInTheDocument();

      const cancelBtn = screen.getByLabelText('Cancel avatar selection');
      fireEvent.click(cancelBtn);

      expect(screen.queryByLabelText('Upload selected avatar')).not.toBeInTheDocument();
      expect(screen.getByLabelText('Choose profile picture')).toBeInTheDocument();
    });
  });
});
