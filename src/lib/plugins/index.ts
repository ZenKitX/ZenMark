// ZenMark Plugin System
// MIT License

/**
 * Core Plugin Interface
 */
export interface ZenMarkPlugin {
  // Plugin identification
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;

  // Settings (optional custom settings for the plugin)
  settings?: Record<string, unknown>;

  // Lifecycle hooks
  onInstall?: () => Promise<void>;
  onUninstall?: () => Promise<void>;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;

  // Features
  renderWidget?: (container: HTMLElement) => void;
  registerRoutes?: () => PluginRoute[];
  interceptBookmark?: (bookmark: PluginBookmark) => PluginBookmark;
  onBookmarkCreated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkUpdated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkDeleted?: (bookmarkId: string) => Promise<void>;
}

export interface PluginBookmark {
  id: string;
  type: "link" | "text";
  url?: string;
  title: string;
  description?: string;
  content?: string;
  note?: string;
  imageUrl?: string;
  favourited: boolean;
  archived: boolean;
  tags: PluginTag[];
}

export interface PluginTag {
  id: string;
  name: string;
  color: string;
}

export interface PluginRoute {
  path: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  handler: (request: Request) => Promise<Response>;
}

export interface PluginConfig {
  pluginId: string;
  enabled: boolean;
  settings?: Record<string, unknown>;
}

/**
 * Plugin Registry - Manages all installed plugins
 */
class PluginRegistry {
  private plugins: Map<string, ZenMarkPlugin> = new Map();
  private enabledPlugins: Set<string> = new Set();

  /**
   * Register a plugin
   */
  register(plugin: ZenMarkPlugin): void {
    if (this.plugins.has(plugin.id)) {
      console.warn(`Plugin ${plugin.id} is already registered`);
      return;
    }
    this.plugins.set(plugin.id, plugin);
    console.log(`Plugin ${plugin.id} registered`);
  }

  /**
   * Unregister a plugin
   */
  unregister(pluginId: string): void {
    if (this.enabledPlugins.has(pluginId)) {
      this.disable(pluginId);
    }
    this.plugins.delete(pluginId);
    console.log(`Plugin ${pluginId} unregistered`);
  }

  /**
   * Enable a plugin
   */
  async enable(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) {
      throw new Error(`Plugin ${pluginId} not found`);
    }

    if (this.enabledPlugins.has(pluginId)) {
      return;
    }

    if (plugin.onEnable) {
      await plugin.onEnable();
    }

    this.enabledPlugins.add(pluginId);
    console.log(`Plugin ${pluginId} enabled`);
  }

  /**
   * Disable a plugin
   */
  async disable(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) {
      return;
    }

    if (!this.enabledPlugins.has(pluginId)) {
      return;
    }

    if (plugin.onDisable) {
      await plugin.onDisable();
    }

    this.enabledPlugins.delete(pluginId);
    console.log(`Plugin ${pluginId} disabled`);
  }

  /**
   * Get a plugin by ID
   */
  get(pluginId: string): ZenMarkPlugin | undefined {
    return this.plugins.get(pluginId);
  }

  /**
   * Get all registered plugins
   */
  getAll(): ZenMarkPlugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * Get all enabled plugins
   */
  getEnabled(): ZenMarkPlugin[] {
    return this.getAll().filter((p) => this.enabledPlugins.has(p.id));
  }

  /**
   * Check if a plugin is enabled
   */
  isEnabled(pluginId: string): boolean {
    return this.enabledPlugins.has(pluginId);
  }

  /**
   * Intercept bookmark creation
   */
  async interceptBookmarkCreation(
    bookmark: PluginBookmark
  ): Promise<PluginBookmark> {
    let result = bookmark;
    for (const plugin of this.getEnabled()) {
      if (plugin.interceptBookmark) {
        result = plugin.interceptBookmark(result);
      }
    }
    return result;
  }

  /**
   * Notify plugins of bookmark creation
   */
  async notifyBookmarkCreated(bookmark: PluginBookmark): Promise<void> {
    const promises = this.getEnabled()
      .filter((p) => p.onBookmarkCreated)
      .map((p) => p.onBookmarkCreated!(bookmark));
    await Promise.allSettled(promises);
  }

  /**
   * Notify plugins of bookmark update
   */
  async notifyBookmarkUpdated(bookmark: PluginBookmark): Promise<void> {
    const promises = this.getEnabled()
      .filter((p) => p.onBookmarkUpdated)
      .map((p) => p.onBookmarkUpdated!(bookmark));
    await Promise.allSettled(promises);
  }

  /**
   * Notify plugins of bookmark deletion
   */
  async notifyBookmarkDeleted(bookmarkId: string): Promise<void> {
    const promises = this.getEnabled()
      .filter((p) => p.onBookmarkDeleted)
      .map((p) => p.onBookmarkDeleted!(bookmarkId));
    await Promise.allSettled(promises);
  }
}

// Singleton instance
export const pluginRegistry = new PluginRegistry();
