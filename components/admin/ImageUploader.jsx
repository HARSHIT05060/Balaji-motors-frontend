'use client';
import { useRef, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

export default function ImageUploader({
  onUploaded,
  multiple = false,
  folder = 'general',
  accept = 'image/*',
  label = 'Upload Image'
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const res = await adminApi.media.upload(fileList, folder);
      const uploaded = Array.isArray(res.data) ? res.data : [res.data];
      toast?.success(`Uploaded ${uploaded.length} file(s)`);
      onUploaded?.(multiple ? uploaded : uploaded[0]);
    } catch (err) {
      toast?.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`rounded-2xl border-2 border-dashed px-4 py-5 text-center cursor-pointer transition ${
        dragging
          ? 'border-[#123B32] bg-[#123B32]/8'
          : 'border-[#0B2924]/20 bg-[#FAF9F5] hover:border-[#123B32]/50'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="flex flex-col items-center gap-1.5">
        {uploading ? (
          <Loader2 className="w-6 h-6 text-[#123B32] animate-spin" />
        ) : (
          <UploadCloud className="w-6 h-6 text-[#123B32]" />
        )}
        <span className="text-xs font-semibold text-[#0B2924]">
          {uploading ? 'Uploading...' : label}
        </span>
        <span className="text-[11px] text-[#5C6661]">Drag & drop or click to browse (max 25MB)</span>
      </div>
    </div>
  );
}
