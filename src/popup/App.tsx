import React, { useEffect, useState } from 'react';
import { Plus, Settings, List, Grid3x3, Layout, Trash2, Download, Upload, Folder, Tag } from 'lucide-react';
import { BookmarkList } from '@/components/BookmarkList';
import { SearchBar } from '@/components/SearchBar';
import { AddBookmarkModal } from '@/components/AddBookmarkModal';
import { useBookmarkStore } from '@/store/bookmark-store';
import { initializeDatabase } from '@/db/database';
import { Bookmark } from '@/types';

function App() {
  const {
    loadBookmarks,
    loadFolders,
    loadTags,
    loadSettings,
    settings,
    updateSettings,
    bookmarks,
    folders,
    tags,
  } = useBookmarkStore();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pinned' | 'trash'>('all');

  useEffect(() => {
    const initialize = async () => {
      await initializeDatabase();
      await Promise.all([
        loadBookmarks(),
        loadFolders(),
        loadTags(),
        loadSettings(),
      ]);
    };

    initialize();
  }, []);

  useEffect(() => {
    // Apply theme
    if (settings?.theme === 'dark' ||
        (settings?.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings?.theme]);

  const handleEdit = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingBookmark(null);
  };

  const toggleViewMode = () => {
    const modes: Array<'list' | 'grid' | 'compact'> = ['list', 'grid', 'compact'];
    const currentIndex = modes.indexOf(settings?.viewMode || 'list');
    const nextMode = modes[(currentIndex + 1) % modes.length];
    updateSettings({ viewMode: nextMode });
  };

  const openSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  const stats = {
    total: bookmarks.filter(b => !b.isDeleted).length,
    pinned: bookmarks.filter(b => b.isPinned && !b.isDeleted).length,
    trash: bookmarks.filter(b => b.isDeleted).length,
    folders: folders.length,
    tags: tags.length,
  };

  const viewModeIcon = {
    list: <List className="w-4 h-4" />,
    grid: <Grid3x3 className="w-4 h-4" />,
    compact: <Layout className="w-4 h-4" />,
  }[settings?.viewMode || 'list'];

  return (
    <div className="popup-container flex flex-col h-[600px] bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-4 py-3 bg-white dark:bg-gray-800">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Bookmark Manager
          </h1>
          <div className="flex gap-1">
            <button
              onClick={toggleViewMode}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Toggle view mode"
            >
              {viewModeIcon}
            </button>
            <button
              onClick={openSettings}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        <SearchBar />

        {/* Stats */}
        <div className="flex gap-3 mt-3 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <span className="font-medium">{stats.total}</span>
            <span>bookmarks</span>
          </div>
          <div className="flex items-center gap-1">
            <Folder className="w-3 h-3" />
            <span>{stats.folders}</span>
          </div>
          <div className="flex items-center gap-1">
            <Tag className="w-3 h-3" />
            <span>{stats.tags}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <button
          onClick={() => {
            setActiveTab('all');
            useBookmarkStore.getState().setSearchFilters({ showDeleted: false, onlyPinned: false });
          }}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'all'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          All ({stats.total})
        </button>
        <button
          onClick={() => {
            setActiveTab('pinned');
            useBookmarkStore.getState().setSearchFilters({ showDeleted: false, onlyPinned: true });
          }}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'pinned'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Pinned ({stats.pinned})
        </button>
        <button
          onClick={() => {
            setActiveTab('trash');
            useBookmarkStore.getState().setSearchFilters({ showDeleted: true, onlyPinned: false });
          }}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'trash'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <Trash2 className="w-3 h-3" />
            ({stats.trash})
          </div>
        </button>
      </div>

      {/* Bookmark List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <BookmarkList onEdit={handleEdit} />
      </div>

      {/* Add Button */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="sticky bottom-4 mx-auto mb-4 btn btn-primary shadow-lg flex items-center gap-2 z-10"
      >
        <Plus className="w-4 h-4" />
        Add Bookmark
      </button>

      {/* Add/Edit Modal */}
      <AddBookmarkModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        editingBookmark={editingBookmark}
      />
    </div>
  );
}

export default App;
