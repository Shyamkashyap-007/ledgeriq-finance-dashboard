import { Bell, Moon, Sun, Menu, Search, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../store/themeStore';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../hooks/useNotifications';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../components/ui/dropdown-menu';
import { format } from 'date-fns';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { data: notifications } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
      <div className="h-full px-4 md:px-8 flex items-center justify-between">
        
        <div className="flex items-center gap-4">
          <button className="md:hidden p-2 text-muted-foreground hover:bg-accent rounded-md">
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="hidden md:flex items-center gap-2 text-muted-foreground bg-accent/50 rounded-full px-4 py-1.5 border border-border/50 focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all">
            <Search className="w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none focus:outline-none text-sm w-48 text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-colors">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1.5 w-2 h-2 bg-destructive rounded-full animate-pulse"></span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between px-2 py-2">
                <DropdownMenuLabel className="p-0 text-base">Notifications</DropdownMenuLabel>
                {unreadCount > 0 && (
                  <button 
                    onClick={() => markAllReadMutation.mutate()}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <DropdownMenuSeparator />
              <div className="max-h-[300px] overflow-y-auto">
                {!notifications || notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
                ) : (
                  notifications.map(n => (
                    <DropdownMenuItem 
                      key={n.id} 
                      className={`flex flex-col items-start gap-1 p-3 cursor-default focus:bg-accent ${!n.isRead ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-semibold text-sm">{n.title}</span>
                        {!n.isRead && (
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              markReadMutation.mutate(n.id);
                            }}
                            title="Mark as read"
                          >
                            <CheckCircle2 className="w-4 h-4 text-primary opacity-50 hover:opacity-100" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                      <span className="text-[10px] text-muted-foreground mt-1">{format(new Date(n.createdAt), 'MMM dd, p')}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <button 
            onClick={toggleTheme}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
          <div className="hidden md:flex items-center gap-3 pl-4 border-l border-border">
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium">Demo User</span>
              <span className="text-xs text-muted-foreground">Free Plan</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
              DU
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
