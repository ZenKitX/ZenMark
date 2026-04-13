"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  DownloadIcon, 
  UploadIcon, 
  FileJsonIcon, 
  GlobeIcon,
  LogOutIcon,
  TrashIcon
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const router = useRouter();

  const handleExport = async (format: "json" | "html") => {
    try {
      const response = await fetch(`/api/export?format=${format}`);
      if (!response.ok) throw new Error("Export failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = response.headers.get("Content-Disposition")?.split('filename="')[1]?.replace('"', '') || `zenmark-export.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    
    setImporting(true);
    setImportResult(null);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("format", "chrome");
      
      const response = await fetch("/api/import", {
        method: "POST",
        body: formData,
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setImportResult({
          success: true,
          message: `Successfully imported ${data.imported} bookmarks. ${data.skipped} duplicates skipped.`,
        });
        setFile(null);
        router.refresh();
      } else {
        setImportResult({
          success: false,
          message: data.error || "Import failed",
        });
      }
    } catch (error) {
      setImportResult({
        success: false,
        message: "Import failed. Please check the file format.",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-xl font-bold text-indigo-600">
                ZenMark
              </Link>
              <span className="text-gray-400">/</span>
              <span className="font-medium">Settings</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          
          {/* Export Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DownloadIcon className="w-5 h-5" />
                Export Bookmarks
              </CardTitle>
              <CardDescription>
                Download all your bookmarks in various formats
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => handleExport("json")}
                  className="flex-1"
                >
                  <FileJsonIcon className="w-4 h-4 mr-2" />
                  Export as JSON
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleExport("html")}
                  className="flex-1"
                >
                  <GlobeIcon className="w-4 h-4 mr-2" />
                  Export as HTML (Browser)
                </Button>
              </div>
              <p className="text-sm text-gray-500">
                JSON format is best for backup and migration. HTML format can be imported into Chrome, Firefox, and other browsers.
              </p>
            </CardContent>
          </Card>

          {/* Import Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadIcon className="w-5 h-5" />
                Import Bookmarks
              </CardTitle>
              <CardDescription>
                Import bookmarks from Chrome, Firefox, or other browsers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Select HTML Bookmark File</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".html,.htm"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="cursor-pointer"
                />
              </div>
              
              {file && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">{file.name}</span>
                  <span>({(file.size / 1024).toFixed(1)} KB)</span>
                </div>
              )}
              
              {importResult && (
                <div className={`p-3 rounded-md text-sm ${
                  importResult.success 
                    ? "bg-green-50 text-green-700" 
                    : "bg-red-50 text-red-700"
                }`}>
                  {importResult.message}
                </div>
              )}
              
              <Button 
                onClick={handleImport} 
                disabled={!file || importing}
              >
                {importing ? "Importing..." : "Import Bookmarks"}
              </Button>
              
              <div className="border-t pt-4">
                <h4 className="font-medium text-sm mb-2">How to export from Chrome:</h4>
                <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                  <li>Open Chrome and press <code className="bg-gray-100 px-1 rounded">Ctrl+Shift+O</code></li>
                  <li>Click the three-dot menu in the top right</li>
                  <li>Select "Export bookmarks"</li>
                  <li>Choose the HTML file and upload above</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Account Section */}
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>
                Manage your account settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <LogOutIcon className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Sign out?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You will be redirected to the login page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => signOut({ callbackUrl: "/login" })}>
                      Sign Out
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <TrashIcon className="w-5 h-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Irreversible actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                To delete your account and all data, please contact support or delete the database file directly.
              </p>
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
