import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { X, Upload, Link as LinkIcon, Image as ImageIcon, Sparkles, Check } from 'lucide-react';
import { TopicImage } from '../types/index.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  topicId: string;
  topicTitle: string;
  onImageAdded: (newImage: TopicImage) => void;
}

export const AddImageModal: React.FC<Props> = ({
  isOpen,
  onClose,
  topicId,
  topicTitle,
  onImageAdded
}) => {
  const { user } = useAuth();
  const [sourceType, setSourceType] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<'anatomy' | 'histology' | 'radiology' | 'pathology' | 'ecg' | 'clinical'>('anatomy');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('Image file is too large (maximum 15 MB).');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
      if (!title) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl || !title.trim()) {
      setError('Please provide an image and title.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/topics/${topicId}/add-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          url: imageUrl,
          caption: caption.trim() || undefined,
          type: category,
          userId: user?.id
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add image');
      }

      const data = await res.json();
      onImageAdded(data.image);
      onClose();
    } catch (err: any) {
      console.error('Error adding image:', err);
      setError(err.message || 'Failed to save image to topic notes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Add Medical Image</h3>
              <p className="text-xs text-slate-500 truncate max-w-xs">{topicTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          {/* Toggle between Local Upload vs Image URL */}
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSourceType('upload')}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                sourceType === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Local File</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceType('url')}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                sourceType === 'url' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Image Web Link</span>
            </button>
          </div>

          {/* Upload Box or URL Input */}
          {sourceType === 'upload' ? (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Select Medical Image File</label>
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center hover:border-teal-500 transition-colors bg-slate-50/50">
                <input
                  type="file"
                  id="imageFileInput"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="imageFileInput"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-800">
                    Click to browse or drop histology, X-ray, or diagram
                  </div>
                  <div className="text-[11px] text-slate-500">
                    PNG, JPG, or WEBP up to 15MB
                  </div>
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Medical Image URL</label>
              <input
                type="url"
                placeholder="https://example.com/specimen-image.jpg"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          )}

          {/* Image Preview */}
          {imageUrl && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Image Preview:</span>
              <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-950 flex items-center justify-center max-h-44">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="max-h-44 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1 bg-slate-900/80 hover:bg-red-600 text-white rounded-lg transition-colors"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Image Title */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Image Title *</label>
            <input
              type="text"
              placeholder="e.g. Brachial Plexus Roots Dissection, C5-C6 Trunk"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Discipline / Modality</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as any)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="anatomy">Gross Anatomy & Dissection</option>
              <option value="histology">Histology & Micrograph</option>
              <option value="radiology">Radiology (X-Ray / CT / MRI)</option>
              <option value="pathology">Pathology & Gross Specimen</option>
              <option value="ecg">Electrocardiogram (ECG)</option>
              <option value="clinical">Clinical Examination / Signs</option>
            </select>
          </div>

          {/* Caption / Clinical Notes */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Clinical Caption & Key Findings</label>
            <textarea
              placeholder="Describe anatomical landmarks, pathological alterations, or diagnostic features tested on board examinations..."
              rows={2}
              value={caption}
              onChange={e => setCaption(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !imageUrl || !title.trim()}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Saving Image...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Attach Image to Notes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
