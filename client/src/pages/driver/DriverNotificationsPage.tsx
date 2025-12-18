import { useEffect, useMemo, useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { NotificationItem } from "@/modules/driver/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { BellRing, Check, MessageCircle, WalletCards, Info } from "lucide-react";

const notificationIcons: Record<NotificationItem["type"], React.ComponentType<{ className?: string }>> = {
  ride: BellRing,
  payment: WalletCards,
  system: Info,
  message: MessageCircle,
};

export default function DriverNotificationsPage() {
  const { toast } = useToast();
  const notificationsQuery = useDriverQuery("notifications", driverApi.getNotifications);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tab, setTab] = useState<NotificationItem["type"] | "all">("all");

  useEffect(() => {
    if (notificationsQuery.data) {
      setNotifications(notificationsQuery.data);
    }
  }, [notificationsQuery.data]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filteredNotifications = useMemo(() => {
    if (tab === "all") return notifications;
    return notifications.filter((notification) => notification.type === tab);
  }, [notifications, tab]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    toast({
      title: "All caught up",
      description: "You have no unread notifications.",
    });
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  return (
    <DriverLayout
      title="Notifications"
      subtitle="Stay informed about new rides, payouts, and system updates."
      actions={
        <Button variant="outline" size="sm" onClick={markAllRead} disabled={!unreadCount}>
          <Check className="mr-2 h-3.5 w-3.5" /> Mark all read
        </Button>
      }
    >
      {notificationsQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <Card className="border bg-card/80 shadow-sm">
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-lg">Inbox</CardTitle>
              <CardDescription>
                {unreadCount} unread · Filter by category or jump straight to actions.
              </CardDescription>
            </div>
            <Badge variant="outline" className="rounded-full px-3 text-xs">
              Synced now
            </Badge>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
              <TabsList className="mb-4 rounded-full bg-muted/60 p-1">
                <TabsTrigger value="all" className="rounded-full px-4 text-xs font-medium">
                  All
                </TabsTrigger>
                <TabsTrigger value="ride" className="rounded-full px-4 text-xs font-medium">
                  Rides
                </TabsTrigger>
                <TabsTrigger value="payment" className="rounded-full px-4 text-xs font-medium">
                  Payments
                </TabsTrigger>
                <TabsTrigger value="system" className="rounded-full px-4 text-xs font-medium">
                  System
                </TabsTrigger>
                <TabsTrigger value="message" className="rounded-full px-4 text-xs font-medium">
                  Messages
                </TabsTrigger>
              </TabsList>

              <TabsContent value={tab} className="space-y-4">
                {filteredNotifications.length ? (
                  filteredNotifications.map((notification) => {
                    const Icon = notificationIcons[notification.type];
                    return (
                      <div
                        key={notification.id}
                        className={`rounded-2xl border px-4 py-3 transition hover:border-primary/40 ${
                          notification.read ? "bg-muted/30" : "bg-primary/10"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <span className="mt-1 rounded-full bg-primary/10 p-2 text-primary">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="font-semibold">{notification.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {notification.description}
                              </p>
                              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                                <span>
                                  {formatDistanceToNow(new Date(notification.createdAt), {
                                    addSuffix: true,
                                  })}
                                </span>
                                <Separator orientation="vertical" className="h-4" />
                                <span className="capitalize">{notification.type}</span>
                              </div>
                            </div>
                          </div>
                          {!notification.read ? (
                            <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                              Mark read
                            </Button>
                          ) : null}
                        </div>
                        {notification.actionLabel && notification.actionLink ? (
                          <div className="mt-3">
                            <Button variant="outline" size="sm" className="text-xs">
                              {notification.actionLabel}
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30 text-sm text-muted-foreground">
                    No notifications in this category.
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </DriverLayout>
  );
}
