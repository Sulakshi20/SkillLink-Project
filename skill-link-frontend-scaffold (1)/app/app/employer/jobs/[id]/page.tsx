'use client';

import React from 'react';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { jobsService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function EditJobPage() {
  useAuthGuard(['employer']);

  const params = useParams<{ id?: string | string[] }>();
  const jobId = Array.isArray(params?.id) ? params?.id[0] : params?.id;
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [skillsError, setSkillsError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company_name: '',
    location: '',
    employment_type: 'full_time' as const,
    salary_min: '',
    salary_max: '',
    salary_visible: true,
  });

  const skillSuggestions = [
    'Python',
    'FastAPI',
    'Docker',
    'Kubernetes',
    'AWS',
    'SQL',
    'React',
    'TypeScript',
    'Machine Learning',
    'TensorFlow',
  ];

  useEffect(() => {
    if (!jobId) return;

    const loadJob = async () => {
      try {
        const job = await jobsService.getJobById(jobId);
        setFormData({
          title: job.title || '',
          description: job.description || '',
          company_name: job.company_name || '',
          location: job.location || '',
          employment_type: job.employment_type || 'full_time',
          salary_min: job.salary_min ? String(job.salary_min) : '',
          salary_max: job.salary_max ? String(job.salary_max) : '',
          salary_visible: job.salary_visible ?? true,
        });
        setSkills(job.skills || []);
      } catch (error: any) {
        console.error('Error loading job:', error);
        toast({
          title: 'Error',
          description: 'Failed to load job',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobId, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as any;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const normalizeSkill = (value: string) => value.trim();

  const addSkill = (value: string) => {
    const trimmed = normalizeSkill(value);
    if (!trimmed) return;
    if (trimmed.length > 50) {
      setSkillsError('Each skill must be 50 characters or less.');
      return;
    }
    if (skills.length >= 30) {
      setSkillsError('You can add up to 30 skills.');
      return;
    }

    const exists = skills.some((skill) => skill.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setSkillsError('That skill is already added.');
      return;
    }

    setSkills((prev) => [...prev, trimmed]);
    setSkillInput('');
    setSkillsError(null);
  };

  const removeSkill = (value: string) => {
    setSkills((prev) => prev.filter((skill) => skill.toLowerCase() !== value.toLowerCase()));
  };

  const handleSkillKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addSkill(skillInput);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!jobId) {
      toast({
        title: 'Error',
        description: 'Job ID is missing.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.title || !formData.description || !formData.company_name || !formData.location) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (skills.length === 0) {
      setSkillsError('Please add at least one required skill.');
      return;
    }

    if (formData.salary_min && formData.salary_max) {
      const min = parseFloat(formData.salary_min);
      const max = parseFloat(formData.salary_max);
      if (max < min) {
        toast({
          title: 'Error',
          description: 'Max salary must be greater than min salary',
          variant: 'destructive',
        });
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        company_name: formData.company_name,
        location: formData.location,
        employment_type: formData.employment_type,
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
        salary_visible: formData.salary_visible,
        skills,
      };

      await jobsService.updateJob(jobId, payload);
      toast({
        title: 'Success',
        description: 'Job updated successfully',
      });

      router.push(`/app/employer/jobs/${jobId}`);
    } catch (error: any) {
      console.error('Error updating job:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to update job',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-slate-600">Loading job...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Edit Job</h1>
        <p className="text-slate-600 mt-2">Update your job posting details</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Job Title *</label>
            <Input
              name="title"
              placeholder="e.g., Senior Software Engineer"
              value={formData.title}
              onChange={handleChange}
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Company Name *</label>
            <Input
              name="company_name"
              placeholder="Your company name"
              value={formData.company_name}
              onChange={handleChange}
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Location *</label>
            <Input
              name="location"
              placeholder="e.g., San Francisco, CA"
              value={formData.location}
              onChange={handleChange}
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Employment Type</label>
            <select
              name="employment_type"
              value={formData.employment_type}
              onChange={handleChange}
              disabled={saving}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            >
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Min Salary ($)</label>
              <Input
                name="salary_min"
                type="number"
                placeholder="0"
                value={formData.salary_min}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Max Salary ($)</label>
              <Input
                name="salary_max"
                type="number"
                placeholder="0"
                value={formData.salary_max}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="salary_visible"
                checked={formData.salary_visible}
                onChange={handleChange}
                disabled={saving}
                className="rounded"
              />
              <span className="text-sm font-medium text-slate-900">Show salary range to candidates</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Job Description *</label>
            <textarea
              name="description"
              placeholder="Describe the role, responsibilities, and requirements..."
              value={formData.description}
              onChange={handleChange}
              disabled={saving}
              rows={6}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Required Skills</label>
            <p className="text-xs text-slate-500 mb-2">Add the core skills needed for this role.</p>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Input
                  name="skills_input"
                  placeholder="Type a skill and press Enter"
                  value={skillInput}
                  onChange={(event) => setSkillInput(event.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  disabled={saving}
                  aria-label="Required skills"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving || !skillInput.trim()}
                  onClick={() => addSkill(skillInput)}
                >
                  Add
                </Button>
              </div>

              {skillsError && <p className="text-xs text-red-600">{skillsError}</p>}

              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-800">
                    {skill}
                    <button
                      type="button"
                      className="text-blue-600 hover:text-blue-800"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      disabled={saving}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {skillSuggestions.map((skill) => (
                  <button
                    key={`suggest-${skill}`}
                    type="button"
                    className="text-xs rounded-full border border-slate-200 px-3 py-1 text-slate-600 hover:border-blue-300 hover:text-blue-700"
                    onClick={() => addSkill(skill)}
                    disabled={saving}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700" size="lg">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Update Job'
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
