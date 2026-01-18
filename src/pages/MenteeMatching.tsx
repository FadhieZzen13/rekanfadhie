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

export default function MenteeMatching() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const isVerified = isAuthenticated && user?.isVerified;
  const isMentor = user?.role === "MENTOR";
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [sortBy, setSortBy] = useState("match");
  const [savedMentors, setSavedMentors] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const handleConnect = (mentorId: string, mentorName: string) => {
    if (!isVerified) {
      toast.error(`Please sign up and verify your email to connect with mentors`, {
        description: "Create an account to unlock full features",
      });
      return;
    }
    toast.success(`Connection request sent to ${mentorName}!`, {
      description: `They will be notified and can accept your request.`,
    });
  };

  const handleMessage = (mentorId: string) => {
    if (!isVerified) {
      toast.error("Please verify your email to send messages", {
        description: "Email verification is required to use messaging features",
      });
      return;
    }
    // Navigate to messages with this mentor
    navigate(`/messages?recipient=${mentorId}`);
  };

  const handleSaveMentor = (mentorId: string) => {
    setSavedMentors(prev =>
      prev.includes(mentorId)
        ? prev.filter(id => id !== mentorId)
        : [...prev, mentorId]
    );
    toast.success(savedMentors.includes(mentorId) ? "Removed from saved" : "Added to saved mentors");
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
      return;
    }

    const loadRecommendations = async () => {
      try {
        setIsLoading(true);
        setProgress(20);

        // Get user's profile data for matching
        const profile = await userService.getProfile();
        setProgress(50);

        // Get matching recommendations
        const recs = await matchingService.getRecommendations({
          skills: profile.interests || [],
          faculty: profile.faculty,
          interests: profile.interests || [],
          challenges: profile.challenges || [],
          personality: profile.personality,
          commStyle: profile.commStyle,
          availableDays: profile.availableDays || [],
          timeSlots: profile.timeSlots || [],
        }, false);

        setProgress(80);
        setRecommendations(recs);
        setProgress(100);

        // Simulate loading completion
        setTimeout(() => setIsLoading(false), 500);
      } catch (error) {
        console.error("Error loading recommendations:", error);
        toast.error("Failed to load mentor recommendations");
        setIsLoading(false);
      }
    };

    loadRecommendations();
  }, [isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-display font-bold mb-4">
                Finding Your Perfect Mentor
              </h1>
              <p className="text-muted-foreground text-lg">
                Analyzing your profile and preferences...
              </p>
            </div>

            <div className="bg-card rounded-lg p-8 border">
              <div className="flex items-center justify-center mb-6">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-muted rounded-full animate-spin border-t-primary"></div>
                  <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-primary animate-pulse" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Analyzing your interests</span>
                  <span className="text-sm text-muted-foreground">{Math.min(progress, 25)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(progress, 25)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Matching with mentors</span>
                  <span className="text-sm text-muted-foreground">{Math.min(Math.max(progress - 25, 0), 25)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(Math.max(progress - 25, 0), 25)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Calculating compatibility</span>
                  <span className="text-sm text-muted-foreground">{Math.min(Math.max(progress - 50, 0), 25)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(Math.max(progress - 50, 0), 25)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Finalizing recommendations</span>
                  <span className="text-sm text-muted-foreground">{Math.min(Math.max(progress - 75, 0), 25)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(Math.max(progress - 75, 0), 25)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-display font-bold mb-4">
                Finding Your Perfect Mentor
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Based on your profile and preferences, we've found {recommendations.length} potential mentors
                who can help you achieve your goals.
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortBy(sortBy === "match" ? "rating" : "match")}
                >
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  Sort by {sortBy === "match" ? "Rating" : "Match"}
                </Button>
              </div>
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>

            {/* Recommendations Grid */}
            {recommendations.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No mentors found yet</h3>
                <p className="text-muted-foreground mb-4">
                  We're working on expanding our mentor network. Check back soon!
                </p>
                <Button variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Recommendations
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations
                  .sort((a, b) => {
                    if (sortBy === "rating") {
                      return (b.mentor.rating || 0) - (a.mentor.rating || 0);
                    }
                    return b.matchScore - a.matchScore;
                  })
                  .map((rec: any) => {
                    const mentor = rec.mentor;
                    const isSaved = savedMentors.includes(mentor.id);

                    return (
                      <div
                        key={mentor.id}
                        className="bg-card rounded-lg border p-6 hover:shadow-lg transition-shadow"
                      >
                        {/* Match Score Badge */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                            {Math.round(rec.matchScore)}% Match
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSaveMentor(mentor.id)}
                          >
                            <Heart
                              className={cn(
                                "w-4 h-4",
                                isSaved ? "fill-red-500 text-red-500" : "text-muted-foreground"
                              )}
                            />
                          </Button>
                        </div>

                        {/* Profile Info */}
                        <div className="text-center mb-4">
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                            <User className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="font-display font-bold text-lg">
                            {mentor.profile?.fullName || "Mentor"}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {mentor.expertise?.slice(0, 2).join(", ") || "General Mentoring"}
                          </p>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center justify-center mb-4">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={18}
                              className={cn(
                                i < Math.floor(mentor.rating || 0)
                                  ? "fill-bright-yellow text-bright-yellow"
                                  : "text-muted"
                              )}
                            />
                          ))}
                          <span className="ml-2 font-display font-bold">{mentor.rating?.toFixed(1) || 'N/A'}</span>
                          <span className="text-sm text-muted-foreground">
                            ({mentor.totalReviews || 0} reviews)
                          </span>
                        </div>

                        {/* Expertise Tags */}
                        {mentor.expertise && mentor.expertise.length > 0 && (
                          <div className="flex flex-wrap justify-center gap-2 mb-6">
                            {mentor.expertise.slice(0, 3).map((exp: string, i: number) => (
                              <span
                                key={i}
                                className="px-3 py-1 bg-muted border-2 border-foreground rounded-full text-xs font-medium"
                              >
                                {exp}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Price */}
                        {mentor.hourlyRate && (
                          <div className="text-center mb-4">
                            <span className="font-display font-bold text-xl">{mentor.currency} {mentor.hourlyRate}</span>
                            <span className="text-sm text-muted-foreground">/hour</span>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3">
                          <Button
                            variant="hero"
                            className="flex-1"
                            onClick={() => handleConnect(mentor.id, mentor.profile?.fullName || 'Mentor')}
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
                    );
                  })}
              </div>
            )}
          </div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
}