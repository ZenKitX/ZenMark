// Quick Notes Plugin
// Enhanced note-taking for bookmarks
// MIT License

import type { ZenMarkPlugin, PluginBookmark } from "../index";

export interface QuickNoteSettings {
  autoSave: boolean;
  saveDelay: number; // ms
  maxNoteLength: number;
  enableMarkdown: boolean;
  showTimestamp: boolean;
}

export interface BookmarkNote {
  bookmarkId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[]; // Inline tags in notes
}

const defaultSettings: QuickNoteSettings = {
  autoSave: true,
  saveDelay: 1000,
  maxNoteLength: 10000,
  enableMarkdown: true,
  showTimestamp: true,
};

// Local storage for notes (in production, this would be stored in the database)
const notesCache = new Map<string, BookmarkNote>();

export const quickNotesPlugin: ZenMarkPlugin = {
  id: "zenmark-quick-notes",
  name: "Quick Notes",
  version: "1.0.0",
  description: "Enhanced note-taking with markdown support and inline tags",
  author: "ZenMark",

  settings: defaultSettings as unknown as Record<string, unknown>,

  onBookmarkCreated: async (bookmark: PluginBookmark) => {
    // Initialize empty note
    const note: BookmarkNote = {
      bookmarkId: bookmark.id,
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
    };
    notesCache.set(bookmark.id, note);
  },

  onBookmarkDeleted: async (bookmarkId: string) => {
    notesCache.delete(bookmarkId);
  },

  onEnable: async () => {
    console.log("Quick Notes plugin enabled");
  },

  onDisable: async () => {
    console.log("Quick Notes plugin disabled");
  },
};

/**
 * Get note for a bookmark
 */
export function getNote(bookmarkId: string): BookmarkNote | undefined {
  return notesCache.get(bookmarkId);
}

/**
 * Update note content
 */
export function updateNote(bookmarkId: string, content: string): BookmarkNote {
  const settings = defaultSettings;
  const now = new Date().toISOString();

  // Extract inline tags from content (e.g., #tag or @tag)
  const tagRegex = /(?:^|\s)(#[a-zA-Z0-9_-]+|@[a-zA-Z0-9_-]+)/g;
  const tags: string[] = [];
  let match;
  while ((match = tagRegex.exec(content)) !== null) {
    const tag = match[1].slice(1); // Remove # or @
    if (!tags.includes(tag)) {
      tags.push(tag);
    }
  }

  const note: BookmarkNote = {
    bookmarkId,
    content: content.slice(0, settings.maxNoteLength),
    createdAt: notesCache.get(bookmarkId)?.createdAt || now,
    updatedAt: now,
    tags,
  };

  notesCache.set(bookmarkId, note);
  return note;
}

/**
 * Delete note
 */
export function deleteNote(bookmarkId: string): void {
  notesCache.delete(bookmarkId);
}

/**
 * Get all notes
 */
export function getAllNotes(): BookmarkNote[] {
  return Array.from(notesCache.values());
}

/**
 * Search notes by content
 */
export function searchNotes(query: string): BookmarkNote[] {
  const lowerQuery = query.toLowerCase();
  return Array.from(notesCache.values()).filter((note) =>
    note.content.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get notes with specific tag
 */
export function getNotesByTag(tag: string): BookmarkNote[] {
  return Array.from(notesCache.values()).filter((note) =>
    note.tags.includes(tag)
  );
}

/**
 * Render markdown to HTML (basic implementation)
 */
export function renderMarkdown(content: string): string {
  if (!defaultSettings.enableMarkdown) {
    return escapeHtml(content);
  }

  let html = escapeHtml(content);

  // Bold: **text** or __text__
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");

  // Italic: *text* or _text_
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
  html = html.replace(/_(.+?)_/g, "<em>$1</em>");

  // Code: `code`
  html = html.replace(/`(.+?)`/g, "<code>$1</code>");

  // Headers: # Header
  html = html.replace(/^### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^## (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^# (.+)$/gm, "<h2>$1</h2>");

  // Lists: - item
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>");

  // Line breaks
  html = html.replace(/\n/g, "<br>");

  // Tags (after escaping)
  html = html.replace(
    /#([a-zA-Z0-9_-]+)/g,
    '<span class="note-tag">#$1</span>'
  );

  return html;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
