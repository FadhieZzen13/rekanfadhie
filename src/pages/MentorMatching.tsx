import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { MENTORS } from "@/data/mockData";
import { PageTransition } from "@/components/layout/PageTransition";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Star, 
  Heart, 
  MessageCircle, 
  User, 
  Filter, 
  ArrowUpDown,
  Sparkles,
  RefreshCw,
  CheckCircle,
  Send,
  Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MentorMatching() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const isVerified = isAuthenticated && user?.isVerified;
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [sortBy, setSortBy] = useState("match");
  const [savedMentors, setSavedMentors] = useState<string[]>([]);

  const handleConnect = (_mentorId: string, mentorName: string) => {
    if (!isVerified) {
      toast.error("Please sign up and verify your email to connect with mentors", {
        description: "Create an account to unlock full features",
      });
      return;
    }
    toast.success(`Connection request sent to ${mentorName}!`, {
      description: "They will be notified and can accept your request.",
    });
  };

  const handleMessage = (mentorId: string) => {
    if (!isVerified) {
      toast.error("Please sign up and verify your email to message mentors", {
        description: "Create an account to start conversations",
      });
      return;
    }
    navigate(`/messages?mentor=${mentorId}`);
  };

  useEffect(() => {
    // Skip loading animation if not authenticated
    if (!isVerified) {
      setIsLoading(false);
      return;
    }

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoading(false), 500);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [isVerified]);

  const toggleSave = (id: string) => {
    setSavedMentors((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const sortedMentors = [...MENTORS].sort((a, b) => {
    if (sortBy === "match") return (b.matchPercentage || 0) - (a.matchPercentage || 0);
    if (sortBy === "rating") return b.stats.rating - a.stats.rating;
    return 0;
  });

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-cream">
          <Navbar />
        <main className="container py-20">
          <div className="max-w-lg mx-auto text-center">
            <div className="brutal-card-purple mb-8">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full border-4 border-foreground bg-electric-purple flex items-center justify-center animate-pulse">
                <Sparkles size={40} className="text-background" />
              </div>
              <h2 className="text-display-3 font-display mb-4">Finding Your Perfect Match</h2>
              <p className="text-muted-foreground mb-8">
                Our AI is analyzing your profile and matching you with the best mentors...
              </p>
              
              {/* Progress Bar */}
              <div className="relative h-6 bg-muted border-3 border-foreground rounded-full overflow-hidden mb-4">
                <div
                  className="absolute inset-y-0 left-0 bg-primary transition-all duration-100 rounded-full"
                  style={{ width: `${progress}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-display font-bold text-sm">
                  {progress}%
                </span>
              </div>
              
              <div className="flex justify-center gap-2 text-sm text-muted-foreground">
                <span className={cn(progress > 30 && "text-foreground font-medium")}>
                  Analyzing interests...
                </span>
                <span className={cn(progress > 60 && "text-foreground font-medium")}>
                  Matching mentors...
                </span>
                <span className={cn(progress > 90 && "text-foreground font-medium")}>
                  Ranking results...
                </span>
              </div>
            </div>
          </div>
        </main>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
      <main className="flex-1 container py-12">
        {/* Header */}
        <div className="text-center mb-12">
          {isVerified ? (
            <>
              <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground border-3 border-foreground rounded-full px-4 py-2 mb-6">
                <CheckCircle size={18} />
                <span className="font-display font-bold text-sm">3 Great Matches Found!</span>
              </div>
              <h1 className="text-display-1 font-display mb-4">Your Mentor Matches</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Based on your interests, challenges, and preferences, we've found mentors who are 
                the perfect fit for your journey at UPM.
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 bg-background border-3 border-foreground rounded-full px-4 py-2 mb-6">
                <User size={18} />
                <span className="font-display font-bold text-sm">Browse Available Mentors</span>
              </div>
              <h1 className="text-display-1 font-display mb-4">Meet Our Mentors</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
                Discover experienced mentors ready to guide you through your academic journey at UPM.
              </p>
              <div className="brutal-card bg-hot-pink/10 border-hot-pink max-w-2xl mx-auto p-6">
                <Lock size={32} className="mx-auto mb-3 text-hot-pink" />
                <p className="font-display font-bold text-lg mb-2">Want personalized matches?</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Sign up and complete your profile to get AI-powered mentor recommendations tailored to your interests and goals.
                </p>
                <Button onClick={() => navigate("/")} className="bg-hot-pink hover:bg-hot-pink/90">
                  Get Started - It's Free!
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div className="flex gap-3">
            {isVerified && (
              <Button
                variant={sortBy === "match" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortBy("match")}
              >
                <ArrowUpDown size={16} />
                Best Match
              </Button>
            )}
            <Button
              variant={sortBy === "rating" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("rating")}
            >
              <Star size={16} />
              Highest Rated
            </Button>
          </div>
          <Button variant="outline" size="sm">
            <Filter size={16} />
            More Filters
          </Button>
        </div>

        {/* Mentor Cards */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {sortedMentors.slice(0, isVerified ? 3 : sortedMentors.length).map((mentor, index) => (
            <div
              key={mentor.id}
              className={cn(
                "brutal-card group relative opacity-0 animate-fade-in",
                index === 0 && "shadow-brutal-lime",
                index === 1 && "shadow-brutal-pink",
                index === 2 && "shadow-brutal-purple"
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Match Badge */}
              {isVerified && (
                <div className="absolute -top-4 -right-4 bg-foreground text-background px-4 py-2 rounded-xl border-3 border-foreground font-display font-bold">
                  {mentor.matchPercentage}% Match
                </div>
              )}

              {/* Save Button */}
              {isVerified && (
                <button
                  onClick={() => toggleSave(mentor.id)}
                  className="absolute top-4 left-4 p-2 bg-background border-2 border-foreground rounded-lg hover:bg-muted transition-colors"
                >
                  <Heart
                    size={18}
                    className={cn(
                      "transition-colors",
                      savedMentors.includes(mentor.id)
                        ? "fill-hot-pink text-hot-pink"
                        : "text-foreground"
                    )}
                  />
                </button>
              )}

              {/* Profile Photo */}
              <div className="flex justify-center mb-6">
                <div className="w-28 h-28 rounded-full border-4 border-foreground overflow-hidden shadow-brutal-black">
                  <img
                    src={mentor.photo}
                    alt={mentor.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Info */}
              <div className="text-center mb-6">
                <h3 className="text-display-4 font-display mb-1">{mentor.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{mentor.faculty}</p>
                <p className="text-sm font-medium">Year {mentor.year} • {mentor.program.split('(')[0]}</p>
                
                {/* Status */}
                <div className="flex items-center justify-center gap-2 mt-3">
                  <span
                    className={cn(
                      "w-3 h-3 rounded-full",
                      mentor.status === "available" && "bg-primary",
                      mentor.status === "busy" && "bg-bright-yellow",
                      mentor.status === "away" && "bg-muted"
                    )}
                  />
                  <span className="text-sm capitalize">{mentor.status}</span>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center justify-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={cn(
                      i < Math.floor(mentor.stats.rating)
                        ? "fill-bright-yellow text-bright-yellow"
                        : "text-muted"
                    )}
                  />
                ))}
                <span className="ml-2 font-display font-bold">{mentor.stats.rating}</span>
                <span className="text-sm text-muted-foreground">
                  ({mentor.stats.menteesHelped} mentees)
                </span>
              </div>

              {/* Expertise Tags */}
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {mentor.expertise.slice(0, 3).map((exp) => (
                  <span
                    key={exp}
                    className="px-3 py-1 bg-muted border-2 border-foreground rounded-full text-xs font-medium"
                  >
                    {exp}
                  </span>
                ))}
              </div>

              {/* Match Reasons */}
              {isVerified && (
                <div className="bg-muted border-2 border-foreground rounded-xl p-4 mb-6">
                  <p className="text-sm font-medium mb-2">Why we matched you:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {mentor.matchReasons?.map((reason, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-primary flex-shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button 
                  variant="hero" 
                  className="flex-1"
                  onClick={() => handleConnect(mentor.id, mentor.name)}
                >
                  <MessageCircle size={18} />
                  Connect
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleMessage(mentor.id)}
                >
                  <Send size={18} />
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/mentor/${mentor.id}`}>
                    <User size={18} />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Options */}
        <div className="text-center">
          <div className="brutal-card-yellow inline-block">
            <p className="font-display font-bold mb-4">Not quite right?</p>
            <div className="flex gap-4">
              <Button variant="outline">
                <RefreshCw size={18} />
                Request Different Matches
              </Button>
              <Button variant="secondary">
                Give Feedback
              </Button>
            </div>
          </div>
        </div>
      </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
