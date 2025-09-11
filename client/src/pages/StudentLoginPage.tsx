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
import { Phone, User, BookOpen, ArrowRight } from "lucide-react";

// Form validation schema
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
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function StudentLoginPage() {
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
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.user.name}!`,
      });
      // In a real app, store user session and redirect to dashboard
      console.log("User logged in:", data.user);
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
      const response = await apiRequest("POST", "/api/auth/register", {
        ...data,
        userType: "student",
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Registration Successful",
        description: `Welcome to MBU AutoConnect, ${data.user.name}!`,
      });
      // Auto-login after successful registration
      setIsLoginMode(true);
      loginForm.setValue("phone", data.user.phone);
      console.log("User registered:", data.user);
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message.includes("400") 
          ? "Phone number already exists. Please login instead." 
          : "Unable to register. Please try again.",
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
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground">MBU AutoConnect</h1>
          <p className="text-muted-foreground">Student Portal</p>
        </div>

        {/* Login/Register Card */}
        <Card data-testid="card-student-auth">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isLoginMode ? "Welcome Back" : "Join MBU AutoConnect"}
            </CardTitle>
            <CardDescription>
              {isLoginMode 
                ? "Sign in to book your auto rides" 
                : "Create your student account to get started"}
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
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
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
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={registerMutation.isPending}
                    data-testid="button-register"
                  >
                    {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                    {!registerMutation.isPending && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </Form>
            )}

            {/* Toggle between login and register */}
            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {isLoginMode ? "Don't have an account?" : "Already have an account?"}
                <Button 
                  variant="ghost" 
                  onClick={toggleMode} 
                  className="ml-1 p-0 h-auto font-medium text-primary hover:underline"
                  data-testid="button-toggle-mode"
                >
                  {isLoginMode ? "Sign up here" : "Sign in here"}
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Driver Login Link */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Are you a driver?</p>
          <Link href="/driver/login">
            <Button variant="outline" data-testid="link-driver-login">
              Driver Login
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Help Text */}
        <div className="bg-muted/50 p-4 rounded-md text-center">
          <p className="text-xs text-muted-foreground">
            Need help? Contact MBU IT Support at <br />
            <span className="font-medium">support@mbu.edu</span>
          </p>
        </div>
      </div>
    </div>
  );
}