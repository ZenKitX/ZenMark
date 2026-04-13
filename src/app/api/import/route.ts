import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface BookmarkNode {
  href?: string;
  icon?: string;
  text?: string;
  date_added?: string;
  children?: BookmarkNode[];
}

interface ChromeBookmark {
  roots: {
    bookmark_bar?: BookmarkNode;
    other?: BookmarkNode;
    synced?: BookmarkNode;
  };
}

/**
 * Parse Chrome bookmarks HTML format
 */
function parseChromeHtml(html: string): BookmarkNode[] {
  const results: BookmarkNode[] = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  
  // Find all folders and links
  function traverse(node: Element | ChildNode, parentResults: BookmarkNode[]) {
    if (node.nodeName === "A") {
      const anchor = node as HTMLAnchorElement;
      const bookmark: BookmarkNode = {
        href: anchor.href,
        text: anchor.textContent?.trim() || "",
        date_added: anchor.getAttribute("add_date") || undefined,
      };
      // Get icon if present
      const iconImg = anchor.previousElementSibling;
      if (iconImg?.nodeName === "IMG") {
        bookmark.icon = (iconImg as HTMLImageElement).src;
      }
      parentResults.push(bookmark);
    } else if (node.nodeName === "H3") {
      // Folder - traverse children
      const element = node as Element;
      const folderNode = element.nextElementSibling;
      if (folderNode?.nodeName === "DL") {
        traverse(folderNode, parentResults);
      }
    } else if (node.nodeName === "DL") {
      for (const child of Array.from(node.childNodes)) {
        traverse(child, parentResults);
      }
    }
  }
  
  // Start from the roots
  const roots = doc.querySelectorAll("dl > dt");
  for (const root of roots) {
    traverse(root, results);
  }
  
  return results;
}

/**
 * Flatten nested bookmarks
 */
function flattenBookmarks(
  nodes: BookmarkNode[],
  results: { url: string; title: string; favicon?: string; addedAt?: Date }[]
): void {
  for (const node of nodes) {
    if (node.href && node.href.startsWith("http")) {
      results.push({
        url: node.href,
        title: node.text || node.href,
        favicon: node.icon,
        addedAt: node.date_added 
          ? new Date(parseInt(node.date_added) * 1000)
          : undefined,
      });
    }
    if (node.children) {
      flattenBookmarks(node.children, results);
    }
  }
}

/**
 * Parse Chrome HTML bookmark format
 */
function parseChromeBookmarks(html: string): { url: string; title: string; favicon?: string }[] {
  const results: { url: string; title: string; favicon?: string }[] = [];
  
  // Simple regex-based parser for Chrome HTML format
  // Format: <DT><H3>Folder</H3><DL><p><DT><A HREF="..." ADD_DATE="...">ICON="...">Title</A>
  const folderRegex = /<DT><H3[^>]*>([^<]*)<\/H3><DL><p>/gi;
  const linkRegex = /<DT><A HREF="([^"]*)"[^>]*>([^<]*)<\/A>/gi;
  const iconRegex = /ICON="([^"]*)"/i;
  
  let match;
  while ((match = linkRegex.exec(html)) !== null) {
    const url = match[1];
    const title = match[2].trim();
    
    if (url && url.startsWith("http")) {
      // Try to find icon for this link
      const iconMatch = iconRegex.exec(html.substring(match.index - 200, match.index + 100));
      results.push({
        url,
        title: title || url,
        favicon: iconMatch ? iconMatch[1] : undefined,
      });
    }
  }
  
  return results;
}

// POST /api/import - Import bookmarks
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const format = formData.get("format") as string || "chrome";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const content = await file.text();

    if (format === "html" || format === "chrome") {
      // Parse Chrome/HTML bookmarks
      const bookmarks = parseChromeBookmarks(content);
      
      if (bookmarks.length === 0) {
        return NextResponse.json({ 
          error: "No valid bookmarks found in file" 
        }, { status: 400 });
      }

      // Create bookmarks in database
      const created: string[] = [];
      const errors: string[] = [];

      for (const bookmark of bookmarks) {
        try {
          // Check for duplicates
          const existing = await prisma.bookmark.findFirst({
            where: {
              userId: session.user.id,
              url: bookmark.url,
            },
          });

          if (!existing) {
            await prisma.bookmark.create({
              data: {
                type: "link",
                url: bookmark.url,
                title: bookmark.title,
                favicon: bookmark.favicon || null,
                userId: session.user.id,
              },
            });
            created.push(bookmark.url);
          }
        } catch (e) {
          errors.push(`Failed to import: ${bookmark.url}`);
        }
      }

      return NextResponse.json({
        success: true,
        imported: created.length,
        skipped: bookmarks.length - created.length,
        errors: errors.length > 0 ? errors : undefined,
      });
    }

    return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json(
      { error: "Failed to import bookmarks" },
      { status: 500 }
    );
  }
}
