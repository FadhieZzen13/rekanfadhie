import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { MENTORS } from "@/data/mockData";
import { PageTransition } from "@/components/layout/PageTransition";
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

const GOALS = [
  { id: "1", text: "Attend first student organization meeting", completed: true, category: "Social" },
  { id: "2", text: "Submit all assignments on time", completed: false, category: "Academic" },
  { id: "3", text: "Make 5 new friends", completed: false, category: "Social" },
  { id: "4", text: "Visit counseling center", completed: false, category: "Personal" },
];

const RECENT_CHATS = [
  { id: "1", preview: "How do I find study groups?", time: "2h ago", unread: true },
  { id: "2", preview: "Where's the exam hall for...", time: "1d ago", unread: false },
  { id: "3", preview: "Campus food recommendations", time: "2d ago", unread: false },
];

const ACTIVITY_STATS = [
  { label: "Days Active", value: 24, icon: Zap },
  { label: "Goals Completed", value: "7/12", icon: Target },
  { label: "Chat Interactions", value: 45, icon: MessageCircle },
];

export default function StudentDashboard() {
  const mentor = MENTORS[0];
  const [goals, setGoals] = useState(GOALS);

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g))
    );
  };

  const completedGoals = goals.filter((g) => g.completed).length;
  const progressPercentage = (completedGoals / goals.length) * 100;

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
      <main className="flex-1 container py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-display-2 font-display mb-2">Welcome back, Ahmad!</h1>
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
            <div className="brutal-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-display-4 font-display flex items-center gap-2">
                  <User size={24} />
                  Your Mentor Connection
                </h2>
                <span className="px-3 py-1 bg-primary border-2 border-foreground rounded-full text-sm font-bold">
                  Active
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl border-3 border-foreground overflow-hidden shadow-brutal-lime">
                    <img
                      src={mentor.photo}
                      alt={mentor.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">{mentor.name}</h3>
                    <p className="text-sm text-muted-foreground">{mentor.faculty}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={14} className="fill-bright-yellow text-bright-yellow" />
                      <span className="text-sm font-medium">{mentor.stats.rating}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 bg-muted border-2 border-foreground rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Calendar size={16} />
                    Next Meeting
                  </div>
                  <p className="font-display font-bold">Thursday, 3:00 PM</p>
                  <p className="text-sm text-muted-foreground">Topic: Exam preparation tips</p>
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
                <Button variant="hero" className="flex-1">
                  <Calendar size={18} />
                  Schedule Meeting
                </Button>
                <Button variant="secondary" className="flex-1">
                  <MessageCircle size={18} />
                  Send Message
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/mentor/${mentor.id}`}>
                    <User size={18} />
                  </Link>
                </Button>
              </div>
            </div>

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
                <h3 className="font-display font-bold">Recent AI Chats</h3>
                <Link to="/chat" className="text-sm font-bold hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {RECENT_CHATS.map((chat) => (
                  <Link
                    key={chat.id}
                    to="/chat"
                    className="block p-3 bg-background border-2 border-foreground rounded-xl hover:bg-muted transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium truncate flex-1">{chat.preview}</p>
                      {chat.unread && (
                        <span className="w-2 h-2 bg-hot-pink rounded-full flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{chat.time}</span>
                  </Link>
                ))}
              </div>
              <Button variant="hero" className="w-full mt-4" asChild>
                <Link to="/chat">
                  <MessageCircle size={18} />
                  Start New Chat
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
