import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";
import { authService } from "@/services/auth.service";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"verifying" | "success" | "error" | "resent">("verifying");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const navigate = useNavigate();

  const token = searchParams.get("token");

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    } else {
      setStatus("error");
      setMessage("Invalid verification link");
    }
  }, [token]);

  const verifyEmail = async (token: string) => {
    try {
      const response = await authService.verifyEmail(token);
      
      // If user data and tokens are returned, auto-login
      if (response.data.user && response.data.tokens) {
        localStorage.setItem('accessToken', response.data.tokens.accessToken);
        localStorage.setItem('refreshToken', response.data.tokens.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      setStatus("success");
      setMessage(response.data.alreadyVerified 
        ? "Your email is already verified! Redirecting to dashboard..."
        : "Your email has been verified successfully! Redirecting..."
      );
      
      setTimeout(() => {
        // Force reload to update auth context
        window.location.href = response.data.user?.role === 'MENTOR' ? '/mentor-dashboard' : '/dashboard';
      }, 2000);
    } catch (error: any) {
      setStatus("error");
      const errorMsg = error.response?.data?.message || "Verification failed. The link may be invalid or expired.";
      setMessage(errorMsg);
      
      // Auto-populate email from localStorage if available (from recent registration)
      const storedEmail = localStorage.getItem('pendingVerificationEmail');
      if (storedEmail) {
        setEmail(storedEmail);
      }
    }
  };

  const handleResendEmail = async () => {
    if (!email || !email.includes("@")) {
      setMessage("Please enter a valid email address");
      return;
    }
    
    setIsResending(true);
    try {
      await authService.resendVerificationEmail(email);
      setStatus("resent");
      setMessage(`Verification email has been resent to ${email}! Please check your inbox and spam folder.`);
    } catch (error: any) {
      setStatus("error");
      setMessage(error.response?.data?.message || "Failed to resend email. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="max-w-md w-full brutal-card bg-background p-8 text-center">
          {status === "verifying" && (
            <>
              <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin text-primary" />
              <h1 className="font-display text-2xl font-bold mb-2">Verifying your email...</h1>
              <p className="text-muted-foreground">Please wait while we verify your account.</p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-primary" />
              <h1 className="font-display text-2xl font-bold mb-2">Email Verified!</h1>
              <p className="text-muted-foreground mb-4">{message}</p>
              <p className="text-sm text-muted-foreground">Redirecting to onboarding...</p>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
              <h1 className="font-display text-2xl font-bold mb-2">Verification Failed</h1>
              <p className="text-muted-foreground mb-6">{message}</p>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Enter your email to resend verification</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@student.upm.edu.my"
                    className="flex h-11 w-full rounded-lg border-2 border-foreground bg-background px-3 py-2 text-sm font-medium shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  />
                </div>
                <Button 
                  onClick={handleResendEmail} 
                  className="w-full"
                  disabled={isResending || !email}
                >
                  {isResending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 h-4 w-4" />
                      Resend Verification Email
                    </>
                  )}
                </Button>
              </div>
            </>
          )}

          {status === "resent" && (
            <>
              <Mail className="w-16 h-16 mx-auto mb-4 text-primary" />
              <h1 className="font-display text-2xl font-bold mb-2">Email Sent!</h1>
              <p className="text-muted-foreground mb-4">{message}</p>
              <p className="text-sm text-muted-foreground">Check your spam folder if you don't see it.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
