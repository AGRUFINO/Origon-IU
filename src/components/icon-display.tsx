"use client";

import React, { useState, useMemo, useCallback } from "react";
import ReactDOMServer from "react-dom/server";
import { useToast } from "@/hooks/use-toast";
import { iconList, categories } from "@/lib/icon-list";
import { iconMap } from "@/lib/icon-map";
import type { IconData, IconCategory } from "@/lib/types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Copy,
  Download,
  Heart,
  Search,
  X,
  Code,
  Image as ImageIcon,
} from "@opendex-origon/icons";
import { CustomizableIcon } from "./customizable-icon";
import { ColorPicker } from "./color-picker";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const initialControls = {
  size: 48,
  strokeWidth: 2,
  strokeColor: "#072146",
  fillColor: "none",
  bgColor: "#F0F2F5",
  showBg: false,
  gridMode: true,
};

const darkThemeColors = {
  strokeColor: "#F0F2F5",
  bgColor: "#192742",
};

export function IconDisplay() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<IconCategory | "all">(
    "all"
  );
  const [controls, setControls] = useState(initialControls);
  const [selectedIcons, setSelectedIcons] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useLocalStorage<Set<string>>(
    "origon-favorites",
    new Set()
  );
  const [showFavorites, setShowFavorites] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    const darkMatcher = window.matchMedia("(prefers-color-scheme: dark)");
    const handleThemeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setControls(prev => ({...prev, ...darkThemeColors}));
      } else {
        setControls(prev => ({
          ...prev, 
          strokeColor: initialControls.strokeColor,
          bgColor: initialControls.bgColor
        }));
      }
    };
    if (darkMatcher.matches) {
      setControls(prev => ({...prev, ...darkThemeColors}));
    }
    darkMatcher.addEventListener("change", handleThemeChange);
    return () => darkMatcher.removeEventListener("change", handleThemeChange);
  }, []);

  const filteredIcons = useMemo(() => {
    let icons: IconData[] = showFavorites
      ? iconList.filter((icon) => favorites.has(icon.name))
      : iconList;

    if (categoryFilter !== "all") {
      icons = icons.filter((icon) => icon.category === categoryFilter);
    }
    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      icons = icons.filter(
        (icon) =>
          icon.name.toLowerCase().includes(lowercasedTerm) ||
          icon.tags.some((tag) => tag.toLowerCase().includes(lowercasedTerm))
      );
    }
    return icons;
  }, [searchTerm, categoryFilter, showFavorites, favorites]);

  const handleSelectIcon = (name: string) => {
    setSelectedIcons((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(name)) {
        newSet.delete(name);
      } else {
        newSet.add(name);
      }
      return newSet;
    });
  };

  const toggleFavorite = (name: string) => {
    setFavorites((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(name)) {
        newSet.delete(name);
        toast({ title: "Removed from favorites." });
      } else {
        newSet.add(name);
        toast({ title: "Added to favorites!" });
      }
      return newSet;
    });
  };

  const toPascalCase = (s: string) => s.replace(/(\w)(\w*)/g, (_, g1, g2) => g1.toUpperCase() + g2.toLowerCase()).replace(/\s/g, '');

  const getIconSvg = useCallback((iconName: string, customControls = controls) => {
    const iconComponent = iconMap[iconName];
    if (!iconComponent) return "";
    const customizedIcon = (
      <CustomizableIcon
        icon={iconComponent}
        size={customControls.size}
        strokeWidth={customControls.strokeWidth}
        strokeColor={customControls.strokeColor}
        fillColor={customControls.fillColor}
      />
    );
    return ReactDOMServer.renderToStaticMarkup(customizedIcon);
  }, [controls]);

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: `Copied ${type} to clipboard!` });
    } catch (err) {
      toast({
        title: "Failed to copy.",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleCopy = (iconName: string, format: "svg" | "jsx") => {
    const svgString = getIconSvg(iconName);
    if (format === "svg") {
      copyToClipboard(svgString, "SVG");
    } else {
      const componentName = `${toPascalCase(iconName.replace(/-/g, ' '))}Icon`;
      const jsxString = `// Generated by Origon Icon\n\nconst ${componentName} = (props) => (\n  <svg xmlns="http://www.w3.org/2000/svg" width="${controls.size}" height="${controls.size}" viewBox="0 0 24 24" fill="${controls.fillColor}" stroke="${controls.strokeColor}" strokeWidth="${controls.strokeWidth}" strokeLinecap="round" strokeLinejoin="round" {...props}>\n    ${svgString.match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1] || ''}\n  </svg>\n);\n\nexport default ${componentName};`;
      copyToClipboard(jsxString, "JSX");
    }
  };
  
  const handleDownload = async (iconName: string, format: "svg" | "png") => {
    const svgString = getIconSvg(iconName);
    const kebabCaseName = iconName.toLowerCase().replace(/\s+/g, '-');
  
    if (format === "svg") {
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${kebabCaseName}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } else { // PNG
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
  
      img.onload = () => {
        canvas.width = controls.size * 2; // For better resolution
        canvas.height = controls.size * 2;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `${kebabCaseName}.png`;
        a.click();
        URL.revokeObjectURL(pngUrl);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  };


  const renderIconCard = (icon: IconData) => (
    <TooltipProvider key={icon.name}>
      <Card
        className={cn(
          "group relative flex aspect-square flex-col items-center justify-center p-2 transition-all duration-200 ease-in-out hover:shadow-lg",
          selectedIcons.has(icon.name)
            ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
            : "hover: -translate-y-1"
        )}
        style={{ backgroundColor: controls.showBg ? controls.bgColor : undefined }}
        onClick={() => handleSelectIcon(icon.name)}
      >
        <CustomizableIcon
          icon={iconMap[icon.name]}
          size={controls.size}
          strokeWidth={controls.strokeWidth}
          strokeColor={controls.strokeColor}
          fillColor={controls.fillColor}
        />
        {controls.gridMode && (
          <p className="mt-2 w-full truncate text-center text-xs font-medium text-muted-foreground">
            {icon.name}
          </p>
        )}
        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); toggleFavorite(icon.name); }}>
                <Heart className={cn("h-4 w-4", favorites.has(icon.name) ? "fill-destructive text-destructive" : "text-muted-foreground")} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Favorite</TooltipContent>
          </Tooltip>
        </div>
      </Card>
    </TooltipProvider>
  );

  const isCustomizationPanelVisible = selectedIcons.size > 0;
  const singleSelectedIcon = selectedIcons.size === 1 ? [...selectedIcons][0] : null;

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-6">
        <div className="flex items-center gap-4">
          <Logo />
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search icons..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
                <Button variant={showFavorites ? "secondary" : "ghost"} size="icon" onClick={() => setShowFavorites(!showFavorites)}>
                    <Heart className="h-4 w-4" />
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>{showFavorites ? "Show All Icons" : "Show Favorites"}</p>
            </TooltipContent>
           </Tooltip>
          </TooltipProvider>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-64 shrink-0 border-r p-4 md:flex md:flex-col">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="space-y-6">
            <div>
              <Label>Category</Label>
              <Select
                value={categoryFilter}
                onValueChange={(v) => setCategoryFilter(v as IconCategory | "all")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Separator/>
            <h3 className="text-md font-semibold">Global Controls</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="grid-mode">Grid labels</Label>
                <Switch id="grid-mode" checked={controls.gridMode} onCheckedChange={(c) => setControls(p => ({...p, gridMode: c}))} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-bg">Show background</Label>
                <Switch id="show-bg" checked={controls.showBg} onCheckedChange={(c) => setControls(p => ({...p, showBg: c}))} />
              </div>
              <div>
                <Label>Icon size: {controls.size}px</Label>
                <Slider value={[controls.size]} onValueChange={([v]) => setControls(p => ({...p, size: v}))} min={16} max={96} step={2} />
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <ScrollArea className="h-full">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
              {filteredIcons.map(renderIconCard)}
            </div>
            {isMounted && filteredIcons.length === 0 && (
                <div className="flex items-center justify-center h-full w-full col-span-full">
                    <p className="text-muted-foreground">No icons found.</p>
                </div>
            )}
          </ScrollArea>
        </main>
        
        <aside className={cn(
          "w-80 shrink-0 border-l transition-all duration-300 ease-in-out",
          isCustomizationPanelVisible ? "translate-x-0" : "translate-x-full absolute right-0"
        )}>
          <ScrollArea className="h-full">
            <Card className="border-0 rounded-none h-full">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                  {singleSelectedIcon ? `Customize` : `${selectedIcons.size} Icons Selected`}
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSelectedIcons(new Set())}>
                    <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {singleSelectedIcon && (
                    <div className="flex items-center justify-center rounded-lg p-8" style={{backgroundColor: controls.showBg ? controls.bgColor : 'transparent'}}>
                        <CustomizableIcon
                            icon={iconMap[singleSelectedIcon]}
                            size={96}
                            strokeWidth={controls.strokeWidth}
                            strokeColor={controls.strokeColor}
                            fillColor={controls.fillColor}
                        />
                    </div>
                )}
                <div className="space-y-4">
                  <div>
                    <Label>Stroke width: {controls.strokeWidth.toFixed(2)}</Label>
                    <Slider value={[controls.strokeWidth]} onValueChange={([v]) => setControls(p => ({...p, strokeWidth: v}))} min={0.5} max={4} step={0.05} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label>Stroke</Label>
                      <ColorPicker color={controls.strokeColor} onChange={(e) => setControls(p => ({...p, strokeColor: e.target.value}))}/>
                    </div>
                    <div className="space-y-1">
                      <Label>Fill</Label>
                      <div className="flex items-center gap-2">
                         <ColorPicker color={controls.fillColor === 'none' ? '#ffffff' : controls.fillColor} disabled={controls.fillColor === 'none'} onChange={(e) => setControls(p => ({...p, fillColor: e.target.value}))}/>
                         <Button variant={controls.fillColor === 'none' ? 'secondary' : 'ghost'} size="sm" onClick={() => setControls(p => ({...p, fillColor: p.fillColor === 'none' ? p.strokeColor : 'none'}))}>
                          {controls.fillColor === 'none' ? 'Enable' : 'Disable'}
                         </Button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label>Background</Label>
                      <ColorPicker color={controls.bgColor} onChange={(e) => setControls(p => ({...p, bgColor: e.target.value}))}/>
                    </div>
                  </div>
                </div>

                <Separator />
                
                <div className="space-y-2">
                    <h4 className="font-medium">Export</h4>
                    {singleSelectedIcon ? (
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="outline" onClick={() => handleCopy(singleSelectedIcon, 'svg')}><Copy className="mr-2 h-4 w-4"/>Copy SVG</Button>
                            <Button variant="outline" onClick={() => handleCopy(singleSelectedIcon, 'jsx')}><Code className="mr-2 h-4 w-4"/>Copy JSX</Button>
                            <Button variant="outline" onClick={() => handleDownload(singleSelectedIcon, 'svg')}><Download className="mr-2 h-4 w-4"/>Download SVG</Button>
                            <Button variant="outline" onClick={() => handleDownload(singleSelectedIcon, 'png')}><ImageIcon className="mr-2 h-4 w-4"/>Download PNG</Button>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Bulk export coming soon.</p>
                    )}
                </div>
              </CardContent>
            </Card>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}
