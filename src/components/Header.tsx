import { Bell, HelpCircle, Search, ShoppingCart, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Menu, Hotel } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../contexts/AuthContext";
import { DropdownMenuItem } from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Input } from "./ui/input";
import { useNotifications, useMarkAsRead, useMarkAllAsRead } from "../hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { useNavigate, NavLink } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "./ui/sheet";
import { navigation, secondaryNavigation } from "./Sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { useOrders } from "../hooks/useOrders";
import { useGuests } from "../hooks/useGuests";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

type FilterType = "All" | "Unread" | "Read";

export function Header() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: notifications = [] } = useNotifications();
  const { mutate: markAsRead } = useMarkAsRead();
  const { mutate: markAllAsRead } = useMarkAllAsRead();
  
  const [filter, setFilter] = useState<FilterType>("All");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifs = notifications.filter(n => {
    if (filter === "Unread") return !n.isRead;
    if (filter === "Read") return n.isRead;
    return true;
  });

  const totalPages = Math.ceil(filteredNotifs.length / itemsPerPage);
  const paginatedNotifs = filteredNotifs.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "ORDER": return <ShoppingCart className="h-4 w-4 text-blue-500" />;
      case "SLA": return <AlertTriangle className="h-4 w-4 text-rose-500" />;
      case "SYSTEM": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      default: return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  const { data: searchOrders } = useOrders({ search: debouncedSearch, status: "All", service: "All Services", sort: "Newest First", page: 1 });
  const { data: searchGuests } = useGuests({ search: debouncedSearch, status: "All" }, 1, 3);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasSearchResults = debouncedSearch.length > 1 && ((searchOrders?.data?.length || 0) > 0 || (searchGuests?.data?.length || 0) > 0);

  return (
    <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center justify-between border-b bg-background px-4 sm:px-8 gap-4">
      {/* Mobile Navigation */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle mobile menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-16 shrink-0 items-center gap-3 px-6 border-b">
            <Hotel className="h-6 w-6" />
            <SheetTitle className="text-xl font-bold tracking-tight">Cmpnion</SheetTitle>
          </div>
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-4 h-[calc(100vh-4rem)]">
            <nav className="flex flex-col gap-1">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    }`
                  }
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
            <nav className="flex flex-col gap-1 mt-auto pb-4">
              {secondaryNavigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    }`
                  }
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex flex-1">
        <div className="flex w-full max-w-md items-center relative" ref={searchRef}>
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search orders, guests..."
            className="w-full bg-muted/50 pl-9 border-none focus-visible:ring-1"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
          />
          
          {/* Search Dropdown */}
          {isSearchOpen && debouncedSearch.length > 1 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-background border rounded-lg shadow-lg overflow-hidden z-50">
              {hasSearchResults ? (
                <div className="py-2">
                  {searchOrders && searchOrders.data.length > 0 && (
                    <div className="px-3 pb-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Orders</h4>
                      {searchOrders.data.slice(0, 3).map(order => (
                        <div 
                          key={order.id}
                          className="px-2 py-1.5 hover:bg-muted rounded-md cursor-pointer text-sm flex justify-between items-center"
                          onClick={() => {
                            navigate(`/orders?orderId=${order.id}`);
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                        >
                          <span className="font-medium">{order.id}</span>
                          <span className="text-muted-foreground text-xs">{order.guestName}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {searchGuests && searchGuests.data.length > 0 && (
                    <div className="px-3 pt-2 border-t">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Guests</h4>
                      {searchGuests.data.map(guest => (
                        <div 
                          key={guest.id}
                          className="px-2 py-1.5 hover:bg-muted rounded-md cursor-pointer text-sm flex justify-between items-center"
                          onClick={() => {
                            navigate(`/guests?search=${encodeURIComponent(guest.name)}`);
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                        >
                          <span className="font-medium">{guest.name}</span>
                          <span className="text-muted-foreground text-xs">Room {guest.roomNumber}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 text-sm text-center text-muted-foreground">
                  No results found for "{debouncedSearch}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="ml-4 flex items-center gap-6">
        <DropdownMenu onOpenChange={() => { setFilter("All"); setPage(1); }}>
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
            <div className="flex flex-col bg-muted/30 border-b">
              <div className="flex items-center justify-between px-4 py-3">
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
              <div className="flex px-4 pb-2 gap-2">
                <button 
                  onClick={() => { setFilter("All"); setPage(1); }} 
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors ${filter === "All" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  All
                </button>
                <button 
                  onClick={() => { setFilter("Unread"); setPage(1); }} 
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors ${filter === "Unread" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  Unread
                </button>
                <button 
                  onClick={() => { setFilter("Read"); setPage(1); }} 
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors ${filter === "Read" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  Read
                </button>
              </div>
            </div>
            
            <div className="min-h-[250px] max-h-[350px] overflow-y-auto">
              {paginatedNotifs.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm flex flex-col items-center justify-center h-full min-h-[200px]">
                  <CheckCircle2 className="h-8 w-8 text-muted/50 mb-2" />
                  No {filter.toLowerCase()} notifications.
                </div>
              ) : (
                paginatedNotifs.map((notif) => (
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

            {totalPages > 1 && (
              <div className="p-2 border-t bg-muted/10 flex items-center justify-between">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7" 
                  disabled={page === 1}
                  onClick={(e) => { e.preventDefault(); setPage(p => p - 1); }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-semibold text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7" 
                  disabled={page === totalPages}
                  onClick={(e) => { e.preventDefault(); setPage(p => p + 1); }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        
        <ThemeToggle />
        
        <button type="button" className="text-muted-foreground hover:text-foreground">
          <span className="sr-only">Help</span>
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-border">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="text-sm font-semibold leading-none">Alex Thompson</span>
            <span className="text-xs text-muted-foreground mt-1 uppercase font-semibold">Floor Manager</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <Avatar className="h-9 w-9 cursor-pointer">
                  <AvatarImage src="https://i.pravatar.cc/150?u=alex" alt="@alex" />
                  <AvatarFallback>AT</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => navigate("/settings")}>Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={logout}>
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
