import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";
import MentorOnboarding from "./pages/MentorOnboarding";
import MentorMatching from "./pages/MentorMatching";
import MenteeMatching from "./pages/MenteeMatching";
import MentorProfile from "./pages/MentorProfile";
import Chatbot from "./pages/Chatbot";
import StudentDashboard from "./pages/StudentDashboard";
import MentorDashboard from "./pages/MentorDashboard";
import Settings from "./pages/Settings";
import SuccessPages from "./pages/SuccessPages";
import Messages from "./pages/Messages";
import Feedback from "./pages/Feedback";
import Profile from "./pages/Profile";
import VerifyEmail from "./pages/VerifyEmail";

const MatchingPage = () => {
  const { user } = useAuth();
  return user?.role === "MENTOR" ? <MentorMatching /> : <MenteeMatching />;
};

const queryClient = new QueryClient();

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/onboarding" element={<ProtectedRoute requireVerified={false}><Onboarding /></ProtectedRoute>} />
        <Route path="/mentor-onboarding" element={<ProtectedRoute requiredRole="MENTOR" requireVerified={false}><MentorOnboarding /></ProtectedRoute>} />
        <Route path="/matching" element={<MatchingPage />} />
        <Route path="/mentor/:id" element={<MentorProfile />} />
        <Route path="/chat" element={<ProtectedRoute requireVerified={false}><Chatbot /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute requiredRole="STUDENT" requireVerified={false}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/mentor-dashboard" element={<ProtectedRoute requiredRole="MENTOR" requireVerified={false}><MentorDashboard /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute requireVerified={false}><Settings /></ProtectedRoute>} />
        <Route path="/success" element={<SuccessPages />} />
        <Route path="/messages" element={<ProtectedRoute requireVerified={false}><Messages /></ProtectedRoute>} />
        <Route path="/feedback" element={<ProtectedRoute requireVerified={false}><Feedback /></ProtectedRoute>} />
        <Route path="/profile/:id" element={<ProtectedRoute requireVerified={false}><Profile /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
