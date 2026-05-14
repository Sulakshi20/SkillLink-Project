'use client';

import { useState, useRef, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { avatarService } from '@/lib/api-services';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, Trash2, User as UserIcon } from 'lucide-react';

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface ProfileAvatarProps {
  className?: string;
}

export function ProfileAvatar({ className = '' }: ProfileAvatarProps) {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      return `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large. Maximum size: 5MB`;
    }
    return null;
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setError(null);
      const file = e.target.files?.[0];
      if (!file) return;

      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [validateFile]
  );

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;

    setError(null);
    setUploading(true);
    try {
      await avatarService.uploadAvatar(selectedFile);
      await refreshUser();
      setSelectedFile(null);
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Failed to upload avatar. Please try again.');
      if (process.env.NODE_ENV !== 'production') {
        console.error('Avatar upload error:', err);
      }
    } finally {
      setUploading(false);
    }
  }, [selectedFile, refreshUser]);

  const handleRemove = useCallback(async () => {
    setError(null);
    setDeleting(true);
    try {
      await avatarService.deleteAvatar();
      await refreshUser();
      setSelectedFile(null);
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Failed to remove avatar. Please try again.');
      if (process.env.NODE_ENV !== 'production') {
        console.error('Avatar delete error:', err);
      }
    } finally {
      setDeleting(false);
    }
  }, [refreshUser]);

  const handleCancelPreview = useCallback(() => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const isLoading = uploading || deleting;
  const currentAvatarUrl = user?.avatar_url;
  const displayImage = preview || currentAvatarUrl;

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {/* Avatar Circle */}
      <div className="relative">
        <div
          className="h-24 w-24 rounded-full overflow-hidden bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center"
          aria-label="Profile avatar"
        >
          {isLoading ? (
            <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center rounded-full">
              <Loader2 className="h-8 w-8 text-white animate-spin" />
            </div>
          ) : null}
          {displayImage ? (
            <img
              src={displayImage}
              alt={`${user?.full_name || 'User'}'s profile picture`}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserIcon className="h-12 w-12 text-white" />
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div
          role="alert"
          className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 max-w-xs text-center"
        >
          {error}
        </div>
      )}

      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        id="avatar-upload"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleFileSelect}
        disabled={isLoading}
        className="sr-only"
        aria-label="Choose avatar image file"
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 justify-center">
        {!preview && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            aria-label="Choose profile picture"
          >
            <Upload className="h-4 w-4 mr-1" />
            Profile Picture
          </Button>
        )}

        {preview && (
          <>
            <Button
              type="button"
              size="sm"
              onClick={handleUpload}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700"
              aria-label="Upload selected avatar"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-1" />
                  Upload
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancelPreview}
              disabled={isLoading}
              aria-label="Cancel avatar selection"
            >
              Cancel
            </Button>
          </>
        )}

        {currentAvatarUrl && !preview && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRemove}
            disabled={isLoading}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            aria-label="Remove avatar"
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                Removing...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-1" />
                Remove
              </>
            )}
          </Button>
        )}
      </div>

      {/* Helper Text */}
      <p className="text-xs text-slate-500 text-center">
        JPG, PNG, or WebP. Max 5MB.
      </p>
    </div>
  );
}
