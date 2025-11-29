import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { Bookmark } from '@/types';
import { useBookmarkStore } from '@/store/bookmark-store';
import { getFaviconUrl, isValidUrl } from '@/utils/bookmark-utils';

interface AddBookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBookmark?: Bookmark | null;
}

export const AddBookmarkModal: React.FC<AddBookmarkModalProps> = ({
  isOpen,
  onClose,
  editingBookmark,
}) => {
  const { addBookmark, updateBookmark, folders, tags: existingTags } = useBookmarkStore();

  const [formData, setFormData] = useState({
    title: '',
    url: '',
    description: '',
    notes: '',
    tags: [] as string[],
    folderId: '',
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingBookmark) {
      setFormData({
        title: editingBookmark.title,
        url: editingBookmark.url,
        description: editingBookmark.description || '',
        notes: editingBookmark.notes || '',
        tags: editingBookmark.tags,
        folderId: editingBookmark.folderId || '',
      });
    } else {
      // Try to get current tab info
      chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
        if (tab && tab.url && tab.title) {
          setFormData(prev => ({
            ...prev,
            title: tab.title || '',
            url: tab.url || '',
          }));
        }
      });
    }
  }, [editingBookmark]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.url.trim()) newErrors.url = 'URL is required';
    if (formData.url && !isValidUrl(formData.url)) newErrors.url = 'Invalid URL';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      if (editingBookmark) {
        await updateBookmark(editingBookmark.id, {
          title: formData.title,
          url: formData.url,
          description: formData.description,
          notes: formData.notes,
          tags: formData.tags,
          folderId: formData.folderId || undefined,
        });
      } else {
        await addBookmark({
          title: formData.title,
          url: formData.url,
          description: formData.description,
          notes: formData.notes,
          tags: formData.tags,
          folderId: formData.folderId || undefined,
          favicon: getFaviconUrl(formData.url),
        });
      }

      handleClose();
    } catch (error) {
      console.error('Failed to save bookmark:', error);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      url: '',
      description: '',
      notes: '',
      tags: [],
      folderId: '',
    });
    setTagInput('');
    setErrors({});
    onClose();
  };

  const handleAddTag = (tag: string) => {
    const trimmedTag = tag.trim().toLowerCase();
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, trimmedTag],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (tagInput.trim()) {
        handleAddTag(tagInput);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {editingBookmark ? 'Edit Bookmark' : 'Add Bookmark'}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className={`input ${errors.title ? 'border-red-500' : ''}`}
              placeholder="My awesome bookmark"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              className={`input ${errors.url ? 'border-red-500' : ''}`}
              placeholder="https://example.com"
            />
            {errors.url && <p className="text-red-500 text-xs mt-1">{errors.url}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Folder</label>
            <select
              value={formData.folderId}
              onChange={(e) => setFormData(prev => ({ ...prev, folderId: e.target.value }))}
              className="input"
            >
              <option value="">No folder</option>
              {folders.map(folder => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map(tag => (
                <span key={tag} className="tag flex items-center gap-1">
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyDown}
                className="input flex-1"
                placeholder="Add tag and press Enter"
              />
              <button
                type="button"
                onClick={() => handleAddTag(tagInput)}
                className="btn btn-secondary"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {existingTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {existingTags.slice(0, 10).map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleAddTag(tag.name)}
                    className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="input"
              placeholder="Brief description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="input resize-none"
              rows={3}
              placeholder="Additional notes..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">
              {editingBookmark ? 'Update' : 'Add'} Bookmark
            </button>
            <button type="button" onClick={handleClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
