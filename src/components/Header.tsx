import { Bell, HelpCircle, Search, ShoppingCart, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Input } from "./ui/input";
import { useNotifications, useMarkAsRead, useMarkAllAsRead } from "../hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function Header() {
  const navigate = useNavigate();
  const { data: notifications = [] } = useNotifications();
  const { mutate: markAsRead } = useMarkAsRead();
  const { mutate: markAllAsRead } = useMarkAllAsRead();
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "ORDER": return <ShoppingCart className="h-4 w-4 text-blue-500" />;
      case "SLA": return <AlertTriangle className="h-4 w-4 text-rose-500" />;
      case "SYSTEM": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      default: return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };
  return (
    <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center justify-between border-b bg-background px-8">
      <div className="flex flex-1">
        <div className="flex w-full max-w-md items-center relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search orders, guests, or tasks..."
            className="w-full bg-muted/50 pl-9 border-none focus-visible:ring-1"
          />
        </div>
      </div>
      <div className="ml-4 flex items-center gap-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="text-muted-foreground hover:text-foreground relative focus:outline-none">
              <span className="sr-only">View notifications</span>
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white ring-2 ring-background">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0 overflow-hidden rounded-xl shadow-lg border-muted/50">
            <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b">
              <DropdownMenuLabel className="p-0 font-bold">Notifications</DropdownMenuLabel>
              {unreadCount > 0 && (
                <button 
                  onClick={() => markAllAsRead()} 
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>
            <div className="max-h-[350px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No notifications yet.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`px-4 py-3 flex gap-3 items-start border-b last:border-0 cursor-pointer transition-colors hover:bg-muted/50 ${!notif.isRead ? 'bg-primary/5' : ''}`}
                    onClick={() => {
                      if (!notif.isRead) markAsRead(notif.id);
                      if (notif.link) navigate(notif.link);
                    }}
                  >
                    <div className="mt-1 bg-background p-1.5 rounded-full shadow-sm border">
                      {getNotificationIcon(notif.type)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold leading-none ${!notif.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notif.title}
                        </p>
                        {!notif.isRead && <div className="w-2 h-2 bg-primary rounded-full mt-0.5 shrink-0" />}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] font-medium text-muted-foreground/80 pt-1">
                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-2 border-t bg-muted/10">
              <button className="w-full py-1.5 text-xs font-semibold text-center text-muted-foreground hover:text-foreground rounded-md hover:bg-muted/50 transition-colors">
                View all notifications
              </button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <button type="button" className="text-muted-foreground hover:text-foreground">
          <span className="sr-only">Help</span>
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-border">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="text-sm font-semibold leading-none">Alex Thompson</span>
            <span className="text-xs text-muted-foreground mt-1 uppercase font-semibold">Floor Manager</span>
          </div>
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://i.pravatar.cc/150?u=alex" alt="@alex" />
            <AvatarFallback>AT</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
