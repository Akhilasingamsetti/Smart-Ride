import { useState, type ReactNode } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { SupportFaq } from "@/modules/driver/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Phone, MessagesSquare, Mail, LifeBuoy, Send } from "lucide-react";

export default function DriverSupportPage() {
  const { toast } = useToast();
  const faqsQuery = useDriverQuery("supportFaqs", driverApi.getSupportFaqs);
  const ticketsQuery = useDriverQuery("supportTickets", driverApi.getSupportTickets);
  const [issueType, setIssueType] = useState("payments");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast({
      title: "Support ticket submitted",
      description: "Our driver success team will call you within 10 minutes.",
    });
    event.currentTarget.reset();
  };

  return (
    <DriverLayout
      title="Help & support"
      subtitle="Reach our 24/7 driver success desk, browse FAQs, or raise a ticket."
    >
      <Tabs defaultValue="help" className="space-y-4">
        <TabsList className="w-fit rounded-full bg-muted/60 p-1">
          <TabsTrigger value="help" className="rounded-full px-4 text-xs font-medium">
            Support desk
          </TabsTrigger>
          <TabsTrigger value="tickets" className="rounded-full px-4 text-xs font-medium">
            My tickets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="help" className="grid gap-4 lg:grid-cols-[1.3fr,1fr]">
          <Card className="border bg-card/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Report an issue</CardTitle>
              <CardDescription>
                Provide details and we’ll connect you to the right specialist instantly.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <select
                      value={issueType}
                      onChange={(event) => setIssueType(event.target.value)}
                      className="w-full rounded-lg border bg-background p-2 text-sm shadow-sm focus:outline-none"
                    >
                      <option value="payments">Payments & payouts</option>
                      <option value="rider">Rider issue</option>
                      <option value="app">App or hardware</option>
                      <option value="safety">Safety concern</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Trip ID (optional)</label>
                    <Input name="trip" placeholder="e.g. RH-948103" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Describe the issue</label>
                  <Textarea name="description" rows={4} placeholder="Tell us what happened" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Attachments (optional)</label>
                  <Input type="file" multiple />
                </div>
                <Button type="submit" className="inline-flex items-center gap-2">
                  <Send className="h-4 w-4" /> Submit ticket
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border bg-card/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Contact channels</CardTitle>
              <CardDescription>Average response time under 2 minutes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ContactTile
                icon={<Phone className="h-5 w-5" />}
                title="Phone support"
                description="Call our Bengaluru command center for emergency help."
                actionLabel="Call now"
              />
              <ContactTile
                icon={<MessagesSquare className="h-5 w-5" />}
                title="Live chat"
                description="Chat with a driver experience manager right inside the app."
                actionLabel="Open chat"
              />
              <ContactTile
                icon={<Mail className="h-5 w-5" />}
                title="Email"
                description="Drop us details at drivers@smartride.com and we’ll reply within 1 hour."
                actionLabel="Email"
              />
            </CardContent>
          </Card>

          <Card className="border bg-card/80 shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Frequently asked questions</CardTitle>
              <CardDescription>Quick answers to popular driver questions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="space-y-3">
                {faqsQuery.data?.map((faq: SupportFaq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="rounded-xl border bg-muted/30 px-4">
                    <AccordionTrigger className="text-left text-sm font-semibold">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tickets">
          <Card className="border bg-card/80 shadow-sm">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-lg">My support tickets</CardTitle>
                <CardDescription>Track resolution progress on active conversations.</CardDescription>
              </div>
              <Badge variant="outline" className="rounded-full px-3 text-xs">
                {ticketsQuery.data?.length ?? 0} open
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticketsQuery.data?.length ? (
                ticketsQuery.data.map((ticket) => (
                  <div key={ticket.id} className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold">{ticket.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        Created {format(new Date(ticket.createdAt), "MMM d, h:mm a")} · Updated {format(new Date(ticket.lastUpdated), "MMM d, h:mm a")}
                      </p>
                    </div>
                    <Badge variant="outline" className={`rounded-full px-3 text-xs capitalize ${statusColor(ticket.status)}`}>
                      {ticket.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30 text-sm text-muted-foreground">
                  No tickets yet. Good job staying on top of your rides!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DriverLayout>
  );
}

function ContactTile({
  icon,
  title,
  description,
  actionLabel,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border bg-muted/30 p-4">
      <div className="flex items-start gap-3">
        <span className="rounded-full bg-primary/10 p-2 text-primary">
          {icon}
        </span>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Button variant="ghost" size="sm">
        {actionLabel}
      </Button>
    </div>
  );
}

function statusColor(status: "open" | "in-progress" | "resolved") {
  switch (status) {
    case "resolved":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-600";
    case "in-progress":
      return "border-amber-500/40 bg-amber-500/10 text-amber-600";
    default:
      return "border-primary/40 bg-primary/10 text-primary";
  }
}
