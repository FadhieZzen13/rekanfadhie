import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Check, Calendar, Trophy, FileText, ArrowRight, Sparkles, Clock, MapPin } from "lucide-react";

type SuccessType = "match-sent" | "meeting-scheduled" | "goal-completed" | "application-submitted";

export default function SuccessPages() {
  const [searchParams] = useSearchParams();
  const type = (searchParams.get("type") as SuccessType) || "match-sent";
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (type === "goal-completed") {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [type]);

  const renderMatchSent = () => (
    <div className="text-center animate-fade-in">
      <div className="w-24 h-24 bg-primary border-3 border-foreground rounded-full flex items-center justify-center mx-auto mb-6 shadow-brutal-lime">
        <Check size={48} className="text-foreground" />
      </div>
      <h1 className="text-3xl md:text-4xl font-display font-black mb-4">Match Request Sent!</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
        We've notified <span className="font-bold text-foreground">Sarah Ahmad</span>. 
        They'll respond within 24 hours.
      </p>

      <div className="bg-muted/30 border-3 border-foreground rounded-xl p-6 max-w-md mx-auto mb-8">
        <h3 className="font-display font-bold mb-4">While you wait:</h3>
        <ul className="text-left space-y-3">
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} />
            </div>
            <span>Explore campus resources in our library</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 bg-hot-pink border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} />
            </div>
            <span>Chat with our AI assistant for quick help</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 bg-electric-purple border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} />
            </div>
            <span>Complete your profile for better matches</span>
          </li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button variant="hero" size="lg" asChild>
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link to="/matching">Browse Other Mentors</Link>
        </Button>
      </div>
    </div>
  );

  const renderMeetingScheduled = () => (
    <div className="text-center animate-fade-in">
      <div className="w-24 h-24 bg-electric-purple border-3 border-foreground rounded-full flex items-center justify-center mx-auto mb-6 shadow-brutal-purple">
        <Calendar size={48} className="text-background" />
      </div>
      <h1 className="text-3xl md:text-4xl font-display font-black mb-4">Meeting Scheduled!</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Your mentoring session is confirmed
      </p>

      <div className="bg-background border-3 border-foreground rounded-xl p-6 max-w-md mx-auto mb-8 shadow-brutal-purple">
        <div className="flex items-center gap-4 mb-4">
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
            alt="Mentor"
            className="w-16 h-16 rounded-xl border-2 border-foreground object-cover"
          />
          <div className="text-left">
            <h3 className="font-display font-bold text-lg">Sarah Ahmad</h3>
            <p className="text-sm text-muted-foreground">Your Mentor</p>
          </div>
        </div>
        <div className="space-y-2 text-left border-t-2 border-foreground pt-4">
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-muted-foreground" />
            <span className="font-medium">Monday, September 18, 2024</span>
          </div>
          <div className="flex items-center gap-3">
            <Clock size={18} className="text-muted-foreground" />
            <span>3:00 PM - 4:00 PM (1 hour)</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin size={18} className="text-muted-foreground" />
            <span>Virtual (Google Meet)</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <Button variant="outline" size="sm">
          <Calendar size={16} />
          Add to Google Calendar
        </Button>
        <Button variant="outline" size="sm">
          <Calendar size={16} />
          Add to Apple Calendar
        </Button>
        <Button variant="outline" size="sm">
          <Calendar size={16} />
          Add to Outlook
        </Button>
      </div>

      <Button variant="hero" size="lg" asChild>
        <Link to="/dashboard">
          Back to Dashboard
          <ArrowRight size={18} />
        </Link>
      </Button>
    </div>
  );

  const renderGoalCompleted = () => (
    <div className="text-center animate-fade-in relative">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                backgroundColor: ["#C0FF00", "#FF006E", "#B721FF", "#FFD60A"][Math.floor(Math.random() * 4)],
                animation: `fall ${2 + Math.random() * 2}s linear forwards`,
                animationDelay: `${Math.random() * 0.5}s`,
                borderRadius: Math.random() > 0.5 ? "50%" : "0",
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      <div className="w-24 h-24 bg-bright-yellow border-3 border-foreground rounded-full flex items-center justify-center mx-auto mb-6 shadow-brutal-yellow animate-bounce">
        <Trophy size={48} className="text-foreground" />
      </div>
      <h1 className="text-3xl md:text-4xl font-display font-black mb-4">Goal Completed!</h1>
      
      <div className="bg-primary border-3 border-foreground rounded-xl p-4 max-w-md mx-auto mb-6 shadow-brutal-lime">
        <p className="font-display font-bold text-lg">"Attend first student organization meeting"</p>
      </div>

      <p className="text-lg text-muted-foreground mb-8">
        Amazing work! You're making great progress.
      </p>

      <div className="bg-muted/30 border-3 border-foreground rounded-xl p-6 max-w-md mx-auto mb-8">
        <div className="flex items-center justify-center gap-8">
          <div className="text-center">
            <p className="text-3xl font-display font-black text-primary">7</p>
            <p className="text-sm text-muted-foreground">of 12 goals</p>
          </div>
          <div className="w-px h-12 bg-foreground" />
          <div className="text-center">
            <p className="text-3xl font-display font-black text-hot-pink">58%</p>
            <p className="text-sm text-muted-foreground">completed</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button variant="hero" size="lg" asChild>
          <Link to="/dashboard">Set New Goal</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link to="/dashboard">View All Goals</Link>
        </Button>
      </div>
    </div>
  );

  const renderApplicationSubmitted = () => (
    <div className="text-center animate-fade-in">
      <div className="w-24 h-24 bg-primary border-3 border-foreground rounded-full flex items-center justify-center mx-auto mb-6 shadow-brutal-lime">
        <FileText size={48} className="text-foreground" />
      </div>
      <h1 className="text-3xl md:text-4xl font-display font-black mb-4">Application Submitted!</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
        We'll review your application within 3 business days. Check your email for updates.
      </p>

      <div className="bg-background border-3 border-foreground rounded-xl p-6 max-w-md mx-auto mb-8 shadow-brutal-purple">
        <h3 className="font-display font-bold mb-4">What happens next:</h3>
        <div className="space-y-4 text-left">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0 font-bold">
              1
            </div>
            <div>
              <p className="font-bold">Application Review</p>
              <p className="text-sm text-muted-foreground">1-2 business days</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-hot-pink border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-background">
              2
            </div>
            <div>
              <p className="font-bold">Training Materials Sent</p>
              <p className="text-sm text-muted-foreground">If approved</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-electric-purple border-2 border-foreground rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-background">
              3
            </div>
            <div>
              <p className="font-bold">Profile Goes Live</p>
              <p className="text-sm text-muted-foreground">Within 3 days</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button variant="hero" size="lg" asChild>
          <Link to="/">Return to Home</Link>
        </Button>
        <Button variant="outline" size="lg">
          Check Application Status
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="container py-16 md:py-24">
        <div className="max-w-2xl mx-auto">
          {type === "match-sent" && renderMatchSent()}
          {type === "meeting-scheduled" && renderMeetingScheduled()}
          {type === "goal-completed" && renderGoalCompleted()}
          {type === "application-submitted" && renderApplicationSubmitted()}
        </div>
      </main>

      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
