import React, { useEffect } from 'react';
import { useBookmarkStore } from '@/store/bookmark-store';
import { initializeDatabase } from '@/db/database';
import { Download, Upload, Moon, Sun, Monitor } from 'lucide-react';
import { exportToJSON, exportToHTML } from '@/utils/bookmark-utils';

function OptionsApp() {
  const {
    loadBookmarks,
    loadFolders,
    loadTags,
    loadSettings,
    updateSettings,
    settings,
    bookmarks,
    folders,
    tags,
  } = useBookmarkStore();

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

  const handleExportJSON = () => {
    const data = {
      version: '1.0.0',
      timestamp: Date.now(),
      bookmarks: bookmarks.filter(b => !b.isDeleted),
      folders,
      tags,
      settings,
    };

    const blob = new Blob([exportToJSON(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookmarks-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportHTML = () => {
    const html = exportToHTML(bookmarks.filter(b => !b.isDeleted), folders);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookmarks-${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        // Import logic would go here
        // For now, just log
        console.log('Import data:', data);
        alert('Import functionality coming soon!');
      } catch (error) {
        alert('Failed to import file. Please check the format.');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
  };

  if (!settings) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
          Settings
        </h1>

        <div className="space-y-6">
          {/* Appearance */}
          <section className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Appearance</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Theme</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateSettings({ theme: 'light' })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                      settings.theme === 'light'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    Light
                  </button>
                  <button
                    onClick={() => updateSettings({ theme: 'dark' })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                      settings.theme === 'dark'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    Dark
                  </button>
                  <button
                    onClick={() => updateSettings({ theme: 'system' })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                      settings.theme === 'system'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                    System
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Default View</label>
                <select
                  value={settings.viewMode}
                  onChange={(e) => updateSettings({ viewMode: e.target.value as any })}
                  className="input"
                >
                  <option value="list">List</option>
                  <option value="grid">Grid</option>
                  <option value="compact">Compact</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showFavicons}
                    onChange={(e) => updateSettings({ showFavicons: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Show favicons</span>
                </label>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.compactMode}
                    onChange={(e) => updateSettings({ compactMode: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Compact mode</span>
                </label>
              </div>
            </div>
          </section>

          {/* Backup */}
          <section className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Backup & Export</h2>

            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={settings.autoBackup}
                    onChange={(e) => updateSettings({ autoBackup: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Enable automatic backups</span>
                </label>

                {settings.autoBackup && (
                  <select
                    value={settings.backupFrequency}
                    onChange={(e) => updateSettings({ backupFrequency: e.target.value as any })}
                    className="input"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                )}
              </div>

              <div className="flex gap-3">
                <button onClick={handleExportJSON} className="btn btn-primary flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Export as JSON
                </button>
                <button onClick={handleExportHTML} className="btn btn-secondary flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Export as HTML
                </button>
              </div>

              <div>
                <label className="btn btn-secondary cursor-pointer inline-flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Import Bookmarks
                  <input
                    type="file"
                    accept=".json,.html"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Maintenance */}
          <section className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Maintenance</h2>

            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={settings.checkBrokenLinks}
                    onChange={(e) => updateSettings({ checkBrokenLinks: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Check for broken links</span>
                </label>

                {settings.checkBrokenLinks && (
                  <select
                    value={settings.brokenLinkCheckFrequency}
                    onChange={(e) => updateSettings({ brokenLinkCheckFrequency: e.target.value as any })}
                    className="input"
                  >
                    <option value="never">Never</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Trash retention (days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={settings.trashRetentionDays}
                  onChange={(e) => updateSettings({ trashRetentionDays: parseInt(e.target.value) })}
                  className="input"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Deleted bookmarks will be permanently removed after this many days
                </p>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Statistics</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Bookmarks</p>
                <p className="text-2xl font-bold">{bookmarks.filter(b => !b.isDeleted).length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Folders</p>
                <p className="text-2xl font-bold">{folders.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Tags</p>
                <p className="text-2xl font-bold">{tags.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">In Trash</p>
                <p className="text-2xl font-bold">{bookmarks.filter(b => b.isDeleted).length}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default OptionsApp;
