'use client';

import { useState, useEffect, useCallback } from 'react';
import { profileService } from '@/lib/api-services';
import {
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  ExternalLink,
  ExternalLinkPayload,
} from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  GraduationCap,
  Briefcase,
  Link as LinkIcon,
  X,
  Check,
} from 'lucide-react';

// ==================== Validation Helpers ====================

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// ==================== Education Section ====================

interface EducationFormData {
  degree: string;
  institution: string;
  field_of_study: string;
  start_date: string;
  end_date: string;
  grade: string;
}

const emptyEducationForm: EducationFormData = {
  degree: '',
  institution: '',
  field_of_study: '',
  start_date: '',
  end_date: '',
  grade: '',
};

function EducationSection() {
  const { toast } = useToast();
  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<EducationFormData>(emptyEducationForm);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.getEducations();
      setItems(data);
    } catch (error) {
      console.error('Failed to load education:', error);
      toast({ title: 'Error', description: 'Failed to load education', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(emptyEducationForm);
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    setSaving(true);
    const payload: EducationPayload = {
      degree: formData.degree || undefined,
      institution: formData.institution || undefined,
      field_of_study: formData.field_of_study || undefined,
      start_date: formData.start_date || undefined,
      end_date: formData.end_date || undefined,
      grade: formData.grade || undefined,
    };

    // Optimistic add
    const tempId = Date.now();
    const optimisticItem: Education = { id: tempId, ...payload };
    setItems((prev) => [...prev, optimisticItem]);
    resetForm();

    try {
      const created = await profileService.createEducation(payload);
      setItems((prev) => prev.map((item) => (item.id === tempId ? created : item)));
      toast({ title: 'Success', description: 'Education added' });
    } catch (error: any) {
      // Rollback
      setItems((prev) => prev.filter((item) => item.id !== tempId));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to add education',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: number) => {
    setSaving(true);
    const payload: EducationPayload = {
      degree: formData.degree || undefined,
      institution: formData.institution || undefined,
      field_of_study: formData.field_of_study || undefined,
      start_date: formData.start_date || undefined,
      end_date: formData.end_date || undefined,
      grade: formData.grade || undefined,
    };

    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    // Optimistic update
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    resetForm();

    try {
      const updated = await profileService.updateEducation(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      toast({ title: 'Success', description: 'Education updated' });
    } catch (error: any) {
      // Rollback
      setItems((prev) => prev.map((item) => (item.id === id ? oldItem : item)));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to update education',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    // Optimistic delete
    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      await profileService.deleteEducation(id);
      toast({ title: 'Success', description: 'Education removed' });
    } catch (error: any) {
      // Rollback
      setItems((prev) => [...prev, oldItem].sort((a, b) => a.id - b.id));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to remove education',
        variant: 'destructive',
      });
    }
  };

  const startEdit = (item: Education) => {
    setEditingId(item.id);
    setShowAddForm(false);
    setFormData({
      degree: item.degree || '',
      institution: item.institution || '',
      field_of_study: item.field_of_study || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      grade: item.grade || '',
    });
  };

  const startAdd = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData(emptyEducationForm);
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Education</h3>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Education</h3>
        </div>
        {!showAddForm && !editingId && (
          <Button size="sm" variant="outline" onClick={startAdd}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        )}
      </div>

      {/* List */}
      <div className="space-y-3">
        {items.map((item) =>
          editingId === item.id ? (
            <div key={item.id} className="border rounded-lg p-4 bg-slate-50 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input name="degree" placeholder="Degree" value={formData.degree} onChange={handleChange} />
                <Input name="institution" placeholder="Institution" value={formData.institution} onChange={handleChange} />
                <Input name="field_of_study" placeholder="Field of Study" value={formData.field_of_study} onChange={handleChange} />
                <Input name="grade" placeholder="Grade/GPA" value={formData.grade} onChange={handleChange} />
                <Input name="start_date" type="date" placeholder="Start Date" value={formData.start_date} onChange={handleChange} />
                <Input name="end_date" type="date" placeholder="End Date" value={formData.end_date} onChange={handleChange} />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleUpdate(item.id)} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={resetForm} disabled={saving}>
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div key={item.id} className="border rounded-lg p-4 flex justify-between items-start">
              <div>
                <p className="font-medium">{item.degree || 'Degree not specified'}</p>
                <p className="text-sm text-slate-600">{item.institution || 'Institution not specified'}</p>
                {item.field_of_study && <p className="text-sm text-slate-500">{item.field_of_study}</p>}
                <p className="text-xs text-slate-400 mt-1">
                  {item.start_date || '?'} – {item.end_date || 'Present'}
                  {item.grade && ` • ${item.grade}`}
                </p>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => startEdit(item)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="text-red-600" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        )}

        {items.length === 0 && !showAddForm && (
          <p className="text-center text-slate-500 py-4">No education added yet.</p>
        )}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="border rounded-lg p-4 bg-slate-50 space-y-3 mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input name="degree" placeholder="Degree" value={formData.degree} onChange={handleChange} />
            <Input name="institution" placeholder="Institution" value={formData.institution} onChange={handleChange} />
            <Input name="field_of_study" placeholder="Field of Study" value={formData.field_of_study} onChange={handleChange} />
            <Input name="grade" placeholder="Grade/GPA" value={formData.grade} onChange={handleChange} />
            <Input name="start_date" type="date" placeholder="Start Date" value={formData.start_date} onChange={handleChange} />
            <Input name="end_date" type="date" placeholder="End Date" value={formData.end_date} onChange={handleChange} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleCreate} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
              Add
            </Button>
            <Button size="sm" variant="outline" onClick={resetForm} disabled={saving}>
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

// ==================== Experience Section ====================

interface ExperienceFormData {
  title: string;
  company: string;
  location: string;
  description: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

const emptyExperienceForm: ExperienceFormData = {
  title: '',
  company: '',
  location: '',
  description: '',
  start_date: '',
  end_date: '',
  is_current: false,
};

function ExperienceSection() {
  const { toast } = useToast();
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ExperienceFormData>(emptyExperienceForm);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.getExperiences();
      setItems(data);
    } catch (error) {
      console.error('Failed to load experience:', error);
      toast({ title: 'Error', description: 'Failed to load experience', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setValidationError(null);
  };

  const resetForm = () => {
    setFormData(emptyExperienceForm);
    setShowAddForm(false);
    setEditingId(null);
    setValidationError(null);
  };

  const validate = (): boolean => {
    if (!formData.title.trim()) {
      setValidationError('Title is required');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validate()) return;

    setSaving(true);
    const payload: ExperiencePayload = {
      title: formData.title,
      company: formData.company || undefined,
      location: formData.location || undefined,
      description: formData.description || undefined,
      start_date: formData.start_date || undefined,
      end_date: formData.is_current ? undefined : formData.end_date || undefined,
      is_current: formData.is_current,
    };

    const tempId = Date.now();
    const optimisticItem: Experience = { id: tempId, ...payload };
    setItems((prev) => [...prev, optimisticItem]);
    resetForm();

    try {
      const created = await profileService.createExperience(payload);
      setItems((prev) => prev.map((item) => (item.id === tempId ? created : item)));
      toast({ title: 'Success', description: 'Experience added' });
    } catch (error: any) {
      setItems((prev) => prev.filter((item) => item.id !== tempId));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to add experience',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!validate()) return;

    setSaving(true);
    const payload: ExperiencePayload = {
      title: formData.title,
      company: formData.company || undefined,
      location: formData.location || undefined,
      description: formData.description || undefined,
      start_date: formData.start_date || undefined,
      end_date: formData.is_current ? undefined : formData.end_date || undefined,
      is_current: formData.is_current,
    };

    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    resetForm();

    try {
      const updated = await profileService.updateExperience(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      toast({ title: 'Success', description: 'Experience updated' });
    } catch (error: any) {
      setItems((prev) => prev.map((item) => (item.id === id ? oldItem : item)));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to update experience',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      await profileService.deleteExperience(id);
      toast({ title: 'Success', description: 'Experience removed' });
    } catch (error: any) {
      setItems((prev) => [...prev, oldItem].sort((a, b) => a.id - b.id));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to remove experience',
        variant: 'destructive',
      });
    }
  };

  const startEdit = (item: Experience) => {
    setEditingId(item.id);
    setShowAddForm(false);
    setFormData({
      title: item.title || '',
      company: item.company || '',
      location: item.location || '',
      description: item.description || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: item.is_current || false,
    });
  };

  const startAdd = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData(emptyExperienceForm);
  };

  const renderForm = (isEdit: boolean, itemId?: number) => (
    <div className="border rounded-lg p-4 bg-slate-50 space-y-3">
      {validationError && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {validationError}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input name="title" placeholder="Title *" value={formData.title} onChange={handleChange} />
        <Input name="company" placeholder="Company" value={formData.company} onChange={handleChange} />
        <Input name="location" placeholder="Location" value={formData.location} onChange={handleChange} />
        <Input name="start_date" type="date" placeholder="Start Date" value={formData.start_date} onChange={handleChange} />
        {!formData.is_current && (
          <Input name="end_date" type="date" placeholder="End Date" value={formData.end_date} onChange={handleChange} />
        )}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_current"
            id={`is_current_${itemId || 'new'}`}
            checked={formData.is_current}
            onChange={handleChange}
            className="rounded"
          />
          <label htmlFor={`is_current_${itemId || 'new'}`} className="text-sm">
            Currently working here
          </label>
        </div>
      </div>
      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        rows={3}
        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
      />
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => (isEdit && itemId ? handleUpdate(itemId) : handleCreate())}
          disabled={saving}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
          {isEdit ? 'Save' : 'Add'}
        </Button>
        <Button size="sm" variant="outline" onClick={resetForm} disabled={saving}>
          <X className="h-4 w-4 mr-1" /> Cancel
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-semibold">Experience</h3>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-green-600" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-semibold">Experience</h3>
        </div>
        {!showAddForm && !editingId && (
          <Button size="sm" variant="outline" onClick={startAdd}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item) =>
          editingId === item.id ? (
            <div key={item.id}>{renderForm(true, item.id)}</div>
          ) : (
            <div key={item.id} className="border rounded-lg p-4 flex justify-between items-start">
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-slate-600">
                  {item.company || 'Company not specified'}
                  {item.location && ` • ${item.location}`}
                </p>
                {item.description && <p className="text-sm text-slate-500 mt-1">{item.description}</p>}
                <p className="text-xs text-slate-400 mt-1">
                  {item.start_date || '?'} – {item.is_current ? 'Present' : item.end_date || '?'}
                </p>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => startEdit(item)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="text-red-600" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        )}

        {items.length === 0 && !showAddForm && (
          <p className="text-center text-slate-500 py-4">No experience added yet.</p>
        )}
      </div>

      {showAddForm && <div className="mt-3">{renderForm(false)}</div>}
    </Card>
  );
}

// ==================== External Links Section ====================

interface ExternalLinkFormData {
  label: string;
  url: string;
}

const emptyLinkForm: ExternalLinkFormData = { label: '', url: '' };

function ExternalLinksSection() {
  const { toast } = useToast();
  const [items, setItems] = useState<ExternalLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ExternalLinkFormData>(emptyLinkForm);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.getExternalLinks();
      setItems(data);
    } catch (error) {
      console.error('Failed to load external links:', error);
      toast({ title: 'Error', description: 'Failed to load external links', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError(null);
  };

  const resetForm = () => {
    setFormData(emptyLinkForm);
    setShowAddForm(false);
    setEditingId(null);
    setValidationError(null);
  };

  const validate = (): boolean => {
    if (!formData.url.trim()) {
      setValidationError('URL is required');
      return false;
    }
    if (!isValidUrl(formData.url)) {
      setValidationError('Please enter a valid URL (e.g., https://example.com)');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validate()) return;

    setSaving(true);
    const payload: ExternalLinkPayload = {
      label: formData.label || undefined,
      url: formData.url,
    };

    const tempId = Date.now();
    const optimisticItem: ExternalLink = { id: tempId, ...payload };
    setItems((prev) => [...prev, optimisticItem]);
    resetForm();

    try {
      const created = await profileService.createExternalLink(payload);
      setItems((prev) => prev.map((item) => (item.id === tempId ? created : item)));
      toast({ title: 'Success', description: 'Link added' });
    } catch (error: any) {
      setItems((prev) => prev.filter((item) => item.id !== tempId));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to add link',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!validate()) return;

    setSaving(true);
    const payload: ExternalLinkPayload = {
      label: formData.label || undefined,
      url: formData.url,
    };

    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    resetForm();

    try {
      const updated = await profileService.updateExternalLink(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      toast({ title: 'Success', description: 'Link updated' });
    } catch (error: any) {
      setItems((prev) => prev.map((item) => (item.id === id ? oldItem : item)));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to update link',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const oldItem = items.find((item) => item.id === id);
    if (!oldItem) return;

    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      await profileService.deleteExternalLink(id);
      toast({ title: 'Success', description: 'Link removed' });
    } catch (error: any) {
      setItems((prev) => [...prev, oldItem].sort((a, b) => a.id - b.id));
      const detail = error?.response?.data?.detail;
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : 'Failed to remove link',
        variant: 'destructive',
      });
    }
  };

  const startEdit = (item: ExternalLink) => {
    setEditingId(item.id);
    setShowAddForm(false);
    setFormData({
      label: item.label || '',
      url: item.url,
    });
  };

  const startAdd = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData(emptyLinkForm);
  };

  const renderForm = (isEdit: boolean, itemId?: number) => (
    <div className="border rounded-lg p-4 bg-slate-50 space-y-3">
      {validationError && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {validationError}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input name="label" placeholder="Label (e.g., LinkedIn, Portfolio)" value={formData.label} onChange={handleChange} />
        <Input name="url" placeholder="URL *" value={formData.url} onChange={handleChange} />
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => (isEdit && itemId ? handleUpdate(itemId) : handleCreate())}
          disabled={saving}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
          {isEdit ? 'Save' : 'Add'}
        </Button>
        <Button size="sm" variant="outline" onClick={resetForm} disabled={saving}>
          <X className="h-4 w-4 mr-1" /> Cancel
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <LinkIcon className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-semibold">External Links</h3>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <LinkIcon className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-semibold">External Links</h3>
        </div>
        {!showAddForm && !editingId && (
          <Button size="sm" variant="outline" onClick={startAdd}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item) =>
          editingId === item.id ? (
            <div key={item.id}>{renderForm(true, item.id)}</div>
          ) : (
            <div key={item.id} className="border rounded-lg p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <LinkIcon className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="font-medium">{item.label || 'Link'}</p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {item.url}
                  </a>
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => startEdit(item)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="text-red-600" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        )}

        {items.length === 0 && !showAddForm && (
          <p className="text-center text-slate-500 py-4">No external links added yet.</p>
        )}
      </div>

      {showAddForm && <div className="mt-3">{renderForm(false)}</div>}
    </Card>
  );
}

// ==================== Main Profile Editor ====================

export function ProfileEditor() {
  return (
    <div className="space-y-6">
      <EducationSection />
      <ExperienceSection />
      <ExternalLinksSection />
    </div>
  );
}
