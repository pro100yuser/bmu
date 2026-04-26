import { Link, useLocation } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { topics } from "@/data/topics";
import { Button } from "@/components/ui/button";
import { Moon, Sun, BookOpen, BarChart3, FileText, Calculator, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme, resetProgress } = useApp();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const currentTopicId = location.pathname.startsWith("/topic/")
    ? location.pathname.replace("/topic/", "")
    : null;

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "border-r border-border bg-sidebar-background flex flex-col transition-all duration-300",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <div className="p-4 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary shrink-0" />
            {!collapsed && (
              <div>
                <div className="font-bold text-sm text-sidebar-foreground">QMII Learning</div>
                <div className="text-xs text-muted-foreground">Quantitative Methods II</div>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          <div className="px-3 py-2">
            {!collapsed && (
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Main
              </div>
            )}
            <Link to="/">
              <Button
                variant={location.pathname === "/" ? "secondary" : "ghost"}
                className={cn("w-full justify-start", collapsed && "px-2")}
                size="sm"
              >
                <BarChart3 className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="ml-2">Dashboard</span>}
              </Button>
            </Link>
            <Link to="/progress">
              <Button
                variant={location.pathname === "/progress" ? "secondary" : "ghost"}
                className={cn("w-full justify-start", collapsed && "px-2")}
                size="sm"
              >
                <FileText className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="ml-2">Progress</span>}
              </Button>
            </Link>
            <Link to="/formulas">
              <Button
                variant={location.pathname === "/formulas" ? "secondary" : "ghost"}
                className={cn("w-full justify-start", collapsed && "px-2")}
                size="sm"
              >
                <Calculator className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="ml-2">Formula Sheet</span>}
              </Button>
            </Link>
          </div>

          <div className="px-3 py-2">
            {!collapsed && (
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Topics
              </div>
            )}
            {topics.map((topic) => {
              const isActive = currentTopicId === topic.id;
              return (
                <Link key={topic.id} to={`/topic/${topic.id}`}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start text-xs",
                      isActive && "font-semibold text-primary bg-primary/10",
                      collapsed && "px-2"
                    )}
                    size="sm"
                  >
                    <span className="shrink-0">W{topic.week}</span>
                    {!collapsed && (
                      <span className="ml-2 truncate">{topic.title}</span>
                    )}
                  </Button>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-2 border-t border-border space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className={cn("w-full justify-start", collapsed && "px-2")}
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {!collapsed && <span className="ml-2">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn("w-full justify-start text-red-500", collapsed && "px-2")}
            onClick={resetProgress}
          >
            <RotateCcw className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Reset All</span>}
          </Button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full text-center text-xs text-muted-foreground py-1 hover:text-foreground"
          >
            {collapsed ? ">>" : "<< Collapse"}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
