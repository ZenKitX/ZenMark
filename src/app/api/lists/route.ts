import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { List } from "@prisma/client";

// GET /api/lists - List all lists
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const lists = await prisma.list.findMany({
      where: { userId: session.user.id },
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(
      lists.map((list: List & { _count: { bookmarks: number } }) => ({
        ...list,
        bookmarkCount: list._count.bookmarks,
        _count: undefined,
      }))
    );
  } catch (error) {
    console.error("Error fetching lists:", error);
    return NextResponse.json(
      { error: "Failed to fetch lists" },
      { status: 500 }
    );
  }
}

// POST /api/lists - Create list
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, icon } = body;

    if (!name) {
      return NextResponse.json(
        { error: "List name is required" },
        { status: 400 }
      );
    }

    const list = await prisma.list.create({
      data: {
        name,
        description,
        icon: icon || "bookmark",
        userId: session.user.id,
      },
    });

    return NextResponse.json(list, { status: 201 });
  } catch (error) {
    console.error("Error creating list:", error);
    return NextResponse.json(
      { error: "Failed to create list" },
      { status: 500 }
    );
  }
}
