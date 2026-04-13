// Reading Rainbow Plugin
// Track reading status with color-coded states
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface ReadingRainbowSettings {
  statuses: {
    unread: { color: string; label: string };
    reading: { color: string; label: string };
    completed: { color: string; label: string };
  };
  autoDetect: boolean;
}

const defaultSettings: ReadingRainbowSettings = {
  statuses: {
    unread: { color: "#ef4444", label: "Unread" },
    reading: { color: "#eab308", label: "Reading" },
    completed: { color: "#22c55e", label: "Completed" },
  },
  autoDetect: true,
};

export const readingRainbowPlugin: ZenMarkPlugin = {
  id: "zenmark-reading-rainbow",
  name: "Reading Rainbow",
  version: "1.0.0",
  description: "Track reading status with color-coded states",

  settings: defaultSettings as unknown as Record<string, unknown>,

  interceptBookmark: (bookmark: PluginBookmark): PluginBookmark => {
    // Add default reading status if not present
    if (!bookmark.archived && !bookmark.favourited) {
      return {
        ...bookmark,
        // readingStatus will be stored in the database
      };
    }
    return bookmark;
  },

  onEnable: async () => {
    console.log("Reading Rainbow plugin enabled");
  },

  onDisable: async () => {
    console.log("Reading Rainbow plugin disabled");
  },
};

// Helper function to get status color
export function getStatusColor(
  status: string | undefined,
  settings: ReadingRainbowSettings = defaultSettings
): string {
  switch (status) {
    case "reading":
      return settings.statuses.reading.color;
    case "completed":
      return settings.statuses.completed.color;
    case "unread":
    default:
      return settings.statuses.unread.color;
  }
}

// Helper function to get status label
export function getStatusLabel(
  status: string | undefined,
  settings: ReadingRainbowSettings = defaultSettings
): string {
  switch (status) {
    case "reading":
      return settings.statuses.reading.label;
    case "completed":
      return settings.statuses.completed.label;
    case "unread":
    default:
      return settings.statuses.unread.label;
  }
}
