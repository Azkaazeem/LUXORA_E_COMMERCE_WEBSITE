import { useState } from 'react';
import { CloudUpload, Film, Plus, Star, Trash2, X } from 'lucide-react';
import type { Product } from '../types';
import { apiRequest } from '../utils/api';
import { CATEGORIES, MAX_PRODUCT_IMAGES } from '../utils/commerce';

interface ProductFormCardProps {
  initialProduct?: Product | null;
  submitLabel: string;
  onCancel?: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string;
    imageName: string;
    images: string[];
    videoUrl: string;
    videoName: string;
    colors: string[];
    stock: number;
    status: 'Active' | 'Inactive';
    isNewArrival: boolean;
  }) => Promise<void>;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

const EDITABLE_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');
const MAX_VIDEO_BYTES = 15 * 1024 * 1024;

export function ProductFormCard({
  initialProduct,
  submitLabel,
  onCancel,
  onSubmit,
  onToast,
}: ProductFormCardProps) {
  const seedImages =
    initialProduct?.images && initialProduct.images.length > 0
      ? initialProduct.images.slice(0, MAX_PRODUCT_IMAGES)
      : initialProduct?.imageUrl
      ? [initialProduct.imageUrl]
      : [];

  const [title, setTitle] = useState(initialProduct?.title || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : '');
  const [category, setCategory] = useState(initialProduct?.category || 'Clothes');
  const [stock, setStock] = useState(initialProduct ? String(initialProduct.stock) : '15');
  const [status, setStatus] = useState<'Active' | 'Inactive'>(initialProduct?.status || 'Active');
  const [isNewArrival, setIsNewArrival] = useState(initialProduct?.isNewArrival || false);
  const [colors, setColors] = useState<string[]>(
    initialProduct?.colors?.length ? initialProduct.colors : ['#4f46e5']
  );

  const [images, setImages] = useState<string[]>(seedImages);
  const [imageName, setImageName] = useState(initialProduct?.imageName || '');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [videoUrl, setVideoUrl] = useState(initialProduct?.videoUrl || '');
  const [videoName, setVideoName] = useState(initialProduct?.videoName || '');
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const remainingImageSlots = Math.max(0, MAX_PRODUCT_IMAGES - images.length);

  async function handleImageFilesSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    if (remainingImageSlots <= 0) {
      onToast('Image limit reached', 'error', `You can add at most ${MAX_PRODUCT_IMAGES} images per product.`);
      return;
    }

    const filesToUpload = files.slice(0, remainingImageSlots);
    if (files.length > remainingImageSlots) {
      onToast(
        'Limit enforced',
        'info',
        `Only ${remainingImageSlots} more image${remainingImageSlots === 1 ? '' : 's'} allowed (max ${MAX_PRODUCT_IMAGES}).`
      );
    }

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      let lastFileName = '';
      let providerUsed = 'local';

      for (const file of filesToUpload) {
        const formData = new FormData();
        formData.append('image', file);
        const res = await apiRequest<{ url: string; fileName: string; provider: string }>('/api/upload', {
          method: 'POST',
          formData,
        });
        uploadedUrls.push(res.url);
        lastFileName = res.fileName;
        providerUsed = res.provider;
      }

      setImages((prev) => [...prev, ...uploadedUrls].slice(0, MAX_PRODUCT_IMAGES));
      if (!imageName && lastFileName) setImageName(lastFileName);

      onToast(
        uploadedUrls.length > 1 ? `${uploadedUrls.length} images uploaded` : 'Image uploaded',
        'success',
        providerUsed === 'cloudinary' ? 'Stored on Cloudinary.' : 'Saved locally (Cloudinary keys not set yet).'
      );
    } catch (err) {
      onToast('Upload failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadingImage(false);
    }
  }

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PRODUCT_IMAGES) {
      onToast('Image limit reached', 'error', `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`);
      return;
    }
    if (!trimmed.startsWith('/') && !/^https?:\/\//i.test(trimmed)) {
      onToast('Invalid image URL', 'error', 'Use an https:// URL or a valid relative path.');
      return;
    }
    setImages((prev) => [...prev, trimmed].slice(0, MAX_PRODUCT_IMAGES));
    setImageUrlInput('');
  }

  function removeImage(idx: number) {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  function setAsCover(idx: number) {
    setImages((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const picked = prev[idx];
      return [picked, ...prev.filter((_, i) => i !== idx)];
    });
  }

  async function handleVideoFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_VIDEO_BYTES) {
      onToast('Video too large', 'error', 'Please choose a short video clip under 15 MB.');
      return;
    }

    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append('video', file);
      const res = await apiRequest<{ url: string; fileName: string; provider: string }>(
        '/api/upload-video',
        {
          method: 'POST',
          formData,
        }
      );
      setVideoUrl(res.url);
      setVideoName(res.fileName);
      onToast(
        'Short video attached',
        'success',
        res.provider === 'cloudinary' ? 'Stored on Cloudinary.' : 'Saved locally (Cloudinary keys not set yet).'
      );
    } catch (err) {
      onToast('Video upload failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadingVideo(false);
    }
  }

  function clearVideo() {
    setVideoUrl('');
    setVideoName('');
  }

  function addColor() {
    if (colors.length >= 6) return;
    setColors((prev) => [...prev, '#0f172a']);
  }

  function updateColor(idx: number, val: string) {
    setColors((prev) => prev.map((c, i) => (i === idx ? val : c)));
  }

  function removeColor(idx: number) {
    if (colors.length <= 1) return;
    setColors((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (images.length === 0) {
      onToast('Product image required', 'error', 'Add at least 1 image (up to 4 max).');
      return;
    }
    if (images.length > MAX_PRODUCT_IMAGES) {
      onToast('Too many images', 'error', `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`);
      return;
    }
    setSubmitting(true);
    try {
      const finalImages = images.slice(0, MAX_PRODUCT_IMAGES);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        imageUrl: finalImages[0],
        imageName: imageName || 'product-image',
        images: finalImages,
        videoUrl: videoUrl.trim(),
        videoName: videoUrl.trim() ? videoName || 'product-video' : '',
        colors,
        stock: Number(stock || 0),
        status,
        isNewArrival,
      });
      if (!initialProduct) {
        setTitle('');
        setDescription('');
        setPrice('');
        setStock('15');
        setImages([]);
        setImageName('');
        setImageUrlInput('');
        setVideoUrl('');
        setVideoName('');
        setColors(['#4f46e5']);
        setIsNewArrival(false);
        setStatus('Active');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">
          {initialProduct ? 'Edit Product' : 'New Product Details'}
        </h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Multi-Image Upload Zone (strictly max 4 images) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-600">
            Product Photos (up to {MAX_PRODUCT_IMAGES})
          </label>
          <span className="text-xs font-semibold text-indigo-600 tabular-nums">
            {images.length} / {MAX_PRODUCT_IMAGES} images
          </span>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-2.5">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="relative group aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
              >
                <img src={url} alt={`Product photo ${idx + 1}`} className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute left-1.5 bottom-1.5 px-2 py-0.5 text-[10px] font-bold bg-indigo-600 text-white rounded-md">
                    Cover
                  </span>
                )}
                <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => setAsCover(idx)}
                      title="Set as cover image"
                      aria-label={`Set image ${idx + 1} as cover`}
                      className="p-1 rounded-md bg-white/95 text-indigo-600 hover:bg-indigo-600 hover:text-white shadow-sm cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    title="Remove image"
                    aria-label={`Remove image ${idx + 1}`}
                    className="p-1 rounded-md bg-white/95 text-red-600 hover:bg-red-600 hover:text-white shadow-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <label
          className={`h-[104px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-colors bg-slate-50 ${
            remainingImageSlots === 0
              ? 'border-slate-200 opacity-60 cursor-not-allowed'
              : 'border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 cursor-pointer'
          }`}
        >
          <CloudUpload className="w-6 h-6 text-indigo-600 mb-1" />
          <span className="text-xs font-semibold text-slate-600 text-center px-3">
            {uploadingImage
              ? 'Uploading photos...'
              : remainingImageSlots === 0
              ? `Maximum ${MAX_PRODUCT_IMAGES} images added`
              : `Click to upload photos (${remainingImageSlots} slot${remainingImageSlots === 1 ? '' : 's'} left)`}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5">PNG, JPG, WebP, GIF · select up to 4</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            disabled={remainingImageSlots === 0 || uploadingImage}
            onChange={handleImageFilesSelect}
            hidden
          />
        </label>

        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            disabled={remainingImageSlots === 0}
            placeholder="Or paste photo URL (max 4 total)"
            aria-label="Add product image URL"
            className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            disabled={remainingImageSlots === 0 || !imageUrlInput.trim()}
            className="px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 rounded-lg disabled:opacity-50 cursor-pointer shrink-0"
          >
            Add Photo
          </button>
        </div>
      </div>

      {/* Optional Short Product Video Upload Zone (strictly max 1 video) */}
      <div className="pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-600">
            Short Product Video (optional, max 1)
          </label>
          <span className="text-[11px] font-medium text-slate-400">
            MP4 / WebM / MOV · max 15 MB
          </span>
        </div>

        {videoUrl ? (
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
            <video src={videoUrl} controls className="w-full max-h-[220px] object-contain bg-black" />
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-t border-slate-200">
              <span className="text-xs font-medium text-slate-600 truncate pr-3">
                {videoName || 'Attached product clip'}
              </span>
              <button
                type="button"
                onClick={clearVideo}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Video</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <label className="h-[88px] border-2 border-dashed border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50">
              <Film className="w-5 h-5 text-indigo-600 mb-1" />
              <span className="text-xs font-semibold text-slate-600">
                {uploadingVideo ? 'Uploading short video...' : 'Click to upload 1 short product video'}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5">Ideal clip length: 10–30 seconds</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/ogg"
                disabled={uploadingVideo}
                onChange={handleVideoFileSelect}
                hidden
              />
            </label>
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                if (e.target.value.trim()) setVideoName('product-video');
              }}
              placeholder="Or paste direct MP4/WebM video URL"
              aria-label="Product video URL"
              className="mt-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
            />
          </>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer pt-2 border-t border-slate-100">
        <input
          type="checkbox"
          checked={isNewArrival}
          onChange={(e) => setIsNewArrival(e.target.checked)}
          className="w-4 h-4 accent-indigo-600 rounded"
        />
        <span>Mark as New Arrival</span>
      </label>

      <div>
        <label htmlFor="pf-title" className="block text-xs font-bold text-slate-600 mb-1">
          Product Title
        </label>
        <input
          id="pf-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter title..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
        />
      </div>

      <div>
        <label htmlFor="pf-desc" className="block text-xs font-bold text-slate-600 mb-1">
          Description
        </label>
        <textarea
          id="pf-desc"
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter product description..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none resize-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="pf-price" className="block text-xs font-bold text-slate-600 mb-1">
            Price (Rs.)
          </label>
          <input
            id="pf-price"
            type="number"
            min={1}
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="4500"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="pf-stock" className="block text-xs font-bold text-slate-600 mb-1">
            Stock
          </label>
          <input
            id="pf-stock"
            type="number"
            min={0}
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="pf-category" className="block text-xs font-bold text-slate-600 mb-1">
            Category
          </label>
          <select
            id="pf-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
          >
            {EDITABLE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1.5">Available Colors</label>
        <div className="flex flex-wrap items-center gap-2">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-1 p-1 border border-slate-200 rounded-lg bg-slate-50"
            >
              <input
                type="color"
                value={color}
                onChange={(e) => updateColor(idx, e.target.value)}
                aria-label={`Color option ${idx + 1}`}
                className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
              />
              {colors.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeColor(idx)}
                  className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer"
                  aria-label="Remove color"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addColor}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold border border-slate-200 hover:border-indigo-500 text-slate-700 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Color</span>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1.5">Product Status</label>
        <div className="grid grid-cols-2 gap-3">
          {(['Active', 'Inactive'] as const).map((st) => (
            <label
              key={st}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                status === st
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400'
              }`}
            >
              <input
                type="radio"
                name="prodStatus"
                checked={status === st}
                onChange={() => setStatus(st)}
                className="sr-only"
              />
              <span>{st}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || uploadingImage || uploadingVideo}
        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
