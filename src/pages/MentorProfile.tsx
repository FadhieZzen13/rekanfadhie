import { useParams, Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { MENTORS } from "@/data/mockData";
import { PageTransition } from "@/components/layout/PageTransition";
import {
  Star,
  ArrowLeft,
  MessageCircle,
  Clock,
  Users,
  Award,
  CheckCircle,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MentorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mentor = MENTORS.find((m) => m.id === id) || MENTORS[0];

  const handleConnect = () => {
    toast.success(`Connection request sent to ${mentor.name}!`, {
      description: "They will be notified and can accept your request.",
    });
  };

  const handleMessage = () => {
    navigate(`/messages?mentor=${mentor.id}`);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-foreground text-background py-16 overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 left-10 w-40 h-40 bg-primary rounded-full" />
            <div className="absolute bottom-10 right-10 w-32 h-32 bg-hot-pink rounded-full" />
          </div>
          
          <div className="container relative z-10">
            <Link
              to="/matching"
              className="inline-flex items-center gap-2 text-background/80 hover:text-background mb-8 font-medium"
            >
              <ArrowLeft size={20} />
              Back to Matches
            </Link>

            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              {/* Photo */}
              <div className="relative">
                <div className="w-40 h-40 rounded-2xl border-4 border-background overflow-hidden shadow-[8px_8px_0px_hsl(var(--lime))]">
                  <img
                    src={mentor.photo}
                    alt={mentor.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  className={cn(
                    "absolute -bottom-2 -right-2 px-3 py-1 rounded-full border-2 border-background font-bold text-sm",
                    mentor.status === "available" && "bg-primary text-primary-foreground",
                    mentor.status === "busy" && "bg-bright-yellow text-foreground",
                    mentor.status === "away" && "bg-muted text-foreground"
                  )}
                >
                  {mentor.status.charAt(0).toUpperCase() + mentor.status.slice(1)}
                </span>
              </div>

              {/* Info */}
              <div className="text-center md:text-left flex-1">
                <h1 className="text-display-1 font-display mb-2">{mentor.name}</h1>
                <p className="text-lg text-background/80 mb-1">{mentor.faculty}</p>
                <p className="text-background/60 mb-4">
                  Year {mentor.year} • {mentor.program}
                </p>

                {/* Stats */}
                <div className="flex flex-wrap gap-6 justify-center md:justify-start">
                  <div className="flex items-center gap-2">
                    <Users size={20} className="text-primary" />
                    <span className="font-bold">{mentor.stats.menteesHelped}</span>
                    <span className="text-background/60">Mentees</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star size={20} className="text-bright-yellow fill-bright-yellow" />
                    <span className="font-bold">{mentor.stats.rating}</span>
                    <span className="text-background/60">Rating</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={20} className="text-hot-pink" />
                    <span className="text-background/60">Since {mentor.stats.activeSince}</span>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <div className="flex flex-col gap-3">
                <Button variant="hero" size="lg" onClick={handleConnect}>
                  <MessageCircle size={20} />
                  Connect with {mentor.name.split(" ")[0]}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-transparent text-background border-background hover:bg-background hover:text-foreground"
                  onClick={handleMessage}
                >
                  <Send size={20} />
                  Send Message
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="container py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Bio */}
              <div className="brutal-card">
                <h2 className="text-display-4 font-display mb-4">About {mentor.name.split(" ")[0]}</h2>
                <div className="prose prose-lg">
                  {mentor.bio.split("\n\n").map((para, i) => (
                    <p key={i} className="text-muted-foreground leading-relaxed mb-4">
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              {/* Expertise */}
              <div className="brutal-card-pink">
                <h2 className="text-display-4 font-display mb-4">Expertise & Skills</h2>
                <div className="flex flex-wrap gap-3">
                  {mentor.expertise.map((exp) => (
                    <span
                      key={exp}
                      className="px-4 py-2 bg-background border-3 border-foreground rounded-xl font-medium flex items-center gap-2"
                    >
                      <CheckCircle size={16} className="text-primary" />
                      {exp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div className="brutal-card-purple">
                <h2 className="text-display-4 font-display mb-6">What Mentees Say</h2>
                <div className="space-y-6">
                  {mentor.reviews.map((review, index) => (
                    <div
                      key={index}
                      className="bg-background border-3 border-foreground rounded-xl p-6"
                    >
                      <div className="flex items-center gap-1 mb-3">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={cn(
                              i < review.rating
                                ? "fill-bright-yellow text-bright-yellow"
                                : "text-muted"
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-foreground mb-4">"{review.text}"</p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary border-2 border-foreground flex items-center justify-center font-bold">
                          {review.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold">{review.name}</p>
                          <p className="text-sm text-muted-foreground">{review.faculty}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Availability */}
              <div className="brutal-card">
                <h3 className="text-display-4 font-display mb-4 flex items-center gap-2">
                  <Clock size={20} />
                  Availability
                </h3>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <span
                      className={cn(
                        "px-3 py-1 rounded-lg border-2 border-foreground text-sm font-medium",
                        mentor.availability.weekdays && "bg-primary"
                      )}
                    >
                      Weekdays
                    </span>
                    <span
                      className={cn(
                        "px-3 py-1 rounded-lg border-2 border-foreground text-sm font-medium",
                        mentor.availability.weekends && "bg-primary"
                      )}
                    >
                      Weekends
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Preferred Times:</p>
                    <div className="flex flex-wrap gap-2">
                      {mentor.availability.timeSlots.map((slot) => (
                        <span
                          key={slot}
                          className="px-3 py-1 bg-muted border-2 border-foreground rounded-lg text-sm"
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className="brutal-card-yellow">
                <h3 className="text-display-4 font-display mb-4 flex items-center gap-2">
                  <Award size={20} />
                  Impact Stats
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-background border-2 border-foreground rounded-lg">
                    <span className="font-medium">Mentees Helped</span>
                    <span className="font-display font-bold text-xl">{mentor.stats.menteesHelped}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background border-2 border-foreground rounded-lg">
                    <span className="font-medium">Avg. Rating</span>
                    <span className="font-display font-bold text-xl flex items-center gap-1">
                      {mentor.stats.rating}
                      <Star size={16} className="fill-bright-yellow text-bright-yellow" />
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background border-2 border-foreground rounded-lg">
                    <span className="font-medium">Active Since</span>
                    <span className="font-display font-bold">{mentor.stats.activeSince}</span>
                  </div>
                </div>
              </div>

              {/* Quick Connect */}
              <div className="sticky top-24 space-y-3">
                <Button variant="hero" size="lg" className="w-full" onClick={handleConnect}>
                  <MessageCircle size={20} />
                  Connect Now
                </Button>
                <Button variant="outline" size="lg" className="w-full border-3 border-foreground" onClick={handleMessage}>
                  <Send size={20} />
                  Message
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
