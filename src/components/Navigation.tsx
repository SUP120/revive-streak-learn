import { Button } from "@/components/ui/button";
import { Home, BookOpen, BarChart3, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navigation = ({ activeTab, onTabChange }: NavigationProps) => {
  const navItems = [
    { id: 'today', label: 'Today', icon: Home },
    { id: 'topics', label: 'Topics', icon: BookOpen },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-effect border-t border-primary/30 z-50 shadow-neon">
      <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 h-auto py-2 px-3 transition-smooth hover-lift",
                isActive 
                  ? "text-primary text-glow bg-primary/20 border border-primary/30 rounded-lg shadow-neon" 
                  : "text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};