import { useEffect, useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { DriverSettings } from "@/modules/driver/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ThemeToggle from "@/components/ThemeToggle";

export default function DriverSettingsPage() {
  const { toast } = useToast();
  const settingsQuery = useDriverQuery("settings", driverApi.getSettings);
  const [settings, setSettings] = useState<DriverSettings | null>(null);

  useEffect(() => {
    if (settingsQuery.data) {
      setSettings(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  const updateSettings = (partial: Partial<DriverSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  const handleSave = () => {
    toast({
      title: "Preferences saved",
      description: "We applied your notification and privacy preferences instantly.",
    });
  };

  if (!settings) {
    return (
      <DriverLayout title="Settings" subtitle="Configure notifications, privacy, and accessibility.">
        <Skeleton className="h-80 rounded-2xl" />
      </DriverLayout>
    );
  }

  return (
    <DriverLayout
      title="Settings & preferences"
      subtitle="Control how SmartRide works for you across devices and shifts."
      actions={<ThemeToggle />}
    >
      <Tabs defaultValue="preferences" className="space-y-4">
        <TabsList className="w-fit rounded-full bg-muted/60 p-1">
          <TabsTrigger value="preferences" className="rounded-full px-4 text-xs font-medium">
            Preferences
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-full px-4 text-xs font-medium">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" className="rounded-full px-4 text-xs font-medium">
            Privacy
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="space-y-4">
          <Card className="border bg-card/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Theme & language</CardTitle>
              <CardDescription>Switch dark/light mode or follow system defaults.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Theme</Label>
                <RadioGroup
                  value={settings.theme}
                  onValueChange={(value) => updateSettings({ theme: value as DriverSettings["theme"] })}
                  className="grid gap-3 md:grid-cols-3"
                >
                  <Label className="flex cursor-pointer flex-col gap-2 rounded-xl border p-3" htmlFor="light">
                    <RadioGroupItem value="light" id="light" />
                    Light
                  </Label>
                  <Label className="flex cursor-pointer flex-col gap-2 rounded-xl border p-3" htmlFor="dark">
                    <RadioGroupItem value="dark" id="dark" />
                    Dark
                  </Label>
                  <Label className="flex cursor-pointer flex-col gap-2 rounded-xl border p-3" htmlFor="system">
                    <RadioGroupItem value="system" id="system" />
                    System
                  </Label>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={settings.language} onValueChange={(value) => updateSettings({ language: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English (India)">English (India)</SelectItem>
                    <SelectItem value="Hindi">Hindi</SelectItem>
                    <SelectItem value="Kannada">Kannada</SelectItem>
                    <SelectItem value="Tamil">Tamil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                <div>
                  <p className="text-sm font-semibold">Auto-accept ride requests</p>
                  <p className="text-xs text-muted-foreground">
                    Enables instant ride acceptance during high-demand hours.
                  </p>
                </div>
                <Switch
                  checked={settings.autoAcceptRides}
                  onCheckedChange={(checked) => updateSettings({ autoAcceptRides: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card className="border bg-card/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Notification channels</CardTitle>
              <CardDescription>Decide what alerts reach you in-app and via SMS.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(settings.notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                  <div>
                    <p className="text-sm font-semibold">{titleCase(key)}</p>
                    <p className="text-xs text-muted-foreground">
                      {notificationDescription[key as keyof DriverSettings["notifications"]]}
                    </p>
                  </div>
                  <Switch
                    checked={value}
                    onCheckedChange={(checked) =>
                      updateSettings({
                        notifications: { ...settings.notifications, [key]: checked },
                      })
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          <Card className="border bg-card/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Privacy controls</CardTitle>
              <CardDescription>Manage what information other riders and SmartRide can see.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(settings.privacy).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                  <div>
                    <p className="text-sm font-semibold">{titleCase(key)}</p>
                    <p className="text-xs text-muted-foreground">
                      {privacyDescription[key as keyof DriverSettings["privacy"]]}
                    </p>
                  </div>
                  <Switch
                    checked={value}
                    onCheckedChange={(checked) =>
                      updateSettings({
                        privacy: { ...settings.privacy, [key]: checked },
                      })
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" size="sm">
          Reset
        </Button>
        <Button size="sm" onClick={handleSave}>
          Save preferences
        </Button>
      </div>
    </DriverLayout>
  );
}

const notificationDescription: Record<keyof DriverSettings["notifications"], string> = {
  newRides: "Alerts for new ride requests and surge recommendations.",
  payments: "Payout confirmations, wallet updates, and reminders.",
  promotions: "Incentives, contests, and limited-time campaigns.",
  productUpdates: "Product improvements and policy announcements.",
};

const privacyDescription: Record<keyof DriverSettings["privacy"], string> = {
  showProfilePicture: "Show your profile picture to riders before pickup.",
  shareLocation: "Share live location with SmartRide support for safety.",
  shareAnalytics: "Allow anonymized trip data for product improvements.",
};

function titleCase(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/^[a-z]/, (match) => match.toUpperCase())
    .replace(/\b\w/g, (match) => match.toUpperCase());
}
