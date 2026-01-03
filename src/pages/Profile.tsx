import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  Calendar, 
  Users, 
  MessageSquare, 
  Share2,
  Edit,
  Loader2,
  Clock
} from "lucide-react";
import { userService } from "@/services/user.service";
import { useAuth } from "@/contexts/AuthContext";

interface UserProfile {
  id: string;
  email: string;
  role: string;
  isVerified: boolean;
  profile: {
    fullName: string;
    bio?: string;
    avatarUrl?: string;
    phone?: string;
    location?: string;
    dateOfBirth?: string;
    interests: string[];
  };
  mentor?: {
    expertise: string[];
    hourlyRate: number;
    yearsExperience: number;
    availability: any;
    rating: number;
    totalReviews: number;
    totalSessions: number;
    isAvailable: boolean;
  };
  stats?: {
    menteesHelped?: number;
    totalMeetings?: number;
    avgRating?: number;
    activeSince?: string;
  };
}

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnProfile = id === "me" || id === currentUser?.id;

  useEffect(() => {
    loadProfile();
  }, [id]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      let data;
      
      if (id === "me" || !id) {
        // Load current user's profile
        data = await userService.getProfile();
      } else {
        // Load specific user's profile
        data = await userService.getUserById(id);
      }
      
      setProfile(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-4">{error || "Profile not found"}</p>
            <Link to="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedActiveSince = profile.profile?.dateOfBirth
    ? new Date(profile.profile.dateOfBirth).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const stats = {
    menteesHelped: profile.stats?.menteesHelped ?? profile.mentor?.totalSessions ?? 0,
    totalMeetings: profile.stats?.totalMeetings ?? profile.mentor?.totalSessions ?? 0,
    avgRating: profile.stats?.avgRating ?? profile.mentor?.rating ?? null,
    activeSince: profile.stats?.activeSince ?? formattedActiveSince,
  };

  const statCards = [
    { label: "Mentees Helped", value: stats.menteesHelped, icon: Users },
    { label: "Total Meetings", value: stats.totalMeetings, icon: Calendar },
    {
      label: "Avg. Rating",
      value: typeof stats.avgRating === 'number' ? `${stats.avgRating.toFixed(1)}★` : 'N/A',
      icon: Star,
    },
    { label: "Active Since", value: stats.activeSince || '—', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20">

        {/* Profile Header */}
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Avatar */}
              <div className="relative">
                <img 
                  src={profile.profile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.profile.fullName)}&size=200&background=random`}
                  alt={profile.profile.fullName}
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-foreground object-cover bg-background shadow-brutal-sm"
                />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                  <div>
                    <h1 className="text-4xl md:text-5xl font-black">{profile.profile.fullName}</h1>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <Badge className="bg-brand-purple text-white border-2 border-foreground text-sm">
                        {profile.role.toUpperCase()}
                      </Badge>
                      {profile.profile.location && (
                        <span className="text-muted-foreground">{profile.profile.location}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3">
                    {isOwnProfile ? (
                      <Link to="/settings">
                        <Button className="brutal-btn bg-brand-lime">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </Link>
                    ) : (
                      <>
                        <Link to={`/messages?with=${profile.id}`}>
                          <Button className="brutal-btn bg-brand-lime">
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Send Message
                          </Button>
                        </Link>
                        <Button variant="outline" className="border-3 border-foreground">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map((stat, i) => {
              const Icon = stat.icon;
              const shadows = ["shadow-brutal-lime", "shadow-brutal-pink", "shadow-brutal-purple", "shadow-brutal-sm"];
              return (
                <div key={stat.label} className={`border-4 border-foreground p-4 text-center ${shadows[i]}`}>
                  <Icon className="w-6 h-6 mx-auto mb-2" />
                  <div className="text-2xl font-black">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              {profile.profile.bio && (
                <section className="border-4 border-foreground p-6 shadow-brutal-lime">
                  <h2 className="text-2xl font-black mb-4">About</h2>
                  <div className="prose max-w-none">
                    {profile.profile.bio.split('\n').map((paragraph, i) => (
                      <p key={i} className="mb-4 text-muted-foreground">{paragraph}</p>
                    ))}
                  </div>
                </section>
              )}

              {/* Interests */}
              {profile.profile.interests && profile.profile.interests.length > 0 && (
                <section className="border-4 border-foreground p-6 shadow-brutal-pink">
                  <h2 className="text-2xl font-black mb-4">Interests</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.profile.interests.map((interest) => (
                      <Badge 
                        key={interest} 
                        className="border-2 border-foreground bg-brand-lime"
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              {/* Expertise (Mentors Only) */}
              {profile.role === "MENTOR" && profile.mentor && profile.mentor.expertise.length > 0 && (
                <section className="border-4 border-foreground p-6 shadow-brutal-purple">
                  <h2 className="text-2xl font-black mb-4">Expertise</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.mentor.expertise.map((skill) => (
                      <Badge 
                        key={skill} 
                        className="border-2 border-foreground bg-brand-purple text-white"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Contact Info */}
              <section className="border-4 border-foreground p-6 shadow-brutal-lime">
                <h3 className="font-black text-lg mb-4">Contact</h3>
                <div className="space-y-3 text-sm">
                  {profile.email && (
                    <div>
                      <div className="font-bold">Email</div>
                      <div className="text-muted-foreground">{profile.email}</div>
                    </div>
                  )}
                  {profile.profile.phone && (
                    <div>
                      <div className="font-bold">Phone</div>
                      <div className="text-muted-foreground">{profile.profile.phone}</div>
                    </div>
                  )}
                  {profile.profile.location && (
                    <div>
                      <div className="font-bold">Location</div>
                      <div className="text-muted-foreground">{profile.profile.location}</div>
                    </div>
                  )}
                </div>
              </section>

              {/* Availability (Mentors) */}
              {profile.role === "MENTOR" && profile.mentor && !isOwnProfile && profile.mentor.isAvailable && (
                <section className="border-4 border-foreground p-6 shadow-brutal-purple">
                  <h3 className="font-black text-lg mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Availability
                  </h3>
                  {profile.mentor.availability && typeof profile.mentor.availability === 'object' && (
                    <div className="space-y-2 text-sm">
                      {Object.entries(profile.mentor.availability).map(([day, slots]) => (
                        <div key={day} className="flex justify-between">
                          <span className="capitalize font-medium">{day}</span>
                          <span className="text-muted-foreground">
                            {Array.isArray(slots) ? slots.join(", ") : "Available"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 p-3 bg-brand-lime/10 border-2 border-foreground rounded-lg">
                    <div className="font-bold text-sm">Hourly Rate</div>
                    <div className="text-2xl font-black">${profile.mentor.hourlyRate}</div>
                  </div>
                  <Link to={`/schedule?with=${profile.id}`}>
                    <Button className="w-full mt-4 brutal-btn bg-brand-lime">
                      Schedule a Meeting
                    </Button>
                  </Link>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Profile;
