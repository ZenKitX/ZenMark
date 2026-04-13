// ZenMark Plugin Registry
// MIT License

import type { ZenMarkPlugin } from "./index";

// Import all preset plugins
import { readingRainbowPlugin } from "./presets/reading-rainbow";
import { linkPreviewPlugin } from "./presets/link-preview";
import { autoTaggerPlugin } from "./presets/auto-tagger";
import { smartArchivePlugin } from "./presets/smart-archive";
import { quickNotesPlugin } from "./presets/quick-notes";
import { readingTimePlugin } from "./presets/reading-time";
import { screenshotPlugin } from "./presets/screenshot";
import { recoveryPlugin } from "./presets/recovery";

/**
 * All available plugins
 */
export const presetPlugins: ZenMarkPlugin[] = [
  readingRainbowPlugin,
  linkPreviewPlugin,
  autoTaggerPlugin,
  smartArchivePlugin,
  quickNotesPlugin,
  readingTimePlugin,
  screenshotPlugin,
  recoveryPlugin,
];

/**
 * Get plugin by ID
 */
export function getPluginById(id: string): ZenMarkPlugin | undefined {
  return presetPlugins.find((p) => p.id === id);
}

/**
 * Get all plugin IDs
 */
export function getAllPluginIds(): string[] {
  return presetPlugins.map((p) => p.id);
}

/**
 * Plugin metadata for display
 */
export interface PluginMeta {
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;
  category: "enhancement" | "productivity" | "utility" | "social";
  icon: string;
}

/**
 * Plugin metadata registry
 */
export const pluginMetaRegistry: Record<string, PluginMeta> = {
  "zenmark-reading-rainbow": {
    id: "zenmark-reading-rainbow",
    name: "Reading Rainbow",
    version: "1.0.0",
    description: "Track reading status with color-coded states: unread, reading, completed",
    author: "ZenMark",
    category: "productivity",
    icon: "📚",
  },
  "zenmark-link-preview": {
    id: "zenmark-link-preview",
    name: "Link Preview",
    version: "1.0.0",
    description: "Fetch and display preview information including title, description, and favicon",
    author: "ZenMark",
    category: "enhancement",
    icon: "🔗",
  },
  "zenmark-auto-tagger": {
    id: "zenmark-auto-tagger",
    name: "Auto Tagger",
    version: "1.0.0",
    description: "Automatically suggest tags based on URL and content analysis",
    author: "ZenMark",
    category: "productivity",
    icon: "🏷️",
  },
  "zenmark-smart-archive": {
    id: "zenmark-smart-archive",
    name: "Smart Archive",
    version: "1.0.0",
    description: "Detect and handle expired or moved links automatically",
    author: "ZenMark",
    category: "utility",
    icon: "🗂️",
  },
  "zenmark-quick-notes": {
    id: "zenmark-quick-notes",
    name: "Quick Notes",
    version: "1.0.0",
    description: "Enhanced note-taking with markdown support and inline tags",
    author: "ZenMark",
    category: "productivity",
    icon: "📝",
  },
  "zenmark-reading-time": {
    id: "zenmark-reading-time",
    name: "Reading Time",
    version: "1.0.0",
    description: "Estimate and track reading time for bookmarks",
    author: "ZenMark",
    category: "productivity",
    icon: "⏱️",
  },
  "zenmark-screenshot": {
    id: "zenmark-screenshot",
    name: "Screenshot Capture",
    version: "1.0.0",
    description: "Capture and store screenshots/thumbnails for bookmarks",
    author: "ZenMark",
    category: "enhancement",
    icon: "📸",
  },
  "zenmark-recovery": {
    id: "zenmark-recovery",
    name: "Bookmarks Recovery",
    version: "1.0.0",
    description: "Recover accidentally deleted bookmarks within 30 days",
    author: "ZenMark",
    category: "utility",
    icon: "♻️",
  },
};

/**
 * Get plugin metadata
 */
export function getPluginMeta(id: string): PluginMeta | undefined {
  return pluginMetaRegistry[id];
}

/**
 * Get plugins by category
 */
export function getPluginsByCategory(category: PluginMeta["category"]): PluginMeta[] {
  return Object.values(pluginMetaRegistry).filter((p) => p.category === category);
}

/**
 * Get all categories
 */
export function getAllCategories(): PluginMeta["category"][] {
  return ["enhancement", "productivity", "utility", "social"];
}

// Export individual plugin types for convenience
export type { ZenMarkPlugin } from "./index";
export type { ReadingRainbowSettings } from "./presets/reading-rainbow";
export type { LinkPreviewSettings } from "./presets/link-preview";
export type { AutoTaggerSettings, TagRule } from "./presets/auto-tagger";
export type { SmartArchiveSettings, CheckResult } from "./presets/smart-archive";
export type { QuickNoteSettings, BookmarkNote } from "./presets/quick-notes";
export type { ReadingTimeSettings, ReadingTimeData } from "./presets/reading-time";
export type { ScreenshotSettings, ScreenshotData } from "./presets/screenshot";
export type { RecoverySettings, DeletedBookmark } from "./presets/recovery";
