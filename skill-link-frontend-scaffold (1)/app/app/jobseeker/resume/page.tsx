'use client';

import React from "react"

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { resumeService, videoService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, CheckCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';

export default function ResumePage() {
  useAuthGuard(['job_seeker', 'student']);

  const [uploading, setUploading] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const previewRef = React.useRef<HTMLVideoElement | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const { toast } = useToast();

  // Load existing skills on mount
  useEffect(() => {
    const loadSkills = async () => {
      setLoadingSkills(true);
      try {
        const result = await resumeService.getMySkills();
        setSkills(result.extracted_skills || []);
      } catch (error: any) {
        const status = error?.response?.status;
        const data = error?.response?.data;
        console.error('Error loading skills:', { status, data, error });
      } finally {
        setLoadingSkills(false);
      }
    };

    loadSkills();
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['application/pdf', 'text/plain', 'application/msword'].includes(file.type)) {
      toast({
        title: 'Invalid file',
        description: 'Please upload a PDF, TXT, or DOC file',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      const result = await resumeService.uploadResume(file);
      setSkills(result.extracted_skills || []);
      toast({
        title: 'Success',
        description: `Resume uploaded successfully. ${result.skills_count ?? (result.extracted_skills?.length || 0)} skills detected.`,
      });
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Upload error:', { status, data, error });
      const isAuthError = status === 401 || status === 403;
      toast({
        title: 'Upload Failed',
        description: isAuthError
          ? 'Please log in to upload your resume.'
          : data?.detail || 'Failed to upload resume',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size) chunks.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecordedBlob(blob);
        setVideoUrl(URL.createObjectURL(blob));
        // stop all tracks
        stream.getTracks().forEach((t) => t.stop());
        // clear live preview
        if (previewRef.current) {
          try { (previewRef.current as any).srcObject = null; } catch (e) { previewRef.current.src = ''; }
        }
        setMediaRecorder(null);
        setRecording(false);
      };
      mr.start();
      setMediaRecorder(mr);
      // attach live preview
      if (previewRef.current) {
        try {
          (previewRef.current as any).srcObject = stream;
          previewRef.current.play().catch(() => {});
        } catch (e) {
          console.debug('preview attach failed', e);
        }
      }
      setRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      toast({ title: 'Recording failed', description: 'Unable to access camera/microphone', variant: 'destructive' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  };

  const uploadRecordedVideo = async () => {
    if (!recordedBlob) return;
    setUploadingVideo(true);
    try {
      const file = new File([recordedBlob], 'intro.webm', { type: recordedBlob.type });
      const res = await videoService.uploadIntroVideo(file);
      toast({ title: 'Video uploaded', description: 'Your intro video was uploaded successfully.' });
      // clear
      setRecordedBlob(null);
      setVideoUrl(null);
    } catch (err: any) {
      console.error('Video upload failed', err);
      toast({ title: 'Upload failed', description: 'Failed to upload intro video', variant: 'destructive' });
    } finally {
      setUploadingVideo(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Resume</h1>
        <p className="text-slate-600 mt-2">Upload your resume to get matched with relevant jobs</p>
      </div>

      {/* Upload Card */}
      <Card className="p-12">
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-center">
            <Upload className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              {uploading ? 'Uploading...' : 'Drop your resume here'}
            </h3>
            <p className="text-slate-600 mb-6">
              or click to browse. Supports PDF, TXT, and DOC files.
            </p>

            <input
              id="file-upload"
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              accept=".pdf,.txt,.doc,.docx"
              className="hidden"
            />

            <Button
              disabled={uploading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </>
              )}
            </Button>
          </div>
        </label>
          <div className="mt-6">
            <h4 className="font-semibold mb-2">Intro Video</h4>
            <p className="text-sm text-slate-600 mb-3">Record and upload a short self-introduction video to improve employer engagement.</p>
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-100 rounded">
              <h5 className="font-semibold text-slate-900">Intro Video Instructions</h5>
              <p className="text-sm text-slate-700 mt-2">Keep it short and professional — employers prefer concise intros.</p>
              <ul className="mt-2 text-sm text-slate-700 list-disc list-inside space-y-1">
                <li>Length: 30–90 seconds recommended. Max file size: 50 MB.</li>
                <li>Format: WebM or MP4. Use a quiet, well-lit space with a plain background.</li>
                <li>Content to include: your name, current role or study, 1–2 top skills, and what you&apos;re looking for.</li>
                <li>Speak clearly, keep camera at eye level, and smile — be authentic.</li>
                <li>Don&apos;t include sensitive personal info (e.g., full address, SSN).</li>
              </ul>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={startRecording} disabled={recording} className="px-3 py-1 border rounded bg-white">{recording ? 'Recording...' : 'Start Recording'}</button>
              <button onClick={stopRecording} disabled={!recording} className="px-3 py-1 border rounded">Stop Recording</button>
              <button onClick={uploadRecordedVideo} disabled={!recordedBlob || uploadingVideo} className="px-3 py-1 bg-blue-600 text-white rounded">{uploadingVideo ? 'Uploading...' : 'Upload Video'}</button>
            </div>

            <div className="mt-4">
              <div className="mb-3">
                <div className="text-sm text-slate-600 mb-2">Live camera preview</div>
                <video ref={previewRef} className="w-full h-auto bg-black" muted playsInline />
              </div>
              {videoUrl && (
                <div>
                  <div className="text-sm text-slate-600 mb-2">Recorded preview</div>
                  <video src={videoUrl} controls className="w-full h-auto" />
                </div>
              )}
            </div>
          </div>
      </Card>

      {/* Skills Section */}
      {loadingSkills ? (
        <div className="text-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-slate-600">Loading skills...</p>
        </div>
      ) : skills.length > 0 ? (
        <Card className="p-8">
          <div className="flex items-center gap-2 mb-6">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <h2 className="text-xl font-bold text-slate-900">Detected Skills</h2>
          </div>

          <p className="text-slate-600 mb-4">
            We found {skills.length} skill{skills.length !== 1 ? 's' : ''} in your resume:
          </p>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge key={skill} className="bg-green-100 text-green-800">
                {skill}
              </Badge>
            ))}
          </div>

          <p className="text-xs text-slate-500 mt-6">
            These skills will be used to match you with relevant job opportunities.
          </p>
        </Card>
      ) : (
        <Card className="p-8 bg-blue-50 border border-blue-200">
          <p className="text-slate-700">
            Upload your resume to extract and list your skills. This will help us find the best job matches for you.
          </p>
        </Card>
      )}

      {/* Info Box */}
      <Card className="p-6 bg-slate-50">
        <h3 className="font-semibold text-slate-900 mb-3">Tips for Better Matches</h3>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>✓ Include specific technical skills (e.g., Python, React, SQL)</li>
          <li>✓ List relevant certifications and qualifications</li>
          <li>✓ Mention software and tools you&apos;re proficient in</li>
          <li>✓ Keep your resume up-to-date with recent experience</li>
        </ul>
      </Card>
    </div>
  );
}
