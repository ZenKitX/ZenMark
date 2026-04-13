"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PackageIcon,
  ZapIcon,
  WrenchIcon,
  UsersIcon,
  CheckIcon,
  XIcon,
  ChevronRightIcon,
  InfoIcon,
} from "lucide-react";

// Plugin metadata interface
interface PluginMeta {
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;
  category: "enhancement" | "productivity" | "utility" | "social";
  icon: string;
}

// Static plugin registry
const pluginMetaRegistry: Record<string, PluginMeta> = {
  "zenmark-reading-rainbow": {
    id: "zenmark-reading-rainbow",
    name: "Reading Rainbow",
    version: "1.0.0",
    description: "Track reading status with color-coded states: unread, reading, completed",
    author: "ZenMark",
    category: "productivity",
    icon: "📚",
  },
  "zenmark-link-preview": {
    id: "zenmark-link-preview",
    name: "Link Preview",
    version: "1.0.0",
    description: "Fetch and display preview information including title, description, and favicon",
    author: "ZenMark",
    category: "enhancement",
    icon: "🔗",
  },
  "zenmark-auto-tagger": {
    id: "zenmark-auto-tagger",
    name: "Auto Tagger",
    version: "1.0.0",
    description: "Automatically suggest tags based on URL and content analysis",
    author: "ZenMark",
    category: "productivity",
    icon: "🏷️",
  },
  "zenmark-smart-archive": {
    id: "zenmark-smart-archive",
    name: "Smart Archive",
    version: "1.0.0",
    description: "Detect and handle expired or moved links automatically",
    author: "ZenMark",
    category: "utility",
    icon: "🗂️",
  },
  "zenmark-quick-notes": {
    id: "zenmark-quick-notes",
    name: "Quick Notes",
    version: "1.0.0",
    description: "Enhanced note-taking with markdown support and inline tags",
    author: "ZenMark",
    category: "productivity",
    icon: "📝",
  },
  "zenmark-reading-time": {
    id: "zenmark-reading-time",
    name: "Reading Time",
    version: "1.0.0",
    description: "Estimate and track reading time for bookmarks",
    author: "ZenMark",
    category: "productivity",
    icon: "⏱️",
  },
  "zenmark-screenshot": {
    id: "zenmark-screenshot",
    name: "Screenshot Capture",
    version: "1.0.0",
    description: "Capture and store screenshots/thumbnails for bookmarks",
    author: "ZenMark",
    category: "enhancement",
    icon: "📸",
  },
  "zenmark-recovery": {
    id: "zenmark-recovery",
    name: "Bookmarks Recovery",
    version: "1.0.0",
    description: "Recover accidentally deleted bookmarks within 30 days",
    author: "ZenMark",
    category: "utility",
    icon: "♻️",
  },
};

const categoryIcons: Record<string, React.ReactNode> = {
  enhancement: <ZapIcon className="w-4 h-4" />,
  productivity: <PackageIcon className="w-4 h-4" />,
  utility: <WrenchIcon className="w-4 h-4" />,
  social: <UsersIcon className="w-4 h-4" />,
};

const categoryLabels: Record<string, string> = {
  enhancement: "Enhancements",
  productivity: "Productivity",
  utility: "Utilities",
  social: "Social",
};

export default function PluginsPage() {
  const [enabledPlugins, setEnabledPlugins] = useState<Set<string>>(new Set());
  const [selectedPlugin, setSelectedPlugin] = useState<PluginMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load enabled plugins from localStorage
    const stored = localStorage.getItem("zenmark-enabled-plugins");
    if (stored) {
      try {
        setEnabledPlugins(new Set(JSON.parse(stored)));
      } catch {
        // Use defaults
        setEnabledPlugins(new Set(["zenmark-reading-rainbow", "zenmark-auto-tagger"]));
      }
    } else {
      // Default enabled plugins
      setEnabledPlugins(new Set(["zenmark-reading-rainbow", "zenmark-auto-tagger"]));
    }
    setLoading(false);
  }, []);

  const togglePlugin = (pluginId: string) => {
    const newEnabled = new Set(enabledPlugins);
    if (newEnabled.has(pluginId)) {
      newEnabled.delete(pluginId);
    } else {
      newEnabled.add(pluginId);
    }
    setEnabledPlugins(newEnabled);
    localStorage.setItem("zenmark-enabled-plugins", JSON.stringify(Array.from(newEnabled)));
  };

  const pluginsByCategory = Object.values(pluginMetaRegistry).reduce((acc, plugin) => {
    if (!acc[plugin.category]) {
      acc[plugin.category] = [];
    }
    acc[plugin.category].push(plugin);
    return acc;
  }, {} as Record<string, PluginMeta[]>);

  const getCategoryCount = (category: string) => {
    return pluginsByCategory[category]?.length || 0;
  };

  const getEnabledCount = () => enabledPlugins.size;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading plugins...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Plugins</h1>
        <p className="text-gray-500 mt-1">
          Extend ZenMark with creative plugins. {getEnabledCount()} of{" "}
          {Object.keys(pluginMetaRegistry).length} plugins enabled.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{getEnabledCount()}</div>
            <p className="text-sm text-gray-500">Enabled</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{Object.keys(pluginMetaRegistry).length}</div>
            <p className="text-sm text-gray-500">Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {pluginsByCategory.productivity?.length || 0}
            </div>
            <p className="text-sm text-gray-500">Productivity</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {pluginsByCategory.utility?.length || 0}
            </div>
            <p className="text-sm text-gray-500">Utilities</p>
          </CardContent>
        </Card>
      </div>

      {/* Plugin Categories */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Plugins</TabsTrigger>
          <TabsTrigger value="productivity">
            Productivity ({getCategoryCount("productivity")})
          </TabsTrigger>
          <TabsTrigger value="enhancement">
            Enhancements ({getCategoryCount("enhancement")})
          </TabsTrigger>
          <TabsTrigger value="utility">
            Utilities ({getCategoryCount("utility")})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {Object.keys(pluginsByCategory).map((category) => (
            <div key={category} className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                {categoryIcons[category]}
                {categoryLabels[category]}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {pluginsByCategory[category]?.map((plugin) => (
                  <PluginCard
                    key={plugin.id}
                    plugin={plugin}
                    enabled={enabledPlugins.has(plugin.id)}
                    onToggle={() => togglePlugin(plugin.id)}
                    onInfo={() => setSelectedPlugin(plugin)}
                  />
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="productivity" className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            {categoryIcons.productivity}
            {categoryLabels.productivity}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {pluginsByCategory.productivity?.map((plugin) => (
              <PluginCard
                key={plugin.id}
                plugin={plugin}
                enabled={enabledPlugins.has(plugin.id)}
                onToggle={() => togglePlugin(plugin.id)}
                onInfo={() => setSelectedPlugin(plugin)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="enhancement" className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            {categoryIcons.enhancement}
            {categoryLabels.enhancement}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {pluginsByCategory.enhancement?.map((plugin) => (
              <PluginCard
                key={plugin.id}
                plugin={plugin}
                enabled={enabledPlugins.has(plugin.id)}
                onToggle={() => togglePlugin(plugin.id)}
                onInfo={() => setSelectedPlugin(plugin)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="utility" className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            {categoryIcons.utility}
            {categoryLabels.utility}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {pluginsByCategory.utility?.map((plugin) => (
              <PluginCard
                key={plugin.id}
                plugin={plugin}
                enabled={enabledPlugins.has(plugin.id)}
                onToggle={() => togglePlugin(plugin.id)}
                onInfo={() => setSelectedPlugin(plugin)}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Plugin Detail Dialog */}
      <Dialog open={!!selectedPlugin} onOpenChange={() => setSelectedPlugin(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="text-2xl">{selectedPlugin?.icon}</span>
              {selectedPlugin?.name}
              <Badge variant="secondary" className="ml-2">
                v{selectedPlugin?.version}
              </Badge>
            </DialogTitle>
            <DialogDescription>{selectedPlugin?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status</span>
              {selectedPlugin && enabledPlugins.has(selectedPlugin.id) ? (
                <Badge className="bg-green-500">Enabled</Badge>
              ) : (
                <Badge variant="secondary">Disabled</Badge>
              )}
            </div>
            {selectedPlugin?.author && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Author</span>
                <span className="text-sm text-gray-500">{selectedPlugin.author}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Category</span>
              <Badge variant="outline">{selectedPlugin?.category}</Badge>
            </div>
            {selectedPlugin && (
              <Button
                className="w-full"
                onClick={() => {
                  if (selectedPlugin) {
                    togglePlugin(selectedPlugin.id);
                  }
                }}
              >
                {enabledPlugins.has(selectedPlugin.id) ? "Disable Plugin" : "Enable Plugin"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Plugin Card Component
function PluginCard({
  plugin,
  enabled,
  onToggle,
  onInfo,
}: {
  plugin: PluginMeta;
  enabled: boolean;
  onToggle: () => void;
  onInfo: () => void;
}) {
  return (
    <Card className={`transition-all ${enabled ? "border-green-500" : ""}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{plugin.icon}</span>
            <div>
              <CardTitle className="text-base">{plugin.name}</CardTitle>
              <CardDescription className="text-xs">v{plugin.version}</CardDescription>
            </div>
          </div>
          <Switch checked={enabled} onCheckedChange={onToggle} />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-4">{plugin.description}</p>
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onInfo}>
            <InfoIcon className="w-4 h-4 mr-1" />
            Details
          </Button>
          {enabled ? (
            <Badge className="bg-green-500">Active</Badge>
          ) : (
            <Badge variant="secondary">Inactive</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
