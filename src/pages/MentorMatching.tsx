import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { matchingService } from "@/services/matching.service";
import { userService } from "@/services/user.service";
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
  const isMentor = user?.role === "MENTOR";
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [sortBy, setSortBy] = useState("match");
  const [savedMentors, setSavedMentors] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);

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
    const fetchRecommendations = async () => {
      if (!isVerified) {
        setIsLoading(false);
        return;
      }

      try {
        const timer = setInterval(() => {
          setProgress((prev) => Math.min(prev + 2, 90));
        }, 50);

        // Get user profile to use their preferences
        let preferences: any = {
          skills: [],
          experienceLevel: "ANY",
          languages: ["English"],
        };
        
        try {
          const profile = await userService.getProfile();
          if (profile?.profile) {
            // Use all onboarding data for matching
            preferences = {
              skills: profile.profile.interests || [],
              experienceLevel: "ANY",
              languages: ["English", "Indonesian"],
              // Onboarding data for enhanced matching
              faculty: profile.profile.faculty,
              interests: profile.profile.interests || [],
              challenges: profile.profile.challenges || [],
              personality: profile.profile.personality,
              commStyle: profile.profile.commStyle,
              availableDays: profile.profile.availableDays || [],
              timeSlots: profile.profile.timeSlots || [],
            };
          }
        } catch (err) {
          console.log('Could not load profile preferences, using defaults');
        }

        const data = await matchingService.getRecommendations(preferences, isMentor);

        setRecommendations(data || []);
        clearInterval(timer);
        setProgress(100);
        setTimeout(() => setIsLoading(false), 500);
      } catch (error) {
        console.error('Failed to fetch recommendations:', error);
        setRecommendations([]);
        setProgress(100);
        setTimeout(() => setIsLoading(false), 500);
      }
    };

    fetchRecommendations();
  }, [isVerified]);

  const toggleSave = (id: string) => {
    setSavedMentors((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const sortedMentors = [...recommendations].sort((a, b) => {
    if (sortBy === "match") return (b.matchScore || 0) - (a.matchScore || 0);
    if (sortBy === "rating") return (b.mentor?.rating || 0) - (a.mentor?.rating || 0);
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
                <span className="font-display font-bold text-sm">
                  {sortedMentors.length} Great Match{sortedMentors.length !== 1 ? 'es' : ''} Found!
                </span>
              </div>
              <h1 className="text-display-1 font-display mb-4">Your Mentee Matches</h1>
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
          {sortedMentors.length === 0 && !isLoading && (
            <div className="col-span-3 text-center brutal-card py-12">
              <User size={48} className="mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">No mentors found</p>
              <p className="text-muted-foreground">Try adjusting your preferences or check back later</p>
            </div>
          )}
          {sortedMentors.slice(0, isVerified ? sortedMentors.length : 6).map((item, index) => {
            const mentorData = item.mentor;
            const mentorProfile = mentorData?.profile;
            
            return (
            <div
              key={mentorData?.id || index}
              className={cn(
                "brutal-card group relative opacity-0 animate-fade-in",
                index % 3 === 0 && "shadow-brutal-lime",
                index % 3 === 1 && "shadow-brutal-pink",
                index % 3 === 2 && "shadow-brutal-purple"
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Match Badge */}
              {isVerified && item.matchScore && (
                <div className="absolute -top-4 -right-4 bg-foreground text-background px-4 py-2 rounded-xl border-3 border-foreground font-display font-bold">
                  {Math.round(item.matchScore * 100)}% Match
                </div>
              )}

              {/* Save Button */}
              {isVerified && (
                <button
                  onClick={() => toggleSave(mentorData?.id)}
                  className="absolute top-4 left-4 p-2 bg-background border-2 border-foreground rounded-lg hover:bg-muted transition-colors"
                >
                  <Heart
                    size={18}
                    className={cn(
                      "transition-colors",
                      savedMentors.includes(mentorData?.id)
                        ? "fill-hot-pink text-hot-pink"
                        : "text-foreground"
                    )}
                  />
                </button>
              )}

              {/* Profile Photo */}
              <div className="flex justify-center mb-6">
                <div className="w-28 h-28 rounded-full border-4 border-foreground overflow-hidden shadow-brutal-black bg-muted">
                  {mentorProfile?.avatarUrl ? (
                    <img
                      src={mentorProfile.avatarUrl}
                      alt={mentorProfile?.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User size={48} className="text-muted-foreground" />
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="text-center mb-6">
                <h3 className="text-display-4 font-display mb-1">
                  {mentorProfile?.fullName || 'Mentor'}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {mentorProfile?.location || 'UPM'}
                </p>
                <p className="text-sm font-medium">
                  {mentorData?.yearsExperience} years experience
                </p>
                
                {/* Status */}
                <div className="flex items-center justify-center gap-2 mt-3">
                  <span className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm">Available</span>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center justify-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={cn(
                      i < Math.floor(mentorData?.rating || 0)
                        ? "fill-bright-yellow text-bright-yellow"
                        : "text-muted"
                    )}
                  />
                ))}
                <span className="ml-2 font-display font-bold">{mentorData?.rating?.toFixed(1) || 'N/A'}</span>
                <span className="text-sm text-muted-foreground">
                  ({mentorData?.totalReviews || 0} reviews)
                </span>
              </div>

              {/* Expertise Tags */}
              {mentorData?.expertise && mentorData.expertise.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {mentorData.expertise.slice(0, 3).map((exp: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-muted border-2 border-foreground rounded-full text-xs font-medium"
                    >
                      {exp}
                    </span>
                  ))}
                </div>
              )}

              {/* Match Reasons */}
              {isVerified && item.matchFactors && (
                <div className="bg-muted border-2 border-foreground rounded-xl p-4 mb-6">
                  <p className="text-sm font-medium mb-2">Match breakdown:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li className="flex items-center justify-between">
                      <span>Skills match:</span>
                      <span className="font-bold">{Math.round(item.matchFactors.skillsMatch * 100)}%</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Rating:</span>
                      <span className="font-bold">{Math.round(item.matchFactors.ratingScore * 100)}%</span>
                    </li>
                    {item.matchFactors.languageMatch > 0 && (
                      <li className="flex items-center justify-between">
                        <span>Language match:</span>
                        <span className="font-bold">{Math.round(item.matchFactors.languageMatch * 100)}%</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Price */}
              {mentorData?.hourlyRate && (
                <div className="text-center mb-4">
                  <span className="font-display font-bold text-xl">{mentorData.currency} {mentorData.hourlyRate}</span>
                  <span className="text-sm text-muted-foreground">/hour</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button 
                  variant="hero" 
                  className="flex-1"
                  onClick={() => handleConnect(mentorData?.id, mentorProfile?.fullName || 'Mentor')}
                >
                  <MessageCircle size={18} />
                  Connect
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleMessage(mentorData?.id)}
                >
                  <Send size={18} />
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/mentor/${mentorData?.id}`}>
                    <User size={18} />
                  </Link>
                </Button>
              </div>
            </div>
          );
        })}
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
