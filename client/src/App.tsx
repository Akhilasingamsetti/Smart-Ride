import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/HomePage";
import CentralHubPage from "@/pages/CentralHubPage";
import BookingsPage from "@/pages/BookingsPage";
import ProfilePage from "@/pages/ProfilePage";
import StudentLoginPage from "@/pages/StudentLoginPage";
import StudentRegisterPage from "@/pages/StudentRegisterPage";
import DriverLoginPage from "@/pages/DriverLoginPage";
import DriverRegisterPage from "@/pages/DriverRegisterPage";
import TrackingPage from "@/pages/TrackingPage";
import FarePage from "@/pages/FarePage";
import LocationPage from "@/pages/LocationPage";
import BottomNavigation from "@/components/BottomNavigation";
import ThemeToggle from "@/components/ThemeToggle";
import DriverDashboardPage from "@/pages/driver/DriverDashboardPage";
import DriverRideHistoryPage from "@/pages/driver/DriverRideHistoryPage";
import DriverProfilePage from "@/pages/driver/DriverProfilePage";
import DriverEarningsPage from "@/pages/driver/DriverEarningsPage";
import DriverRideRequestsPage from "@/pages/driver/DriverRideRequestsPage";
import DriverNotificationsPage from "@/pages/driver/DriverNotificationsPage";
import DriverSettingsPage from "@/pages/driver/DriverSettingsPage";
import DriverSupportPage from "@/pages/driver/DriverSupportPage";

function RedirectToDriverDashboard() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    setLocation("/driver/dashboard");
  }, [setLocation]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/hub" component={CentralHubPage} />
      <Route path="/" component={HomePage} />
      <Route path="/home" component={HomePage} />
      <Route path="/bookings" component={BookingsPage} />
      <Route path="/fares" component={FarePage} />
      <Route path="/track" component={TrackingPage} />
      <Route path="/tracking/:id" component={TrackingPage} />
      <Route path="/locations" component={LocationPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/student/login" component={StudentLoginPage} />
      <Route path="/student/register" component={StudentRegisterPage} />
      <Route path="/driver/login" component={DriverLoginPage} />
      <Route path="/driver/register" component={DriverRegisterPage} />
      <Route path="/driver/dashboard" component={DriverDashboardPage} />
      <Route path="/driver/rides" component={DriverRideHistoryPage} />
      <Route path="/driver/profile" component={DriverProfilePage} />
      <Route path="/driver/earnings" component={DriverEarningsPage} />
      <Route path="/driver/ride-requests" component={DriverRideRequestsPage} />
      <Route path="/driver/notifications" component={DriverNotificationsPage} />
      <Route path="/driver/settings" component={DriverSettingsPage} />
      <Route path="/driver/support" component={DriverSupportPage} />
      <Route path="/driver" component={RedirectToDriverDashboard} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function Header() {
  const [location] = useLocation();
  
  const getPageTitle = () => {
    switch (location) {
      case '/':
      case '/home': return 'MBU SmartRide';
      case '/hub': return 'MBU Smart Ride';
      case '/bookings': return 'My Bookings';
      case '/fares': return 'Fare Calculator';
      case '/track': return 'Live Tracking';
      case '/locations': return 'Select Location';
      case '/profile': return 'Profile';
      case '/student/login': return 'Student Login';
      case '/student/register': return 'Student Sign Up';
      case '/driver/login': return 'Driver Login';
      case '/driver/register': return 'Driver Sign Up';
      default: 
        if (location.startsWith('/tracking/')) return 'Live Tracking';
        return 'MBU AutoConnectHub';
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
  const authPages = new Set([
    "/student/login",
    "/student/register",
    "/driver/login",
    "/driver/register",
  ]);

  const isAuthPage = authPages.has(location);
  const isDriverModule = location.startsWith("/driver/");
  const isMarketingPage = location === "/" || location === "/home";

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          {!isAuthPage && !isDriverModule && !isMarketingPage && <Header />}
          <main>
            <Router />
          </main>
          {!isAuthPage && !isDriverModule && !isMarketingPage && (
            <BottomNavigation onNavigate={handleNavigate} />
          )}
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
