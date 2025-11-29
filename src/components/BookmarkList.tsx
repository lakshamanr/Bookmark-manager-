import React, { useMemo } from 'react';
import { Bookmark } from '@/types';
import { BookmarkCard } from './BookmarkCard';
import { useBookmarkStore } from '@/store/bookmark-store';
import { searchBookmarks } from '@/utils/bookmark-utils';
import { Inbox } from 'lucide-react';

interface BookmarkListProps {
  onEdit: (bookmark: Bookmark) => void;
}

export const BookmarkList: React.FC<BookmarkListProps> = ({ onEdit }) => {
  const { bookmarks, searchFilters, settings } = useBookmarkStore();

  const filteredBookmarks = useMemo(() => {
    let filtered = bookmarks.filter(b => {
      if (searchFilters.showDeleted) {
        return b.isDeleted;
      }
      return !b.isDeleted;
    });

    // Apply search query
    if (searchFilters.query) {
      filtered = searchBookmarks(filtered, searchFilters.query);
    }

    // Apply folder filter
    if (searchFilters.folderId) {
      filtered = filtered.filter(b => b.folderId === searchFilters.folderId);
    }

    // Apply tag filter
    if (searchFilters.tags && searchFilters.tags.length > 0) {
      filtered = filtered.filter(b =>
        searchFilters.tags!.some(tag => b.tags.includes(tag))
      );
    }

    // Apply pinned filter
    if (searchFilters.onlyPinned) {
      filtered = filtered.filter(b => b.isPinned);
    }

    // Sort: pinned first, then by date
    return filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.dateAdded - a.dateAdded;
    });
  }, [bookmarks, searchFilters]);

  const viewMode = settings?.viewMode || 'list';

  if (filteredBookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <Inbox className="w-12 h-12 mb-3" />
        <p className="text-sm">No bookmarks found</p>
        {searchFilters.query && (
          <p className="text-xs mt-1">Try adjusting your search</p>
        )}
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
        {filteredBookmarks.map(bookmark => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            viewMode={viewMode}
            onEdit={onEdit}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      {filteredBookmarks.map(bookmark => (
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          viewMode={viewMode}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
};
