import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { User, Settings as SettingsIcon, Shield, Bell, Palette, Link2, HelpCircle, Camera, Check, Eye, EyeOff, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const TABS = [
  { id: "profile", name: "Personal Information", icon: User },
  { id: "account", name: "Account Settings", icon: SettingsIcon },
  { id: "privacy", name: "Privacy & Security", icon: Shield },
  { id: "notifications", name: "Notifications", icon: Bell },
  { id: "appearance", name: "Appearance", icon: Palette },
  { id: "connected", name: "Connected Accounts", icon: Link2 },
  { id: "help", name: "Help & Support", icon: HelpCircle },
];

const INTERESTS_OPTIONS = ["Academic", "Social", "Sports", "Arts", "Career", "Wellness"];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const [profile, setProfile] = useState({
    name: "Ahmad Rizwan",
    studentId: "210456",
    email: "ahmad.rizwan@student.upm.edu.my",
    phone: "+60 12-345 6789",
    faculty: "Faculty of Computer Science",
    program: "Bachelor of Computer Science",
    year: "2",
    bio: "First-year student excited about tech and making new friends!",
    interests: ["Academic", "Career"],
  });

  const [notifications, setNotifications] = useState({
    emailNewMatch: true,
    emailMessages: true,
    emailMeetingReminder: true,
    emailGoalCompleted: false,
    emailWeeklyDigest: true,
    emailAnnouncements: true,
    pushMessages: true,
    pushAlerts: true,
    pushEventReminders: false,
    pushActivity: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: "community",
    contactPermission: "matched",
    showOnlineStatus: true,
    showActivityStatus: false,
    twoFactorEnabled: false,
  });

  const [appearance, setAppearance] = useState({
    theme: "light",
    accentColor: "lime",
    fontSize: "medium",
    reduceAnimations: false,
  });

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your changes have been saved successfully.",
    });
  };

  const renderProfileTab = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Profile Photo */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-xl border-3 border-foreground bg-muted overflow-hidden shadow-brutal-lime">
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <button className="absolute -bottom-2 -right-2 p-2 bg-primary border-2 border-foreground rounded-lg shadow-brutal-black">
            <Camera size={16} />
          </button>
        </div>
        <div>
          <h3 className="font-display font-bold text-lg">{profile.name}</h3>
          <p className="text-sm text-muted-foreground">Student</p>
          <p className="text-xs text-muted-foreground mt-1">Profile completeness: 85%</p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Full Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Student ID</label>
          <input
            type="text"
            value={profile.studentId}
            disabled
            className="w-full px-3 py-2.5 border-2 border-muted rounded-lg bg-muted/30 text-sm text-muted-foreground"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Email</label>
          <div className="flex gap-2">
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="flex-1 px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
            />
            <span className="px-2 py-2.5 bg-primary border-2 border-foreground rounded-lg text-xs font-bold flex items-center gap-1">
              <Check size={12} /> Verified
            </span>
          </div>
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Phone</label>
          <input
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Faculty</label>
          <input
            type="text"
            value={profile.faculty}
            onChange={(e) => setProfile({ ...profile, faculty: e.target.value })}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Year of Study</label>
          <select
            value={profile.year}
            onChange={(e) => setProfile({ ...profile, year: e.target.value })}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
          >
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block font-display font-bold text-sm mb-1.5">Bio</label>
        <textarea
          value={profile.bio}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm min-h-[80px] resize-none"
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground mt-1">{profile.bio.length}/500 characters</p>
      </div>

      <div>
        <label className="block font-display font-bold text-sm mb-2">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS_OPTIONS.map((interest) => (
            <button
              key={interest}
              onClick={() => {
                const updated = profile.interests.includes(interest)
                  ? profile.interests.filter((i) => i !== interest)
                  : [...profile.interests, interest];
                setProfile({ ...profile, interests: updated });
              }}
              className={cn(
                "px-3 py-1.5 border-2 border-foreground rounded-lg text-sm font-bold transition-all",
                profile.interests.includes(interest)
                  ? "bg-primary text-primary-foreground"
                  : "bg-background hover:bg-muted"
              )}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="hero" onClick={handleSave}>Save Changes</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  );

  const renderAccountTab = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Email Settings</h3>
        <div className="space-y-3">
          <div>
            <label className="block font-bold text-sm mb-1.5">Primary Email</label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full px-3 py-2.5 border-2 border-muted rounded-lg bg-muted/30 text-sm"
            />
          </div>
          <div>
            <label className="block font-bold text-sm mb-1.5">Recovery Email</label>
            <input
              type="email"
              placeholder="Add recovery email"
              className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Change Password</h3>
        <div className="space-y-3">
          <div>
            <label className="block font-bold text-sm mb-1.5">Current Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm pr-10"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label className="block font-bold text-sm mb-1.5">New Password</label>
            <input
              type="password"
              className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
            />
          </div>
          <div>
            <label className="block font-bold text-sm mb-1.5">Confirm New Password</label>
            <input
              type="password"
              className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm"
            />
          </div>
          <Button variant="default" size="sm">Update Password</Button>
        </div>
      </div>

      <div className="bg-destructive/10 border-2 border-destructive rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-2 text-destructive">Danger Zone</h3>
        <p className="text-sm text-muted-foreground mb-4">Once you delete your account, there is no going back.</p>
        <Button variant="destructive" size="sm">
          <Trash2 size={16} />
          Delete Account
        </Button>
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Profile Visibility</h3>
        <div className="space-y-3">
          {[
            { value: "public", label: "Public", desc: "Visible to everyone" },
            { value: "community", label: "Community Only", desc: "Only UPM students" },
            { value: "mentors", label: "Mentors Only", desc: "Only matched mentors" },
            { value: "private", label: "Private", desc: "Only you" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setPrivacy({ ...privacy, profileVisibility: option.value })}
              className={cn(
                "w-full p-3 border-2 border-foreground rounded-lg text-left transition-all flex items-center justify-between",
                privacy.profileVisibility === option.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-background hover:bg-muted"
              )}
            >
              <div>
                <p className="font-bold text-sm">{option.label}</p>
                <p className="text-xs opacity-70">{option.desc}</p>
              </div>
              {privacy.profileVisibility === option.value && <Check size={18} />}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Activity Settings</h3>
        <div className="space-y-3">
          {[
            { key: "showOnlineStatus", label: "Show online status" },
            { key: "showActivityStatus", label: "Show activity status" },
          ].map((setting) => (
            <div key={setting.key} className="flex items-center justify-between p-3 bg-background border-2 border-foreground rounded-lg">
              <span className="font-bold text-sm">{setting.label}</span>
              <button
                onClick={() => setPrivacy({ ...privacy, [setting.key]: !privacy[setting.key as keyof typeof privacy] })}
                className={cn(
                  "w-12 h-6 rounded-full border-2 border-foreground transition-all relative",
                  privacy[setting.key as keyof typeof privacy] ? "bg-primary" : "bg-muted"
                )}
              >
                <span className={cn(
                  "absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all",
                  privacy[setting.key as keyof typeof privacy] ? "left-6" : "left-0.5"
                )} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Two-Factor Authentication</h3>
        <div className="flex items-center justify-between p-3 bg-background border-2 border-foreground rounded-lg">
          <div>
            <p className="font-bold text-sm">Enable 2FA</p>
            <p className="text-xs text-muted-foreground">Add extra security to your account</p>
          </div>
          <button
            onClick={() => setPrivacy({ ...privacy, twoFactorEnabled: !privacy.twoFactorEnabled })}
            className={cn(
              "w-12 h-6 rounded-full border-2 border-foreground transition-all relative",
              privacy.twoFactorEnabled ? "bg-primary" : "bg-muted"
            )}
          >
            <span className={cn(
              "absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all",
              privacy.twoFactorEnabled ? "left-6" : "left-0.5"
            )} />
          </button>
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Email Notifications</h3>
        <div className="space-y-2">
          {[
            { key: "emailNewMatch", label: "New match found" },
            { key: "emailMessages", label: "Message received" },
            { key: "emailMeetingReminder", label: "Meeting reminder (1 hour before)" },
            { key: "emailGoalCompleted", label: "Goal completed" },
            { key: "emailWeeklyDigest", label: "Weekly digest" },
            { key: "emailAnnouncements", label: "Platform announcements" },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 bg-background border-2 border-foreground rounded-lg">
              <span className="text-sm font-medium">{item.label}</span>
              <button
                onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                className={cn(
                  "w-12 h-6 rounded-full border-2 border-foreground transition-all relative",
                  notifications[item.key as keyof typeof notifications] ? "bg-primary" : "bg-muted"
                )}
              >
                <span className={cn(
                  "absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all",
                  notifications[item.key as keyof typeof notifications] ? "left-6" : "left-0.5"
                )} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Push Notifications</h3>
        <div className="space-y-2">
          {[
            { key: "pushMessages", label: "Real-time messages" },
            { key: "pushAlerts", label: "Urgent alerts" },
            { key: "pushEventReminders", label: "Event reminders" },
            { key: "pushActivity", label: "Mentor/mentee activity" },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 bg-background border-2 border-foreground rounded-lg">
              <span className="text-sm font-medium">{item.label}</span>
              <button
                onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                className={cn(
                  "w-12 h-6 rounded-full border-2 border-foreground transition-all relative",
                  notifications[item.key as keyof typeof notifications] ? "bg-primary" : "bg-muted"
                )}
              >
                <span className={cn(
                  "absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all",
                  notifications[item.key as keyof typeof notifications] ? "left-6" : "left-0.5"
                )} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm">Test Notification</Button>
    </div>
  );

  const renderAppearanceTab = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Theme</h3>
        <div className="flex gap-3">
          {["light", "dark", "system"].map((theme) => (
            <button
              key={theme}
              onClick={() => setAppearance({ ...appearance, theme })}
              className={cn(
                "flex-1 p-4 border-2 border-foreground rounded-xl transition-all capitalize font-bold",
                appearance.theme === theme
                  ? "bg-primary text-primary-foreground shadow-brutal-lime"
                  : "bg-background hover:bg-muted"
              )}
            >
              {theme}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Accent Color</h3>
        <div className="flex gap-3">
          {[
            { name: "lime", color: "bg-primary" },
            { name: "pink", color: "bg-hot-pink" },
            { name: "purple", color: "bg-electric-purple" },
            { name: "yellow", color: "bg-bright-yellow" },
          ].map((accent) => (
            <button
              key={accent.name}
              onClick={() => setAppearance({ ...appearance, accentColor: accent.name })}
              className={cn(
                "w-12 h-12 rounded-xl border-3 border-foreground transition-all",
                accent.color,
                appearance.accentColor === accent.name && "ring-4 ring-foreground ring-offset-2"
              )}
            />
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Font Size</h3>
        <div className="flex gap-3">
          {["small", "medium", "large"].map((size) => (
            <button
              key={size}
              onClick={() => setAppearance({ ...appearance, fontSize: size })}
              className={cn(
                "flex-1 p-3 border-2 border-foreground rounded-xl transition-all capitalize font-bold",
                appearance.fontSize === size
                  ? "bg-foreground text-background"
                  : "bg-background hover:bg-muted"
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-muted/30 border-2 border-foreground rounded-xl">
        <div>
          <p className="font-bold">Reduce Animations</p>
          <p className="text-xs text-muted-foreground">Minimize motion for accessibility</p>
        </div>
        <button
          onClick={() => setAppearance({ ...appearance, reduceAnimations: !appearance.reduceAnimations })}
          className={cn(
            "w-12 h-6 rounded-full border-2 border-foreground transition-all relative",
            appearance.reduceAnimations ? "bg-primary" : "bg-muted"
          )}
        >
          <span className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all",
            appearance.reduceAnimations ? "left-6" : "left-0.5"
          )} />
        </button>
      </div>
    </div>
  );

  const renderConnectedTab = () => (
    <div className="space-y-4 animate-fade-in">
      {[
        { name: "Google", desc: "Calendar sync", connected: true, lastSync: "2 hours ago" },
        { name: "Microsoft", desc: "Teams meetings", connected: false },
        { name: "LinkedIn", desc: "Career features", connected: false },
        { name: "Instagram", desc: "Profile display", connected: false },
      ].map((account) => (
        <div key={account.name} className="flex items-center justify-between p-4 bg-background border-2 border-foreground rounded-xl shadow-brutal-lime">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg border-2 border-foreground bg-muted flex items-center justify-center font-bold">
              {account.name[0]}
            </div>
            <div>
              <p className="font-bold">{account.name}</p>
              <p className="text-xs text-muted-foreground">{account.desc}</p>
              {account.lastSync && <p className="text-xs text-primary">Last synced: {account.lastSync}</p>}
            </div>
          </div>
          <Button variant={account.connected ? "outline" : "default"} size="sm">
            {account.connected ? "Disconnect" : "Connect"}
          </Button>
        </div>
      ))}
    </div>
  );

  const renderHelpTab = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Frequently Asked Questions</h3>
        <div className="space-y-2">
          {[
            { q: "How do I find a mentor?", a: "Complete the onboarding form and we'll match you automatically." },
            { q: "Can I change my mentor?", a: "Yes, you can request a new match from your dashboard." },
            { q: "Is this service free?", a: "Yes, Rekan is completely free for all UPM students." },
          ].map((faq, idx) => (
            <details key={idx} className="bg-background border-2 border-foreground rounded-lg">
              <summary className="p-3 font-bold text-sm cursor-pointer">{faq.q}</summary>
              <p className="px-3 pb-3 text-sm text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border-2 border-foreground rounded-xl p-5">
        <h3 className="font-display font-bold text-lg mb-4">Contact Support</h3>
        <div className="space-y-3">
          <select className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm">
            <option>Select issue type</option>
            <option>Technical Issue</option>
            <option>Account Problem</option>
            <option>Feature Request</option>
            <option>Other</option>
          </select>
          <textarea
            placeholder="Describe your issue..."
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background text-sm min-h-[100px] resize-none"
          />
          <Button variant="default">Submit Ticket</Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="container py-8">
        <h1 className="text-2xl md:text-3xl font-display font-black mb-6">Settings</h1>
        
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-background border-3 border-foreground rounded-xl p-3 shadow-brutal-purple sticky top-24">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left",
                    activeTab === tab.id
                      ? "bg-foreground text-background"
                      : "hover:bg-muted"
                  )}
                >
                  <tab.icon size={18} />
                  <span className="hidden sm:inline">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-background border-3 border-foreground rounded-xl p-6 shadow-brutal-lime">
            <h2 className="text-xl font-display font-bold mb-6">
              {TABS.find((t) => t.id === activeTab)?.name}
            </h2>
            {activeTab === "profile" && renderProfileTab()}
            {activeTab === "account" && renderAccountTab()}
            {activeTab === "privacy" && renderPrivacyTab()}
            {activeTab === "notifications" && renderNotificationsTab()}
            {activeTab === "appearance" && renderAppearanceTab()}
            {activeTab === "connected" && renderConnectedTab()}
            {activeTab === "help" && renderHelpTab()}
          </div>
        </div>
      </main>
    </div>
  );
}
