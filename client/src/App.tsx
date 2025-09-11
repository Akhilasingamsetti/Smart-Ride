import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/HomePage";
import BookingsPage from "@/pages/BookingsPage";
import ProfilePage from "@/pages/ProfilePage";
import StudentLoginPage from "@/pages/StudentLoginPage";
import DriverLoginPage from "@/pages/DriverLoginPage";
import BottomNavigation from "@/components/BottomNavigation";
import ThemeToggle from "@/components/ThemeToggle";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/bookings" component={BookingsPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/student/login" component={StudentLoginPage} />
      <Route path="/driver/login" component={DriverLoginPage} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function Header() {
  const [location] = useLocation();
  
  const getPageTitle = () => {
    switch (location) {
      case '/': return 'MBU AutoConnect';
      case '/bookings': return 'My Bookings';
      case '/profile': return 'Profile';
      default: return 'MBU AutoConnect';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 border-b">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" data-testid="button-menu">
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-foreground">{getPageTitle()}</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function App() {
  const [location] = useLocation();
  const [, setLocation] = useLocation();

  const handleNavigate = (path: string) => {
    setLocation(path);
  };

  // Check if current page is a login page
  const isAuthPage = location === "/student/login" || location === "/driver/login";

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          {!isAuthPage && <Header />}
          <main>
            <Router />
          </main>
          {!isAuthPage && <BottomNavigation onNavigate={handleNavigate} />}
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
