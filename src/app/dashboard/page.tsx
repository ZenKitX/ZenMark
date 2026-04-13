"use client";

import { useState, useEffect, useCallback } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookmarkIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  ArchiveIcon,
  TrashIcon,
  MoreHorizontal,
  TagIcon,
  FolderIcon,
  LogOutIcon,
  LinkIcon,
  FileTextIcon,
  EditIcon,
  SettingsIcon,
  PackageIcon,
} from "lucide-react";
import Link from "next/link";

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Bookmark {
  id: string;
  type: string;
  url: string | null;
  title: string;
  description: string | null;
  note: string | null;
  imageUrl: string | null;
  favourited: boolean;
  archived: boolean;
  createdAt: string;
  tags: Tag[];
}

export default function DashboardPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "favourites" | "archived">("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newBookmark, setNewBookmark] = useState({
    title: "",
    url: "",
    note: "",
    type: "link",
  });

  const fetchBookmarks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filter === "favourites") params.set("favourited", "true");
      if (filter === "archived") params.set("archived", "true");

      const res = await fetch(`/api/bookmarks?${params}`);
      const data = await res.json();
      setBookmarks(data.data || []);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
    }
  }, [search, filter]);

  const fetchTags = useCallback(async () => {
    try {
      const res = await fetch("/api/tags");
      const data = await res.json();
      setTags(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching tags:", error);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchBookmarks(), fetchTags()]);
      setLoading(false);
    };
    init();
  }, [fetchBookmarks, fetchTags]);

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBookmark),
      });

      if (res.ok) {
        setIsAddDialogOpen(false);
        setNewBookmark({ title: "", url: "", note: "", type: "link" });
        fetchBookmarks();
      }
    } catch (error) {
      console.error("Error adding bookmark:", error);
    }
  };

  const handleToggleFavourite = async (bookmark: Bookmark) => {
    try {
      await fetch(`/api/bookmarks/${bookmark.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favourited: !bookmark.favourited }),
      });
      fetchBookmarks();
    } catch (error) {
      console.error("Error toggling favourite:", error);
    }
  };

  const handleArchive = async (bookmark: Bookmark) => {
    try {
      await fetch(`/api/bookmarks/${bookmark.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !bookmark.archived }),
      });
      fetchBookmarks();
    } catch (error) {
      console.error("Error archiving bookmark:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this bookmark?")) return;
    try {
      await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      fetchBookmarks();
    } catch (error) {
      console.error("Error deleting bookmark:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-indigo-600">ZenMark</h1>
              <nav className="hidden md:flex gap-4">
                <Button
                  variant={filter === "all" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  <BookmarkIcon className="w-4 h-4 mr-2" />
                  All
                </Button>
                <Button
                  variant={filter === "favourites" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilter("favourites")}
                >
                  <StarIcon className="w-4 h-4 mr-2" />
                  Favorites
                </Button>
                <Button
                  variant={filter === "archived" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilter("archived")}
                >
                  <ArchiveIcon className="w-4 h-4 mr-2" />
                  Archived
                </Button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <PlusIcon className="w-4 h-4 mr-2" />
                    Add Bookmark
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Bookmark</DialogTitle>
                    <DialogDescription>
                      Save a new link or note to your collection.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddBookmark} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Type</label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={newBookmark.type === "link" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setNewBookmark({ ...newBookmark, type: "link" })}
                        >
                          <LinkIcon className="w-4 h-4 mr-2" />
                          Link
                        </Button>
                        <Button
                          type="button"
                          variant={newBookmark.type === "text" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setNewBookmark({ ...newBookmark, type: "text" })}
                        >
                          <FileTextIcon className="w-4 h-4 mr-2" />
                          Note
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Title</label>
                      <Input
                        value={newBookmark.title}
                        onChange={(e) => setNewBookmark({ ...newBookmark, title: e.target.value })}
                        placeholder="Bookmark title"
                        required
                      />
                    </div>
                    {newBookmark.type === "link" && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">URL</label>
                        <Input
                          type="url"
                          value={newBookmark.url}
                          onChange={(e) => setNewBookmark({ ...newBookmark, url: e.target.value })}
                          placeholder="https://example.com"
                          required={newBookmark.type === "link"}
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Note (optional)</label>
                      <textarea
                        className="w-full min-h-[80px] px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background rounded-md"
                        value={newBookmark.note}
                        onChange={(e) => setNewBookmark({ ...newBookmark, note: e.target.value })}
                        placeholder="Add a note..."
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Add Bookmark
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/plugins">
                      <PackageIcon className="w-4 h-4 mr-2" />
                      Plugins
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">
                      <SettingsIcon className="w-4 h-4 mr-2" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <TagIcon className="w-4 h-4 mr-2" />
                    Manage Tags
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <FolderIcon className="w-4 h-4 mr-2" />
                    Manage Lists
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
                    <LogOutIcon className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search bookmarks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tags Filter */}
        {tags.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                style={{ backgroundColor: tag.color + "20", color: tag.color }}
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Bookmarks Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-12">
            <BookmarkIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookmarks yet</h3>
            <p className="text-gray-500 mb-4">Start saving links and notes to your collection.</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <PlusIcon className="w-4 h-4 mr-2" />
              Add your first bookmark
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookmarks.map((bookmark) => (
              <Card key={bookmark.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">
                        {bookmark.url ? (
                          <a
                            href={bookmark.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-indigo-600"
                          >
                            {bookmark.title}
                          </a>
                        ) : (
                          bookmark.title
                        )}
                      </CardTitle>
                      {bookmark.url && (
                        <CardDescription className="text-xs truncate">
                          {new URL(bookmark.url).hostname}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleToggleFavourite(bookmark)}>
                          <StarIcon className="w-4 h-4 mr-2" />
                          {bookmark.favourited ? "Unfavorite" : "Favorite"}
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <EditIcon className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleArchive(bookmark)}>
                          <ArchiveIcon className="w-4 h-4 mr-2" />
                          {bookmark.archived ? "Unarchive" : "Archive"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(bookmark.id)}
                          className="text-red-600"
                        >
                          <TrashIcon className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {bookmark.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {bookmark.description}
                    </p>
                  )}
                  {bookmark.note && (
                    <p className="text-sm text-gray-500 italic line-clamp-2 mb-3">
                      {bookmark.note}
                    </p>
                  )}
                  {bookmark.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {bookmark.tags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant="secondary"
                          className="text-xs"
                          style={{ backgroundColor: tag.color + "20", color: tag.color }}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
