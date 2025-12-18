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
import { registerDriver, MockAuthError } from "@/modules/auth/mockUsers";
import { Phone, UserPlus, CarFront, IdCard } from "lucide-react";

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
  vehicleNumber: z
    .string()
    .trim()
    .min(8, "Vehicle number is too short")
    .max(15, "Vehicle number is too long")
    .regex(/^[A-Z]{2}\s?\d{2}\s?[A-Z]{1,2}\s?\d{4}$/i, "Use format like AP 20 AB 1234"),
  licenseNumber: z
    .string()
    .trim()
    .min(10, "License number must be at least 10 characters")
    .max(20, "License number is too long")
    .regex(/^[A-Z0-9]+$/i, "Only letters and numbers are allowed"),
});

type RegisterInput = z.infer<typeof registerSchema>;

export default function DriverRegisterPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      vehicleNumber: "",
      licenseNumber: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (values: RegisterInput) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return registerDriver({
        name: values.name,
        phone: values.phone,
        vehicleNumber: values.vehicleNumber,
        licenseNumber: values.licenseNumber,
      });
    },
    onSuccess: ({ user }) => {
      toast({
        title: "Driver account created",
        description: `Welcome aboard, ${user.name}! You can sign in now.`,
      });
      setLocation("/driver/login");
    },
    onError: (error: Error) => {
      const message =
        error instanceof MockAuthError && error.code === "ALREADY_EXISTS"
          ? "This phone number is already registered. Sign in instead."
          : "Unable to create your driver profile right now. Please try again.";
      toast({
        title: "Registration failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: RegisterInput) => registerMutation.mutate(values);

  return (
    <div className="min-h-screen bg-gradient-to-b from-chart-3/10 via-background to-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-chart-3 text-white shadow-md">
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-semibold text-foreground">Join as a Driver</h1>
          <p className="text-sm text-muted-foreground">Get verified to start accepting rides around campus.</p>
        </div>

        <Card className="shadow-lg border-border/60" data-testid="card-driver-register">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create your driver profile</CardTitle>
            <CardDescription>Provide accurate vehicle and license information for verification.</CardDescription>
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
                        <Input
                          {...field}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          inputMode="text"
                          maxLength={50}
                          data-testid="input-driver-name"
                        />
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
                            data-testid="input-driver-phone"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vehicleNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <CarFront className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            placeholder="e.g., AP 20 AB 1234"
                            className="pl-10 uppercase"
                            data-testid="input-driver-vehicle"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="licenseNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Driving License Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <IdCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            placeholder="Enter your license number"
                            className="pl-10 uppercase"
                            data-testid="input-driver-license"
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
                  disabled={registerMutation.isPending}
                  data-testid="button-driver-register"
                >
                  {registerMutation.isPending ? "Creating profile…" : "Create Driver Account"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Already registered?</span>
              <Button variant="link" onClick={() => setLocation("/driver/login")}>Sign in</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
