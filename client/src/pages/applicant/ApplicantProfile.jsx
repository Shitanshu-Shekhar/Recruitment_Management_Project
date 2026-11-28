import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { openResumeFile } from '../../api/resume';
import ResumeDropzone from '../../components/ResumeDropzone';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormInput from '../../components/FormInput';
import Spinner from '../../components/Spinner';
import {
  User,
  Phone,
  GraduationCap,
  Briefcase,
  Code2,
  FileText,
  Upload,
  CheckCircle,
  ExternalLink,
  Save,
  AlertCircle
} from 'lucide-react';

const ApplicantProfile = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form fields
  const [phone, setPhone] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/profile/me');
      if (res.data?.success && res.data.profile) {
        const p = res.data.profile;
        setPhone(p.phone || '');
        setEducation(p.education || '');
        setExperience(p.experience || '');
        setSkillsInput((p.skills || []).join(', '));
        setResumeUrl(p.resumeUrl || '');
      }
    } catch (err) {
      toast.error('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const formattedSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.put('/profile/me', {
        phone,
        education,
        experience,
        skills: formattedSkills,
        resumeUrl
      });

      if (res.data?.success) {
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file to upload (PDF, DOC, DOCX up to 2 MB)');
      return;
    }

    try {
      setUploadingResume(true);
      setUploadProgress(0);
      const formData = new FormData();
      formData.append('resume', selectedFile);

      const res = await api.post('/profile/resume', formData, {
        onUploadProgress: (event) => {
          if (event.total) setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      });

      if (res.data?.success) {
        setResumeUrl(res.data.resumeUrl);
        setSelectedFile(null);
        setUploadProgress(100);
        toast.success('Resume uploaded and attached to your profile!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Resume upload failed';
      toast.error(msg);
    } finally {
      setUploadingResume(false);
      setUploadProgress(0);
    }
  };

  const parsedSkills = skillsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Spinner size="lg" text="Loading your profile..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-700 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Applicant workspace
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Your professional profile
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Keep your experience and resume ready so you can apply to great opportunities in a few clicks.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-800">Profile workspace</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Changes save securely</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* User Account Overview */}
          <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold text-lg flex items-center justify-center">
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{user?.name}</h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <span className="inline-block mt-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                  Applicant Account
                </span>
              </div>
            </div>
          </div>

          {/* Resume Upload Card */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-start gap-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                <FileText className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Resume document</h3>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600">
                  Add a current resume once. It will be attached automatically when you apply for a role.
                </p>
              </div>
            </div>
            <div className="p-5 sm:p-6">
            {/* Current Resume Banner */}
            {resumeUrl ? (
              <div className="mb-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-emerald-900 block">Current Active Resume</span>
                    <span className="mt-0.5 block truncate text-[11px] font-mono text-emerald-700">{resumeUrl}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await openResumeFile(resumeUrl);
                    } catch {
                      toast.error('Could not open this resume. Please upload it again.');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-300 text-emerald-800 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition shadow-sm"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View File
                </button>
              </div>
            ) : (
              <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs text-amber-800">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <span>No resume uploaded yet. Please upload one below to apply for positions.</span>
              </div>
            )}

            {/* Upload File Form */}
            <form onSubmit={handleResumeUpload} className="space-y-4 pt-1">
              <ResumeDropzone
                id="applicant-resume-file"
                file={selectedFile}
                onFileChange={setSelectedFile}
                onError={toast.error}
                disabled={uploadingResume}
              />
              {uploadingResume && (
                <div className="space-y-2" aria-live="polite">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>Uploading securely…</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={uploadingResume || !selectedFile}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Upload className="w-4 h-4" />
                {uploadingResume ? 'Uploading...' : 'Upload Resume'}
              </button>
            </form>
            </div>
          </div>

          {/* Profile Form Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              Professional Profile Details
            </h3>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Contact Phone Number"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />

                <FormInput
                  label="Education / Degree"
                  id="education"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.S. in Computer Science"
                />
              </div>

              <div>
                <FormInput
                  label="Skills (Comma-separated)"
                  id="skills"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="React, Node.js, Express, MongoDB, Tailwind CSS, Python"
                  helper="Separate individual skills with commas"
                />

                {/* Live Skills Preview Chips */}
                {parsedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {parsedSkills.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <FormInput
                label="Experience Summary"
                id="experience"
                type="textarea"
                rows={4}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Highlight your previous work history, roles, key accomplishments and domain expertise..."
              />

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicantProfile;
