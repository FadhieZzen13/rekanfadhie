import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
  Users,
  Clock,
  Star,
  Calendar,
  MessageCircle,
  Lightbulb,
  BookOpen,
  Award,
  RefreshCw,
  X,
  ChevronRight,
  Video,
  MapPin,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MENTEES = [
  {
    id: "1",
    name: "Ahmad Rizwan",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    faculty: "Faculty of Computer Science",
    year: 1,
    lastMet: "3 days ago",
    status: "active",
    insight: "Ahmad seems stressed about exams - consider checking in",
  },
  {
    id: "2",
    name: "Mei Ling Chen",
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    faculty: "Faculty of Engineering",
    year: 1,
    lastMet: "1 week ago",
    status: "needs-attention",
    insight: "Mei Ling hasn't logged in for 5 days - follow up recommended",
  },
  {
    id: "3",
    name: "Farah Aminah",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    faculty: "Faculty of Science",
    year: 1,
    lastMet: "Yesterday",
    status: "active",
    insight: "Farah is making great progress on her study goals!",
  },
  {
    id: "4",
    name: "David Okonkwo",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    faculty: "Faculty of Economics",
    year: 1,
    lastMet: "2 days ago",
    status: "active",
    insight: "David asked about internship opportunities last session",
  },
];

const UPCOMING_MEETINGS = [
  { id: "1", mentee: "Ahmad Rizwan", time: "Today, 3:00 PM", topic: "Exam preparation", type: "virtual" },
  { id: "2", mentee: "Farah Aminah", time: "Tomorrow, 10:00 AM", topic: "Career planning", type: "physical" },
  { id: "3", mentee: "David Okonkwo", time: "Friday, 2:00 PM", topic: "Internship advice", type: "virtual" },
];

const CONVERSATION_STARTERS = [
  "Ask Ahmad about his exam preparation strategy",
  "Share your experience with time management",
  "Recommend student organizations Mei Ling might enjoy",
  "Follow up on last week's career discussion with David",
];

const ACTIVITY_FEED = [
  { text: "New message from Ahmad", time: "2h ago", type: "message" },
  { text: "Completed meeting with Farah", time: "1 day ago", type: "meeting" },
  { text: "Positive feedback received", time: "3 days ago", type: "feedback" },
];

const LEADERBOARD = [
  { rank: 1, name: "Nurhaliza Ismail", faculty: "Education", points: 245 },
  { rank: 2, name: "Sarah Ahmad", faculty: "CS & IT", points: 230 },
  { rank: 3, name: "Muhammad Hafiz", faculty: "Engineering", points: 215 },
  { rank: 4, name: "You", faculty: "CS & IT", points: 198, isYou: true },
  { rank: 5, name: "Aisha Tan", faculty: "Medicine", points: 185 },
];

export default function MentorDashboard() {
  const [dismissedStarters, setDismissedStarters] = useState<string[]>([]);
  const [starters] = useState(CONVERSATION_STARTERS);

  const dismissStarter = (starter: string) => {
    setDismissedStarters((prev) => [...prev, starter]);
  };

  const refreshStarters = () => {
    setDismissedStarters([]);
  };

  const visibleStarters = starters.filter((s) => !dismissedStarters.includes(s));

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-display-2 font-display mb-2">Your Impact as a Mentor</h1>
          <p className="text-muted-foreground">
            Track your mentoring journey and help your mentees succeed.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="brutal-card flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-primary border-3 border-foreground flex items-center justify-center">
              <Users size={28} />
            </div>
            <div>
              <p className="font-display font-bold text-3xl">4</p>
              <p className="text-sm text-muted-foreground">Active Mentees</p>
            </div>
          </div>
          <div className="brutal-card-pink flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-hot-pink border-3 border-foreground flex items-center justify-center">
              <Clock size={28} className="text-background" />
            </div>
            <div>
              <p className="font-display font-bold text-3xl">12h</p>
              <p className="text-sm text-muted-foreground">This Month</p>
            </div>
          </div>
          <div className="brutal-card-yellow flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-bright-yellow border-3 border-foreground flex items-center justify-center">
              <Star size={28} />
            </div>
            <div>
              <p className="font-display font-bold text-3xl">4.8</p>
              <p className="text-sm text-muted-foreground">Avg Rating</p>
            </div>
          </div>
          <div className="brutal-card-purple flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-electric-purple border-3 border-foreground flex items-center justify-center">
              <Calendar size={28} className="text-background" />
            </div>
            <div>
              <p className="font-display font-bold text-3xl">6</p>
              <p className="text-sm text-muted-foreground">Meetings</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Mentees Card */}
            <div className="brutal-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <Users size={24} />
                  Your Mentees
                </h2>
                <Link to="#" className="text-sm font-bold hover:underline flex items-center gap-1">
                  View All <ChevronRight size={16} />
                </Link>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {MENTEES.map((mentee) => (
                  <div
                    key={mentee.id}
                    className={cn(
                      "p-4 bg-muted border-2 border-foreground rounded-xl",
                      mentee.status === "needs-attention" && "border-hot-pink"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl border-2 border-foreground overflow-hidden flex-shrink-0">
                        <img
                          src={mentee.photo}
                          alt={mentee.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-display font-bold truncate">{mentee.name}</h3>
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full flex-shrink-0",
                              mentee.status === "active" ? "bg-primary" : "bg-hot-pink"
                            )}
                          />
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{mentee.faculty}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last met: {mentee.lastMet}
                        </p>
                      </div>
                    </div>
                    
                    {/* AI Insight */}
                    <div className="mt-3 p-2 bg-background border border-foreground/20 rounded-lg">
                      <p className="text-xs flex items-start gap-2">
                        <Lightbulb size={14} className="text-bright-yellow flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{mentee.insight}</span>
                      </p>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" className="flex-1">
                        <MessageCircle size={14} />
                        Message
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Calendar size={14} />
                        Schedule
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Meetings */}
            <div className="brutal-card-purple">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <Calendar size={24} />
                  Upcoming Meetings
                </h2>
                <Button variant="hero" size="sm">
                  Schedule New
                </Button>
              </div>

              <div className="space-y-3">
                {UPCOMING_MEETINGS.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="flex items-center justify-between p-4 bg-background border-3 border-foreground rounded-xl"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-electric-purple border-2 border-foreground flex items-center justify-center">
                        {meeting.type === "virtual" ? (
                          <Video size={20} className="text-background" />
                        ) : (
                          <MapPin size={20} className="text-background" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-display font-bold">{meeting.mentee}</h3>
                        <p className="text-sm text-muted-foreground">{meeting.topic}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{meeting.time}</p>
                      <span className="text-xs text-muted-foreground capitalize">
                        {meeting.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Conversation Starters */}
            <div className="brutal-card-yellow">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <Lightbulb size={24} />
                  AI Conversation Starters
                </h2>
                <Button variant="outline" size="sm" onClick={refreshStarters}>
                  <RefreshCw size={14} />
                  Refresh
                </Button>
              </div>

              <div className="space-y-3">
                {visibleStarters.map((starter) => (
                  <div
                    key={starter}
                    className="flex items-center justify-between p-4 bg-background border-2 border-foreground rounded-xl"
                  >
                    <p className="font-medium">{starter}</p>
                    <button
                      onClick={() => dismissStarter(starter)}
                      className="p-1 hover:bg-muted rounded transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                {visibleStarters.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    No more suggestions. Click refresh for new ones!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Leaderboard */}
            <div className="brutal-card">
              <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                <Trophy size={20} className="text-bright-yellow" />
                Top Mentors This Month
              </h3>
              <div className="space-y-2">
                {LEADERBOARD.map((mentor) => (
                  <div
                    key={mentor.rank}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border-2",
                      mentor.isYou
                        ? "bg-primary border-foreground"
                        : "bg-muted border-transparent"
                    )}
                  >
                    <span
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm",
                        mentor.rank === 1 && "bg-bright-yellow",
                        mentor.rank === 2 && "bg-muted-foreground/30",
                        mentor.rank === 3 && "bg-orange-400",
                        mentor.rank > 3 && "bg-muted"
                      )}
                    >
                      {mentor.rank}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{mentor.name}</p>
                      <p className="text-xs text-muted-foreground">{mentor.faculty}</p>
                    </div>
                    <span className="font-display font-bold">{mentor.points}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                View Full Leaderboard
              </Button>
            </div>

            {/* Badge Progress */}
            <div className="brutal-card-pink">
              <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                <Award size={20} />
                Badge Progress
              </h3>
              <div className="bg-background border-2 border-foreground rounded-xl p-4">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-16 h-16 rounded-xl bg-bright-yellow border-2 border-foreground flex items-center justify-center">
                    <Award size={32} />
                  </div>
                  <div>
                    <p className="font-display font-bold">Gold Mentor</p>
                    <p className="text-sm text-muted-foreground">8/10 meetings</p>
                  </div>
                </div>
                <div className="h-3 bg-muted border border-foreground rounded-full overflow-hidden">
                  <div className="h-full bg-bright-yellow w-[80%]" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Complete 2 more meetings to earn this badge!
                </p>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="brutal-card">
              <h3 className="font-display font-bold mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {ACTIVITY_FEED.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full border-2 border-foreground flex items-center justify-center flex-shrink-0",
                        activity.type === "message" && "bg-electric-purple",
                        activity.type === "meeting" && "bg-primary",
                        activity.type === "feedback" && "bg-bright-yellow"
                      )}
                    >
                      {activity.type === "message" && (
                        <MessageCircle size={14} className="text-background" />
                      )}
                      {activity.type === "meeting" && <Calendar size={14} />}
                      {activity.type === "feedback" && <Star size={14} />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{activity.text}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                View All Activity
              </Button>
            </div>

            {/* Resources */}
            <div className="brutal-card-yellow">
              <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                <BookOpen size={20} />
                Mentoring Resources
              </h3>
              <div className="space-y-2">
                <a
                  href="#"
                  className="block p-3 bg-background border-2 border-foreground rounded-xl hover:bg-muted transition-colors"
                >
                  <p className="font-medium">Best Practices Guide</p>
                  <p className="text-xs text-muted-foreground">Tips for effective mentoring</p>
                </a>
                <a
                  href="#"
                  className="block p-3 bg-background border-2 border-foreground rounded-xl hover:bg-muted transition-colors"
                >
                  <p className="font-medium">Video Tutorials</p>
                  <p className="text-xs text-muted-foreground">Watch and learn</p>
                </a>
                <Button variant="outline" className="w-full">
                  Download Handbook
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
