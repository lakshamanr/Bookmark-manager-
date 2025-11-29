# Setup Guide

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Generate extension icons**
   - Open `scripts/generate-icons.html` in your browser
   - Click "Download All Icons"
   - Save the downloaded PNG files to `public/icons/` directory
   - Files needed: `icon16.png`, `icon48.png`, `icon128.png`

   **Alternative**: You can use any 128x128 icon and resize it to 48x48 and 16x16. Just place them in `public/icons/`.

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

5. **Start using!**
   - Click the extension icon in your toolbar
   - Start adding and organizing your bookmarks

## Development Mode

For active development with hot reload:

```bash
npm run dev
```

This will watch for file changes and rebuild automatically. You'll need to:
1. Load the `dist` folder as an unpacked extension (one time)
2. After each rebuild, click the refresh icon in `chrome://extensions/` for your extension

## Project Structure

```
Bookmark-manager-/
├── public/
│   └── icons/              # Extension icons (you need to add these)
├── scripts/
│   └── generate-icons.html # Tool to generate icons
├── src/
│   ├── background/         # Service worker
│   ├── components/         # UI components
│   ├── db/                # Database layer
│   ├── popup/             # Main popup interface
│   ├── options/           # Settings page
│   ├── store/             # State management
│   ├── styles/            # Global CSS
│   ├── types/             # TypeScript definitions
│   └── utils/             # Helper functions
├── index.html             # Popup HTML
├── options.html           # Options page HTML
├── manifest.json          # Extension manifest
├── package.json           # Dependencies
├── vite.config.ts         # Build config
└── tsconfig.json          # TypeScript config
```

## Troubleshooting

### Icons not showing
Make sure you have created PNG files in `public/icons/`:
- icon16.png
- icon48.png
- icon128.png

### Extension not loading
1. Check that you built the project: `npm run build`
2. Make sure you're loading the `dist` folder, not the root folder
3. Check the Chrome extension errors tab for any issues

### Build errors
1. Delete `node_modules` and `package-lock.json`
2. Run `npm install` again
3. Run `npm run build`

### TypeScript errors
Run type checking: `npm run type-check`

## Next Steps

After setup:
1. Customize the theme in Settings
2. Import your existing bookmarks (JSON or HTML)
3. Create folders and tags for organization
4. Set up keyboard shortcuts in Chrome settings
5. Enable automatic backups in Settings

## Development Tips

- Use `npm run dev` for hot reload during development
- Icons are in `lucide-react` - browse at https://lucide.dev
- State management uses Zustand - simple and lightweight
- Database uses Dexie (IndexedDB wrapper) - check `src/db/database.ts`
- Tailwind CSS is configured - use utility classes

## Contributing

Before submitting a PR:
1. Run `npm run type-check` to ensure no TypeScript errors
2. Test the extension in Chrome
3. Update README.md if adding new features
4. Follow the existing code style

Enjoy better bookmark management! 🚀
