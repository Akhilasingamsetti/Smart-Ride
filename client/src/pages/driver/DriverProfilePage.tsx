import { useEffect, useRef, useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { DriverDocument, DriverProfile } from "@/modules/driver/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle2, FileWarning, UploadCloud, ShieldCheck, MapPinned } from "lucide-react";

export default function DriverProfilePage() {
  const { toast } = useToast();
  const profileQuery = useDriverQuery("profile", driverApi.getProfile);
  const [profile, setProfile] = useState<DriverProfile | null>(null);

  useEffect(() => {
    if (profileQuery.data) {
      setProfile(profileQuery.data);
    }
  }, [profileQuery.data]);

  const handleProfileUpdate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (!profile) return;

    setProfile((prev) =>
      prev
        ? {
            ...prev,
            phone: formData.get("phone") as string,
            email: formData.get("email") as string,
            serviceAreas: (formData.get("areas") as string).split(",").map((item) => item.trim()),
          }
        : prev,
    );

    toast({
      title: "Profile updated",
      description: "Changes saved. Verification will reflect in a few minutes.",
    });
  };

  const handleDocumentUpload = (document: DriverDocument, file: File) => {
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            documents: prev.documents.map((doc) =>
              doc.id === document.id
                ? { ...doc, status: "pending", updatedAt: new Date().toISOString() }
                : doc,
            ),
          }
        : prev,
    );

    toast({
      title: `${document.name} uploaded`,
      description: `${file.name} received. Our compliance team will verify within 24 hours.`,
    });
  };

  if (profileQuery.isLoading || !profile) {
    return (
      <DriverLayout title="Profile" subtitle="Manage your information and documents.">
        <Skeleton className="h-64 rounded-2xl" />
      </DriverLayout>
    );
  }

  return (
    <DriverLayout
      title="Driver profile & documents"
      subtitle="Keep your personal, vehicle, and compliance information up to date."
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr,1.6fr]">
        <Card className="border bg-card/80 shadow-sm">
          <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-2 border-primary/40">
                <AvatarImage src={profile.avatar} alt={profile.name} />
                <AvatarFallback>{profile.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">{profile.name}</CardTitle>
                <CardDescription>
                  {profile.vehicle.make} {profile.vehicle.model} · {profile.vehicle.licensePlate}
                </CardDescription>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="rounded-full border-emerald-500/40 bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                    {profile.verificationStatus}
                  </Badge>
                  <Badge variant="outline" className="rounded-full">
                    Level {profile.level}
                  </Badge>
                  <Badge variant="outline" className="rounded-full">
                    {profile.languages.join(" · ")}
                  </Badge>
                </div>
              </div>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  Edit profile
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Update contact details</DialogTitle>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleProfileUpdate}>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" defaultValue={profile.phone} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" defaultValue={profile.email} type="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="areas">Service areas</Label>
                    <Textarea
                      id="areas"
                      name="areas"
                      defaultValue={profile.serviceAreas.join(", ")}
                      rows={3}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <Separator />
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs uppercase text-muted-foreground">Contact</p>
              <p className="font-medium">{profile.phone}</p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Service areas</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {profile.serviceAreas.map((area) => (
                  <Badge key={area} variant="outline" className="rounded-full">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Preferred rider rating</p>
              <p className="font-medium">{profile.preferredRiderRating.toFixed(1)}+</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border bg-card/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Profile details</CardTitle>
            <CardDescription>Vehicle credentials, compliance documents, and safety settings.</CardDescription>
          </CardHeader>
          <Tabs defaultValue="personal" className="px-6 pb-6">
            <TabsList className="mb-4 rounded-full bg-muted/60 p-1">
              <TabsTrigger value="personal" className="rounded-full px-4 text-xs font-medium">
                Personal
              </TabsTrigger>
              <TabsTrigger value="vehicle" className="rounded-full px-4 text-xs font-medium">
                Vehicle
              </TabsTrigger>
              <TabsTrigger value="documents" className="rounded-full px-4 text-xs font-medium">
                Documents
              </TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Languages</p>
                  <p className="mt-1 font-medium">{profile.languages.join(", ")}</p>
                </div>
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Joined</p>
                  <p className="mt-1 font-medium">{format(new Date(profile.joinedAt), "MMM d, yyyy")}</p>
                </div>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Share profile picture</p>
                    <p className="text-sm text-muted-foreground">Hide your picture during late-night rides.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="vehicle" className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Model</p>
                  <p className="mt-1 font-medium">
                    {profile.vehicle.make} {profile.vehicle.model}
                  </p>
                  <p className="text-xs text-muted-foreground">{profile.vehicle.year} · {profile.vehicle.color}</p>
                </div>
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-xs uppercase text-muted-foreground">License plate</p>
                  <p className="mt-1 font-medium">{profile.vehicle.licensePlate}</p>
                  <p className="text-xs text-muted-foreground">Capacity {profile.vehicle.capacity} passengers</p>
                </div>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4">
                <div className="flex items-start gap-3">
                  <MapPinned className="mt-1 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Navigation preference</p>
                    <p className="font-medium">Google Maps</p>
                    <p className="text-xs text-muted-foreground">Change this in Settings &gt; Navigation providers.</p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <ScrollArea className="h-[320px] pr-4">
                <div className="space-y-4">
                  {profile.documents.map((document) => (
                    <DocumentRow
                      key={document.id}
                      document={document}
                      onUpload={(file) => handleDocumentUpload(document, file)}
                    />
                  ))}
                </div>
              </ScrollArea>
              <p className="text-xs text-muted-foreground">
                Upload scans in PDF or JPEG format. If a document is expiring soon we will alert you in notifications.
              </p>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </DriverLayout>
  );
}

interface DocumentRowProps {
  document: DriverDocument;
  onUpload: (file: File) => void;
}

function DocumentRow({ document, onUpload }: DocumentRowProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(file);
      event.target.value = "";
    }
  };

  const statusStyles: Record<DriverDocument["status"], string> = {
    verified: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600",
    pending: "border-amber-500/40 bg-amber-500/10 text-amber-600",
    expired: "border-rose-500/40 bg-rose-500/10 text-rose-600",
    rejected: "border-rose-500/40 bg-rose-500/10 text-rose-600",
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-semibold">{document.name}</p>
        <p className="text-xs text-muted-foreground">
          Updated {format(new Date(document.updatedAt), "MMM d, yyyy")} · Expires {document.expiryDate ? format(new Date(document.expiryDate), "MMM yyyy") : "—"}
        </p>
        {document.status === "pending" ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-amber-600">
            <FileWarning className="h-3.5 w-3.5" /> Waiting for verification
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={`rounded-full px-3 text-xs capitalize ${statusStyles[document.status]}`}>
          {document.status}
        </Badge>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2"
        >
          <UploadCloud className="h-4 w-4" /> Upload
        </Button>
        <Button variant="ghost" size="sm" className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" /> View
        </Button>
      </div>
    </div>
  );
}
