import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UploadCloud, X, FileText, ArrowLeft } from 'lucide-react';
import Spinner from '../../components/Spinner';
import {
  fetchPublicDepartments,
  fetchPublicCategories,
} from '../../services/authService';
import { submitComplaint } from '../../services/complaintService';
import { getErrorMessage } from '../../services/api';

export default function SubmitComplaintPage() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loadingCats, setLoadingCats] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    category: '',
    priority: 'medium',
    location: '',
  });
  const [files, setFiles] = useState([]); // Array of { file, previewUrl }
  const filesRef = useRef([]);
  filesRef.current = files;

  useEffect(() => {
    let active = true;
    const loadDepts = async () => {
      try {
        const res = await fetchPublicDepartments();
        if (active) setDepartments(res.departments || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load departments.'));
      } finally {
        if (active) setLoadingMeta(false);
      }
    };
    loadDepts();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!formData.department) {
      setCategories([]);
      return;
    }
    const loadCats = async () => {
      setLoadingCats(true);
      try {
        const res = await fetchPublicCategories(formData.department);
        if (active) setCategories(res.categories || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load categories.'));
      } finally {
        if (active) setLoadingCats(false);
      }
    };
    loadCats();
    return () => {
      active = false;
    };
  }, [formData.department]);

  // Revoke remaining preview object URLs only on unmount
  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'department' ? { category: '' } : {}),
    }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > 3) {
      toast.error('You can upload a maximum of 3 attachments.');
      return;
    }

    const validEntries = [];
    for (const file of selected) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 5MB limit.`);
        continue;
      }
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      if (!isImage && !isPdf) {
        toast.error(`${file.name} is not a supported format (JPG, PNG, WEBP, PDF).`);
        continue;
      }
      validEntries.push({
        file,
        previewUrl: isImage ? URL.createObjectURL(file) : null,
      });
    }

    setFiles((prev) => [...prev, ...validEntries]);
    e.target.value = '';
  };

  const removeFile = (index) => {
    setFiles((prev) => {
      const target = prev[index];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('department', formData.department);
      payload.append('category', formData.category);
      payload.append('priority', formData.priority);
      payload.append('location', formData.location);
      files.forEach((item) => payload.append('attachments', item.file));

      const res = await submitComplaint(payload);
      filesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      toast.success(`Complaint ${res.complaint.complaintId} submitted!`);
      navigate(`/citizen/complaints/${res.complaint._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeta) {
    return <Spinner label="Loading complaint form..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/citizen/dashboard')}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Submit New Complaint</h1>
          <p className="text-sm text-slate-500">
            Provide clear details and optional photo/PDF evidence for faster resolution.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Complaint Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Broken streetlight near Sector 4 Gate"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              name="department"
              required
              value={formData.department}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              name="category"
              required
              disabled={!formData.department || loadingCats}
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100"
            >
              <option value="">
                {!formData.department
                  ? 'Select a department first'
                  : loadingCats
                    ? 'Loading categories...'
                    : 'Select Category'}
              </option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Location / Landmark <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              required
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Ward 12, MG Road near City Park"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Detailed Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the issue, duration, and impact..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* File Upload with Preview */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Attachments (Optional — Max 3 files, 5MB each, JPG/PNG/WEBP/PDF)
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30">
            <UploadCloud className="h-8 w-8 text-indigo-500" />
            <span className="mt-2 text-sm font-medium text-slate-700">
              Click to select images or PDFs
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {files.length}/3 files selected
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFileChange}
              disabled={files.length >= 3}
              className="hidden"
            />
          </label>

          {files.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {files.map((item, idx) => (
                <div
                  key={`${item.file.name}-${idx}`}
                  className="relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="absolute right-2 top-2 z-10 rounded-full bg-slate-900/75 p-1 text-white hover:bg-rose-600"
                    aria-label="Remove attachment"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-28 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-28 items-center justify-center bg-rose-50 text-rose-600">
                      <FileText className="h-9 w-9" />
                    </div>
                  )}
                  <div className="px-3 py-2 text-xs text-slate-600">
                    <p className="truncate font-medium">{item.file.name}</p>
                    <p className="text-slate-400">
                      {(item.file.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => navigate('/citizen/dashboard')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
