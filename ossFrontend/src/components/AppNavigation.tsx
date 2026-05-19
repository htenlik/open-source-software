import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Library,
  BarChart3,
  Code2,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Plus,
  BookOpen,
  Upload,
  Download
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export type AppView = "evaluate" | "create-model" | "my-models" | "model-library" | "import-export" | "documentation";

interface AppNavigationProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

export function AppNavigation({ currentView, onViewChange }: AppNavigationProps) {
  const { user, logout } = useAuth();

  const navigationItems = [
    {
      id: "evaluate" as AppView,
      label: "Evaluate Projects",
      icon: BarChart3,
      description: "Compare OSS projects"
    },
    {
      id: "model-library" as AppView,
      label: "Model Library",
      icon: Library,
      description: "Browse all models"
    },
    {
      id: "create-model" as AppView,
      label: "Create Model",
      icon: Plus,
      description: "Build custom quality models"
    },
    {
      id: "my-models" as AppView,
      label: "My Models",
      icon: Code2,
      description: "Manage custom models"
    },
    {
      id: "import-export" as AppView,
      label: "Import/Export",
      icon: Upload,
      description: "Share and import models"
    },
    {
      id: "documentation" as AppView,
      label: "Documentation",
      icon: BookOpen,
      description: "Guides and tutorials"
    }
  ];

  return (
    <div className="w-80 border-r bg-[#ece9df] flex flex-col h-screen sticky top-0">
      {/* Header */}
      <div className="p-6 border-b bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#556b2f] rounded-lg">
            <Library className="size-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl">OSS Quality</h2>
            <p className="text-xs text-muted-foreground">Assessment Tool</p>
          </div>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <div className="flex items-center gap-2">
                <div className="size-8 bg-[#556b2f] rounded-full flex items-center justify-center">
                  <User className="size-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                </div>
              </div>
              <ChevronDown className="size-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>
              <div className="text-sm">
                <p className="font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground font-normal">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Settings className="size-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-red-600">
              <LogOut className="size-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation Items */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full text-left p-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-white shadow-md border-2 border-[#556b2f]"
                    : "bg-white/60 hover:bg-white hover:shadow-sm border-2 border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isActive ? "bg-[#556b2f]" : "bg-[#e6e2d3]"}`}>
                    <Icon className={`size-4 ${isActive ? "text-white" : "text-[#556b2f]"}`} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${isActive ? "font-medium" : ""}`}>
                      {item.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t bg-white/50 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground">
          <p>Models from MetaEdit+</p>
          <p className="mt-1">Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
