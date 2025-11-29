import { Bookmark, Folder, Tag } from '@/types';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return '';
  }
}

export function getFaviconUrl(url: string): string {
  const domain = extractDomain(url);
  return domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : '';
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function findDuplicates(bookmarks: Bookmark[]): Map<string, Bookmark[]> {
  const duplicates = new Map<string, Bookmark[]>();

  // Group by URL
  const urlGroups = new Map<string, Bookmark[]>();
  bookmarks.forEach(bookmark => {
    if (!bookmark.isDeleted) {
      const existing = urlGroups.get(bookmark.url) || [];
      existing.push(bookmark);
      urlGroups.set(bookmark.url, existing);
    }
  });

  // Filter groups with more than one bookmark
  urlGroups.forEach((group, url) => {
    if (group.length > 1) {
      duplicates.set(url, group);
    }
  });

  return duplicates;
}

export function searchBookmarks(
  bookmarks: Bookmark[],
  query: string
): Bookmark[] {
  if (!query.trim()) return bookmarks;

  const lowerQuery = query.toLowerCase();
  return bookmarks.filter(bookmark => {
    return (
      bookmark.title.toLowerCase().includes(lowerQuery) ||
      bookmark.url.toLowerCase().includes(lowerQuery) ||
      bookmark.description?.toLowerCase().includes(lowerQuery) ||
      bookmark.notes?.toLowerCase().includes(lowerQuery) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  });
}

export function buildFolderTree(folders: Folder[]): Folder[] {
  const folderMap = new Map<string, Folder & { children?: Folder[] }>();
  const rootFolders: Folder[] = [];

  // Create map of all folders
  folders.forEach(folder => {
    folderMap.set(folder.id, { ...folder, children: [] });
  });

  // Build tree structure
  folders.forEach(folder => {
    const folderNode = folderMap.get(folder.id);
    if (!folderNode) return;

    if (folder.parentId) {
      const parent = folderMap.get(folder.parentId);
      if (parent && parent.children) {
        parent.children.push(folderNode);
      }
    } else {
      rootFolders.push(folderNode);
    }
  });

  return rootFolders;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

export async function checkUrlStatus(url: string): Promise<'valid' | 'broken' | 'redirected'> {
  try {
    const response = await fetch(url, { method: 'HEAD', mode: 'no-cors' });
    if (response.status >= 200 && response.status < 300) return 'valid';
    if (response.status >= 300 && response.status < 400) return 'redirected';
    return 'broken';
  } catch {
    return 'broken';
  }
}

export function exportToJSON(data: any): string {
  return JSON.stringify(data, null, 2);
}

export function exportToHTML(bookmarks: Bookmark[], folders: Folder[]): string {
  const folderMap = new Map(folders.map(f => [f.id, f]));

  let html = '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n';
  html += '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n';
  html += '<TITLE>Bookmarks</TITLE>\n';
  html += '<H1>Bookmarks</H1>\n';
  html += '<DL><p>\n';

  bookmarks.forEach(bookmark => {
    if (!bookmark.isDeleted) {
      html += `    <DT><A HREF="${bookmark.url}" ADD_DATE="${Math.floor(bookmark.dateAdded / 1000)}"`;
      if (bookmark.tags.length > 0) {
        html += ` TAGS="${bookmark.tags.join(',')}"`;
      }
      html += `>${bookmark.title}</A>\n`;
    }
  });

  html += '</DL><p>\n';
  return html;
}
