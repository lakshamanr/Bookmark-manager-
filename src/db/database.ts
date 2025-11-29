import Dexie, { Table } from 'dexie';
import { Bookmark, Folder, Tag, AppSettings } from '@/types';

export class BookmarkDatabase extends Dexie {
  bookmarks!: Table<Bookmark>;
  folders!: Table<Folder>;
  tags!: Table<Tag>;
  settings!: Table<AppSettings & { id: string }>;

  constructor() {
    super('BookmarkManagerDB');

    this.version(1).stores({
      bookmarks: 'id, title, url, folderId, isPinned, isDeleted, dateAdded, *tags',
      folders: 'id, name, parentId, order',
      tags: 'id, name, usageCount',
      settings: 'id',
    });
  }
}

export const db = new BookmarkDatabase();

// Initialize default settings
export async function initializeDatabase() {
  const existingSettings = await db.settings.get('default');

  if (!existingSettings) {
    await db.settings.add({
      id: 'default',
      theme: 'system',
      viewMode: 'list',
      autoBackup: true,
      backupFrequency: 'weekly',
      showFavicons: true,
      compactMode: false,
      enableSync: false,
      cardSize: 'medium',
      checkBrokenLinks: true,
      brokenLinkCheckFrequency: 'weekly',
      trashRetentionDays: 30,
    });
  }
}
