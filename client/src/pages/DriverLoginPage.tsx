import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { authenticateUser, MockAuthError } from "@/modules/auth/mockUsers";
import { Phone, CarFront, LogIn } from "lucide-react";

const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be less than 15 digits")
    .regex(/^[+]?[0-9\s-()]+$/, "Please enter a valid phone number"),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function DriverLoginPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (values: LoginInput) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return authenticateUser(values.phone, "driver");
    },
    onSuccess: (user) => {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("autoconnect:driver", JSON.stringify(user));
      }
      toast({
        title: "Logged in",
        description: `Welcome ${user.name}! Redirecting you to the driver console.`,
      });
      setLocation("/driver/dashboard");
    },
    onError: (error: Error) => {
      if (error instanceof MockAuthError) {
        if (error.code === "WRONG_PORTAL") {
          toast({
            title: "Wrong portal",
            description: "This phone belongs to a student. Use the student login page instead.",
            variant: "destructive",
          });
          return;
        }

        toast({
          title: "Login failed",
          description: "We couldn't find that phone number. Register your driver account first.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Login failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: LoginInput) => loginMutation.mutate(values);

  return (
    <div className="min-h-screen bg-gradient-to-b from-chart-3/10 via-background to-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-chart-3 text-white shadow-md">
            <CarFront className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-semibold text-foreground">Driver Sign In</h1>
          <p className="text-sm text-muted-foreground">Manage rides, availability, and your daily earnings.</p>
        </div>

        <Card className="shadow-lg border-border/60" data-testid="card-driver-login">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Use your registered phone number to access the driver console.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="Enter your phone number"
                            className="pl-10"
                            data-testid="input-driver-phone"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-chart-3 hover:bg-chart-3/90"
                  disabled={loginMutation.isPending}
                  data-testid="button-driver-login"
                >
                  {loginMutation.isPending ? "Signing in…" : "Sign In"}
                  <LogIn className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </Form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">New driver partner?</span>
              <Button variant="link" onClick={() => setLocation("/driver/register")}>Create account</Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-4 text-center text-sm text-muted-foreground">
          <span>Looking for student access?</span>{" "}
          <Button variant="link" onClick={() => setLocation("/student/login")}>Go to student login</Button>
        </div>
      </div>
    </div>
  );
}
