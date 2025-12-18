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
import { registerStudent, MockAuthError } from "@/modules/auth/mockUsers";
import { Phone, UserPlus, Pencil } from "lucide-react";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be less than 15 digits")
    .regex(/^[+]?[0-9\s-()]+$/, "Please enter a valid phone number"),
});

type RegisterInput = z.infer<typeof registerSchema>;

export default function StudentRegisterPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", phone: "" },
  });

  const registerMutation = useMutation({
    mutationFn: async (values: RegisterInput) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return registerStudent(values);
    },
    onSuccess: (user) => {
      toast({
        title: "Account created",
        description: `Welcome to AutoConnect, ${user.name}! You can sign in now.`,
      });
      setLocation("/student/login");
    },
    onError: (error: Error) => {
      const message =
        error instanceof MockAuthError && error.code === "ALREADY_EXISTS"
          ? "A student with this phone number already exists. Try signing in instead."
          : "Unable to create your account right now. Please try again.";
      toast({
        title: "Registration failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: RegisterInput) => registerMutation.mutate(values);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-semibold text-foreground">Join MBU AutoConnect</h1>
          <p className="text-sm text-muted-foreground">Create your student account to start booking campus rides.</p>
        </div>

        <Card className="shadow-lg border-border/60" data-testid="card-student-register">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create your account</CardTitle>
            <CardDescription>Use your mobile number to sign up. No password required.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Pencil className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            inputMode="text"
                            maxLength={50}
                            className="pl-10"
                            data-testid="input-student-name"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                            data-testid="input-student-phone"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={registerMutation.isPending}
                  data-testid="button-student-register"
                >
                  {registerMutation.isPending ? "Creating account…" : "Create Account"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Already have an account?</span>
              <Button variant="link" onClick={() => setLocation("/student/login")}>
                Sign in
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
