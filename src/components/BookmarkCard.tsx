import React from 'react';
import { Bookmark } from '@/types';
import { Star, Trash2, Edit, ExternalLink, Pin, MoreVertical } from 'lucide-react';
import { formatDate } from '@/utils/bookmark-utils';
import { useBookmarkStore } from '@/store/bookmark-store';

interface BookmarkCardProps {
  bookmark: Bookmark;
  viewMode: 'list' | 'grid' | 'compact';
  onEdit: (bookmark: Bookmark) => void;
}

export const BookmarkCard: React.FC<BookmarkCardProps> = ({ bookmark, viewMode, onEdit }) => {
  const { togglePinBookmark, deleteBookmark, toggleSelectBookmark, selectedBookmarks } = useBookmarkStore();
  const isSelected = selectedBookmarks.has(bookmark.id);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Move bookmark to trash?')) {
      await deleteBookmark(bookmark.id);
    }
  };

  const handlePin = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await togglePinBookmark(bookmark.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(bookmark);
  };

  const handleSelect = (e: React.MouseEvent) => {
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      e.preventDefault();
      toggleSelectBookmark(bookmark.id);
    }
  };

  const openUrl = () => {
    chrome.tabs.create({ url: bookmark.url });
  };

  if (viewMode === 'compact') {
    return (
      <div
        className={`flex items-center gap-2 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-l-2 transition-colors ${
          isSelected ? 'border-l-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-l-transparent'
        }`}
        onClick={handleSelect}
        onDoubleClick={openUrl}
      >
        {bookmark.favicon && (
          <img src={bookmark.favicon} alt="" className="w-4 h-4" onError={(e) => (e.currentTarget.style.display = 'none')} />
        )}
        <div className="flex-1 truncate">
          <span className="text-sm text-gray-900 dark:text-gray-100 truncate">{bookmark.title}</span>
        </div>
        {bookmark.isPinned && <Pin className="w-3 h-3 text-primary-500" />}
        <div className="flex gap-1">
          <button onClick={handleEdit} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="Edit">
            <Edit className="w-3 h-3" />
          </button>
          <button onClick={handleDelete} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded" title="Delete">
            <Trash2 className="w-3 h-3 text-red-600" />
          </button>
        </div>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div
        className={`card p-4 hover:shadow-md transition-shadow cursor-pointer ${
          isSelected ? 'ring-2 ring-primary-500' : ''
        }`}
        onClick={handleSelect}
        onDoubleClick={openUrl}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {bookmark.favicon && (
              <img src={bookmark.favicon} alt="" className="w-5 h-5 flex-shrink-0" onError={(e) => (e.currentTarget.style.display = 'none')} />
            )}
            <h3 className="font-medium text-sm truncate">{bookmark.title}</h3>
          </div>
          {bookmark.isPinned && <Pin className="w-4 h-4 text-primary-500 flex-shrink-0" />}
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-3">{bookmark.url}</p>

        {bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {bookmark.tags.map(tag => (
              <span key={tag} className="tag text-xs">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{formatDate(bookmark.dateAdded)}</span>
          <div className="flex gap-1">
            <button onClick={handlePin} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title={bookmark.isPinned ? 'Unpin' : 'Pin'}>
              <Pin className={`w-3 h-3 ${bookmark.isPinned ? 'fill-primary-500 text-primary-500' : ''}`} />
            </button>
            <button onClick={handleEdit} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Edit">
              <Edit className="w-3 h-3" />
            </button>
            <button onClick={handleDelete} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded" title="Delete">
              <Trash2 className="w-3 h-3 text-red-600" />
            </button>
            <button onClick={openUrl} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Open">
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-l-2 transition-colors ${
        isSelected ? 'border-l-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-l-transparent'
      }`}
      onClick={handleSelect}
      onDoubleClick={openUrl}
    >
      {bookmark.favicon && (
        <img src={bookmark.favicon} alt="" className="w-5 h-5 flex-shrink-0" onError={(e) => (e.currentTarget.style.display = 'none')} />
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm truncate">{bookmark.title}</h3>
          {bookmark.isPinned && <Pin className="w-3 h-3 text-primary-500 flex-shrink-0" />}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{bookmark.url}</p>
        {bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {bookmark.tags.map(tag => (
              <span key={tag} className="tag text-xs">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <span className="hidden sm:inline">{formatDate(bookmark.dateAdded)}</span>
        <div className="flex gap-1">
          <button onClick={handlePin} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title={bookmark.isPinned ? 'Unpin' : 'Pin'}>
            <Pin className={`w-4 h-4 ${bookmark.isPinned ? 'fill-primary-500 text-primary-500' : ''}`} />
          </button>
          <button onClick={handleEdit} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Edit">
            <Edit className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded" title="Delete">
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
          <button onClick={openUrl} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Open">
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
