// Link Preview Plugin
// Fetch and display preview information for URLs
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface LinkPreviewSettings {
  autoFetch: boolean;
  cacheDuration: number; // hours
  showDescription: boolean;
  showFavicon: boolean;
  showThumbnail: boolean;
  thumbnailService: "none" | "microlink" | "screenshotone";
}

const defaultSettings: LinkPreviewSettings = {
  autoFetch: true,
  cacheDuration: 24,
  showDescription: true,
  showFavicon: true,
  showThumbnail: true,
  thumbnailService: "none", // Disable by default to avoid external dependencies
};

interface PreviewData {
  title?: string;
  description?: string;
  favicon?: string;
  image?: string;
  cachedAt?: string;
}

// Cache for preview data
const previewCache = new Map<string, PreviewData>();

export const linkPreviewPlugin: ZenMarkPlugin = {
  id: "zenmark-link-preview",
  name: "Link Preview",
  version: "1.0.0",
  description: "Fetch and display preview information for URLs",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  interceptBookmark: (bookmark: PluginBookmark): PluginBookmark => {
    if (bookmark.type === "link" && bookmark.url) {
      const cached = previewCache.get(bookmark.url);
      if (cached?.cachedAt) {
        const cacheAge = Date.now() - new Date(cached.cachedAt).getTime();
        const maxAge = (defaultSettings.cacheDuration || 24) * 60 * 60 * 1000;
        if (cacheAge < maxAge) {
          return {
            ...bookmark,
            description: bookmark.description || cached.description,
            imageUrl: bookmark.imageUrl || cached.image,
          };
        }
      }
    }
    return bookmark;
  },

  onBookmarkCreated: async (bookmark: PluginBookmark) => {
    if (bookmark.type === "link" && bookmark.url && defaultSettings.autoFetch) {
      await fetchPreviewData(bookmark.url);
    }
  },

  onEnable: async () => {
    console.log("Link Preview plugin enabled");
  },

  onDisable: async () => {
    console.log("Link Preview plugin disabled");
  },
};

/**
 * Fetch preview data for a URL
 */
export async function fetchPreviewData(url: string): Promise<PreviewData | null> {
  // Check cache first
  const cached = previewCache.get(url);
  if (cached?.cachedAt) {
    const cacheAge = Date.now() - new Date(cached.cachedAt).getTime();
    const maxAge = defaultSettings.cacheDuration * 60 * 60 * 1000;
    if (cacheAge < maxAge) {
      return cached;
    }
  }

  try {
    // Fetch HTML and extract metadata
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ZenMark/1.0; +https://zenmark.dev)",
      },
    });

    if (!response.ok) {
      return null;
    }

    const html = await response.text();

    // Extract meta tags
    const title = extractMetaContent(html, "og:title")
      || extractMetaContent(html, "twitter:title")
      || extractTag(html, "<title>(.*?)</title>");

    const description = extractMetaContent(html, "og:description")
      || extractMetaContent(html, "twitter:description")
      || extractMetaContent(html, "description");

    const image = extractMetaContent(html, "og:image")
      || extractMetaContent(html, "twitter:image");

    // Extract favicon
    let favicon = extractMetaContent(html, "icon");
    if (!favicon) {
      const urlObj = new URL(url);
      favicon = `${urlObj.origin}/favicon.ico`;
    }

    const previewData: PreviewData = {
      title: title?.slice(0, 200),
      description: description?.slice(0, 500),
      favicon,
      image: image?.slice(0, 500),
      cachedAt: new Date().toISOString(),
    };

    previewCache.set(url, previewData);
    return previewData;
  } catch (error) {
    console.error("Failed to fetch preview data:", error);
    return null;
  }
}

/**
 * Extract content from meta tags
 */
function extractMetaContent(html: string, property: string): string | undefined {
  // Try property attribute
  const propRegex = new RegExp(
    `<meta[^>]*(?:property|name)=["']${property.replace(":", "\\:")}["'][^>]*content=["']([^"']+)["']`,
    "i"
  );
  let match = html.match(propRegex);
  if (match) return match[1];

  // Try reversed attribute order
  const reversedRegex = new RegExp(
    `<meta[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["']${property.replace(":", "\\:")}["']`,
    "i"
  );
  match = html.match(reversedRegex);
  if (match) return match[1];

  return undefined;
}

/**
 * Extract content from HTML tag
 */
function extractTag(html: string, regex: string): string | undefined {
  const match = html.match(new RegExp(regex, "i"));
  return match ? match[1].trim() : undefined;
}

/**
 * Get cached preview data
 */
export function getCachedPreview(url: string): PreviewData | undefined {
  return previewCache.get(url);
}

/**
 * Clear preview cache
 */
export function clearPreviewCache(): void {
  previewCache.clear();
}
