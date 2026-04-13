# ZenMark Plugins

ZenMark features a powerful plugin system that allows you to extend functionality with creative features.

## Available Plugins

### Productivity Plugins

#### Reading Rainbow
Track reading status with color-coded states: unread (red), reading (yellow), completed (green).

**Features:**
- Visual reading status indicators
- Filter bookmarks by reading status
- Customizable status labels and colors

#### Auto Tagger
Automatically suggest tags based on URL and content analysis.

**Features:**
- Pattern-based tag rules
- Domain extraction as tags
- Customizable suggestion count
- Extensible rule system

#### Quick Notes
Enhanced note-taking with markdown support and inline tags.

**Features:**
- Markdown rendering
- Inline tag extraction (#tag or @tag)
- Auto-save functionality
- Searchable notes

#### Reading Time
Estimate and track reading time for bookmarks.

**Features:**
- Word count estimation
- Reading time calculation based on WPM
- Reading difficulty categorization
- Configurable reading speed

### Enhancement Plugins

#### Link Preview
Fetch and display preview information for URLs.

**Features:**
- Title and description extraction
- Favicon detection
- Cached preview data
- Open Graph meta tag support

#### Screenshot Capture
Capture and store screenshots/thumbnails for bookmarks.

**Features:**
- Thumbnail generation
- Multiple format support (WebP, PNG, JPEG)
- Quality control
- Lazy loading for performance

### Utility Plugins

#### Smart Archive
Detect and handle expired or moved links automatically.

**Features:**
- HTTP status checking
- Redirect detection
- Batch URL validation
- Auto-archive 404 links

#### Bookmarks Recovery
Recover accidentally deleted bookmarks within 30 days.

**Features:**
- Soft delete with recovery bin
- Automatic cleanup
- Batch recovery
- Retention period configuration

## Managing Plugins

### Enable/Disable Plugins

1. Go to **Plugins** page from the dashboard menu
2. Toggle the switch for each plugin to enable/disable
3. Changes are saved automatically

### Plugin Settings

Each plugin has customizable settings. Click on a plugin card to:
- View detailed information
- Configure plugin options
- Enable or disable the plugin

## Architecture

### Plugin Interface

```typescript
interface ZenMarkPlugin {
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;
  settings?: Record<string, unknown>;

  // Lifecycle hooks
  onInstall?: () => Promise<void>;
  onUninstall?: () => Promise<void>;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;

  // Feature hooks
  renderWidget?: (container: HTMLElement) => void;
  registerRoutes?: () => PluginRoute[];
  interceptBookmark?: (bookmark: PluginBookmark) => PluginBookmark;
  onBookmarkCreated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkUpdated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkDeleted?: (bookmarkId: string) => Promise<void>;
}
```

### Creating Custom Plugins

1. Create a new file in `src/lib/plugins/presets/`
2. Implement the `ZenMarkPlugin` interface
3. Export the plugin
4. Register in `registry.ts`
5. Enable in the Plugins page

## Storage

Plugin settings are stored in:
- `localStorage` for client-side settings
- Database for persistent user data

## Security

- Plugins run in a sandboxed environment
- Limited access to browser APIs
- No direct database access without API routes
