import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, MessageSquare, LogOut, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input-field";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/auth.service";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, login, register, logout } = useAuth();
  const { toast } = useToast();

  // Dynamic nav links based on auth status
  const navLinks = [
    { name: "Home", href: "/", show: !isAuthenticated }, // Only show for guests
    { name: user?.role === "MENTOR" ? "Find Mentees" : "Find Mentor", href: "/matching", show: true }, // Role-aware text
    { name: "Dashboard", href: user?.role === "MENTOR" ? "/mentor-dashboard" : "/dashboard", show: isAuthenticated },
    { name: "Messages", href: "/messages", show: isAuthenticated },
    { name: "AI Chat", href: "/chat", show: isAuthenticated },
  ].filter(link => link.show);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "STUDENT" as "STUDENT" | "MENTOR",
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
      setShowLoginDialog(false);
      
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      
      // Reset form
      setLoginForm({ email: "", password: "" });
      
      // Force reload to update auth state and redirect
      setTimeout(() => {
        const currentUser = authService.getCurrentUser();
        if (currentUser?.role === "STUDENT") {
          // Check if onboarding is completed
          const onboardingCompleted = currentUser?.profile?.onboardingCompleted;
          if (!onboardingCompleted) {
            window.location.href = "/onboarding";
          } else {
            window.location.href = "/dashboard";
          }
        } else if (currentUser?.role === "MENTOR") {
          // Check if onboarding is completed for mentors too
          const onboardingCompleted = currentUser?.profile?.onboardingCompleted;
          if (!onboardingCompleted) {
            window.location.href = "/mentor-onboarding";
          } else {
            window.location.href = "/mentor-dashboard";
          }
        } else {
          window.location.href = "/";
        }
      }, 100);
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.response?.data?.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const errors: Record<string, string> = {};
    
    if (!registerForm.fullName.trim() || registerForm.fullName.length < 2) {
      errors.fullName = "Full name must be at least 2 characters";
    }
    
    if (!registerForm.email.includes("@")) {
      errors.email = "Please enter a valid email address";
    }
    
    // Strong password validation
    if (registerForm.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(registerForm.password)) {
      errors.password = "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(registerForm.password)) {
      errors.password = "Password must contain at least one lowercase letter";
    } else if (!/[0-9]/.test(registerForm.password)) {
      errors.password = "Password must contain at least one number";
    }
    
    if (!registerForm.role) {
      errors.role = "Please select a role";
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors({});
    setIsLoading(true);
    try {
      const registeredEmail = registerForm.email;
      const registeredRole = registerForm.role;
      
      // Store email in localStorage for verification page
      localStorage.setItem('pendingVerificationEmail', registeredEmail);
      
      await register(registerForm);
      setShowRegisterDialog(false);
      toast({
        title: "Account created!",
        description: "Welcome! Let's set up your profile.",
        duration: 5000,
      });
      // Reset form
      setRegisterForm({
        fullName: "",
        email: "",
        password: "",
        role: "STUDENT",
      });
      
      // Redirect to onboarding after successful registration
      if (registeredRole === "STUDENT") {
        navigate("/onboarding");
      } else if (registeredRole === "MENTOR") {
        navigate("/mentor-onboarding");
      }
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      
      // Reset all forms
      setLoginForm({ email: "", password: "" });
      setRegisterForm({
        fullName: "",
        email: "",
        password: "",
        role: "STUDENT",
      });
      setValidationErrors({});
      
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      
      navigate("/", { replace: true });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Something went wrong",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-background border-b-4 border-foreground">
      <div className="container mx-auto">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-display text-3xl font-bold tracking-tighter">
              rekan
            </span>
            <span className="hidden sm:inline-block bg-primary text-primary-foreground px-2 py-0.5 text-xs font-bold rounded border-2 border-foreground">
              BETA
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={cn(
                  "brutal-link font-display font-semibold transition-colors text-sm",
                  location.pathname === link.href
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Button variant="ghost" size="icon" asChild>
                  <Link to="/messages">
                    <MessageSquare size={20} />
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <User size={20} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="border-3 border-foreground shadow-brutal-lime">
                    <div className="px-2 py-1.5">
                      <p className="font-display font-medium text-sm">{user?.profile?.fullName || user?.email}</p>
                      <p className="text-xs text-muted-foreground">{user?.role}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to={`/profile/${user?.id}`} className="font-display font-medium cursor-pointer">My Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link 
                        to={user?.role === "MENTOR" ? "/mentor-dashboard" : "/dashboard"} 
                        className="font-display font-medium cursor-pointer"
                      >
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/messages" className="font-display font-medium cursor-pointer">Messages</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="font-display font-medium cursor-pointer">
                        <SettingsIcon className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      className="font-display font-medium cursor-pointer text-destructive"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Log Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">Sign In</Button>
                  </DialogTrigger>
                  <DialogContent className="border-4 border-foreground shadow-brutal">
                    <DialogHeader>
                      <DialogTitle className="font-display text-2xl">Welcome Back!</DialogTitle>
                      <DialogDescription>Sign in to your Rekan account</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={loginForm.email}
                          onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                          required
                          className="brutal-input"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                          required
                          className="brutal-input"
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Signing in..." : "Sign In"}
                      </Button>
                      <div className="text-center text-sm">
                        <span className="text-muted-foreground">Didn't receive verification email? </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (loginForm.email) {
                              authService.resendVerificationEmail(loginForm.email)
                                .then(() => {
                                  toast({
                                    title: "Email sent!",
                                    description: `Verification email sent to ${loginForm.email}`,
                                  });
                                })
                                .catch((error) => {
                                  toast({
                                    title: "Failed to send",
                                    description: error.response?.data?.message || "Please try again",
                                    variant: "destructive",
                                  });
                                });
                            } else {
                              toast({
                                title: "Email required",
                                description: "Please enter your email address first",
                                variant: "destructive",
                              });
                            }
                          }}
                          className="text-primary hover:underline font-medium"
                        >
                          Resend email
                        </button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={showRegisterDialog} onOpenChange={setShowRegisterDialog}>
                  <DialogTrigger asChild>
                    <Button variant="default" size="sm">Get Started</Button>
                  </DialogTrigger>
                  <DialogContent className="border-4 border-foreground shadow-brutal">
                    <DialogHeader>
                      <DialogTitle className="font-display text-2xl">Create Account</DialogTitle>
                      <DialogDescription>Join Rekan and start your mentorship journey</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={registerForm.fullName}
                          onChange={(e) => {
                            setRegisterForm({ ...registerForm, fullName: e.target.value });
                            setValidationErrors({ ...validationErrors, fullName: "" });
                          }}
                          required
                          className="brutal-input"
                          placeholder="Your full name"
                        />
                        {validationErrors.fullName && (
                          <p className="text-xs text-destructive">{validationErrors.fullName}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-email">Email</Label>
                        <Input
                          id="reg-email"
                          type="email"
                          value={registerForm.email}
                          onChange={(e) => {
                            setRegisterForm({ ...registerForm, email: e.target.value });
                            setValidationErrors({ ...validationErrors, email: "" });
                          }}
                          required
                          className="brutal-input"
                          placeholder="your.email@student.upm.edu.my"
                        />
                        {validationErrors.email && (
                          <p className="text-xs text-destructive">{validationErrors.email}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-password">Password</Label>
                        <Input
                          id="reg-password"
                          type="password"
                          value={registerForm.password}
                          onChange={(e) => {
                            setRegisterForm({ ...registerForm, password: e.target.value });
                            setValidationErrors({ ...validationErrors, password: "" });
                          }}
                          required
                          minLength={8}
                          className="brutal-input"
                          placeholder="Min 8 chars, 1 uppercase, 1 number"
                        />
                        {validationErrors.password && (
                          <p className="text-xs text-destructive">{validationErrors.password}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">I want to be a</Label>
                        <select
                          id="role"
                          value={registerForm.role}
                          onChange={(e) => {
                            setRegisterForm({ ...registerForm, role: e.target.value as "STUDENT" | "MENTOR" });
                            setValidationErrors({ ...validationErrors, role: "" });
                          }}
                          className="flex h-11 w-full rounded-lg border-2 border-foreground bg-background px-3 py-2 text-sm font-medium shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          required
                        >
                          <option value="STUDENT">Student (Find mentors)</option>
                          <option value="MENTOR">Mentor (Share knowledge)</option>
                        </select>
                        {validationErrors.role && (
                          <p className="text-xs text-destructive">{validationErrors.role}</p>
                        )}
                      </div>
                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Creating account..." : "Create Account"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 border-3 border-foreground rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "md:hidden fixed inset-x-0 top-20 bg-background border-b-4 border-foreground transition-all duration-300 overflow-hidden",
          isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="container py-6 flex flex-col gap-3">
          {navLinks.map((link, index) => (
            <Link
              key={link.name}
              to={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "font-display font-semibold text-lg p-3 border-3 border-foreground rounded-lg transition-all duration-200 opacity-0",
                isOpen && "animate-fade-in",
                location.pathname === link.href ? "bg-primary" : "hover:bg-muted"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {link.name}
            </Link>
          ))}
          
          {/* Mobile Auth Buttons */}
          <div className="flex gap-3 mt-4">
            {isAuthenticated ? (
              <>
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/messages" onClick={() => setIsOpen(false)}>
                    <MessageSquare size={18} className="mr-2" />
                    Messages
                  </Link>
                </Button>
                <Button 
                  variant="default" 
                  className="flex-1" 
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                >
                  <LogOut size={18} className="mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setIsOpen(false);
                    setShowLoginDialog(true);
                  }}
                >
                  Sign In
                </Button>
                <Button 
                  variant="default" 
                  className="flex-1"
                  onClick={() => {
                    setIsOpen(false);
                    setShowRegisterDialog(true);
                  }}
                >
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
