import { useState } from 'react';
import { CloudUpload, Plus, X } from 'lucide-react';
import type { Product } from '../types';
import { apiRequest } from '../utils/api';
import { CATEGORIES } from '../utils/commerce';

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
    colors: string[];
    stock: number;
    status: 'Active' | 'Inactive';
    isNewArrival: boolean;
  }) => Promise<void>;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

const EDITABLE_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export function ProductFormCard({
  initialProduct,
  submitLabel,
  onCancel,
  onSubmit,
  onToast,
}: ProductFormCardProps) {
  const [title, setTitle] = useState(initialProduct?.title || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : '');
  const [category, setCategory] = useState(initialProduct?.category || 'Bags');
  const [stock, setStock] = useState(initialProduct ? String(initialProduct.stock) : '15');
  const [status, setStatus] = useState<'Active' | 'Inactive'>(initialProduct?.status || 'Active');
  const [isNewArrival, setIsNewArrival] = useState(initialProduct?.isNewArrival || false);
  const [colors, setColors] = useState<string[]>(
    initialProduct?.colors?.length ? initialProduct.colors : ['#4f46e5']
  );
  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl || '');
  const [imageName, setImageName] = useState(initialProduct?.imageName || '');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiRequest<{ url: string; fileName: string; provider: string }>(
        '/api/upload',
        {
          method: 'POST',
          formData,
        }
      );
      setImageUrl(res.url);
      setImageName(res.fileName);
      onToast(
        'Image uploaded',
        'success',
        res.provider === 'cloudinary' ? 'Stored on Cloudinary.' : 'Saved locally (Cloudinary keys not set yet).'
      );
    } catch (err) {
      onToast('Upload failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
    }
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
    if (!imageUrl.trim()) {
      onToast('Product image required', 'error', 'Upload an image or paste a valid image URL.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        imageUrl: imageUrl.trim(),
        imageName: imageName || 'product-image',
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
        setImageUrl('');
        setImageName('');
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
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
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

      {/* Upload Zone matching original dashboard.html */}
      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1.5">Product Image</label>
        <label className="h-[132px] border-2 border-dashed border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden bg-slate-50">
          {imageUrl ? (
            <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <>
              <CloudUpload className="w-7 h-7 text-indigo-600 mb-1.5" />
              <span className="text-xs font-semibold text-slate-600">
                {uploading ? 'Uploading image...' : 'Click to upload image (PNG, JPG, WebP)'}
              </span>
            </>
          )}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFileSelect} hidden />
        </label>
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Or paste image URL (e.g. /src/assets/images/aesthetic_backpack_studio_1798303475488.jpg)"
          aria-label="Product image URL"
          className="mt-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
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
        disabled={submitting || uploading}
        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
