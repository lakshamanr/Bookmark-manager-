# 📚 Bookmark Manager Pro

A powerful browser extension for advanced bookmark management with tags, folders, search, and sync capabilities.

## ✨ Features

### Core Features
- ✅ **Advanced Organization**: Folders, tags, and hierarchical structure
- ✅ **Powerful Search**: Full-text search across titles, URLs, descriptions, and tags
- ✅ **Multiple Views**: List, Grid, and Compact view modes
- ✅ **Quick Actions**: Pin bookmarks, bulk operations, keyboard shortcuts
- ✅ **Smart Filtering**: Filter by folders, tags, dates, domains, and more

### Data Management
- ✅ **Import/Export**: JSON and HTML bookmark formats
- ✅ **Backup**: Automatic scheduled backups
- ✅ **Trash**: Soft delete with configurable retention period
- ✅ **Duplicate Detection**: Find and manage duplicate bookmarks

### Customization
- ✅ **Themes**: Light, Dark, and System theme support
- ✅ **Layouts**: Customizable view modes and card sizes
- ✅ **Settings**: Extensive customization options

### Coming Soon
- 🔄 Cloud Sync across devices
- 🔍 Broken link detection
- 🤖 AI-powered auto-categorization
- 📝 Web clipping
- 🌐 Cross-browser support (Firefox, Edge)

## 🚀 Installation

### For Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Bookmark-manager-
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist` folder

### For Development with Hot Reload

```bash
npm run dev
```

Then load the extension from the `dist` folder as above. The extension will rebuild automatically when you make changes.

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: Dexie.js (IndexedDB wrapper)
- **Icons**: Lucide React

## 📂 Project Structure

```
Bookmark-manager-/
├── src/
│   ├── background/         # Background service worker
│   ├── components/         # React components
│   ├── db/                # Database schema and utilities
│   ├── popup/             # Popup UI
│   ├── options/           # Settings page
│   ├── store/             # State management
│   ├── styles/            # Global styles
│   ├── types/             # TypeScript types
│   └── utils/             # Utility functions
├── public/
│   └── icons/             # Extension icons
├── manifest.json          # Extension manifest
└── vite.config.ts         # Build configuration
```

## 🎨 Usage

### Adding Bookmarks
1. Click the extension icon in your browser toolbar
2. Click "Add Bookmark" button
3. Fill in the details (title, URL, tags, folder, notes)
4. Click "Add Bookmark"

**Quick Add**: Press `Ctrl+Shift+D` (or `Cmd+Shift+D` on Mac) to quickly add the current page

### Organizing Bookmarks
- **Folders**: Create nested folder structures in Settings
- **Tags**: Add multiple tags to each bookmark for flexible organization
- **Pin**: Pin important bookmarks to keep them at the top

### Searching
- Use the search bar to find bookmarks by title, URL, description, or tags
- Filter by folders, tags, or dates
- View only pinned bookmarks

### Bulk Operations
- Select multiple bookmarks (Ctrl/Cmd + Click)
- Move to folder, add/remove tags, or delete in bulk

### Import/Export
- Export your bookmarks as JSON or HTML
- Import from standard bookmark HTML files
- Enable automatic backups in Settings

## ⌨️ Keyboard Shortcuts

- `Ctrl+Shift+B` (or `Cmd+Shift+B`): Open bookmark manager
- `Ctrl+Shift+D` (or `Cmd+Shift+D`): Quick add current page

*More shortcuts can be configured in `chrome://extensions/shortcuts`*

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run type-check` - Run TypeScript type checking

### Adding New Features

1. Create types in `src/types/index.ts`
2. Add state management in `src/store/bookmark-store.ts`
3. Create components in `src/components/`
4. Update UI in `src/popup/App.tsx` or `src/options/App.tsx`

## 📝 Requirements Implemented

This extension implements the comprehensive requirements specified in the requirements document:

- ✅ Complete CRUD operations for bookmarks
- ✅ Folders & tags with nested structures
- ✅ Advanced search and filtering
- ✅ Multiple view modes (List, Grid, Compact)
- ✅ Import/Export (JSON & HTML)
- ✅ Soft delete with trash management
- ✅ Theme support (Light/Dark/System)
- ✅ Keyboard shortcuts
- ✅ Settings and customization
- ✅ Local storage with IndexedDB
- 🔄 Cloud sync (planned)
- 🔄 Broken link detection (planned)
- 🔄 Duplicate finder (partially implemented)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🐛 Issues & Support

If you encounter any issues or have questions:
- Check existing issues on GitHub
- Create a new issue with detailed information
- Include steps to reproduce, expected behavior, and screenshots if applicable

## 🗺️ Roadmap

### v1.1
- [ ] Cloud sync integration
- [ ] Broken link checker
- [ ] Complete duplicate detection UI
- [ ] Smart folders (auto-categorization rules)

### v1.2
- [ ] Firefox support
- [ ] Edge support
- [ ] Advanced import options
- [ ] Bookmark collections (shareable)

### v2.0
- [ ] AI-powered features
- [ ] Web clipping
- [ ] Collaborative bookmarks
- [ ] Mobile companion app

---

Made with ❤️ for better bookmark management
