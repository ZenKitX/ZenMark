import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/bookmarks - List all bookmarks
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const tag = searchParams.get("tag");
    const list = searchParams.get("list");
    const search = searchParams.get("search");
    const archived = searchParams.get("archived");
    const favourited = searchParams.get("favourited");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {
      userId: session.user.id,
    };

    if (archived !== null) {
      where.archived = archived === "true";
    }

    if (favourited !== null) {
      where.favourited = favourited === "true";
    }

    if (status) {
      where.readingStatus = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { note: { contains: search } },
        { content: { contains: search } },
      ];
    }

    if (tag) {
      where.tags = {
        some: {
          tag: {
            id: tag,
          },
        },
      };
    }

    if (list) {
      where.lists = {
        some: {
          listId: list,
        },
      };
    }

    const [bookmarks, total] = await Promise.all([
      prisma.bookmark.findMany({
        where,
        include: {
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.bookmark.count({ where }),
    ]);

    return NextResponse.json({
      data: bookmarks.map((b) => ({
        ...b,
        tags: b.tags.map((t) => t.tag),
      })),
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookmarks" },
      { status: 500 }
    );
  }
}

// POST /api/bookmarks - Create bookmark
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { type, url, title, description, content, note, tags, imageUrl, favicon } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        type: type || "link",
        url,
        title,
        description,
        content,
        note,
        imageUrl,
        favicon,
        userId: session.user.id,
        tags: tags?.length
          ? {
              create: (tags as string[]).map((tagId: string) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        ...bookmark,
        tags: bookmark.tags.map((t) => t.tag),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating bookmark:", error);
    return NextResponse.json(
      { error: "Failed to create bookmark" },
      { status: 500 }
    );
  }
}
