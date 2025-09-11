import { Button } from "@/components/ui/button";
import { Home, MapPin, Clock, User, Calculator, Navigation } from "lucide-react";
import { useLocation } from "wouter";

interface BottomNavigationProps {
  onNavigate: (path: string) => void;
}

export default function BottomNavigation({ onNavigate }: BottomNavigationProps) {
  const [location] = useLocation();

  const navigationItems = [
    { id: 'hub', icon: Home, label: 'Hub', path: '/hub' },
    { id: 'locations', icon: Navigation, label: 'Locations', path: '/locations' },
    { id: 'track', icon: MapPin, label: 'Track', path: '/track' },
    { id: 'bookings', icon: Clock, label: 'Bookings', path: '/bookings' },
    { id: 'profile', icon: User, label: 'Profile', path: '/profile' },
  ];

  const handleNavigate = (path: string) => {
    console.log(`Navigating to: ${path}`);
    onNavigate(path);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex items-center justify-around px-2 py-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={`flex-1 flex-col gap-1 h-auto py-2 px-2 ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
              onClick={() => handleNavigate(item.path)}
              data-testid={`nav-${item.id}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}