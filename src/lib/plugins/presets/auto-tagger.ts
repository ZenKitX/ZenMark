// Auto Tagger Plugin
// Automatically suggest tags based on URL and content analysis
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface AutoTaggerSettings {
  enabled: boolean;
  autoApply: boolean; // Automatically apply suggestions
  suggestCount: number; // Number of suggestions to show
  customRules: TagRule[];
}

export interface TagRule {
  pattern: string;
  tags: string[];
  caseSensitive?: boolean;
}

const defaultSettings: AutoTaggerSettings = {
  enabled: true,
  autoApply: false,
  suggestCount: 3,
  customRules: [
    // Development
    { pattern: "github", tags: ["github", "code"], caseSensitive: false },
    { pattern: "stackoverflow", tags: ["stackoverflow", "code"], caseSensitive: false },
    { pattern: "npmjs", tags: ["npm", "code"], caseSensitive: false },
    { pattern: "dev.to", tags: ["dev", "blog"], caseSensitive: false },
    { pattern: "medium.com", tags: ["medium", "blog"], caseSensitive: false },
    { pattern: "youtube.com", tags: ["video", "youtube"], caseSensitive: false },
    { pattern: "twitter.com", tags: ["social", "twitter"], caseSensitive: false },
    { pattern: "x.com", tags: ["social", "twitter"], caseSensitive: false },
    { pattern: "linkedin.com", tags: ["social", "work"], caseSensitive: false },
    { pattern: "reddit.com", tags: ["social", "discussion"], caseSensitive: false },
    { pattern: "docs.", tags: ["documentation", "reference"], caseSensitive: false },
    { pattern: "api", tags: ["api", "development"], caseSensitive: false },
    { pattern: "blog", tags: ["blog", "article"], caseSensitive: false },
    { pattern: "tutorial", tags: ["tutorial", "learning"], caseSensitive: false },
    { pattern: "news", tags: ["news", "article"], caseSensitive: false },
    { pattern: "shop", tags: ["shopping", "ecommerce"], caseSensitive: false },
    { pattern: "wiki", tags: ["wiki", "reference"], caseSensitive: false },
  ],
};

export const autoTaggerPlugin: ZenMarkPlugin = {
  id: "zenmark-auto-tagger",
  name: "Auto Tagger",
  version: "1.0.0",
  description: "Automatically suggest tags based on URL and content analysis",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  interceptBookmark: (bookmark: PluginBookmark): PluginBookmark => {
    // Just pass through, suggestions are provided separately
    return bookmark;
  },

  onBookmarkCreated: async (bookmark: PluginBookmark) => {
    console.log("Auto Tagger: Analyzing bookmark", bookmark.title);
  },

  onEnable: async () => {
    console.log("Auto Tagger plugin enabled");
  },

  onDisable: async () => {
    console.log("Auto Tagger plugin disabled");
  },
};

/**
 * Analyze a bookmark and suggest tags
 */
export function suggestTags(bookmark: PluginBookmark): string[] {
  const settings = autoTaggerPlugin.settings as unknown as unknown as AutoTaggerSettings;
  const suggestions = new Set<string>();

  const textToAnalyze = [
    bookmark.url || "",
    bookmark.title,
    bookmark.description || "",
    bookmark.content || "",
  ].join(" ").toLowerCase();

  // Apply custom rules
  for (const rule of settings.customRules) {
    const pattern = rule.caseSensitive ? rule.pattern : rule.pattern.toLowerCase();
    const text = rule.caseSensitive ? textToAnalyze : textToAnalyze;

    if (text.includes(pattern)) {
      rule.tags.forEach((tag) => suggestions.add(tag));
      if (suggestions.size >= settings.suggestCount) break;
    }
  }

  // Extract domain as tag
  if (bookmark.url) {
    try {
      const url = new URL(bookmark.url);
      const domain = url.hostname.replace("www.", "");
      suggestions.add(domain);
    } catch {
      // Invalid URL
    }
  }

  // Return top suggestions
  return Array.from(suggestions).slice(0, settings.suggestCount);
}

/**
 * Analyze text and extract keywords as tags
 */
export function extractKeywordTags(text: string, maxTags = 3): string[] {
  // Common stop words to ignore
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "was", "are", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "must", "can", "this", "that", "these",
    "those", "i", "you", "he", "she", "it", "we", "they", "what", "which",
    "who", "when", "where", "why", "how", "all", "each", "every", "both",
    "few", "more", "most", "other", "some", "such", "no", "nor", "not",
    "only", "own", "same", "so", "than", "too", "very",
  ]);

  // Extract words
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word));

  // Count word frequency
  const frequency = new Map<string, number>();
  for (const word of words) {
    frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  // Sort by frequency and return top words
  return Array.from(frequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxTags)
    .map(([word]) => word);
}

/**
 * Add custom tag rule
 */
export function addCustomRule(rule: TagRule): void {
  const settings = autoTaggerPlugin.settings as unknown as AutoTaggerSettings;
  settings.customRules.push(rule);
}

/**
 * Remove custom tag rule
 */
export function removeCustomRule(pattern: string): void {
  const settings = autoTaggerPlugin.settings as unknown as AutoTaggerSettings;
  settings.customRules = settings.customRules.filter(
    (r) => r.pattern !== pattern
  );
}
