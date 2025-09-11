import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Phone, User, Car, CreditCard, ArrowRight, Truck } from "lucide-react";

// Form validation schemas
const loginSchema = z.object({
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be less than 15 digits")
    .regex(/^[+]?[0-9\s-()]+$/, "Please enter a valid phone number"),
});

const registerSchema = loginSchema.extend({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces"),
  vehicleNumber: z
    .string()
    .min(8, "Vehicle number is too short")
    .max(15, "Vehicle number is too long")
    .regex(/^[A-Z]{2}[\s-]?\d{2}[\s-]?[A-Z]{1,2}[\s-]?\d{4}$/i, "Please enter valid vehicle number (e.g., AP 20 AB 1234)")
    .transform(s => s.toUpperCase().replace(/[\s-]/g, ' ')),
  licenseNumber: z
    .string()
    .min(10, "License number must be at least 10 characters")
    .max(20, "License number is too long")
    .regex(/^[A-Z0-9]+$/i, "License number can only contain letters and numbers")
    .transform(s => s.toUpperCase()),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function DriverLoginPage() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const { toast } = useToast();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      phone: "",
      name: "",
      vehicleNumber: "",
      licenseNumber: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await apiRequest("POST", "/api/auth/login", {
        phone: data.phone,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.user.userType !== 'driver') {
        toast({
          title: "Access Denied",
          description: "This phone number is registered as a student. Please use the student login.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.user.name}!`,
      });
      // In a real app, store user session and redirect to driver dashboard
      console.log("Driver logged in:", data.user);
    },
    onError: (error: Error) => {
      toast({
        title: "Login Failed",
        description: error.message.includes("404") 
          ? "Phone number not found. Please register first." 
          : "Unable to login. Please try again.",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterForm) => {
      // First create the user account
      const userResponse = await apiRequest("POST", "/api/auth/register", {
        name: data.name,
        phone: data.phone,
        userType: "driver",
      });
      const userData = await userResponse.json();

      // Then create the driver profile
      const driverResponse = await apiRequest("POST", "/api/drivers", {
        userId: userData.user.id,
        vehicleNumber: data.vehicleNumber,
        licenseNumber: data.licenseNumber,
        currentLocation: null, // Will be set when driver goes online
      });
      const driverData = await driverResponse.json();

      return { user: userData.user, driver: driverData };
    },
    onSuccess: (data) => {
      toast({
        title: "Registration Successful",
        description: `Welcome to MBU AutoConnect, ${data.user.name}! Your driver account has been created.`,
      });
      // Auto-login after successful registration
      setIsLoginMode(true);
      loginForm.setValue("phone", data.user.phone);
      console.log("Driver registered:", { user: data.user, driver: data.driver });
    },
    onError: (error: Error) => {
      let errorMessage = "Unable to register. Please try again.";
      
      if (error.message.includes("400")) {
        if (error.message.includes("phone")) {
          errorMessage = "Phone number already exists. Please login instead.";
        } else if (error.message.includes("vehicle")) {
          errorMessage = "Vehicle number is already registered. Please use a different vehicle number.";
        } else if (error.message.includes("license")) {
          errorMessage = "License number is already registered. Please check your license number.";
        }
      }
      
      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const onLoginSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    loginForm.reset();
    registerForm.reset();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header Section */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-chart-3 rounded-2xl flex items-center justify-center">
              <Truck className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground">MBU AutoConnect</h1>
          <p className="text-muted-foreground">Driver Portal</p>
        </div>

        {/* Login/Register Card */}
        <Card data-testid="card-driver-auth">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isLoginMode ? "Driver Login" : "Join as Driver"}
            </CardTitle>
            <CardDescription>
              {isLoginMode 
                ? "Sign in to start accepting rides" 
                : "Create your driver account and start earning"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoginMode ? (
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="tel"
                              placeholder="Enter your registered phone number"
                              className="pl-10"
                              data-testid="input-phone"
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
                    data-testid="button-login"
                  >
                    {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    {!loginMutation.isPending && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </Form>
            ) : (
              <Form {...registerForm}>
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <FormField
                    control={registerForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="Enter your full name"
                              className="pl-10"
                              data-testid="input-name"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="tel"
                              placeholder="Enter your phone number"
                              className="pl-10"
                              data-testid="input-phone"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="vehicleNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Number</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Car className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="e.g., AP 20 AB 1234"
                              className="pl-10 uppercase"
                              data-testid="input-vehicle-number"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="licenseNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Driving License Number</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <CreditCard className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="Enter your license number"
                              className="pl-10 uppercase"
                              data-testid="input-license-number"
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
                    data-testid="button-register"
                  >
                    {registerMutation.isPending ? "Creating Account..." : "Create Driver Account"}
                    {!registerMutation.isPending && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </Form>
            )}

            {/* Toggle between login and register */}
            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {isLoginMode ? "New to MBU AutoConnect?" : "Already have an account?"}
                <Button 
                  variant="ghost" 
                  onClick={toggleMode} 
                  className="ml-1 p-0 h-auto font-medium text-chart-3 hover:underline"
                  data-testid="button-toggle-mode"
                >
                  {isLoginMode ? "Register here" : "Sign in here"}
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Student Login Link */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Are you a student?</p>
          <Link href="/student/login">
            <Button variant="outline" data-testid="link-student-login">
              Student Login
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Requirements Notice */}
        <div className="bg-chart-3/10 border border-chart-3/20 p-4 rounded-md">
          <h4 className="font-semibold text-foreground mb-2">Driver Requirements</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Valid driving license</li>
            <li>• Auto rickshaw registration</li>
            <li>• Active phone number</li>
            <li>• Campus approved vehicle</li>
          </ul>
        </div>

        {/* Help Text */}
        <div className="bg-muted/50 p-4 rounded-md text-center">
          <p className="text-xs text-muted-foreground">
            Need help with registration? Contact MBU Transport Office at <br />
            <span className="font-medium">transport@mbu.edu</span>
          </p>
        </div>
      </div>
    </div>
  );
}