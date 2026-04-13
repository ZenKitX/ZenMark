// Reading Time Plugin
// Estimate and track reading time for bookmarks
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface ReadingTimeSettings {
  wordsPerMinute: number;
  showInList: boolean;
  showInDetail: boolean;
  includeNotes: boolean;
  includeCodeBlocks: boolean;
}

export interface ReadingTimeData {
  bookmarkId: string;
  estimatedMinutes: number;
  wordCount: number;
  lastCalculated: string;
}

const defaultSettings: ReadingTimeSettings = {
  wordsPerMinute: 200, // Average reading speed
  showInList: true,
  showInDetail: true,
  includeNotes: true,
  includeCodeBlocks: false,
};

// Cache for reading time data
const readingTimeCache = new Map<string, ReadingTimeData>();

export const readingTimePlugin: ZenMarkPlugin = {
  id: "zenmark-reading-time",
  name: "Reading Time",
  version: "1.0.0",
  description: "Estimate and track reading time for bookmarks",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  onBookmarkCreated: async (bookmark: PluginBookmark) => {
    await calculateReadingTime(bookmark);
  },

  onBookmarkUpdated: async (bookmark: PluginBookmark) => {
    await calculateReadingTime(bookmark);
  },

  onEnable: async () => {
    console.log("Reading Time plugin enabled");
  },

  onDisable: async () => {
    console.log("Reading Time plugin disabled");
  },
};

/**
 * Calculate reading time for a bookmark
 */
export async function calculateReadingTime(bookmark: PluginBookmark): Promise<ReadingTimeData> {
  const settings = defaultSettings;
  let wordCount = 0;

  // Count words in description
  if (bookmark.description) {
    wordCount += countWords(bookmark.description);
  }

  // Count words in note
  if (settings.includeNotes && bookmark.note) {
    wordCount += countWords(bookmark.note);
  }

  // Count words in content (for text-type bookmarks)
  if (bookmark.content) {
    wordCount += countWords(bookmark.content);
  }

  // Count words in page content (if available)
  // In a real implementation, this would fetch the page content

  // Calculate reading time
  const estimatedMinutes = Math.max(1, Math.ceil(wordCount / settings.wordsPerMinute));

  const data: ReadingTimeData = {
    bookmarkId: bookmark.id,
    estimatedMinutes,
    wordCount,
    lastCalculated: new Date().toISOString(),
  };

  readingTimeCache.set(bookmark.id, data);
  return data;
}

/**
 * Count words in text
 */
function countWords(text: string): number {
  // Remove HTML tags
  const plainText = text.replace(/<[^>]*>/g, " ");

  // Split by whitespace and filter
  const words = plainText
    .split(/\s+/)
    .filter((word) => word.length > 0 && !isStopWord(word.toLowerCase()));

  return words.length;
}

/**
 * Check if word is a common stop word
 */
function isStopWord(word: string): boolean {
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "was", "are", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "this", "that", "these", "those", "it", "its",
  ]);
  return stopWords.has(word);
}

/**
 * Get cached reading time data
 */
export function getReadingTime(bookmarkId: string): ReadingTimeData | undefined {
  return readingTimeCache.get(bookmarkId);
}

/**
 * Get all cached reading times
 */
export function getAllReadingTimes(): ReadingTimeData[] {
  return Array.from(readingTimeCache.values());
}

/**
 * Format reading time for display
 */
export function formatReadingTime(minutes: number): string {
  if (minutes < 1) {
    return "< 1 min read";
  } else if (minutes === 1) {
    return "1 min read";
  } else if (minutes < 60) {
    return `${minutes} min read`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} hr read`;
    }
    return `${hours} hr ${remainingMinutes} min read`;
  }
}

/**
 * Get reading time with category
 */
export function getReadingTimeCategory(minutes: number): {
  label: string;
  color: string;
} {
  if (minutes <= 2) {
    return { label: "Quick Read", color: "#22c55e" }; // Green
  } else if (minutes <= 5) {
    return { label: "Short Read", color: "#84cc16" }; // Lime
  } else if (minutes <= 10) {
    return { label: "Medium Read", color: "#eab308" }; // Yellow
  } else if (minutes <= 20) {
    return { label: "Long Read", color: "#f97316" }; // Orange
  } else {
    return { label: "Deep Dive", color: "#ef4444" }; // Red
  }
}

/**
 * Update WPM setting
 */
export function updateWordsPerMinute(wpm: number): void {
  defaultSettings.wordsPerMinute = Math.max(100, Math.min(500, wpm));
}
