import { create } from 'zustand';
import { Bookmark, Folder, Tag, AppSettings, SearchFilters } from '@/types';
import { db } from '@/db/database';
import { generateId, getFaviconUrl } from '@/utils/bookmark-utils';

interface BookmarkStore {
  // State
  bookmarks: Bookmark[];
  folders: Folder[];
  tags: Tag[];
  settings: AppSettings | null;
  selectedBookmarks: Set<string>;
  searchFilters: SearchFilters;
  isLoading: boolean;

  // Actions - Bookmarks
  loadBookmarks: () => Promise<void>;
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'dateAdded' | 'dateModified' | 'visitCount' | 'isPinned' | 'isDeleted'>) => Promise<void>;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => Promise<void>;
  deleteBookmark: (id: string, permanent?: boolean) => Promise<void>;
  restoreBookmark: (id: string) => Promise<void>;
  togglePinBookmark: (id: string) => Promise<void>;

  // Actions - Folders
  loadFolders: () => Promise<void>;
  addFolder: (folder: Omit<Folder, 'id' | 'dateCreated' | 'dateModified'>) => Promise<void>;
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;

  // Actions - Tags
  loadTags: () => Promise<void>;
  addTag: (name: string, color?: string) => Promise<void>;
  updateTag: (id: string, updates: Partial<Tag>) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;

  // Actions - Selection
  toggleSelectBookmark: (id: string) => void;
  clearSelection: () => void;
  selectAll: () => void;

  // Actions - Search & Filter
  setSearchFilters: (filters: SearchFilters) => void;
  clearSearchFilters: () => void;

  // Actions - Settings
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

export const useBookmarkStore = create<BookmarkStore>((set, get) => ({
  // Initial state
  bookmarks: [],
  folders: [],
  tags: [],
  settings: null,
  selectedBookmarks: new Set(),
  searchFilters: {},
  isLoading: false,

  // Bookmark actions
  loadBookmarks: async () => {
    set({ isLoading: true });
    try {
      const bookmarks = await db.bookmarks.toArray();
      set({ bookmarks, isLoading: false });
    } catch (error) {
      console.error('Failed to load bookmarks:', error);
      set({ isLoading: false });
    }
  },

  addBookmark: async (bookmarkData) => {
    const bookmark: Bookmark = {
      ...bookmarkData,
      id: generateId(),
      dateAdded: Date.now(),
      dateModified: Date.now(),
      visitCount: 0,
      isPinned: false,
      isDeleted: false,
      favicon: bookmarkData.favicon || getFaviconUrl(bookmarkData.url),
    };

    await db.bookmarks.add(bookmark);

    // Update tag usage counts
    for (const tagName of bookmark.tags) {
      const existingTag = get().tags.find(t => t.name === tagName);
      if (existingTag) {
        await db.tags.update(existingTag.id, { usageCount: existingTag.usageCount + 1 });
      } else {
        await get().addTag(tagName);
      }
    }

    await get().loadBookmarks();
    await get().loadTags();
  },

  updateBookmark: async (id, updates) => {
    await db.bookmarks.update(id, {
      ...updates,
      dateModified: Date.now(),
    });
    await get().loadBookmarks();
  },

  deleteBookmark: async (id, permanent = false) => {
    if (permanent) {
      await db.bookmarks.delete(id);
    } else {
      await db.bookmarks.update(id, {
        isDeleted: true,
        deletedAt: Date.now(),
        dateModified: Date.now(),
      });
    }
    await get().loadBookmarks();
  },

  restoreBookmark: async (id) => {
    await db.bookmarks.update(id, {
      isDeleted: false,
      deletedAt: undefined,
      dateModified: Date.now(),
    });
    await get().loadBookmarks();
  },

  togglePinBookmark: async (id) => {
    const bookmark = get().bookmarks.find(b => b.id === id);
    if (bookmark) {
      await db.bookmarks.update(id, {
        isPinned: !bookmark.isPinned,
        dateModified: Date.now(),
      });
      await get().loadBookmarks();
    }
  },

  // Folder actions
  loadFolders: async () => {
    const folders = await db.folders.orderBy('order').toArray();
    set({ folders });
  },

  addFolder: async (folderData) => {
    const folder: Folder = {
      ...folderData,
      id: generateId(),
      dateCreated: Date.now(),
      dateModified: Date.now(),
      order: get().folders.length,
    };

    await db.folders.add(folder);
    await get().loadFolders();
  },

  updateFolder: async (id, updates) => {
    await db.folders.update(id, {
      ...updates,
      dateModified: Date.now(),
    });
    await get().loadFolders();
  },

  deleteFolder: async (id) => {
    // Move bookmarks in this folder to no folder
    const bookmarksInFolder = get().bookmarks.filter(b => b.folderId === id);
    for (const bookmark of bookmarksInFolder) {
      await db.bookmarks.update(bookmark.id, { folderId: undefined });
    }

    // Delete child folders recursively
    const childFolders = get().folders.filter(f => f.parentId === id);
    for (const child of childFolders) {
      await get().deleteFolder(child.id);
    }

    await db.folders.delete(id);
    await get().loadFolders();
    await get().loadBookmarks();
  },

  // Tag actions
  loadTags: async () => {
    const tags = await db.tags.orderBy('usageCount').reverse().toArray();
    set({ tags });
  },

  addTag: async (name, color) => {
    const existingTag = get().tags.find(t => t.name.toLowerCase() === name.toLowerCase());
    if (existingTag) return;

    const tag: Tag = {
      id: generateId(),
      name,
      color,
      dateCreated: Date.now(),
      usageCount: 1,
    };

    await db.tags.add(tag);
    await get().loadTags();
  },

  updateTag: async (id, updates) => {
    await db.tags.update(id, updates);
    await get().loadTags();
  },

  deleteTag: async (id) => {
    const tag = get().tags.find(t => t.id === id);
    if (!tag) return;

    // Remove tag from all bookmarks
    const bookmarksWithTag = get().bookmarks.filter(b => b.tags.includes(tag.name));
    for (const bookmark of bookmarksWithTag) {
      await db.bookmarks.update(bookmark.id, {
        tags: bookmark.tags.filter(t => t !== tag.name),
      });
    }

    await db.tags.delete(id);
    await get().loadTags();
    await get().loadBookmarks();
  },

  // Selection actions
  toggleSelectBookmark: (id) => {
    const selected = new Set(get().selectedBookmarks);
    if (selected.has(id)) {
      selected.delete(id);
    } else {
      selected.add(id);
    }
    set({ selectedBookmarks: selected });
  },

  clearSelection: () => {
    set({ selectedBookmarks: new Set() });
  },

  selectAll: () => {
    const allIds = get().bookmarks.filter(b => !b.isDeleted).map(b => b.id);
    set({ selectedBookmarks: new Set(allIds) });
  },

  // Search & Filter actions
  setSearchFilters: (filters) => {
    set({ searchFilters: filters });
  },

  clearSearchFilters: () => {
    set({ searchFilters: {} });
  },

  // Settings actions
  loadSettings: async () => {
    const settings = await db.settings.get('default');
    set({ settings: settings || null });
  },

  updateSettings: async (updates) => {
    await db.settings.update('default', updates);
    await get().loadSettings();
  },
}));
