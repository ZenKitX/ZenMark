// Screenshot Capture Plugin
// Capture and store screenshots/thumbnails for bookmarks
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface ScreenshotSettings {
  autoCapture: boolean;
  maxWidth: number;
  maxHeight: number;
  format: "webp" | "png" | "jpeg";
  quality: number; // 0-100 for jpeg/webp
  waitTime: number; // ms to wait before capture
}

export interface ScreenshotData {
  bookmarkId: string;
  screenshotUrl?: string;
  thumbnailUrl?: string;
  capturedAt?: string;
  width?: number;
  height?: number;
}

const defaultSettings: ScreenshotSettings = {
  autoCapture: false, // Disabled by default due to resource requirements
  maxWidth: 1920,
  maxHeight: 1080,
  format: "webp",
  quality: 80,
  waitTime: 1000,
};

// Screenshot data cache
const screenshotCache = new Map<string, ScreenshotData>();

export const screenshotPlugin: ZenMarkPlugin = {
  id: "zenmark-screenshot",
  name: "Screenshot Capture",
  version: "1.0.0",
  description: "Capture and store screenshots/thumbnails for bookmarks",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  onBookmarkCreated: async (bookmark: PluginBookmark) => {
    if (bookmark.type === "link" && bookmark.url && defaultSettings.autoCapture) {
      await captureScreenshot(bookmark.url, bookmark.id);
    }
  },

  onEnable: async () => {
    console.log("Screenshot Capture plugin enabled");
  },

  onDisable: async () => {
    console.log("Screenshot Capture plugin disabled");
  },
};

/**
 * Capture screenshot for a URL
 * Note: In production, this would use a screenshot service API
 */
export async function captureScreenshot(
  url: string,
  bookmarkId: string
): Promise<ScreenshotData> {
  const settings = defaultSettings;

  // In a real implementation, you would call a screenshot API
  // For example: microlink.io, screenshotone.com, or a self-hosted solution

  const data: ScreenshotData = {
    bookmarkId,
    capturedAt: new Date().toISOString(),
  };

  // Placeholder: In production, this would store the actual screenshot
  // For now, we just mark it as "pending"
  data.screenshotUrl = `/api/screenshots/${bookmarkId}`;

  screenshotCache.set(bookmarkId, data);
  return data;
}

/**
 * Get screenshot data
 */
export function getScreenshot(bookmarkId: string): ScreenshotData | undefined {
  return screenshotCache.get(bookmarkId);
}

/**
 * Update screenshot data
 */
export function updateScreenshot(bookmarkId: string, data: Partial<ScreenshotData>): void {
  const existing = screenshotCache.get(bookmarkId) || { bookmarkId };
  screenshotCache.set(bookmarkId, { ...existing, ...data });
}

/**
 * Delete screenshot data
 */
export function deleteScreenshot(bookmarkId: string): void {
  screenshotCache.delete(bookmarkId);
}

/**
 * Get all screenshots
 */
export function getAllScreenshots(): ScreenshotData[] {
  return Array.from(screenshotCache.values());
}

/**
 * Check if screenshot exists
 */
export function hasScreenshot(bookmarkId: string): boolean {
  const data = screenshotCache.get(bookmarkId);
  return !!(data?.screenshotUrl);
}

/**
 * Generate thumbnail URL (placeholder)
 */
export function getThumbnailUrl(screenshotUrl: string, size: "small" | "medium" = "medium"): string {
  // In production, this would return a resized version
  const dimensions = size === "small" ? "200x150" : "400x300";
  return `${screenshotUrl}?thumb=${dimensions}`;
}

/**
 * Format dimensions string
 */
export function formatDimensions(width?: number, height?: number): string {
  if (!width || !height) return "Unknown";
  return `${width}x${height}`;
}
