import { useState } from 'react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

interface AvatarEditorProps {
  name: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function getInitials(name: string): string {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AvatarEditor({ name, value, onChange, onToast }: AvatarEditorProps) {
  const [uploading, setUploading] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      onToast('Unsupported format', 'error', 'Please choose a PNG, JPEG, WebP, or GIF image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onToast('Image too large', 'error', 'Profile photo must be 2 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiRequest<{ url: string }>('/api/upload', {
        method: 'POST',
        formData,
      });
      onChange(res.url);
      onToast('Photo ready', 'success', 'Click Save to apply your new profile picture.');
    } catch (err) {
      onToast('Upload failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-4 pb-2">
      <div className="relative w-18 h-18 rounded-full overflow-hidden border-2 border-indigo-100 bg-indigo-50 flex items-center justify-center shrink-0">
        {value ? (
          <img src={value} alt={name || 'Profile picture'} className="w-full h-full object-cover" />
        ) : (
          <span className="text-lg font-extrabold text-indigo-600">{getInitials(name)}</span>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center text-white">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-slate-700">Profile Picture</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer transition-colors">
            <Camera className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : value ? 'Change Photo' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploading}
              onChange={(e) => void handleFileSelect(e)}
              hidden
            />
          </label>
          {value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-400">PNG, JPEG, WebP, or GIF up to 2 MB.</p>
      </div>
    </div>
  );
}
