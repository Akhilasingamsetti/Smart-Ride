import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  History,
  UserCog,
  CreditCard,
  Bell,
  Settings,
  LifeBuoy,
  LogOut,
  MapPin,
  Menu,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import ThemeToggle from "@/components/ThemeToggle";
import { Switch } from "@/components/ui/switch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { driverMockData } from "../mockData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DriverLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

const navItems = [
  { label: "Dashboard", href: "/driver/dashboard", icon: LayoutDashboard },
  { label: "Ride Requests", href: "/driver/ride-requests", icon: MapPin },
  { label: "Ride History", href: "/driver/rides", icon: History },
  { label: "Earnings & Payments", href: "/driver/earnings", icon: CreditCard },
  { label: "Profile & Documents", href: "/driver/profile", icon: UserCog },
  { label: "Notifications", href: "/driver/notifications", icon: Bell },
  { label: "Settings", href: "/driver/settings", icon: Settings },
  { label: "Help & Support", href: "/driver/support", icon: LifeBuoy },
];

export function DriverLayout({ title, subtitle, actions, children }: DriverLayoutProps) {
  const [location, setLocation] = useLocation();
  const [availability, setAvailability] = useLocalStorage<"online" | "busy" | "offline">(
    "driver:availability",
    driverMockData.profile.availability,
  );

  const isActive = (href: string) => location.startsWith(href);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("autoconnect:driver");
    }
    setLocation("/home");
  };

  const renderNav = (className?: string) => (
    <nav className={cn("space-y-1", className)}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link key={item.href} href={item.href}>
            <a
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </a>
          </Link>
        );
      })}
    </nav>
  );

  const availabilityLabel =
    availability === "online"
      ? "Online"
      : availability === "busy"
        ? "Busy"
        : "Offline";

  const availabilityColor =
    availability === "online"
      ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/40"
      : availability === "busy"
        ? "bg-amber-500/20 text-amber-600 border-amber-500/40"
        : "bg-slate-500/20 text-slate-600 border-slate-500/40";

  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="hidden w-64 shrink-0 border-r bg-card/80 backdrop-blur-xl lg:flex lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-full flex-col px-4 pb-6 pt-6">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase text-muted-foreground tracking-wide">SmartRide</p>
                <h1 className="text-lg font-semibold">Driver Control</h1>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                Lv {driverMockData.profile.level}
              </Badge>
            </div>
            <div className="mt-4 space-y-2 rounded-xl border bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Availability
              </p>
              <Badge
                variant="outline"
                className={cn(
                  "w-fit rounded-full border text-xs font-medium uppercase",
                  availabilityColor,
                )}
              >
                {availabilityLabel}
              </Badge>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Accepting rides</span>
                <Switch
                  checked={availability !== "offline"}
                  onCheckedChange={(state) => {
                    setAvailability(state ? "online" : "offline");
                  }}
                  aria-label="Toggle availability"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex-1">
            {renderNav("pb-6")}
          </div>

          <div className="mt-auto space-y-3 pt-6 text-sm">
            <div className="space-y-1 rounded-xl border bg-muted/30 p-3">
              <p className="text-xs uppercase text-muted-foreground">This week</p>
              <p className="text-sm font-semibold">₹{driverMockData.earningsSummary.week}</p>
              <p className="text-xs text-muted-foreground">41 completed trips</p>
            </div>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex-1">
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <Sheet>
                <SheetTrigger className="lg:hidden">
                  <Button variant="outline" size="icon" className="shrink-0">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <div className="flex h-full flex-col">
                    <div className="border-b p-4">
                      <p className="text-xs uppercase text-muted-foreground tracking-wide">
                        SmartRide
                      </p>
                      <p className="text-lg font-semibold">Driver Control</p>
                    </div>
                    <ScrollArea className="flex-1 p-4">{renderNav()}</ScrollArea>
                    <div className="space-y-2 border-t p-4">
                      <Button
                        variant="outline"
                        className="w-full justify-start gap-2"
                        onClick={handleLogout}
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <div>
                <p className="text-xs uppercase text-muted-foreground tracking-wide">
                  Driver module
                </p>
                <h2 className="text-lg font-semibold">{title}</h2>
                {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs lg:flex",
                  availabilityColor,
                )}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {availabilityLabel}
              </Badge>
              <Select
                value={availability}
                onValueChange={(value: "online" | "busy" | "offline") => setAvailability(value)}
              >
                <SelectTrigger className="hidden w-[140px] rounded-full border-muted-foreground/20 text-xs font-semibold lg:flex">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="busy">Busy</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                </SelectContent>
              </Select>
              {actions}
              <ThemeToggle />
            </div>
          </div>
          <Separator />
        </header>

        <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-6xl px-5 py-6">{children}</main>
      </div>
    </div>
  );
}
