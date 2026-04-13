import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/export - Export all bookmarks as JSON
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "json";

    // Get all bookmarks for user
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: session.user.id },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
        lists: {
          include: {
            list: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (format === "html") {
      // Export as HTML (Chrome/Firefox compatible)
      const html = generateHtmlExport(bookmarks);
      
      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Disposition": `attachment; filename="zenmark-bookmarks-${new Date().toISOString().split("T")[0]}.html"`,
        },
      });
    }

    // Default: JSON export
    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      bookmarkCount: bookmarks.length,
      bookmarks: bookmarks.map((b) => ({
        id: b.id,
        type: b.type,
        url: b.url,
        title: b.title,
        description: b.description,
        content: b.content,
        note: b.note,
        imageUrl: b.imageUrl,
        favourited: b.favourited,
        archived: b.archived,
        tags: b.tags.map((t) => ({
          id: t.tag.id,
          name: t.tag.name,
          color: t.tag.color,
        })),
        lists: b.lists.map((l) => ({
          id: l.list.id,
          name: l.list.name,
        })),
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      })),
      tags: await prisma.tag.findMany({
        where: { userId: session.user.id },
      }),
      lists: await prisma.list.findMany({
        where: { userId: session.user.id },
      }),
    };

    return NextResponse.json(exportData, {
      headers: {
        "Content-Disposition": `attachment; filename="zenmark-export-${new Date().toISOString().split("T")[0]}.json"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export bookmarks" },
      { status: 500 }
    );
  }
}

/**
 * Generate HTML export compatible with Chrome/Firefox bookmarks
 */
function generateHtmlExport(bookmarks: {
  id: string;
  url: string | null;
  createdAt: Date;
  type: string;
  title: string;
  tags: Array<{ tag: { name: string } }>;
}[]): string {
  const date = new Date().toISOString();
  
  // Group bookmarks by tag for organization
  const byTags = new Map<string, typeof bookmarks>();
  const untagged: typeof bookmarks = [];
  
  for (const bookmark of bookmarks) {
    if (bookmark.tags && bookmark.tags.length > 0) {
      for (const { tag } of bookmark.tags) {
        if (!byTags.has(tag.name)) {
          byTags.set(tag.name, []);
        }
        byTags.get(tag.name)!.push(bookmark);
      }
    } else {
      untagged.push(bookmark);
    }
  }

  const lines: string[] = [
    `<!DOCTYPE NETSCAPE-Bookmark-file-1>`,
    `<!-- This is an automatically generated file.`,
    `     It will be read and overwritten.`,
    `     DO NOT EDIT! -->`,
    `<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">`,
    `<TITLE>ZenMark Bookmarks</TITLE>`,
    `<H1>ZenMark Bookmarks</H1>`,
    `<DL><p>`,
    `  <DT><H3 ADD_DATE="${Math.floor(Date.now() / 1000)}">ZenMark Export (${date})</H3>`,
    `  <DL><p>`,
  ];

  // Export all bookmarks first
  lines.push(`    <DT><H3 ADD_DATE="${Math.floor(Date.now() / 1000)}">All Bookmarks</H3>`);
  lines.push(`    <DL><p>`);
  for (const bookmark of bookmarks) {
    if (bookmark.url && bookmark.type === "link") {
      const addDate = Math.floor(new Date(bookmark.createdAt).getTime() / 1000);
      const title = escapeHtml(bookmark.title);
      const url = escapeHtml(bookmark.url);
      lines.push(`      <DT><A HREF="${url}" ADD_DATE="${addDate}">${title}</A>`);
    }
  }
  lines.push(`    </DL><p>`);

  // Export by tag
  for (const [tagName, tagBookmarks] of byTags) {
    lines.push(`    <DT><H3 ADD_DATE="${Math.floor(Date.now() / 1000)}">${escapeHtml(tagName)}</H3>`);
    lines.push(`    <DL><p>`);
    for (const bookmark of tagBookmarks) {
      if (bookmark.url && bookmark.type === "link") {
        const addDate = Math.floor(new Date(bookmark.createdAt).getTime() / 1000);
        const title = escapeHtml(bookmark.title);
        const url = escapeHtml(bookmark.url);
        lines.push(`      <DT><A HREF="${url}" ADD_DATE="${addDate}">${title}</A>`);
      }
    }
    lines.push(`    </DL><p>`);
  }

  lines.push(`  </DL><p>`);
  lines.push(`</DL><p>`);

  return lines.join("\n");
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const htmlEntities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (char) => htmlEntities[char] || char);
}
