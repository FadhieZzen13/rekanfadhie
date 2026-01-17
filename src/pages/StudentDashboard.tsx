import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { dashboardService } from "@/services/dashboard.service";
import { userService } from "@/services/user.service";
import { PageTransition } from "@/components/layout/PageTransition";
import { useAuth } from "@/contexts/AuthContext";
import {
  User,
  MessageCircle,
  Target,
  BookOpen,
  Bell,
  Settings,
  CheckCircle,
  Plus,
  Zap,
  Star,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<Array<{id: string; text: string; completed: boolean; category: string}>>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboard, profile] = await Promise.all([
          dashboardService.getStudentDashboard(),
          userService.getProfile(),
        ]);
        setDashboardData(dashboard);
        setUserProfile(profile);
        
        // Check if onboarding is completed
        if (profile?.profile && !profile.profile.onboardingCompleted) {
          navigate('/onboarding');
          return;
        }
        
        // Generate goals based on user's challenges and interests
        const generatedGoals = generateGoalsFromProfile(profile?.profile);
        setGoals(generatedGoals);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Generate personalized goals based on user profile
  const generateGoalsFromProfile = (profile: any) => {
    if (!profile) return [];
    
    const goals: Array<{id: string; text: string; completed: boolean; category: string}> = [];
    
    // Add goals based on challenges
    if (profile.challenges?.includes('Academic performance')) {
      goals.push({ id: '1', text: 'Schedule a study session with mentor', completed: false, category: 'Academic' });
    }
    if (profile.challenges?.includes('Time management')) {
      goals.push({ id: '2', text: 'Create a weekly schedule', completed: false, category: 'Personal' });
    }
    if (profile.challenges?.includes('Career guidance')) {
      goals.push({ id: '3', text: 'Book a career counseling session', completed: false, category: 'Career' });
    }
    if (profile.challenges?.includes('Mental health')) {
      goals.push({ id: '4', text: 'Practice mindfulness for 10 minutes daily', completed: false, category: 'Wellness' });
    }
    if (profile.challenges?.includes('Social life')) {
      goals.push({ id: '5', text: 'Attend one social event this week', completed: false, category: 'Social' });
    }
    
    // Add default goals if none generated
    if (goals.length === 0) {
      goals.push(
        { id: '1', text: 'Complete your first mentor session', completed: false, category: 'Getting Started' },
        { id: '2', text: 'Explore available mentors', completed: false, category: 'Getting Started' },
      );
    }
    
    return goals;
  };

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g))
    );
  };

  const completedGoals = goals.filter((g) => g.completed).length;
  const progressPercentage = (completedGoals / goals.length) * 100;

  if (loading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-cream flex flex-col">
          <Navbar />
          <main className="flex-1 container py-8 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your dashboard...</p>
            </div>
          </main>
          <Footer />
        </div>
      </PageTransition>
    );
  }

  if (!dashboardData) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-cream flex flex-col">
          <Navbar />
          <main className="flex-1 container py-8">
            <div className="brutal-card-pink text-center py-12">
              <p className="text-lg font-medium">Unable to load dashboard data</p>
              <Button onClick={() => window.location.reload()} className="mt-4">
                Retry
              </Button>
            </div>
          </main>
          <Footer />
        </div>
      </PageTransition>
    );
  }

  const {upcomingSessions, recentActivities, stats} = dashboardData;
  const nextSession = upcomingSessions?.[0];
  
  // Get user's first name for personalized greeting
  const userName = userProfile?.profile?.fullName?.split(' ')[0] || user?.profile?.fullName?.split(' ')[0] || 'Student';

  const ACTIVITY_STATS = [
    { label: "Total Sessions", value: stats?.totalSessions || 0, icon: Calendar },
    { label: "Hours Completed", value: stats?.totalHours || 0, icon: Zap },
    { label: "Active Mentors", value: stats?.activeMentors || 0, icon: User },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
      <main className="flex-1 container py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-display-2 font-display mb-2">Welcome back, {userName}!</h1>
            <p className="text-muted-foreground">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="icon">
              <Bell size={20} />
            </Button>
            <Button variant="outline" size="icon">
              <Settings size={20} />
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Mentor Connection Card */}
            {nextSession && (
            <div className="brutal-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <User size={24} />
                  Your Next Session
                </h2>
                <span className="px-3 py-1 bg-primary border-2 border-foreground rounded-full text-sm font-bold">
                  {nextSession.status}
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl border-3 border-foreground overflow-hidden shadow-brutal-lime bg-muted flex items-center justify-center">
                    {nextSession.mentor?.profile?.avatarUrl ? (
                      <img
                        src={nextSession.mentor.profile.avatarUrl}
                        alt={nextSession.mentor.profile?.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={40} className="text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">
                      {nextSession.mentor?.profile?.fullName || 'Mentor'}
                    </h3>
                    <p className="text-sm text-muted-foreground">{nextSession.mentor?.email}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar size={14} />
                      <span className="text-sm font-medium">
                        {new Date(nextSession.sessionDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 bg-muted border-2 border-foreground rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Calendar size={16} />
                    Next Meeting
                  </div>
                  <p className="font-display font-bold">
                    {new Date(nextSession.sessionDate).toLocaleString('en-US', {
                      weekday: 'long',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Topic: {nextSession.topic || 'General mentorship'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Duration: {nextSession.duration} minutes
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-6 p-4 bg-cream border-2 border-foreground rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Mentorship Progress</span>
                  <span className="font-display font-bold">{completedGoals} of {goals.length} goals</span>
                </div>
                <div className="h-3 bg-muted border-2 border-foreground rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="hero" className="flex-1" asChild>
                  <Link to="/bookings">
                    <Calendar size={18} />
                    View Bookings
                  </Link>
                </Button>
                <Button variant="secondary" className="flex-1" asChild>
                  <Link to="/messages">
                    <MessageCircle size={18} />
                    Send Message
                  </Link>
                </Button>
                {nextSession.mentor && (
                  <Button variant="outline" asChild>
                    <Link to={`/mentor/${nextSession.mentorId}`}>
                      <User size={18} />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
            )}

            {!nextSession && (
              <div className="brutal-card-pink">
                <div className="text-center py-8">
                  <Calendar size={48} className="mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-display font-bold text-xl mb-2">No Upcoming Sessions</h3>
                  <p className="text-muted-foreground mb-4">
                    Start your mentorship journey by finding a mentor
                  </p>
                  <Button variant="hero" asChild>
                    <Link to="/matching">
                      <User size={18} />
                      Find a Mentor
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {/* Goals Card */}
            <div className="brutal-card-pink">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <Target size={24} />
                  Your Personal Goals
                </h2>
                <Button variant="outline" size="sm">
                  <Plus size={16} />
                  Add Goal
                </Button>
              </div>

              <div className="space-y-3">
                {goals.map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => toggleGoal(goal.id)}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 bg-background border-2 border-foreground rounded-xl transition-all text-left",
                      goal.completed && "opacity-60"
                    )}
                  >
                    <div
                      className={cn(
                        "w-6 h-6 rounded-full border-2 border-foreground flex items-center justify-center",
                        goal.completed && "bg-primary"
                      )}
                    >
                      {goal.completed && <CheckCircle size={14} className="text-foreground" />}
                    </div>
                    <span
                      className={cn(
                        "flex-1 font-medium",
                        goal.completed && "line-through"
                      )}
                    >
                      {goal.text}
                    </span>
                    <span className="px-2 py-1 bg-muted rounded text-xs font-medium">
                      {goal.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Completeness */}
            <div className="brutal-card">
              <h3 className="font-display font-bold mb-4">Profile Completeness</h3>
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-muted"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${75 * 3.52} 352`}
                    className="text-primary"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display font-bold text-2xl">75%</span>
                </div>
              </div>
              <Button variant="outline" className="w-full">
                Complete Your Profile
              </Button>
            </div>

            {/* Recent AI Chats */}
            <div className="brutal-card-purple">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold">Recent Activity</h3>
                <Link to="/messages" className="text-sm font-bold hover:underline">
                  View All
                </Link>
              </div>
              {recentActivities && recentActivities.length > 0 ? (
                <div className="space-y-3">
                  {recentActivities.slice(0, 3).map((activity: any) => (
                    <div
                      key={activity.id}
                      className="block p-3 bg-background border-2 border-foreground rounded-xl"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium">{activity.type}</p>
                        <span className="text-xs text-muted-foreground">
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No recent activity
                </p>
              )}
              <Button variant="hero" className="w-full mt-4" asChild>
                <Link to="/chatbot">
                  <MessageCircle size={18} />
                  Chat with AI Assistant
                </Link>
              </Button>
            </div>

            {/* Activity Stats */}
            <div className="brutal-card">
              <h3 className="font-display font-bold mb-4">Your Activity</h3>
              <div className="space-y-4">
                {ACTIVITY_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between p-3 bg-muted border-2 border-foreground rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                        <stat.icon size={20} />
                      </div>
                      <span className="font-medium">{stat.label}</span>
                    </div>
                    <span className="font-display font-bold text-xl">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resources */}
            <div className="brutal-card-yellow">
              <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                <BookOpen size={20} />
                Quick Resources
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "Study Tips",
                  "Mental Health",
                  "Campus Map",
                  "Calendar",
                  "Financial Aid",
                  "Career Services",
                ].map((resource) => (
                  <a
                    key={resource}
                    href="#"
                    className="p-3 bg-background border-2 border-foreground rounded-xl text-center text-sm font-medium hover:bg-primary transition-colors"
                  >
                    {resource}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
