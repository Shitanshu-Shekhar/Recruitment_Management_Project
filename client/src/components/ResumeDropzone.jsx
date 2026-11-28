import React, { useState } from 'react';
import { FileCheck2, FileText, UploadCloud, X } from 'lucide-react';

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = new Set(['pdf', 'doc', 'docx']);

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const ResumeDropzone = ({ file, onFileChange, onError, disabled = false, id = 'resume-file' }) => {
  const [dragging, setDragging] = useState(false);

  const selectFile = (candidate) => {
    if (!candidate) return;
    const extension = candidate.name.split('.').pop()?.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.has(extension)) {
      onFileChange(null);
      onError?.('Choose a PDF, DOC, or DOCX file.');
      return;
    }
    if (candidate.size > MAX_FILE_SIZE) {
      onFileChange(null);
      onError?.('Your resume must be 2 MB or smaller.');
      return;
    }
    onFileChange(candidate);
  };

  const handleInput = (event) => {
    selectFile(event.target.files?.[0]);
    // Allow selecting the same file again after removing it.
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) selectFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-3">
      {!file ? (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`group relative flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100 ${
            dragging
              ? 'border-indigo-500 bg-indigo-50 ring-4 ring-indigo-100'
              : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/60'
          } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        >
          <input
            id={id}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleInput}
            disabled={disabled}
            className="sr-only"
          />
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 transition group-hover:scale-105">
            <UploadCloud className="h-6 w-6" />
          </span>
          <span className="text-sm font-semibold text-slate-800">
            Drop your resume here or <span className="text-indigo-600">browse files</span>
          </span>
          <span className="mt-1 text-xs text-slate-500">PDF, DOC, or DOCX · up to 2 MB</span>
        </label>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">{formatSize(file.size)} · Ready to upload</p>
          </div>
          <FileCheck2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <button
            type="button"
            onClick={() => onFileChange(null)}
            disabled={disabled}
            aria-label="Remove selected resume"
            className="ml-1 rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ResumeDropzone;
