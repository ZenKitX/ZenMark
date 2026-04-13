// Bookmarks Recovery Plugin
// Recover accidentally deleted bookmarks
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface RecoverySettings {
  retentionDays: number; // Days to keep deleted bookmarks
  maxRecoveries: number; // Maximum items in recovery bin
  autoCleanup: boolean;
}

export interface DeletedBookmark {
  id: string;
  data: {
    type: string;
    url: string | null;
    title: string;
    description: string | null;
    content: string | null;
    imageUrl: string | null;
    favicon: string | null;
    note: string | null;
    archived: boolean;
    favourited: boolean;
    readingStatus: string | null;
    createdAt: string;
    updatedAt: string;
    tags: Array<{ id: string; name: string; color: string }>;
    lists: Array<{ id: string; name: string }>;
  };
  deletedAt: string;
  originalId: string; // Original bookmark ID before deletion
}

const defaultSettings: RecoverySettings = {
  retentionDays: 30,
  maxRecoveries: 100,
  autoCleanup: true,
};

// Recovery bin storage
const recoveryBin = new Map<string, DeletedBookmark>();

export const recoveryPlugin: ZenMarkPlugin = {
  id: "zenmark-recovery",
  name: "Bookmarks Recovery",
  version: "1.0.0",
  description: "Recover accidentally deleted bookmarks",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  onBookmarkDeleted: async (bookmarkId: string) => {
    // This is called before actual deletion
    // The actual recovery data should be stored in onBookmarkUpdated with archived flag
  },

  onEnable: async () => {
    console.log("Bookmarks Recovery plugin enabled");
  },

  onDisable: async () => {
    console.log("Bookmarks Recovery plugin disabled");
  },
};

/**
 * Store bookmark for recovery (before deletion)
 */
export function storeForRecovery(bookmark: PluginBookmark): void {
  const settings = defaultSettings;

  // Generate a new ID for the recovered version
  const recoveryId = `recovery_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const deletedBookmark: DeletedBookmark = {
    id: recoveryId,
    data: {
      type: bookmark.type,
      url: bookmark.url || null,
      title: bookmark.title,
      description: bookmark.description || null,
      content: bookmark.content || null,
      imageUrl: bookmark.imageUrl || null,
      favicon: null,
      note: bookmark.note || null,
      archived: bookmark.archived,
      favourited: bookmark.favourited,
      readingStatus: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: bookmark.tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
      lists: [],
    },
    deletedAt: new Date().toISOString(),
    originalId: bookmark.id,
  };

  // Check limit
  if (recoveryBin.size >= settings.maxRecoveries) {
    // Remove oldest item
    const oldest = Array.from(recoveryBin.values())
      .sort((a, b) => new Date(a.deletedAt).getTime() - new Date(b.deletedAt).getTime())[0];
    if (oldest) {
      recoveryBin.delete(oldest.id);
    }
  }

  recoveryBin.set(recoveryId, deletedBookmark);
}

/**
 * Get all recoverable bookmarks
 */
export function getRecoverableBookmarks(): DeletedBookmark[] {
  const settings = defaultSettings;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - settings.retentionDays);

  return Array.from(recoveryBin.values())
    .filter((item) => new Date(item.deletedAt) > cutoffDate)
    .sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime());
}

/**
 * Recover a bookmark
 */
export function recoverBookmark(recoveryId: string): DeletedBookmark | null {
  const item = recoveryBin.get(recoveryId);
  if (!item) return null;

  recoveryBin.delete(recoveryId);
  return item;
}

/**
 * Permanently delete from recovery bin
 */
export function permanentDelete(recoveryId: string): boolean {
  return recoveryBin.delete(recoveryId);
}

/**
 * Clear entire recovery bin
 */
export function clearRecoveryBin(): void {
  recoveryBin.clear();
}

/**
 * Cleanup expired items
 */
export function cleanupExpired(): number {
  const settings = defaultSettings;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - settings.retentionDays);

  let removed = 0;
  for (const [id, item] of recoveryBin) {
    if (new Date(item.deletedAt) <= cutoffDate) {
      recoveryBin.delete(id);
      removed++;
    }
  }

  return removed;
}

/**
 * Get recovery bin statistics
 */
export function getRecoveryStats(): {
  total: number;
  oldest: string | null;
  newest: string | null;
} {
  const items = Array.from(recoveryBin.values());

  return {
    total: items.length,
    oldest: items.length > 0
      ? items.sort((a, b) => new Date(a.deletedAt).getTime() - new Date(b.deletedAt).getTime())[0].deletedAt
      : null,
    newest: items.length > 0
      ? items.sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime())[0].deletedAt
      : null,
  };
}
