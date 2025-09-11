import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import ThemeToggle from "@/components/ThemeToggle";
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  Clock, 
  Settings, 
  Bell, 
  Shield,
  CreditCard,
  HelpCircle,
  LogOut
} from "lucide-react";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);

  // Mock user data - TODO: Replace with real data
  const userData = {
    id: 'user-1',
    name: 'Priya Sharma',
    phone: '+91 9876543210',
    email: 'priya.sharma@mbu.edu.in',
    studentId: 'MBU2024001',
    totalRides: 28,
    avgRating: 4.9,
    memberSince: 'March 2024',
  };

  const handleEditProfile = () => {
    console.log('Edit profile clicked');
    setIsEditing(!isEditing);
  };

  const handleSaveProfile = () => {
    console.log('Save profile clicked');
    setIsEditing(false);
  };

  const handleLogout = () => {
    console.log('Logout clicked');
    // TODO: Implement logout logic
  };

  const profileMenuItems = [
    { icon: CreditCard, label: 'Payment Methods', action: () => console.log('Payment methods') },
    { icon: Bell, label: 'Notification Settings', action: () => console.log('Notifications') },
    { icon: Shield, label: 'Privacy & Safety', action: () => console.log('Privacy') },
    { icon: HelpCircle, label: 'Help & Support', action: () => console.log('Help') },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Profile
              </CardTitle>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleEditProfile}
                  data-testid="button-edit-profile"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src="" alt={userData.name} />
                <AvatarFallback className="text-lg">
                  {userData.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        defaultValue={userData.name}
                        data-testid="input-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        defaultValue={userData.email}
                        data-testid="input-email"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-xl font-bold text-foreground" data-testid="text-user-name">
                      {userData.name}
                    </h2>
                    <p className="text-muted-foreground">ID: {userData.studentId}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{userData.avgRating}</span>
                      <span className="text-sm text-muted-foreground">
                        • {userData.totalRides} rides
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              <Badge variant="secondary" className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Since {userData.memberSince}
              </Badge>
            </div>

            {isEditing && (
              <div className="flex gap-2">
                <Button onClick={handleSaveProfile} data-testid="button-save-profile">
                  Save Changes
                </Button>
                <Button variant="outline" onClick={handleEditProfile}>
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{userData.phone}</p>
                <p className="text-sm text-muted-foreground">Mobile number</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{userData.email}</p>
                <p className="text-sm text-muted-foreground">Email address</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Get booking updates and alerts</p>
                </div>
              </div>
              <Switch 
                checked={notifications}
                onCheckedChange={setNotifications}
                data-testid="switch-notifications"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Location Sharing</p>
                  <p className="text-sm text-muted-foreground">Share location for better pickup</p>
                </div>
              </div>
              <Switch 
                checked={locationSharing}
                onCheckedChange={setLocationSharing}
                data-testid="switch-location"
              />
            </div>
          </CardContent>
        </Card>

        {/* Profile Menu */}
        <Card className="mb-6">
          <CardContent className="p-0">
            {profileMenuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  className="w-full flex items-center gap-3 p-4 hover-elevate text-left border-b last:border-b-0"
                  onClick={item.action}
                  data-testid={`button-${item.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                >
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <span className="font-medium text-foreground">{item.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Logout Button */}
        <Button 
          variant="destructive" 
          className="w-full"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}