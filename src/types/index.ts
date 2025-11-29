export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  notes?: string;
  favicon?: string;
  tags: string[];
  folderId?: string;
  dateAdded: number;
  dateModified: number;
  lastVisited?: number;
  visitCount: number;
  isPinned: boolean;
  isDeleted: boolean;
  deletedAt?: number;
  rating?: number; // 1-5 stars
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  dateCreated: number;
  dateModified: number;
  color?: string;
  icon?: string;
  order: number;
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
  dateCreated: number;
  usageCount: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  viewMode: 'list' | 'grid' | 'compact';
  defaultFolder?: string;
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  showFavicons: boolean;
  compactMode: boolean;
  enableSync: boolean;
  cardSize: 'small' | 'medium' | 'large';
  checkBrokenLinks: boolean;
  brokenLinkCheckFrequency: 'never' | 'daily' | 'weekly' | 'monthly';
  trashRetentionDays: number; // default 30
}

export interface SearchFilters {
  query?: string;
  tags?: string[];
  folderId?: string;
  dateFrom?: number;
  dateTo?: number;
  domain?: string;
  showDeleted?: boolean;
  onlyPinned?: boolean;
  onlyDuplicates?: boolean;
  onlyBroken?: boolean;
}

export interface DuplicateGroup {
  type: 'exact' | 'domain' | 'title';
  bookmarks: Bookmark[];
}

export interface BackupData {
  version: string;
  timestamp: number;
  bookmarks: Bookmark[];
  folders: Folder[];
  tags: Tag[];
  settings: AppSettings;
}

export type ViewMode = 'list' | 'grid' | 'compact';
export type Theme = 'light' | 'dark' | 'system';
