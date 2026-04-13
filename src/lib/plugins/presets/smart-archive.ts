// Smart Archive Plugin
// Automatically detect and handle expired or moved links
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface SmartArchiveSettings {
  autoCheck: boolean;
  checkIntervalDays: number;
  autoArchive: boolean; // Auto-archive 404/moved links
  notifyOnError: boolean;
  timeout: number; // Request timeout in ms
}

export interface CheckResult {
  url: string;
  status: "ok" | "moved" | "not_found" | "error";
  statusCode?: number;
  newUrl?: string;
  checkedAt: string;
}

const defaultSettings: SmartArchiveSettings = {
  autoCheck: false,
  checkIntervalDays: 7,
  autoArchive: false,
  notifyOnError: true,
  timeout: 10000,
};

interface ArchiveStatus {
  lastChecked?: string;
  checkCount: number;
  result?: CheckResult;
}

const archiveStatus = new Map<string, ArchiveStatus>();

export const smartArchivePlugin: ZenMarkPlugin = {
  id: "zenmark-smart-archive",
  name: "Smart Archive",
  version: "1.0.0",
  description: "Automatically detect and handle expired or moved links",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  onEnable: async () => {
    console.log("Smart Archive plugin enabled");
  },

  onDisable: async () => {
    console.log("Smart Archive plugin disabled");
  },
};

/**
 * Check a URL's status
 */
export async function checkUrlStatus(url: string): Promise<CheckResult> {
  const settings = defaultSettings;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), settings.timeout);

    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ZenMark/1.0)",
      },
    });

    clearTimeout(timeoutId);

    const result: CheckResult = {
      url,
      status: "ok",
      statusCode: response.status,
      checkedAt: new Date().toISOString(),
    };

    // Handle redirects
    if (response.redirected && response.url !== url) {
      result.status = "moved";
      result.newUrl = response.url;
    }

    // Handle common error status codes
    if (response.status === 404) {
      result.status = "not_found";
    } else if (response.status >= 500) {
      result.status = "error";
    }

    // Update cache
    const status: ArchiveStatus = {
      lastChecked: result.checkedAt,
      checkCount: 1,
      result,
    };
    archiveStatus.set(url, status);

    return result;
  } catch (error) {
    const result: CheckResult = {
      url,
      status: "error",
      statusCode: 0,
      checkedAt: new Date().toISOString(),
    };

    archiveStatus.set(url, {
      lastChecked: result.checkedAt,
      checkCount: 1,
      result,
    });

    return result;
  }
}

/**
 * Get cached status for a URL
 */
export function getCachedStatus(url: string): ArchiveStatus | undefined {
  return archiveStatus.get(url);
}

/**
 * Check if a URL needs rechecking
 */
export function needsRecheck(url: string): boolean {
  const settings = defaultSettings;
  const status = archiveStatus.get(url);

  if (!status?.lastChecked) {
    return true;
  }

  const lastChecked = new Date(status.lastChecked).getTime();
  const intervalMs = settings.checkIntervalDays * 24 * 60 * 60 * 1000;

  return Date.now() - lastChecked > intervalMs;
}

/**
 * Batch check multiple URLs
 */
export async function batchCheckUrls(
  urls: string[],
  onProgress?: (current: number, total: number) => void
): Promise<CheckResult[]> {
  const results: CheckResult[] = [];

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    if (url) {
      results.push(await checkUrlStatus(url));
    }
    onProgress?.(i + 1, urls.length);

    // Small delay to avoid rate limiting
    if (i < urls.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}

/**
 * Get status summary statistics
 */
export function getStatusSummary(): {
  total: number;
  ok: number;
  moved: number;
  notFound: number;
  error: number;
} {
  let total = 0;
  let ok = 0;
  let moved = 0;
  let notFound = 0;
  let error = 0;

  for (const status of archiveStatus.values()) {
    if (status.result) {
      total++;
      switch (status.result.status) {
        case "ok":
          ok++;
          break;
        case "moved":
          moved++;
          break;
        case "not_found":
          notFound++;
          break;
        case "error":
          error++;
          break;
      }
    }
  }

  return { total, ok, moved, notFound, error };
}
